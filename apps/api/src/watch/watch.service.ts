import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const COMPLETED_THRESHOLD = 0.95;

@Injectable()
export class WatchService {
  constructor(private prisma: PrismaService) {}

  async updateProgress(
    profileId: string,
    data: {
      contentId: string;
      episodeId?: string;
      position: number;
      duration: number;
    }
  ) {
    const percentage = data.duration > 0 ? data.position / data.duration : 0;
    const completed = percentage >= COMPLETED_THRESHOLD;

    const episodeId = data.episodeId ?? null;

    // Prisma unique constraint where requires string for optional fields
    const whereEpisodeId = episodeId as string;

    const progress = await this.prisma.watchProgress.upsert({
      where: {
        profileId_contentId_episodeId: {
          profileId,
          contentId: data.contentId,
          episodeId: whereEpisodeId,
        },
      },
      create: {
        profileId,
        contentId: data.contentId,
        episodeId: data.episodeId ?? undefined,
        position: data.position,
        duration: data.duration,
        percentage,
        completed,
      },
      update: {
        position: data.position,
        duration: data.duration,
        percentage,
        completed,
      },
    });

    // Add to watch history
    await this.prisma.watchHistory.create({
      data: {
        profileId,
        contentId: data.contentId,
        episodeId: data.episodeId,
      },
    });

    return progress;
  }

  async getProgress(profileId: string, contentId: string, episodeId?: string) {
    return this.prisma.watchProgress.findFirst({
      where: { profileId, contentId, episodeId: episodeId || null },
    });
  }

  async getContinueWatching(profileId: string, limit = 20) {
    const progress = await this.prisma.watchProgress.findMany({
      where: {
        profileId,
        completed: false,
        percentage: { gt: 0.01 },
      },
      include: {
        content: {
          select: {
            id: true,
            title: true,
            slug: true,
            posterUrl: true,
            backdropUrl: true,
            type: true,
            maturityRating: true,
          },
        },
        episode: {
          select: {
            id: true,
            title: true,
            episodeNumber: true,
            thumbnailUrl: true,
            season: { select: { seasonNumber: true } },
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
      take: limit,
    });

    return progress;
  }

  async getWatchHistory(profileId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.watchHistory.findMany({
        where: { profileId },
        include: {
          content: {
            select: { id: true, title: true, slug: true, posterUrl: true, type: true },
          },
        },
        orderBy: { watchedAt: 'desc' },
        skip,
        take: limit,
        distinct: ['contentId'],
      }),
      this.prisma.watchHistory.count({ where: { profileId } }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async clearHistory(profileId: string) {
    await this.prisma.watchHistory.deleteMany({ where: { profileId } });
    await this.prisma.watchProgress.deleteMany({ where: { profileId } });
    return { message: 'Watch history cleared' };
  }
}
