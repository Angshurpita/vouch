import Fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import { IVouchRepository, VouchMemoryRepository } from './db/repository.js';
import { getVouchRepository } from './db/supabase.js';
import { ConsentCache, createConsentCache } from './cache/redis-cache.js';
import { healthRoutes } from './routes/health.js';
import { noticeRoutes } from './routes/notice.js';
import { consentRoutes } from './routes/consent.js';
import { dsarRoutes } from './routes/dsar.js';
import { ledgerRoutes } from './routes/ledger.js';
import { adminRoutes } from './routes/admin.js';
import { breachAndRtbfRoutes } from './routes/breach.js';

export interface BuildAppOptions {
  repository?: IVouchRepository;
  cache?: ConsentCache;
  logger?: boolean;
}

export function buildApp(options: BuildAppOptions = {}): FastifyInstance {
  const repository = options.repository || (process.env.NODE_ENV === 'test' && !process.env.FORCE_SUPABASE_TEST ? new VouchMemoryRepository() : getVouchRepository());
  const cache = options.cache || createConsentCache();

  const app = Fastify({
    logger: options.logger ?? false,
    trustProxy: true
  });

  // Security headers & CORS
  app.register(helmet, {
    contentSecurityPolicy: false // Allows embedding in iframe/modal if needed
  });

  app.register(cors, {
    origin: (origin, cb) => {
      // Allow requests with no origin (e.g. mobile apps, curl, server-to-server)
      if (!origin) return cb(null, true);

      const frontendUrl = process.env.FRONTEND_URL ? process.env.FRONTEND_URL.replace(/\/$/, '') : null;

      try {
        const url = new URL(origin);
        if (
          origin === 'http://localhost:3000' ||
          origin === 'http://localhost:3001' ||
          (frontendUrl && origin === frontendUrl) ||
          url.hostname.endsWith('.vercel.app') ||
          url.hostname === 'vercel.app'
        ) {
          return cb(null, true);
        }
      } catch {
        // Invalid origin URL format
      }

      // Allow in dev/test, otherwise reject
      if (process.env.NODE_ENV !== 'production') {
        return cb(null, true);
      }

      return cb(null, false);
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-publishable-key', 'x-secret-key', 'x-vouch-signature']
  });

  // Register all routes
  app.register(healthRoutes);
  app.register((instance, _opts, done) => {
    noticeRoutes(instance, repository);
    consentRoutes(instance, repository, cache);
    dsarRoutes(instance, repository, cache);
    ledgerRoutes(instance, repository);
    adminRoutes(instance, repository);
    breachAndRtbfRoutes(instance, repository);
    done();
  });

  return app;
}
