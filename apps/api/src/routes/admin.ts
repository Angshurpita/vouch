import { FastifyInstance } from 'fastify';
import * as crypto from 'node:crypto';
import { z } from 'zod';
import { IVouchRepository } from '../db/repository.js';
import { createAuthMiddleware } from '../middleware/auth.js';
import { generateTenantCredentials } from '../crypto/hash.js';
import { sanitizeZeroPiiBody } from '../middleware/zero-pii-guard.js';

const CreateTenantSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/)
});

const CreateNoticeSchema = z.object({
  version: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  purposes: z.array(z.object({
    id: z.string(),
    name: z.string(),
    description: z.record(z.string()),
    legal_basis: z.enum(['CONSENT', 'LEGITIMATE_USE', 'LEGAL_OBLIGATION']),
    retention_days: z.number().int().positive()
  })),
  languages: z.array(z.string()).optional().default(['en', 'hi'])
});

const CreateLegalHoldSchema = z.object({
  user_id_hash: z.string().length(64),
  statute: z.string().min(1),
  statutory_reference: z.string().min(1),
  reason: z.string().min(1),
  anonymized_fields: z.array(z.string()),
  retention_years: z.number().int().positive().default(8)
});

const CreateWebhookSchema = z.object({
  url: z.string().url(),
  event_types: z.array(z.string()).optional().default(['rtbf.requested', 'consent.withdrawn'])
});

export async function adminRoutes(fastify: FastifyInstance, repository: IVouchRepository) {
  const auth = createAuthMiddleware(repository);

  // 1. Provision a New Tenant
  fastify.post('/v1/admin/tenants', async (request, reply) => {
    const parsed = CreateTenantSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'INVALID_REQUEST', details: parsed.error.errors });
    }

    const { name, slug } = parsed.data;
    const creds = generateTenantCredentials(slug);

    const tenant = await repository.createTenant({
      name,
      slug,
      salt: creds.salt,
      publishableKey: creds.publishableKey,
      secretKeyHash: creds.secretKeyHash
    });

    return reply.status(201).send({
      id: tenant.id,
      name: tenant.name,
      slug: tenant.slug,
      publishable_key: creds.publishableKey,
      secret_key: creds.secretKey, // Shown ONLY ONCE upon creation!
      salt: creds.salt,
      data_residency: tenant.data_residency,
      created_at: tenant.created_at
    });
  });

  // 2. Publish a Notice (Scoped to Secret Key)
  fastify.post(
    '/v1/admin/notices',
    { preHandler: [auth.requireSecretKey] },
    async (request, reply) => {
      const tenant = request.tenant!;
      const parsed = CreateNoticeSchema.safeParse(request.body);

      if (!parsed.success) {
        return reply.status(400).send({ error: 'INVALID_REQUEST', details: parsed.error.errors });
      }

      const notice = await repository.createNotice({
        tenant_id: tenant.id,
        version: parsed.data.version,
        title: parsed.data.title,
        description: parsed.data.description,
        purposes: parsed.data.purposes,
        languages: parsed.data.languages,
        is_active: true
      });

      return reply.status(201).send(notice);
    }
  );

  // 3. Register Statutory Legal Hold (e.g. GST Act 8yr or PMLA 5yr)
  fastify.post(
    '/v1/admin/legal-holds',
    { preHandler: [auth.requireSecretKey, sanitizeZeroPiiBody] },
    async (request, reply) => {
      const tenant = request.tenant!;
      const parsed = CreateLegalHoldSchema.safeParse(request.body);

      if (!parsed.success) {
        return reply.status(400).send({ error: 'INVALID_REQUEST', details: parsed.error.errors });
      }

      const { user_id_hash, statute, statutory_reference, reason, anonymized_fields, retention_years } = parsed.data;
      const expiresAt = new Date(Date.now() + retention_years * 365 * 86400 * 1000).toISOString();

      const hold = await repository.createLegalHold({
        tenant_id: tenant.id,
        user_id_hash,
        statute,
        statutory_reference,
        reason,
        anonymized_fields,
        expires_at: expiresAt
      });

      return reply.status(201).send(hold);
    }
  );

  // 4. Register RTBF Webhook
  fastify.post(
    '/v1/admin/webhooks',
    { preHandler: [auth.requireSecretKey] },
    async (request, reply) => {
      const tenant = request.tenant!;
      const parsed = CreateWebhookSchema.safeParse(request.body);

      if (!parsed.success) {
        return reply.status(400).send({ error: 'INVALID_REQUEST', details: parsed.error.errors });
      }

      const secret = crypto.randomBytes(32).toString('hex');
      const webhook = await repository.createWebhook({
        tenant_id: tenant.id,
        url: parsed.data.url,
        secret,
        event_types: parsed.data.event_types,
        is_active: true
      });

      return reply.status(201).send({
        id: webhook.id,
        url: webhook.url,
        secret: webhook.secret,
        event_types: webhook.event_types,
        is_active: webhook.is_active,
        created_at: webhook.created_at
      });
    }
  );
}
