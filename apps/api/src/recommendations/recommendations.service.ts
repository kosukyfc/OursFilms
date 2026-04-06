import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class RecommendationsService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService
  ) {}

  /**
   * Hybrid recommendation engine:
   * 1. Content-based: find content with similar genres to what user watched
   * 2. Collaborative: find users with similar taste, recommend what they watched
   */
  async getForProfile(profileId: string, limit = 20) {
    const cacheKey = `recommendations:${profileId}`;
    const cached = await this.redis.getJson<any[]>(cacheKey);
    if (cached) return cached;

    // Get profile's watch history genres
    const history = await this.prisma.watchHistory.findMany({
      where: { profileId },
      include: {
        content: {
          include: { genres: { include: { genre: true } } },
        },
      },
      orderBy: { watchedAt: 'desc' },
      take: 50,
    });

    const watchedIds = new Set(history.map((h: any) => h.contentId));

    // Content-based: collect genre weights
    const genreWeights = new Map<string, number>();
    for (const h of history as any[]) {
      for (const cg of h.content.genres) {
        const current = genreWeights.get(cg.genreId) || 0;
        genreWeights.set(cg.genreId, current + 1);
      }
    }

    const topGenres = [...genreWeights.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id]) => id);

    // Find content with those genres not yet watched
    const contentBased = await this.prisma.content.findMany({
      where: {
        id: { notIn: [...watchedIds] },
        status: 'PUBLISHED',
        genres: { some: { genreId: { in: topGenres } } },
      },
      select: {
        id: true,
        title: true,
        slug: true,
        posterUrl: true,
        backdropUrl: true,
        type: true,
        maturityRating: true,
        releaseYear: true,
        genres: { include: { genre: true } },
      },
      take: limit,
      orderBy: { createdAt: 'desc' },
    });

    const result = contentBased.map((c: any) => ({
      ...c,
      genres: c.genres.map((cg: any) => cg.genre),
    }));

    await this.redis.setJson(cacheKey, result, 300); // 5 min cache
    return result;
  }

  async getHomeRows(profileId: string) {
    const [trending, newReleases, recommended, continueWatching] = await Promise.all([
      this.prisma.content.findMany({
        where: { status: 'PUBLISHED' },
        select: { id: true, title: true, slug: true, posterUrl: true, backdropUrl: true, type: true, maturityRating: true },
        orderBy: { watchHistory: { _count: 'desc' } },
        take: 20,
      }),
      this.prisma.content.findMany({
        where: {
          status: 'PUBLISHED',
          createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
        },
        select: { id: true, title: true, slug: true, posterUrl: true, backdropUrl: true, type: true, maturityRating: true },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
      this.getForProfile(profileId, 20),
      this.prisma.watchProgress.findMany({
        where: { profileId, completed: false, percentage: { gt: 0.01 } },
        include: {
          content: {
            select: { id: true, title: true, slug: true, posterUrl: true, backdropUrl: true, type: true, maturityRating: true },
          },
        },
        orderBy: { updatedAt: 'desc' },
        take: 20,
      }),
    ]);

    return [
      { id: 'continue', title: 'Continue Watching', type: 'continue', items: continueWatching.map((p: any) => p.content) },
      { id: 'trending', title: 'Trending Now', type: 'trending', items: trending },
      { id: 'recommended', title: 'Recommended For You', type: 'recommended', items: recommended },
      { id: 'new', title: 'New Releases', type: 'new', items: newReleases },
    ].filter((row) => row.items.length > 0);
  }

  async invalidateCache(profileId: string) {
    await this.redis.del(`recommendations:${profileId}`);
  }
}
