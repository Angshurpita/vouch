import { VouchGuardOptions, ConsentCheckResult, FailMode } from './types.js';
import { MicroCache } from './cache.js';

export class VouchGuardClient {
  private secretKey: string;
  private apiUrl: string;
  private failMode: FailMode;
  private timeoutMs: number;
  private cacheTtlSeconds: number;
  private microCache: MicroCache;

  constructor(options: VouchGuardOptions) {
    if (!options.secretKey || !options.secretKey.startsWith('sk_live_')) {
      throw new Error('VouchGuardClient requires a valid secret key (sk_live_...)');
    }
    this.secretKey = options.secretKey;
    this.apiUrl = (options.apiUrl || 'https://api.vouch.dev').replace(/\/$/, '');
    this.failMode = options.failMode || 'fail-closed';
    this.timeoutMs = options.timeoutMs || 250;
    this.cacheTtlSeconds = options.cacheTtlSeconds || 60;
    this.microCache = new MicroCache();
  }

  async checkConsent(userId: string, purposeId: string): Promise<ConsentCheckResult> {
    const startTime = Date.now();
    const cacheKey = `${userId}:${purposeId}`;

    // 1. Tier 0: In-Memory Micro-Cache (< 1ms)
    const cached = this.microCache.get(cacheKey);
    if (cached !== null) {
      return {
        granted: cached,
        purpose_id: purposeId,
        cached: true,
        source: 'micro-cache',
        durationMs: Date.now() - startTime
      };
    }

    // 2. Query Vouch API Control Plane with AbortController timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const url = `${this.apiUrl}/v1/consent/check?raw_user_id=${encodeURIComponent(userId)}&purpose_id=${encodeURIComponent(purposeId)}`;
      const res = await fetch(url, {
        method: 'GET',
        headers: {
          'x-secret-key': this.secretKey
        },
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!res.ok) {
        throw new Error(`Vouch API returned status: ${res.status}`);
      }

      const data = await res.json();
      const granted = !!data.granted;

      // Cache locally
      this.microCache.set(cacheKey, granted, this.cacheTtlSeconds);

      return {
        granted,
        purpose_id: purposeId,
        user_id_hash: data.user_id_hash,
        cached: false,
        source: 'vouch-api',
        durationMs: Date.now() - startTime
      };
    } catch (err: any) {
      clearTimeout(timeoutId);

      // Handle Fail Modes
      if (this.failMode === 'fail-open') {
        // High-volume D2C marketing fallback: proceed and log warning
        console.warn(`[vouch-guard] Consent check failed (${err.name || err.message}). Fallback to fail-open.`);
        return {
          granted: true,
          purpose_id: purposeId,
          cached: false,
          source: 'fail-mode-fallback',
          durationMs: Date.now() - startTime
        };
      } else {
        // FinTech/HealthTech strict fail-closed: block processing
        return {
          granted: false,
          purpose_id: purposeId,
          cached: false,
          source: 'fail-mode-fallback',
          durationMs: Date.now() - startTime
        };
      }
    }
  }

  invalidate(userId: string, purposeId: string): void {
    this.microCache.delete(`${userId}:${purposeId}`);
  }

  clearCache(): void {
    this.microCache.clear();
  }
}
