import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { IVouchRepository } from '../db/repository.js';
import { ConsentCache } from '../cache/redis-cache.js';
import { createAuthMiddleware } from '../middleware/auth.js';
import { sanitizeZeroPiiBody } from '../middleware/zero-pii-guard.js';
import { transformUserIdentifier } from '../crypto/hash.js';

const ConsentSubmissionSchema = z.object({
  user_id_hash: z.string().length(64, 'user_id_hash must be a 64-character SHA-256 hex string'),
  purpose_id: z.string().min(1, 'purpose_id is required'),
  notice_version: z.string().min(1, 'notice_version is required'),
  action: z.enum(['GRANTED', 'WITHDRAWN']),
  language_code: z.string().optional().default('en'),
  is_minor: z.boolean().optional().default(false),
  guardian_ref_hash: z.string().length(64).optional()
});

export async function consentRoutes(
  fastify: FastifyInstance,
  repository: IVouchRepository,
  cache: ConsentCache
) {
  const auth = createAuthMiddleware(repository);

  // 1. Record Consent Action (Client-facing frontend SDK /pk_live_...)
  fastify.post(
    '/v1/consent',
    { preHandler: [auth.requirePublishableKey, sanitizeZeroPiiBody] },
    async (request, reply) => {
      const tenant = request.tenant!;

      const parseResult = ConsentSubmissionSchema.safeParse(request.body);
      if (!parseResult.success) {
        return reply.status(400).send({
          error: 'INVALID_REQUEST',
          details: parseResult.error.errors
        });
      }

      const data = parseResult.data;

      // Extract client network/agent metadata for fraud prevention (hashed/masked only)
      const rawIp = request.ip || '127.0.0.1';
      const ipHash = transformUserIdentifier(tenant.salt, rawIp);
      const userAgentMasked = (request.headers['user-agent'] || 'Unknown').slice(0, 100);

      // Append to immutable append-only ledger
      const entry = await repository.appendConsent({
        tenantId: tenant.id,
        userIdHash: data.user_id_hash,
        purposeId: data.purpose_id,
        noticeVersion: data.notice_version,
        action: data.action,
        languageCode: data.language_code,
        ipHash,
        userAgentMasked,
        isMinor: data.is_minor,
        guardianRefHash: data.guardian_ref_hash
      });

      // Update hot cache for sub-10ms subsequent checks
      await cache.setConsent(
        tenant.id,
        data.user_id_hash,
        data.purpose_id,
        data.action
      );

      return reply.status(201).send({
        success: true,
        record_hash: entry.record_hash,
        previous_hash: entry.previous_hash,
        action: entry.action,
        purpose_id: entry.purpose_id,
        user_id_hash: entry.user_id_hash,
        created_at: entry.created_at
      });
    }
  );

  // 2. High-Speed Sub-10ms Consent Check Endpoint (@vouchops/guard & backend SDK)
  fastify.get(
    '/v1/consent/check',
    { preHandler: [auth.requireAnyKey] },
    async (request, reply) => {
      const tenant = request.tenant!;
      const query = request.query as Record<string, string>;

      const rawId = query.raw_user_id || query.phone || query.email || query.userId;
      let userHash = query.user_hash || query.user_id_hash;

      if (!userHash && rawId) {
        userHash = transformUserIdentifier(tenant.salt, rawId);
      }

      const purposeId = query.purpose_id || query.purpose;

      if (!userHash || !purposeId) {
        return reply.status(400).send({
          error: 'MISSING_PARAMETERS',
          message: 'Both user_hash (or raw_user_id) and purpose_id are required.'
        });
      }

      // Tier 1: Check In-Memory / Upstash Redis Hot Cache (< 5ms)
      const cachedAction = await cache.getConsent(tenant.id, userHash, purposeId);
      if (cachedAction !== null) {
        return reply.header('x-vouch-cache', 'HIT').send({
          granted: cachedAction === 'GRANTED',
          action: cachedAction,
          purpose_id: purposeId,
          user_id_hash: userHash,
          cached: true
        });
      }

      // Tier 2: Cache Miss -> Query Append-Only Ledger
      const latest = await repository.getLatestConsent(tenant.id, userHash, purposeId);

      if (!latest) {
        return reply.header('x-vouch-cache', 'MISS').send({
          granted: false,
          action: null,
          purpose_id: purposeId,
          user_id_hash: userHash,
          cached: false
        });
      }

      // Populate hot cache for subsequent checks
      await cache.setConsent(tenant.id, userHash, purposeId, latest.action);

      return reply.header('x-vouch-cache', 'MISS').send({
        granted: latest.action === 'GRANTED',
        action: latest.action,
        purpose_id: purposeId,
        user_id_hash: userHash,
        notice_version: latest.notice_version,
        cached: false
      });
    }
  );
}
