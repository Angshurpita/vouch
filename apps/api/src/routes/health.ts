import { FastifyInstance } from 'fastify';
import { CONFIG } from '../config.js';

export async function healthRoutes(fastify: FastifyInstance) {
  fastify.get('/', async () => {
    return {
      service: '@vouchops/api',
      name: 'Vouch (@vouchops) Zero-PII DPDP Control Plane API',
      status: 'online',
      version: '0.1.0',
      data_residency: CONFIG.DATA_RESIDENCY,
      enforcement_deadline: CONFIG.ENFORCEMENT_DEADLINE,
      endpoints: {
        health: '/health',
        notice: '/v1/notice',
        consent: '/v1/consent',
        ledger_verify: '/v1/ledger/verify'
      }
    };
  });

  fastify.get('/health', async () => {
    return {
      status: 'ok',
      region: process.env.VOUCH_DB_REGION || 'ap-northeast-1',
      timestamp: new Date().toISOString(),
      service: '@vouchops/api',
      version: '0.1.0',
      data_residency: CONFIG.DATA_RESIDENCY,
      enforcement_deadline: CONFIG.ENFORCEMENT_DEADLINE,
      statutory_framework: 'DPDP_ACT_2023_AND_DPDP_RULES_2025',
      zero_pii_control_plane: true
    };
  });
}
