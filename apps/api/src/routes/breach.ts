import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { IVouchRepository } from '../db/repository.js';
import { createAuthMiddleware } from '../middleware/auth.js';
import { RTBFWebhookDispatcher } from '../rtbf/webhook-dispatcher.js';
import { generateCertificateOfErasure } from '../rtbf/certificate-generator.js';
import { BreachOrchestrator, BreachIncident } from '../breach/breach-orchestrator.js';

const FanOutSchema = z.object({
  dsar_id: z.string().uuid()
});

const BreachCountdownSchema = z.object({
  detected_at: z.string().datetime(),
  cert_in_applicable: z.boolean().optional().default(false)
});

const BreachDraftSchema = z.object({
  id: z.string(),
  detected_at: z.string(),
  category: z.enum(['SECURITY_VULNERABILITY', 'UNAUTHORIZED_ACCESS', 'ACCIDENTAL_DISCLOSURE', 'RANSOMWARE']),
  pii_types_affected: z.array(z.string()),
  estimated_principals_affected: z.number().int().positive(),
  includes_minors: z.boolean().default(false),
  cert_in_applicable: z.boolean().default(false),
  remedial_actions_taken: z.array(z.string()).default([])
});

export async function breachAndRtbfRoutes(fastify: FastifyInstance, repository: IVouchRepository) {
  const auth = createAuthMiddleware(repository);
  const dispatcher = new RTBFWebhookDispatcher(repository);

  // 1. Trigger RTBF Webhook Fan-Out across processors
  fastify.post(
    '/v1/rtbf/fan-out',
    { preHandler: [auth.requireSecretKey] },
    async (request, reply) => {
      const tenant = request.tenant!;
      const parsed = FanOutSchema.safeParse(request.body);

      if (!parsed.success) {
        return reply.status(400).send({ error: 'INVALID_REQUEST', details: parsed.error.errors });
      }

      const dsar = await repository.getDSAR(parsed.data.dsar_id);
      if (!dsar || dsar.tenant_id !== tenant.id) {
        return reply.status(404).send({ error: 'NOT_FOUND', message: 'DSAR request not found' });
      }

      const webhooks = await repository.getWebhooks(tenant.id);
      const summary = await dispatcher.dispatchErasureFanOut(dsar, webhooks);

      await repository.updateDSARStatus(dsar.id, summary.finalStatus === 'CERTIFIED' ? 'CERTIFIED' : 'LEGAL_HOLD_CHECK');

      return reply.send(summary);
    }
  );

  // 2. Retrieve Certified Certificate of Erasure
  fastify.get(
    '/v1/rtbf/certificate/:dsarId',
    { preHandler: [auth.requireAnyKey] },
    async (request, reply) => {
      const tenant = request.tenant!;
      const params = request.params as { dsarId: string };

      const dsar = await repository.getDSAR(params.dsarId);
      if (!dsar || dsar.tenant_id !== tenant.id) {
        return reply.status(404).send({ error: 'NOT_FOUND', message: 'DSAR request not found' });
      }

      const legalHolds = await repository.getLegalHolds(tenant.id, dsar.user_id_hash);
      const { certificate, htmlDocument } = generateCertificateOfErasure({
        dsar,
        tenant,
        legalHolds,
        endpointsNotified: 3
      });

      // If client requests HTML format, return rendered certificate
      if (request.headers.accept?.includes('text/html')) {
        return reply.type('text/html').send(htmlDocument);
      }

      return reply.send({
        certificate,
        html_preview_url: `/v1/rtbf/certificate/${params.dsarId}?format=html`
      });
    }
  );

  // 3. Live 72-Hour DPBI & 6-Hour CERT-In Countdown
  const handleCountdown = async (request: any, reply: any) => {
    const parsed = BreachCountdownSchema.safeParse(request.body || {});
    const detectedAt = parsed.success ? parsed.data.detected_at : (request.body?.detected_at || new Date().toISOString());
    const certInApplicable = parsed.success ? (parsed.data.cert_in_applicable ?? false) : (request.body?.cert_in_applicable ?? false);

    const countdown = BreachOrchestrator.calculateCountdown(
      detectedAt,
      certInApplicable
    );

    return reply.send(countdown);
  };

  fastify.post('/v1/breach/countdown', { preHandler: [auth.requireSecretKey] }, handleCountdown);
  fastify.post('/v1/breach', { preHandler: [auth.requireSecretKey] }, handleCountdown);
  fastify.get('/v1/breach/countdown', { preHandler: [auth.requireSecretKey] }, handleCountdown);
  fastify.get('/v1/breach', { preHandler: [auth.requireSecretKey] }, handleCountdown);

  // 4. Auto-Draft Formal DPBI Breach Report
  fastify.post(
    '/v1/breach/draft-report',
    { preHandler: [auth.requireSecretKey] },
    async (request, reply) => {
      const tenant = request.tenant!;
      const parsed = BreachDraftSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.status(400).send({ error: 'INVALID_REQUEST', details: parsed.error.errors });
      }

      const incident: BreachIncident = {
        ...parsed.data,
        tenant_id: tenant.id
      };

      const report = BreachOrchestrator.generateDPBIReport(incident, tenant.name);
      return reply.send(report);
    }
  );

  // 5. Generate Multilingual Customer Breach Alerts
  fastify.post(
    '/v1/breach/user-alerts',
    { preHandler: [auth.requireSecretKey] },
    async (request, reply) => {
      const tenant = request.tenant!;
      const body = request.body as any;
      const categories: string[] = body.pii_categories || ['Phone Numbers', 'Email Addresses'];

      const alerts = BreachOrchestrator.generateMultilingualAlerts(tenant.name, categories);
      return reply.send({
        tenant_name: tenant.name,
        alerts
      });
    }
  );
}
