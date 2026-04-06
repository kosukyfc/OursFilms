import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

const MAX_PROFILES = 5;

@Injectable()
export class ProfilesService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string) {
    return this.prisma.profile.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findOne(userId: string, profileId: string) {
    const profile = await this.prisma.profile.findFirst({
      where: { id: profileId, userId },
    });
    if (!profile) throw new NotFoundException('Profile not found');
    return profile;
  }

  async create(userId: string, dto: CreateProfileDto) {
    const count = await this.prisma.profile.count({ where: { userId } });
    if (count >= MAX_PROFILES) {
      throw new BadRequestException(`Maximum ${MAX_PROFILES} profiles allowed`);
    }

    return this.prisma.profile.create({
      data: {
        userId,
        name: dto.name,
        avatarUrl: dto.avatarUrl || '/avatars/default.png',
        isKid: dto.isKid || false,
        language: dto.language || 'en',
        maturityRating: dto.isKid ? 'PG' : (dto.maturityRating || 'PG13'),
      },
    });
  }

  async update(userId: string, profileId: string, dto: UpdateProfileDto) {
    await this.findOne(userId, profileId);
    return this.prisma.profile.update({
      where: { id: profileId },
      data: {
        name: dto.name,
        avatarUrl: dto.avatarUrl,
        language: dto.language,
        maturityRating: dto.maturityRating,
        viewingTimeLimit: dto.viewingTimeLimit,
      },
    });
  }

  async delete(userId: string, profileId: string) {
    const profiles = await this.prisma.profile.findMany({ where: { userId } });
    if (profiles.length <= 1) {
      throw new BadRequestException('Cannot delete the last profile');
    }
    const profile = profiles.find((p) => p.id === profileId);
    if (!profile) throw new NotFoundException('Profile not found');

    await this.prisma.profile.delete({ where: { id: profileId } });
    return { message: 'Profile deleted' };
  }

  async setPin(userId: string, profileId: string, pin: string) {
    await this.findOne(userId, profileId);
    const pinHash = await bcrypt.hash(pin, 10);
    return this.prisma.profile.update({
      where: { id: profileId },
      data: { pinHash, pinEnabled: true },
    });
  }

  async verifyPin(profileId: string, pin: string): Promise<boolean> {
    const profile = await this.prisma.profile.findUnique({ where: { id: profileId } });
    if (!profile?.pinHash) return false;
    return bcrypt.compare(pin, profile.pinHash);
  }

  async removePin(userId: string, profileId: string) {
    await this.findOne(userId, profileId);
    return this.prisma.profile.update({
      where: { id: profileId },
      data: { pinHash: null, pinEnabled: false },
    });
  }
}
