import { FastifyInstance } from 'fastify';
import { IVouchRepository } from '../db/repository.js';
import { createAuthMiddleware } from '../middleware/auth.js';
import { verifyLedgerChain, GENESIS_HASH } from '../crypto/hash.js';

export async function ledgerRoutes(fastify: FastifyInstance, repository: IVouchRepository) {
  const auth = createAuthMiddleware(repository);

  // Cryptographically Verify Tenant Audit Ledger Hash Chain (Audit proof under DPDP Sec 8(5))
  const handleVerify = async (request: any) => {
    const tenant = request.tenant!;
    const records = await repository.getLedgerEntries(tenant.id);

    const verification = verifyLedgerChain(records);

    return {
      tenant_id: tenant.id,
      tenant_slug: tenant.slug,
      audit_status: verification.valid ? 'TAMPER_FREE' : 'INTEGRITY_VIOLATION',
      valid: verification.valid,
      total_records_verified: verification.totalVerified,
      broken_at_index: verification.brokenAtIdx,
      error: verification.error,
      genesis_hash: GENESIS_HASH,
      latest_record_hash: records.length > 0 ? records[records.length - 1].record_hash : null,
      data_residency: 'ap-south-1 (Mumbai, India)',
      audited_at: new Date().toISOString()
    };
  };

  fastify.get('/v1/ledger/verify', { preHandler: [auth.requireSecretKey] }, handleVerify);
  fastify.get('/v1/consent/verify-chain', { preHandler: [auth.requireSecretKey] }, handleVerify);

  // Retrieve raw ledger records for statutory audit export
  fastify.get(
    '/v1/ledger/records',
    { preHandler: [auth.requireSecretKey] },
    async (request) => {
      const tenant = request.tenant!;
      const records = await repository.getLedgerEntries(tenant.id);

      return {
        tenant_id: tenant.id,
        count: records.length,
        records: records.map(r => ({
          id: r.id,
          user_id_hash: r.user_id_hash,
          purpose_id: r.purpose_id,
          notice_version: r.notice_version,
          action: r.action,
          previous_hash: r.previous_hash,
          record_hash: r.record_hash,
          is_minor: r.is_minor,
          created_at: r.created_at
        }))
      };
    }
  );
}
