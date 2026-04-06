import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Worker, Job } from 'bullmq';
import * as ffmpeg from 'fluent-ffmpeg';
import * as path from 'path';
import * as fs from 'fs';
import * as os from 'os';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';

interface TranscodeJobData {
  videoId: string;
  jobId: string;
  originalKey: string;
}

const RENDITIONS = [
  { name: '240p', width: 426, height: 240, bitrate: '400k', audioBitrate: '64k' },
  { name: '480p', width: 854, height: 480, bitrate: '1200k', audioBitrate: '128k' },
  { name: '720p', width: 1280, height: 720, bitrate: '2500k', audioBitrate: '128k' },
  { name: '1080p', width: 1920, height: 1080, bitrate: '5000k', audioBitrate: '192k' },
];

@Injectable()
export class TranscodeProcessor implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(TranscodeProcessor.name);
  private worker: Worker | null = null;

  constructor(
    private prisma: PrismaService,
    private storage: StorageService,
    private config: ConfigService
  ) {}

  async onModuleInit() {
    try {
      // Check Redis version before starting worker to avoid retry spam
      const { default: Redis } = await import('ioredis');
      const probe = new Redis({
        host: this.config.get('REDIS_HOST', 'localhost'),
        port: this.config.get<number>('REDIS_PORT', 6379),
        password: this.config.get('REDIS_PASSWORD') || undefined,
        lazyConnect: true,
        maxRetriesPerRequest: 1,
        enableOfflineQueue: false,
      });
      try {
        await probe.connect();
        const info = await probe.info('server');
        const match = info.match(/redis_version:(\S+)/);
        const version = match ? match[1] : '0';
        const [major] = version.split('.').map(Number);
        await probe.quit();
        if (major < 5) {
          this.logger.warn(`Transcode worker disabled: Redis ${version} < 5.0 required`);
          return;
        }
      } catch {
        await probe.quit().catch(() => {});
        this.logger.warn('Transcode worker disabled: Redis unavailable');
        return;
      }

      this.worker = new Worker(
        'transcode',
        async (job: Job) => this.processJob(job),
        {
          connection: {
            host: this.config.get('REDIS_HOST', 'localhost'),
            port: this.config.get<number>('REDIS_PORT', 6379),
            password: this.config.get('REDIS_PASSWORD') || undefined,
          },
          concurrency: 2,
        }
      );
      this.worker.on('completed', (job) => this.logger.log(`Job ${job.id} completed`));
      this.worker.on('failed', (job, err) => this.logger.error(`Job ${job?.id} failed: ${err.message}`));
      this.worker.on('error', (err) => this.logger.warn(`Worker error: ${err.message}`));
    } catch (err: any) {
      this.logger.warn(`Transcode worker disabled: ${err.message}`);
    }
  }

  async onModuleDestroy() {
    await this.worker?.close();
  }

  private async processJob(job: Job) {
    const { videoId, jobId, originalKey } = job.data as TranscodeJobData;
    const tmpDir = path.join(os.tmpdir(), `transcode-${videoId}`);

    try {
      await this.updateJob(jobId, 'PROCESSING', 0);
      fs.mkdirSync(tmpDir, { recursive: true });

      // Download original from S3
      this.logger.log(`Downloading original: ${originalKey}`);
      const inputPath = path.join(tmpDir, 'input.mp4');
      const fileBuffer = await this.storage.download(originalKey);
      fs.writeFileSync(inputPath, fileBuffer);

      await this.updateJob(jobId, 'PROCESSING', 10);

      // Get video duration
      const duration = await this.getVideoDuration(inputPath);

      // Transcode each rendition
      const hlsDir = path.join(tmpDir, 'hls');
      fs.mkdirSync(hlsDir, { recursive: true });

      for (let i = 0; i < RENDITIONS.length; i++) {
        const rendition = RENDITIONS[i]!;
        const renditionDir = path.join(hlsDir, rendition.name);
        fs.mkdirSync(renditionDir, { recursive: true });

        await this.transcodeRendition(inputPath, renditionDir, rendition);
        const progress = 10 + Math.round(((i + 1) / RENDITIONS.length) * 70);
        await this.updateJob(jobId, 'PROCESSING', progress);
      }

      // Generate master playlist
      const masterPlaylist = this.generateMasterPlaylist(RENDITIONS);
      fs.writeFileSync(path.join(hlsDir, 'master.m3u8'), masterPlaylist);

      await this.updateJob(jobId, 'PROCESSING', 85);

      // Upload HLS to S3
      const hlsPrefix = `hls/${videoId}`;
      await this.uploadDirectory(hlsDir, hlsPrefix);

      await this.updateJob(jobId, 'PROCESSING', 95);

      // Update video record
      await this.prisma.video.update({
        where: { id: videoId },
        data: {
          status: 'READY',
          hlsKey: hlsPrefix,
          duration: Math.round(duration),
        },
      });

      await this.updateJob(jobId, 'READY', 100);
      this.logger.log(`Transcoding complete for video ${videoId}`);
    } catch (error: any) {
      this.logger.error(`Transcoding failed for video ${videoId}: ${error.message}`);
      await this.prisma.video.update({ where: { id: videoId }, data: { status: 'FAILED' } });
      await this.updateJob(jobId, 'FAILED', 0, error.message);
      throw error;
    } finally {
      try {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      } catch {}
    }
  }

  private transcodeRendition(
    inputPath: string,
    outputDir: string,
    rendition: (typeof RENDITIONS)[0]
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .videoCodec('libx264')
        .audioCodec('aac')
        .size(`${rendition.width}x${rendition.height}`)
        .videoBitrate(rendition.bitrate)
        .audioBitrate(rendition.audioBitrate)
        .outputOptions([
          '-profile:v baseline',
          '-level 3.0',
          '-start_number 0',
          '-hls_time 6',
          '-hls_list_size 0',
          '-f hls',
          '-hls_segment_filename',
          path.join(outputDir, 'segment%03d.ts'),
        ])
        .output(path.join(outputDir, 'index.m3u8'))
        .on('end', () => resolve())
        .on('error', reject)
        .run();
    });
  }

  private getVideoDuration(inputPath: string): Promise<number> {
    return new Promise((resolve, reject) => {
      ffmpeg.ffprobe(inputPath, (err, metadata) => {
        if (err) reject(err);
        else resolve(metadata.format.duration || 0);
      });
    });
  }

  private generateMasterPlaylist(renditions: typeof RENDITIONS): string {
    let playlist = '#EXTM3U\n#EXT-X-VERSION:3\n\n';
    for (const r of renditions) {
      const bandwidth = parseInt(r.bitrate) * 1000;
      playlist += `#EXT-X-STREAM-INF:BANDWIDTH=${bandwidth},RESOLUTION=${r.width}x${r.height}\n`;
      playlist += `${r.name}/index.m3u8\n`;
    }
    return playlist;
  }

  private async uploadDirectory(localDir: string, s3Prefix: string) {
    const files = this.getAllFiles(localDir);
    for (const file of files) {
      const relativePath = path.relative(localDir, file);
      const s3Key = `${s3Prefix}/${relativePath.replace(/\\/g, '/')}`;
      const buffer = fs.readFileSync(file);
      const contentType = file.endsWith('.m3u8') ? 'application/x-mpegURL' : 'video/MP2T';
      await this.storage.upload(s3Key, buffer, contentType);
    }
  }

  private getAllFiles(dir: string): string[] {
    const files: string[] = [];
    for (const entry of fs.readdirSync(dir)) {
      const fullPath = path.join(dir, entry);
      if (fs.statSync(fullPath).isDirectory()) {
        files.push(...this.getAllFiles(fullPath));
      } else {
        files.push(fullPath);
      }
    }
    return files;
  }

  private async updateJob(jobId: string, status: any, progress: number, error?: string) {
    await this.prisma.transcodeJob.update({
      where: { id: jobId },
      data: { status, progress, error },
    });
  }
}
