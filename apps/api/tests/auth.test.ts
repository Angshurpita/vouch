import { test, describe } from 'node:test';
import * as assert from 'node:assert';
import { buildApp } from '../src/server.js';
import { VouchMemoryRepository } from '../src/db/repository.js';
import { generateTenantCredentials } from '../src/crypto/hash.js';

describe('Vouch Scoped Auth Separation (Publishable vs Secret Keys)', () => {
  test('enforces strict boundary between pk_live_... and sk_live_...', async () => {
    const repo = new VouchMemoryRepository();
    const creds = generateTenantCredentials('acme-fintech');
    const tenant = await repo.createTenant({
      name: 'Acme FinTech',
      slug: 'acme-fintech',
      salt: creds.salt,
      publishableKey: creds.publishableKey,
      secretKeyHash: creds.secretKeyHash
    });

    await repo.createNotice({
      tenant_id: tenant.id,
      version: '2026.11',
      title: 'Acme DPDP Consent Notice',
      purposes: [
        {
          id: 'marketing_sms',
          name: 'Marketing SMS',
          description: { en: 'Promotional SMS', hi: 'प्रचार एसएमएस' },
          legal_basis: 'CONSENT',
          retention_days: 365
        }
      ],
      languages: ['en', 'hi'],
      is_active: true
    });

    const app = buildApp({ repository: repo });

    // 1. GET /v1/notice with Publishable Key -> 200 OK
    const pubRes = await app.inject({
      method: 'GET',
      url: '/v1/notice',
      headers: { 'x-publishable-key': creds.publishableKey }
    });
    assert.strictEqual(pubRes.statusCode, 200);
    const pubBody = JSON.parse(pubRes.body);
    assert.strictEqual(pubBody.tenant_slug, 'acme-fintech');
    assert.strictEqual(pubBody.notice.version, '2026.11');

    // 2. GET /v1/notice with Secret Key -> 401 UNAUTHORIZED (Publishable key strictly required)
    const skOnPubRes = await app.inject({
      method: 'GET',
      url: '/v1/notice',
      headers: { 'x-publishable-key': creds.secretKey }
    });
    assert.strictEqual(skOnPubRes.statusCode, 401);

    // 3. GET /v1/ledger/verify with Secret Key -> 200 OK
    const secRes = await app.inject({
      method: 'GET',
      url: '/v1/ledger/verify',
      headers: { 'x-secret-key': creds.secretKey }
    });
    assert.strictEqual(secRes.statusCode, 200);
    const secBody = JSON.parse(secRes.body);
    assert.strictEqual(secBody.audit_status, 'TAMPER_FREE');

    // 4. GET /v1/ledger/verify with Publishable Key -> 401 UNAUTHORIZED (Secret key strictly required)
    const pubOnSecRes = await app.inject({
      method: 'GET',
      url: '/v1/ledger/verify',
      headers: { 'x-secret-key': creds.publishableKey }
    });
    assert.strictEqual(pubOnSecRes.statusCode, 401);

    // 5. Unauthenticated request -> 401
    const unauthRes = await app.inject({
      method: 'GET',
      url: '/v1/notice'
    });
    assert.strictEqual(unauthRes.statusCode, 401);
  });
});
