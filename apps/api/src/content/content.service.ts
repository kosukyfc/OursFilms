import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { ContentType, ContentStatus, MaturityRating } from '@prisma/client';

const CACHE_TTL = 300; // 5 minutes

const contentSelect = {
  id: true,
  title: true,
  slug: true,
  description: true,
  type: true,
  status: true,
  maturityRating: true,
  releaseYear: true,
  duration: true,
  posterUrl: true,
  backdropUrl: true,
  trailerUrl: true,
  isFeatured: true,
  isOriginal: true,
  country: true,
  language: true,
  createdAt: true,
  genres: { include: { genre: true } },
  cast: { orderBy: { order: 'asc' as const }, take: 20 },
  _count: { select: { ratings: true } },
};

@Injectable()
export class ContentService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService
  ) {}

  async findAll(params: {
    page?: number;
    limit?: number;
    type?: ContentType;
    genre?: string;
    search?: string;
    maturityRating?: MaturityRating;
    year?: number;
    sortBy?: string;
  }) {
    const { page = 1, limit = 20, type, genre, search, maturityRating, year, sortBy } = params;
    const skip = (page - 1) * limit;

    const where: any = { status: ContentStatus.PUBLISHED };
    if (type) where.type = type;
    if (maturityRating) where.maturityRating = maturityRating;
    if (year) where.releaseYear = year;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (genre) {
      where.genres = { some: { genre: { slug: genre } } };
    }

    const orderBy: any =
      sortBy === 'rating'
        ? { ratings: { _count: 'desc' } }
        : sortBy === 'year'
          ? { releaseYear: 'desc' }
          : { createdAt: 'desc' };

    const [data, total] = await Promise.all([
      this.prisma.content.findMany({ where, skip, take: limit, select: contentSelect, orderBy }),
      this.prisma.content.count({ where }),
    ]);

    return { data: data.map(this.formatContent), total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findBySlug(slug: string) {
    const cacheKey = `content:slug:${slug}`;
    const cached = await this.redis.getJson(cacheKey);
    if (cached) return cached;

    const content = await this.prisma.content.findUnique({
      where: { slug },
      include: {
        genres: { include: { genre: true } },
        cast: { orderBy: { order: 'asc' } },
        seasons: {
          include: {
            episodes: { orderBy: { episodeNumber: 'asc' } },
          },
          orderBy: { seasonNumber: 'asc' },
        },
        video: {
          include: { subtitles: true, audioTracks: true },
        },
        _count: { select: { ratings: true } },
      },
    });

    if (!content || content.status !== ContentStatus.PUBLISHED) {
      throw new NotFoundException('Content not found');
    }

    const result = this.formatContent(content);
    await this.redis.setJson(cacheKey, result, CACHE_TTL);
    return result;
  }

  async getFeatured() {
    const cacheKey = 'content:featured';
    const cached = await this.redis.getJson(cacheKey);
    if (cached) return cached;

    const featured = await this.prisma.content.findMany({
      where: { isFeatured: true, status: ContentStatus.PUBLISHED },
      select: contentSelect,
      take: 5,
      orderBy: { createdAt: 'desc' },
    });

    const result = featured.map(this.formatContent);
    await this.redis.setJson(cacheKey, result, CACHE_TTL);
    return result;
  }

  async getTrending(limit = 20) {
    const cacheKey = `content:trending:${limit}`;
    const cached = await this.redis.getJson(cacheKey);
    if (cached) return cached;

    // Trending = most watched in last 7 days
    const trending = await this.prisma.content.findMany({
      where: { status: ContentStatus.PUBLISHED },
      select: {
        ...contentSelect,
        watchHistory: {
          where: { watchedAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } },
          select: { id: true },
        },
      },
      orderBy: { watchHistory: { _count: 'desc' } },
      take: limit,
    });

    const result = trending.map(this.formatContent);
    await this.redis.setJson(cacheKey, result, 60); // 1 min cache
    return result;
  }

  async getNewReleases(limit = 20) {
    return this.prisma.content.findMany({
      where: {
        status: ContentStatus.PUBLISHED,
        createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
      },
      select: contentSelect,
      orderBy: { createdAt: 'desc' },
      take: limit,
    }).then((items) => items.map(this.formatContent));
  }

  async getSimilar(contentId: string, limit = 12) {
    const content = await this.prisma.content.findUnique({
      where: { id: contentId },
      include: { genres: true },
    });
    if (!content) return [];

    const genreIds = content.genres.map((g) => g.genreId);

    return this.prisma.content.findMany({
      where: {
        id: { not: contentId },
        status: ContentStatus.PUBLISHED,
        genres: { some: { genreId: { in: genreIds } } },
      },
      select: contentSelect,
      take: limit,
    }).then((items) => items.map(this.formatContent));
  }

  async getGenres() {
    const cacheKey = 'genres:all';
    const cached = await this.redis.getJson(cacheKey);
    if (cached) return cached;

    const genres = await this.prisma.genre.findMany({ orderBy: { name: 'asc' } });
    await this.redis.setJson(cacheKey, genres, 3600);
    return genres;
  }

  async rateContent(profileId: string, contentId: string, data: { thumbs?: 'UP' | 'DOWN'; stars?: number; review?: string }) {
    return this.prisma.rating.upsert({
      where: { profileId_contentId: { profileId, contentId } },
      create: { profileId, contentId, ...data },
      update: data,
    });
  }

  async addToMyList(profileId: string, contentId: string) {
    return this.prisma.myList.upsert({
      where: { profileId_contentId: { profileId, contentId } },
      create: { profileId, contentId },
      update: {},
    });
  }

  async removeFromMyList(profileId: string, contentId: string) {
    await this.prisma.myList.deleteMany({ where: { profileId, contentId } });
    return { message: 'Removed from list' };
  }

  async getMyList(profileId: string) {
    const items = await this.prisma.myList.findMany({
      where: { profileId },
      include: { content: { select: contentSelect } },
      orderBy: { addedAt: 'desc' },
    });
    return items.map((item) => ({ ...item, content: this.formatContent(item.content) }));
  }

  private formatContent(content: any) {
    return {
      ...content,
      genres: content.genres?.map((cg: any) => cg.genre || cg) || [],
      averageRating: content._count?.ratings || 0,
      totalRatings: content._count?.ratings || 0,
      _count: undefined,
      watchHistory: undefined,
    };
  }
}
