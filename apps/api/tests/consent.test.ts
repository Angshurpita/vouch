import { test, describe } from 'node:test';
import * as assert from 'node:assert';
import { buildApp } from '../src/server.js';
import { VouchMemoryRepository } from '../src/db/repository.js';
import { generateTenantCredentials, transformUserIdentifier, GENESIS_HASH } from '../src/crypto/hash.js';

describe('Vouch Consent Ingestion & Sub-10ms Runtime Check Engine', () => {
  test('ingests consent with Zero-PII transformation and sub-10ms cached guard checks', async () => {
    const repo = new VouchMemoryRepository();
    const creds = generateTenantCredentials('d2c-brand');
    const tenant = await repo.createTenant({
      name: 'D2C Brand India',
      slug: 'd2c-brand',
      salt: creds.salt,
      publishableKey: creds.publishableKey,
      secretKeyHash: creds.secretKeyHash
    });

    const app = buildApp({ repository: repo });

    const rawUserPhone = '+919876543210';
    const expectedUserHash = transformUserIdentifier(tenant.salt, rawUserPhone);

    // 1. Submit Consent using Publishable Key and raw identifier (Zero-PII transformation)
    const grantRes = await app.inject({
      method: 'POST',
      url: '/v1/consent',
      headers: { 'x-publishable-key': creds.publishableKey },
      payload: {
        raw_user_id: rawUserPhone, // Should be scrubbed & transformed!
        purpose_id: 'marketing_sms',
        notice_version: '2026.11',
        action: 'GRANTED',
        language_code: 'hi'
      }
    });

    assert.strictEqual(grantRes.statusCode, 201);
    const grantBody = JSON.parse(grantRes.body);
    assert.strictEqual(grantBody.success, true);
    assert.strictEqual(grantBody.user_id_hash, expectedUserHash);
    assert.strictEqual(grantBody.action, 'GRANTED');
    assert.strictEqual(grantBody.previous_hash, GENESIS_HASH); // First record links to genesis
    assert.strictEqual(grantBody.record_hash.length, 64);

    // 2. Sub-10ms Consent Check using Cache (Warm lookup)
    const checkRes = await app.inject({
      method: 'GET',
      url: `/v1/consent/check?user_hash=${expectedUserHash}&purpose_id=marketing_sms`,
      headers: { 'x-secret-key': creds.secretKey }
    });

    assert.strictEqual(checkRes.statusCode, 200);
    assert.strictEqual(checkRes.headers['x-vouch-cache'], 'HIT');
    const checkBody = JSON.parse(checkRes.body);
    assert.strictEqual(checkBody.granted, true);
    assert.strictEqual(checkBody.action, 'GRANTED');
    assert.strictEqual(checkBody.cached, true);

    // 3. Append Second Record: User withdraws consent (1-click withdrawal)
    const withdrawRes = await app.inject({
      method: 'POST',
      url: '/v1/consent',
      headers: { 'x-publishable-key': creds.publishableKey },
      payload: {
        user_id_hash: expectedUserHash,
        purpose_id: 'marketing_sms',
        notice_version: '2026.11',
        action: 'WITHDRAWN',
        language_code: 'en'
      }
    });

    assert.strictEqual(withdrawRes.statusCode, 201);
    const withdrawBody = JSON.parse(withdrawRes.body);
    assert.strictEqual(withdrawBody.action, 'WITHDRAWN');
    // Previous hash of record 2 MUST equal record_hash of record 1!
    assert.strictEqual(withdrawBody.previous_hash, grantBody.record_hash);

    // 4. Verify Immediate Cache Invalidation
    const checkAfterWithdraw = await app.inject({
      method: 'GET',
      url: `/v1/consent/check?user_hash=${expectedUserHash}&purpose_id=marketing_sms`,
      headers: { 'x-secret-key': creds.secretKey }
    });

    assert.strictEqual(checkAfterWithdraw.statusCode, 200);
    const checkAfterBody = JSON.parse(checkAfterWithdraw.body);
    assert.strictEqual(checkAfterBody.granted, false);
    assert.strictEqual(checkAfterBody.action, 'WITHDRAWN');
  });
});
