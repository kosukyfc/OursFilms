import { Injectable, Inject, Logger } from '@nestjs/common';
import type Redis from 'ioredis';

@Injectable()
export class RedisService {
  private readonly logger = new Logger(RedisService.name);

  constructor(@Inject('REDIS_CLIENT') private readonly redis: Redis) {}

  private async safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
    try {
      return await fn();
    } catch (err: any) {
      this.logger.warn(`Redis operation failed (non-fatal): ${err.message}`);
      return fallback;
    }
  }

  async get(key: string): Promise<string | null> {
    return this.safe(() => this.redis.get(key), null);
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    return this.safe(async () => {
      if (ttlSeconds) {
        await this.redis.setex(key, ttlSeconds, value);
      } else {
        await this.redis.set(key, value);
      }
    }, undefined as any);
  }

  async del(key: string): Promise<void> {
    return this.safe(() => this.redis.del(key).then(() => {}), undefined as any);
  }

  async getJson<T>(key: string): Promise<T | null> {
    return this.safe(async () => {
      const val = await this.redis.get(key);
      if (!val) return null;
      try {
        return JSON.parse(val) as T;
      } catch {
        return null;
      }
    }, null);
  }

  async setJson<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    return this.set(key, JSON.stringify(value), ttlSeconds);
  }

  async invalidatePattern(pattern: string): Promise<void> {
    return this.safe(async () => {
      const keys = await this.redis.keys(pattern);
      if (keys.length > 0) {
        await this.redis.del(...keys);
      }
    }, undefined as any);
  }

  async incr(key: string): Promise<number> {
    return this.safe(() => this.redis.incr(key), 0);
  }

  async expire(key: string, ttl: number): Promise<void> {
    return this.safe(() => this.redis.expire(key, ttl).then(() => {}), undefined as any);
  }

  async exists(key: string): Promise<boolean> {
    return this.safe(async () => (await this.redis.exists(key)) === 1, false);
  }
}
