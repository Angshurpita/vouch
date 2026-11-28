import { FastifyInstance } from 'fastify';
import { IVouchRepository } from '../db/repository.js';
import { createAuthMiddleware } from '../middleware/auth.js';

export async function noticeRoutes(fastify: FastifyInstance, repository: IVouchRepository) {
  const auth = createAuthMiddleware(repository);

  // Client-facing endpoint: SDK fetches active compiled multilingual notice via Publishable Key
  fastify.get(
    '/v1/notice',
    { preHandler: [auth.requirePublishableKey] },
    async (request, reply) => {
      const tenant = request.tenant!;
      const notice = await repository.getActiveNotice(tenant.id);

      if (!notice) {
        return reply.status(404).send({
          error: 'NOTICE_NOT_FOUND',
          message: 'No active consent notice configured for this tenant. Please publish a notice via Vouch Dashboard.'
        });
      }

      return {
        tenant_id: tenant.id,
        tenant_slug: tenant.slug,
        tenant_name: tenant.name,
        notice: {
          id: notice.id,
          version: notice.version,
          title: notice.title,
          description: notice.description,
          purposes: notice.purposes,
          languages: notice.languages,
          is_active: notice.is_active
        },
        data_residency: 'ap-south-1 (Mumbai, India)',
        enforcement_deadline: '2027-05-13'
      };
    }
  );
}
