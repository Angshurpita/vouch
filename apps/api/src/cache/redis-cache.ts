import Redis from 'ioredis';
import { CONFIG } from '../config.js';
import { ConsentAction } from '../types.js';

export interface ConsentCache {
  getConsent(tenantId: string, userHash: string, purposeId: string): Promise<ConsentAction | null>;
  setConsent(tenantId: string, userHash: string, purposeId: string, action: ConsentAction, ttlSeconds?: number): Promise<void>;
  invalidateConsent(tenantId: string, userHash: string, purposeId?: string): Promise<void>;
  close(): Promise<void>;
}

class InMemoryCache implements ConsentCache {
  private store = new Map<string, { action: ConsentAction; expiresAt: number }>();

  private makeKey(tenantId: string, userHash: string, purposeId: string): string {
    return `consent:${tenantId}:${userHash}:${purposeId}`;
  }

  async getConsent(tenantId: string, userHash: string, purposeId: string): Promise<ConsentAction | null> {
    const key = this.makeKey(tenantId, userHash, purposeId);
    const entry = this.store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.action;
  }

  async setConsent(
    tenantId: string,
    userHash: string,
    purposeId: string,
    action: ConsentAction,
    ttlSeconds: number = CONFIG.DEFAULT_CONSENT_CACHE_TTL_SECONDS
  ): Promise<void> {
    const key = this.makeKey(tenantId, userHash, purposeId);
    this.store.set(key, {
      action,
      expiresAt: Date.now() + ttlSeconds * 1000
    });
  }

  async invalidateConsent(tenantId: string, userHash: string, purposeId?: string): Promise<void> {
    if (purposeId) {
      this.store.delete(this.makeKey(tenantId, userHash, purposeId));
    } else {
      const prefix = `consent:${tenantId}:${userHash}:`;
      for (const k of this.store.keys()) {
        if (k.startsWith(prefix)) {
          this.store.delete(k);
        }
      }
    }
  }

  async close(): Promise<void> {
    this.store.clear();
  }
}

class RedisConsentCache implements ConsentCache {
  private client: Redis;

  constructor(redisUrl: string) {
    this.client = new Redis(redisUrl, {
      connectTimeout: 2000,
      maxRetriesPerRequest: 2,
      lazyConnect: true
    });
  }

  private makeKey(tenantId: string, userHash: string, purposeId: string): string {
    return `consent:${tenantId}:${userHash}:${purposeId}`;
  }

  async getConsent(tenantId: string, userHash: string, purposeId: string): Promise<ConsentAction | null> {
    try {
      const val = await this.client.get(this.makeKey(tenantId, userHash, purposeId));
      if (!val) return null;
      return val as ConsentAction;
    } catch {
      return null;
    }
  }

  async setConsent(
    tenantId: string,
    userHash: string,
    purposeId: string,
    action: ConsentAction,
    ttlSeconds: number = CONFIG.DEFAULT_CONSENT_CACHE_TTL_SECONDS
  ): Promise<void> {
    try {
      await this.client.set(this.makeKey(tenantId, userHash, purposeId), action, 'EX', ttlSeconds);
    } catch {
      // Non-blocking write failure
    }
  }

  async invalidateConsent(tenantId: string, userHash: string, purposeId?: string): Promise<void> {
    try {
      if (purposeId) {
        await this.client.del(this.makeKey(tenantId, userHash, purposeId));
      } else {
        const keys = await this.client.keys(`consent:${tenantId}:${userHash}:*`);
        if (keys.length > 0) {
          await this.client.del(...keys);
        }
      }
    } catch {
      // Non-blocking
    }
  }

  async close(): Promise<void> {
    await this.client.quit();
  }
}

export function createConsentCache(): ConsentCache {
  if (CONFIG.REDIS_URL && CONFIG.REDIS_URL.startsWith('redis')) {
    return new RedisConsentCache(CONFIG.REDIS_URL);
  }
  return new InMemoryCache();
}
