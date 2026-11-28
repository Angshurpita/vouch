import { test, describe } from 'node:test';
import * as assert from 'node:assert';
import { VouchMemoryRepository } from '../src/db/repository.js';
import { buildApp } from '../src/server.js';
import { generateTenantCredentials, verifyLedgerChain, GENESIS_HASH } from '../src/crypto/hash.js';

describe('Vouch Immutable Append-Only Ledger & Hash-Chain Verification', () => {
  test('creates multi-block hash chain and verifies audit integrity', async () => {
    const repo = new VouchMemoryRepository();
    const creds = generateTenantCredentials('healthtech-app');
    const tenant = await repo.createTenant({
      name: 'HealthTech App',
      slug: 'healthtech-app',
      salt: creds.salt,
      publishableKey: creds.publishableKey,
      secretKeyHash: creds.secretKeyHash
    });

    // Append 5 sequential records
    const r1 = await repo.appendConsent({
      tenantId: tenant.id,
      userIdHash: 'a'.repeat(64),
      purposeId: 'teleconsultation',
      noticeVersion: 'v1.0',
      action: 'GRANTED'
    });

    const r2 = await repo.appendConsent({
      tenantId: tenant.id,
      userIdHash: 'b'.repeat(64),
      purposeId: 'prescription_sms',
      noticeVersion: 'v1.0',
      action: 'GRANTED'
    });

    const r3 = await repo.appendConsent({
      tenantId: tenant.id,
      userIdHash: 'a'.repeat(64),
      purposeId: 'teleconsultation',
      noticeVersion: 'v1.0',
      action: 'WITHDRAWN'
    });

    // Test hash links
    assert.strictEqual(r1.previous_hash, GENESIS_HASH);
    assert.strictEqual(r2.previous_hash, r1.record_hash);
    assert.strictEqual(r3.previous_hash, r2.record_hash);

    const records = await repo.getLedgerEntries(tenant.id);
    assert.strictEqual(records.length, 3);

    // Cryptographic verification of intact chain
    const verification = verifyLedgerChain(records);
    assert.strictEqual(verification.valid, true);
    assert.strictEqual(verification.totalVerified, 3);

    // Verification via API endpoint
    const app = buildApp({ repository: repo });
    const res = await app.inject({
      method: 'GET',
      url: '/v1/ledger/verify',
      headers: { 'x-secret-key': creds.secretKey }
    });

    assert.strictEqual(res.statusCode, 200);
    const body = JSON.parse(res.body);
    assert.strictEqual(body.audit_status, 'TAMPER_FREE');
    assert.strictEqual(body.valid, true);
    assert.strictEqual(body.total_records_verified, 3);
  });

  test('detects tampered audit record in ledger chain', async () => {
    const repo = new VouchMemoryRepository();
    const creds = generateTenantCredentials('tamper-test');
    const tenant = await repo.createTenant({
      name: 'Tamper Test',
      slug: 'tamper-test',
      salt: creds.salt,
      publishableKey: creds.publishableKey,
      secretKeyHash: creds.secretKeyHash
    });

    await repo.appendConsent({
      tenantId: tenant.id,
      userIdHash: '1'.repeat(64),
      purposeId: 'analytics',
      noticeVersion: 'v1',
      action: 'GRANTED'
    });

    await repo.appendConsent({
      tenantId: tenant.id,
      userIdHash: '2'.repeat(64),
      purposeId: 'analytics',
      noticeVersion: 'v1',
      action: 'GRANTED'
    });

    const records = await repo.getLedgerEntries(tenant.id);
    assert.strictEqual(records.length, 2);

    // Simulate an unauthorized mutation attack on record 1 (e.g. malicious DB admin altering action)
    const tamperedRecords = JSON.parse(JSON.stringify(records));
    tamperedRecords[0].action = 'WITHDRAWN'; // Unauthorized tamper

    const tamperedVerification = verifyLedgerChain(tamperedRecords);
    assert.strictEqual(tamperedVerification.valid, false);
    assert.strictEqual(tamperedVerification.brokenAtIdx, 0);
    assert.ok(tamperedVerification.error?.includes('Tampering detected'));
  });
});
