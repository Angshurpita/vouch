import { FastifyRequest, FastifyReply } from 'fastify';
import { IVouchRepository } from '../db/repository.js';
import { hashSecretKey } from '../crypto/hash.js';
import { Tenant } from '../types.js';

declare module 'fastify' {
  interface FastifyRequest {
    tenant?: Tenant;
  }
}

export function createAuthMiddleware(repository: IVouchRepository) {
  return {
    async requirePublishableKey(request: FastifyRequest, reply: FastifyReply) {
      const headerVal =
        (request.headers['x-publishable-key'] as string) ||
        (request.headers.authorization && request.headers.authorization.startsWith('Bearer pk_')
          ? request.headers.authorization.slice(7)
          : null);

      if (!headerVal || !headerVal.startsWith('pk_live_')) {
        return reply.status(401).send({
          error: 'UNAUTHORIZED',
          message: 'Valid publishable key (pk_live_...) required in x-publishable-key or Authorization header.'
        });
      }

      const tenant = await repository.getTenantByPublishableKey(headerVal);
      if (!tenant) {
        return reply.status(401).send({
          error: 'UNAUTHORIZED',
          message: 'Invalid publishable key. Tenant not found.'
        });
      }

      request.tenant = tenant;
    },

    async requireSecretKey(request: FastifyRequest, reply: FastifyReply) {
      const headerVal =
        (request.headers['x-secret-key'] as string) ||
        (request.headers.authorization && request.headers.authorization.startsWith('Bearer sk_')
          ? request.headers.authorization.slice(7)
          : null);

      if (!headerVal || !headerVal.startsWith('sk_live_')) {
        return reply.status(401).send({
          error: 'UNAUTHORIZED',
          message: 'Valid secret key (sk_live_...) required in x-secret-key or Authorization header.'
        });
      }

      const keyHash = hashSecretKey(headerVal);
      const tenant = await repository.getTenantBySecretKeyHash(keyHash);
      if (!tenant) {
        return reply.status(401).send({
          error: 'UNAUTHORIZED',
          message: 'Invalid secret key.'
        });
      }

      request.tenant = tenant;
    },

    async requireAnyKey(request: FastifyRequest, reply: FastifyReply) {
      // Allows either publishable or secret key
      const pubHeader =
        (request.headers['x-publishable-key'] as string) ||
        (request.headers.authorization?.startsWith('Bearer pk_')
          ? request.headers.authorization.slice(7)
          : null);

      if (pubHeader && pubHeader.startsWith('pk_live_')) {
        const tenant = await repository.getTenantByPublishableKey(pubHeader);
        if (tenant) {
          request.tenant = tenant;
          return;
        }
      }

      const secHeader =
        (request.headers['x-secret-key'] as string) ||
        (request.headers.authorization?.startsWith('Bearer sk_')
          ? request.headers.authorization.slice(7)
          : null);

      if (secHeader && secHeader.startsWith('sk_live_')) {
        const hash = hashSecretKey(secHeader);
        const tenant = await repository.getTenantBySecretKeyHash(hash);
        if (tenant) {
          request.tenant = tenant;
          return;
        }
      }

      return reply.status(401).send({
        error: 'UNAUTHORIZED',
        message: 'Valid publishable key or secret key required.'
      });
    }
  };
}
