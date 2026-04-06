import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';

@Injectable()
export class VideoService implements OnModuleInit {
  private transcodeQueue: Queue | null = null;

  constructor(
    private prisma: PrismaService,
    private storage: StorageService,
    private config: ConfigService
  ) {}

  async onModuleInit() {
    try {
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
        if (major < 5) return; // Queue disabled silently
      } catch {
        await probe.quit().catch(() => {});
        return;
      }

      this.transcodeQueue = new Queue('transcode', {
        connection: {
          host: this.config.get('REDIS_HOST', 'localhost'),
          port: this.config.get<number>('REDIS_PORT', 6379),
          password: this.config.get('REDIS_PASSWORD') || undefined,
        },
      });
    } catch {
      // Queue disabled
    }
  }

  async getStreamUrl(videoId: string, _profileId?: string) {
    const video = await this.prisma.video.findUnique({
      where: { id: videoId },
      include: { subtitles: true, audioTracks: true },
    });
    if (!video || video.status !== 'READY') {
      throw new NotFoundException('Video not available');
    }

    // Generate signed URL (expires in 4 hours)
    const signedUrl = video.hlsKey
      ? await this.storage.getSignedUrl(video.hlsKey + '/master.m3u8', 4 * 3600)
      : null;

    return {
      id: video.id,
      status: video.status,
      hlsUrl: signedUrl,
      duration: video.duration,
      subtitles: await Promise.all(
        video.subtitles.map(async (s: { s3Key: string; [key: string]: any }) => ({
          ...s,
          url: await this.storage.getSignedUrl(s.s3Key, 4 * 3600),
        }))
      ),
      audioTracks: video.audioTracks,
    };
  }

  async uploadVideo(
    file: Express.Multer.File,
    data: { contentId?: string; episodeId?: string }
  ) {
    // Upload original to S3
    const key = `originals/${Date.now()}-${file.originalname}`;
    await this.storage.upload(key, file.buffer, file.mimetype);

    // Create video record
    const video = await this.prisma.video.create({
      data: {
        contentId: data.contentId,
        episodeId: data.episodeId,
        originalKey: key,
        status: 'PENDING',
      },
    });

    // Create transcode job record
    const job = await this.prisma.transcodeJob.create({
      data: { videoId: video.id, status: 'PENDING' },
    });

    // Queue transcoding (skipped if Redis unavailable)
    if (this.transcodeQueue) {
      await this.transcodeQueue.add(
        'transcode',
        { videoId: video.id, jobId: job.id, originalKey: key },
        { attempts: 3, backoff: { type: 'exponential', delay: 5000 } }
      );
    }

    return { videoId: video.id, jobId: job.id, status: 'PENDING' };
  }

  async getTranscodeStatus(videoId: string) {
    const jobs = await this.prisma.transcodeJob.findMany({
      where: { videoId },
      orderBy: { createdAt: 'desc' },
      take: 1,
    });
    return jobs[0] || null;
  }

  async uploadSubtitle(
    videoId: string,
    file: Express.Multer.File,
    language: string,
    label: string,
    isDefault: boolean
  ) {
    const key = `subtitles/${videoId}/${language}.vtt`;
    await this.storage.upload(key, file.buffer, 'text/vtt');

    return this.prisma.subtitle.create({
      data: { videoId, language, label, s3Key: key, isDefault },
    });
  }
}
