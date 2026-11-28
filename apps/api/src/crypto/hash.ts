import * as crypto from 'node:crypto';
import { ConsentLedgerEntry } from '../types.js';

export const GENESIS_HASH = '0'.repeat(64);

/**
 * Transforms any raw user identifier (phone, email, UUID) into an opaque 64-character hex hash.
 * INVARIANT: Vouch servers must NEVER store or log the raw input.
 */
export function transformUserIdentifier(tenantSalt: string, rawUserId: string): string {
  if (!tenantSalt || tenantSalt.length < 16) {
    throw new Error('Tenant salt must be at least 16 characters for HMAC-SHA256');
  }
  return crypto
    .createHmac('sha256', tenantSalt)
    .update(rawUserId.trim().toLowerCase())
    .digest('hex');
}

/**
 * Computes the SHA-256 hash for an individual ledger record in the append-only hash chain.
 */
export function computeLedgerRecordHash(params: {
  previousHash: string;
  tenantId: string;
  userIdHash: string;
  purposeId: string;
  noticeVersion: string;
  action: string;
  createdAt: string;
}): string {
  const payload = [
    params.previousHash,
    params.tenantId,
    params.userIdHash,
    params.purposeId,
    params.noticeVersion,
    params.action,
    params.createdAt
  ].join(':');

  return crypto.createHash('sha256').update(payload).digest('hex');
}

/**
 * Cryptographically verifies an entire ledger hash chain to prove tamper-evidence under DPDP Sec 8(5).
 */
export function verifyLedgerChain(records: ConsentLedgerEntry[]): {
  valid: boolean;
  totalVerified: number;
  brokenAtIdx?: number;
  error?: string;
} {
  if (records.length === 0) {
    return { valid: true, totalVerified: 0 };
  }

  for (let i = 0; i < records.length; i++) {
    const current = records[i];

    // 1. Verify previous_hash link
    if (i === 0) {
      if (current.previous_hash !== GENESIS_HASH && current.previous_hash !== 'GENESIS' && current.previous_hash.length !== 64) {
        return {
          valid: false,
          totalVerified: i,
          brokenAtIdx: 0,
          error: `Genesis block has invalid previous_hash: ${current.previous_hash}`
        };
      }
    } else {
      const prev = records[i - 1];
      if (current.previous_hash !== prev.record_hash) {
        return {
          valid: false,
          totalVerified: i,
          brokenAtIdx: i,
          error: `Chain broken at index ${i}: previous_hash ${current.previous_hash} does not match prior record_hash ${prev.record_hash}`
        };
      }
    }

    // 2. Recompute and verify record_hash
    const expectedHash = computeLedgerRecordHash({
      previousHash: current.previous_hash,
      tenantId: current.tenant_id,
      userIdHash: current.user_id_hash,
      purposeId: current.purpose_id,
      noticeVersion: current.notice_version,
      action: current.action,
      createdAt: current.created_at
    });

    if (current.record_hash !== expectedHash) {
      return {
        valid: false,
        totalVerified: i,
        brokenAtIdx: i,
        error: `Tampering detected at index ${i}: record_hash ${current.record_hash} does not match computed ${expectedHash}`
      };
    }
  }

  return { valid: true, totalVerified: records.length };
}

export function hashSecretKey(secretKey: string): string {
  return crypto.createHash('sha256').update(secretKey).digest('hex');
}

export function generateTenantCredentials(slug: string): {
  publishableKey: string;
  secretKey: string;
  secretKeyHash: string;
  salt: string;
} {
  const randBytes = crypto.randomBytes(24).toString('hex');
  const salt = crypto.randomBytes(32).toString('hex');
  const publishableKey = `pk_live_${slug}_${randBytes.slice(0, 16)}`;
  const secretKey = `sk_live_${slug}_${randBytes}`;
  const secretKeyHash = hashSecretKey(secretKey);

  return {
    publishableKey,
    secretKey,
    secretKeyHash,
    salt
  };
}
