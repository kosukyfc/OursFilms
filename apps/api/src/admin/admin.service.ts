import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import slugify from 'slugify';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  // ─── Analytics ────────────────────────────────────────────────────────────
  async getAnalytics() {
    const [totalUsers, activeUsers, totalContent, totalWatchTime, topContent] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { subscriptionStatus: 'ACTIVE' } }),
      this.prisma.content.count({ where: { status: 'PUBLISHED' } }),
      this.prisma.watchProgress.aggregate({ _sum: { position: true } }),
      this.prisma.content.findMany({
        where: { status: 'PUBLISHED' },
        select: {
          id: true,
          title: true,
          posterUrl: true,
          type: true,
          _count: { select: { watchHistory: true } },
        },
        orderBy: { watchHistory: { _count: 'desc' } },
        take: 10,
      }),
    ]);

    return {
      totalUsers,
      activeUsers,
      totalContent,
      totalWatchTime: totalWatchTime._sum.position || 0,
      topContent: topContent.map((c: any) => ({ ...c, watchCount: c._count.watchHistory })),
    };
  }

  // ─── Content CRUD ─────────────────────────────────────────────────────────
  async createContent(data: any) {
    const slug = slugify(data.title, { lower: true, strict: true });
    const { genreIds, ...rest } = data;

    return this.prisma.content.create({
      data: {
        ...rest,
        slug: `${slug}-${Date.now()}`,
        genres: genreIds
          ? { create: genreIds.map((id: string) => ({ genreId: id })) }
          : undefined,
      },
      include: { genres: { include: { genre: true } } },
    });
  }

  async updateContent(id: string, data: any) {
    const { genreIds, ...rest } = data;

    if (genreIds) {
      await this.prisma.contentGenre.deleteMany({ where: { contentId: id } });
      await this.prisma.contentGenre.createMany({
        data: genreIds.map((genreId: string) => ({ contentId: id, genreId })),
      });
    }

    return this.prisma.content.update({
      where: { id },
      data: rest,
      include: { genres: { include: { genre: true } } },
    });
  }

  async deleteContent(id: string) {
    await this.prisma.content.delete({ where: { id } });
    return { message: 'Content deleted' };
  }

  async getAllContent(page = 1, limit = 20, search?: string) {
    const skip = (page - 1) * limit;
    const where = search
      ? { title: { contains: search, mode: 'insensitive' as const } }
      : {};

    const [data, total] = await Promise.all([
      this.prisma.content.findMany({
        where,
        skip,
        take: limit,
        include: { genres: { include: { genre: true } }, video: { select: { status: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.content.count({ where }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  // ─── Season & Episode CRUD ────────────────────────────────────────────────
  async createSeason(contentId: string, data: any) {
    return this.prisma.season.create({ data: { contentId, ...data } });
  }

  async createEpisode(seasonId: string, data: any) {
    return this.prisma.episode.create({ data: { seasonId, ...data } });
  }

  async updateEpisode(id: string, data: any) {
    return this.prisma.episode.update({ where: { id }, data });
  }

  // ─── User Management ──────────────────────────────────────────────────────
  async getUsers(page = 1, limit = 20, search?: string) {
    const skip = (page - 1) * limit;
    const where = search
      ? {
          OR: [
            { email: { contains: search, mode: 'insensitive' as const } },
            { name: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {};

    const [data, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        select: {
          id: true,
          email: true,
          name: true,
          subscriptionPlan: true,
          subscriptionStatus: true,
          role: true,
          createdAt: true,
          _count: { select: { profiles: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async updateUserRole(id: string, role: string) {
    return this.prisma.user.update({ where: { id }, data: { role } });
  }

  // ─── Genre Management ─────────────────────────────────────────────────────
  async createGenre(name: string) {
    const slug = slugify(name, { lower: true, strict: true });
    return this.prisma.genre.create({ data: { name, slug } });
  }

  async deleteGenre(id: string) {
    await this.prisma.genre.delete({ where: { id } });
    return { message: 'Genre deleted' };
  }

  // ─── Transcode Jobs ───────────────────────────────────────────────────────
  async getTranscodeJobs(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.transcodeJob.findMany({
        skip,
        take: limit,
        include: { video: { select: { contentId: true, episodeId: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.transcodeJob.count(),
    ]);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }
}
