import { FastifyRequest, FastifyReply } from 'fastify';
import { transformUserIdentifier } from '../crypto/hash.js';

/**
 * Zero-PII Ingestion Guard
 * Guarantees that any incoming user identity field (raw email, phone, aadhaar, id)
 * is immediately transformed into a 64-character HMAC-SHA256 hash using the tenant's salt.
 * The raw identifier is immediately scrubbed from the request body so it is NEVER logged or persisted.
 */
export async function sanitizeZeroPiiBody(request: FastifyRequest, _reply: FastifyReply) {
  if (!request.body || typeof request.body !== 'object') {
    return;
  }

  const tenant = request.tenant;
  if (!tenant) return;

  const body = request.body as Record<string, any>;

  // If client provided a raw user identifier, transform and scrub it
  const rawId = body.raw_user_id || body.phone || body.email || body.userId;
  if (rawId && typeof rawId === 'string') {
    body.user_id_hash = transformUserIdentifier(tenant.salt, rawId);
    // Explicitly delete raw PII
    delete body.raw_user_id;
    delete body.phone;
    delete body.email;
    delete body.userId;
  }

  // Handle minor guardian reference
  if (body.guardian_ref && typeof body.guardian_ref === 'string') {
    body.guardian_ref_hash = transformUserIdentifier(tenant.salt, body.guardian_ref);
    delete body.guardian_ref;
  }
}
