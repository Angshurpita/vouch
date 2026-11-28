import { test, describe } from 'node:test';
import * as assert from 'node:assert';
import { VouchMemoryRepository } from '../src/db/repository.js';
import { buildApp } from '../src/server.js';
import { generateTenantCredentials, transformUserIdentifier } from '../src/crypto/hash.js';

describe('Vouch Right to be Forgotten (RTBF) & Statutory Legal Hold Engine', () => {
  test('processes RTBF erasure workflow and enforces statutory GST Legal Hold', async () => {
    const repo = new VouchMemoryRepository();
    const creds = generateTenantCredentials('fintech-rtbf');
    const tenant = await repo.createTenant({
      name: 'FinTech RTBF',
      slug: 'fintech-rtbf',
      salt: creds.salt,
      publishableKey: creds.publishableKey,
      secretKeyHash: creds.secretKeyHash
    });

    const app = buildApp({ repository: repo });

    const rawUserId = 'user_gst_taxpayer_99';
    const userHash = transformUserIdentifier(tenant.salt, rawUserId);

    // 1. Register a Statutory Legal Hold under Central GST Act 2017 (8 years)
    const holdRes = await app.inject({
      method: 'POST',
      url: '/v1/admin/legal-holds',
      headers: { 'x-secret-key': creds.secretKey },
      payload: {
        user_id_hash: userHash,
        statute: 'GST_ACT_8YR',
        statutory_reference: 'Central Goods and Services Tax Act, 2017 - Section 36',
        reason: 'Statutory mandate to preserve B2B tax invoice and GST ledger records for 72 months (8 years).',
        anonymized_fields: ['name', 'phone', 'device_id'],
        retention_years: 8
      }
    });

    assert.strictEqual(holdRes.statusCode, 201);

    // 2. User clicks "Delete My Data" -> Initiates RTBF request
    const rtbfRes = await app.inject({
      method: 'POST',
      url: '/v1/dsar/rtbf',
      headers: { 'x-publishable-key': creds.publishableKey },
      payload: {
        raw_user_id: rawUserId
      }
    });

    assert.strictEqual(rtbfRes.statusCode, 202);
    const rtbfBody = JSON.parse(rtbfRes.body);
    assert.strictEqual(rtbfBody.success, true);
    assert.strictEqual(rtbfBody.status, 'REQUESTED');
    assert.strictEqual(rtbfBody.legal_hold_applied, true); // Legal hold recognized!
    assert.ok(rtbfBody.verification_token);

    // 3. User enters OTP / verifies identity
    const verifyRes = await app.inject({
      method: 'POST',
      url: '/v1/dsar/verify',
      headers: { 'x-publishable-key': creds.publishableKey },
      payload: {
        dsar_id: rtbfBody.dsar_id,
        token: rtbfBody.verification_token
      }
    });

    assert.strictEqual(verifyRes.statusCode, 200);
    const verifyBody = JSON.parse(verifyRes.body);
    assert.strictEqual(verifyBody.success, true);
    // Advances to LEGAL_HOLD_CHECK because GST legal hold is active
    assert.strictEqual(verifyBody.status, 'LEGAL_HOLD_CHECK');

    // 4. Retrieve DSAR Status
    const statusRes = await app.inject({
      method: 'GET',
      url: `/v1/dsar/status/${rtbfBody.dsar_id}`,
      headers: { 'x-secret-key': creds.secretKey }
    });

    assert.strictEqual(statusRes.statusCode, 200);
    const statusBody = JSON.parse(statusRes.body);
    assert.strictEqual(statusBody.legal_hold_applied, true);
    assert.strictEqual(statusBody.status, 'LEGAL_HOLD_CHECK');
    assert.ok(statusBody.statutory_deadline);
  });
});
