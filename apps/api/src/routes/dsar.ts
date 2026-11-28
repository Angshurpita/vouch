import { FastifyInstance } from 'fastify';
import * as crypto from 'node:crypto';
import { z } from 'zod';
import { IVouchRepository } from '../db/repository.js';
import { ConsentCache } from '../cache/redis-cache.js';
import { createAuthMiddleware } from '../middleware/auth.js';
import { sanitizeZeroPiiBody } from '../middleware/zero-pii-guard.js';

const RTBFRequestSchema = z.object({
  user_id_hash: z.string().length(64, 'user_id_hash must be a 64-character hex string')
});

const VerifyDSARSchema = z.object({
  dsar_id: z.string().uuid(),
  token: z.string().min(1)
});

export async function dsarRoutes(
  fastify: FastifyInstance,
  repository: IVouchRepository,
  cache: ConsentCache
) {
  const auth = createAuthMiddleware(repository);

  // 1. Initiate Right to be Forgotten (RTBF) Request (from <PrivacyCenter/>)
  const handleRtbfInitiate = async (request: any, reply: any) => {
    const tenant = request.tenant!;

    const parsed = RTBFRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'INVALID_REQUEST', details: parsed.error.errors });
    }

    const { user_id_hash } = parsed.data;

    // Check if user has active statutory legal holds (e.g., GST Act 8yr or PMLA 5yr)
    const holds = await repository.getLegalHolds(tenant.id, user_id_hash);
    const legalHoldApplied = holds.length > 0;

    // Generate verification token (OTP / secure link)
    const verificationToken = crypto.randomBytes(24).toString('hex');
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpHash = crypto.createHash('sha256').update(otp).digest('hex');

    const dsar = await repository.createDSAR({
      tenantId: tenant.id,
      userIdHash: user_id_hash,
      requestType: 'RTBF_ERASURE',
      otpHash,
      verificationToken
    });

    if (legalHoldApplied) {
      await repository.updateDSARStatus(dsar.id, 'REQUESTED', {
        legal_hold_applied: true,
        legal_hold_details: {
          holds: holds.map(h => ({
            statute: h.statute,
            reference: h.statutory_reference,
            reason: h.reason,
            anonymized_fields: h.anonymized_fields,
            expires_at: h.expires_at
          }))
        }
      });
    }

    return reply.status(202).send({
      success: true,
      dsar_id: dsar.id,
      status: dsar.status,
      verification_token: verificationToken,
      statutory_deadline: dsar.statutory_deadline,
      legal_hold_applied: legalHoldApplied,
      message: 'RTBF request initiated. Awaiting OTP / token verification.'
    });
  };

  fastify.post('/v1/dsar/rtbf', { preHandler: [auth.requireAnyKey, sanitizeZeroPiiBody] }, handleRtbfInitiate);
  fastify.post('/v1/rtbf', { preHandler: [auth.requireAnyKey, sanitizeZeroPiiBody] }, handleRtbfInitiate);

  // 2. Verify OTP / Token & Advance RTBF State Machine
  fastify.post(
    '/v1/dsar/verify',
    { preHandler: [auth.requireAnyKey] },
    async (request, reply) => {
      const tenant = request.tenant!;

      const parsed = VerifyDSARSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.status(400).send({ error: 'INVALID_REQUEST', details: parsed.error.errors });
      }

      const { dsar_id, token } = parsed.data;
      const dsar = await repository.getDSAR(dsar_id);

      if (!dsar || dsar.tenant_id !== tenant.id) {
        return reply.status(404).send({ error: 'DSAR_NOT_FOUND', message: 'DSAR request not found.' });
      }

      if (dsar.verification_token !== token) {
        return reply.status(401).send({ error: 'INVALID_TOKEN', message: 'Verification token is invalid.' });
      }

      // Automatically withdraw all active consents in the ledger
      await repository.appendConsent({
        tenantId: tenant.id,
        userIdHash: dsar.user_id_hash,
        purposeId: 'all_purposes_rtbf_erasure',
        noticeVersion: 'rtbf_withdrawal',
        action: 'WITHDRAWN'
      });

      // Invalidate hot cache for this user
      await cache.invalidateConsent(tenant.id, dsar.user_id_hash);

      // Advance state machine
      const nextStatus = dsar.legal_hold_applied ? 'LEGAL_HOLD_CHECK' : 'DISPATCHING_WEBHOOKS';
      const updated = await repository.updateDSARStatus(dsar.id, nextStatus);

      return {
        success: true,
        dsar_id: dsar.id,
        status: updated?.status,
        legal_hold_applied: dsar.legal_hold_applied,
        message: dsar.legal_hold_applied
          ? 'Identity verified. Statutory legal hold active; non-exempt fields queued for erasure.'
          : 'Identity verified. RTBF erasure webhooks dispatched to processors.'
      };
    }
  );

  // 3. Check DSAR Status & Retrieve Erasure Proof
  fastify.get(
    '/v1/dsar/status/:id',
    { preHandler: [auth.requireAnyKey] },
    async (request, reply) => {
      const tenant = request.tenant!;
      const params = request.params as { id: string };

      const dsar = await repository.getDSAR(params.id);
      if (!dsar || dsar.tenant_id !== tenant.id) {
        return reply.status(404).send({ error: 'NOT_FOUND', message: 'DSAR request not found.' });
      }

      return {
        dsar_id: dsar.id,
        user_id_hash: dsar.user_id_hash,
        request_type: dsar.request_type,
        status: dsar.status,
        statutory_deadline: dsar.statutory_deadline,
        legal_hold_applied: dsar.legal_hold_applied,
        legal_hold_details: dsar.legal_hold_details,
        certificate_id: dsar.certificate_id,
        created_at: dsar.created_at,
        certified_at: dsar.certified_at
      };
    }
  );
}
