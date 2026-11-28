import { test, describe } from 'node:test';
import * as assert from 'node:assert';
import { buildApp } from '../src/server.js';
import { VouchMemoryRepository } from '../src/db/repository.js';
import { generateTenantCredentials, transformUserIdentifier } from '../src/crypto/hash.js';

describe('Vouch 72-Hour Breach Orchestrator & RTBF Certificate Engine', () => {
  test('calculates live 72-hour DPBI countdown and 6-hour CERT-In alert SLA', async () => {
    const repo = new VouchMemoryRepository();
    const creds = generateTenantCredentials('breach-test');
    await repo.createTenant({
      name: 'Breach Test',
      slug: 'breach-test',
      salt: creds.salt,
      publishableKey: creds.publishableKey,
      secretKeyHash: creds.secretKeyHash
    });

    const app = buildApp({ repository: repo });

    const twoHoursAgo = new Date(Date.now() - 2 * 3600 * 1000).toISOString();

    const res = await app.inject({
      method: 'POST',
      url: '/v1/breach/countdown',
      headers: { 'x-secret-key': creds.secretKey },
      payload: {
        detected_at: twoHoursAgo,
        cert_in_applicable: true
      }
    });

    assert.strictEqual(res.statusCode, 200);
    const body = JSON.parse(res.body);
    // 72h - 2h = ~70h remaining
    assert.ok(body.dpbi_hours_remaining >= 69.5 && body.dpbi_hours_remaining <= 70.1);
    assert.strictEqual(body.dpbi_is_overdue, false);

    // 6h - 2h = ~4h remaining
    assert.ok(body.cert_in_hours_remaining >= 3.5 && body.cert_in_hours_remaining <= 4.1);
    assert.strictEqual(body.cert_in_is_overdue, false);
  });

  test('auto-drafts formal DPBI Breach Report (Form 1) under Section 8(6) & Rule 7', async () => {
    const repo = new VouchMemoryRepository();
    const creds = generateTenantCredentials('dpbi-report-app');
    await repo.createTenant({
      name: 'DPBI Report App',
      slug: 'dpbi-report-app',
      salt: creds.salt,
      publishableKey: creds.publishableKey,
      secretKeyHash: creds.secretKeyHash
    });

    const app = buildApp({ repository: repo });

    const res = await app.inject({
      method: 'POST',
      url: '/v1/breach/draft-report',
      headers: { 'x-secret-key': creds.secretKey },
      payload: {
        id: 'INC-2026-001',
        detected_at: new Date().toISOString(),
        category: 'UNAUTHORIZED_ACCESS',
        pii_types_affected: ['Indian Mobile Numbers (+91)', 'Email Addresses'],
        estimated_principals_affected: 1200,
        includes_minors: false,
        cert_in_applicable: true,
        remedial_actions_taken: ['Database connection credentials immediately rotated.']
      }
    });

    assert.strictEqual(res.statusCode, 200);
    const body = JSON.parse(res.body);
    assert.strictEqual(body.form_id, 'DPBI_FORM_1_INCIDENT_REPORT');
    assert.strictEqual(body.submission_deadline_hours, 72);
    assert.strictEqual(body.technical_mitigations_in_place.zero_pii_control_plane, true);
    assert.strictEqual(body.technical_mitigations_in_place.data_residency_confirmed, 'ap-south-1 (Mumbai, India)');
    assert.strictEqual(body.incident_summary.estimated_data_principals_affected, 1200);
  });

  test('generates multilingual user breach notifications in English, Hindi, Tamil, Telugu, and Bengali', async () => {
    const repo = new VouchMemoryRepository();
    const creds = generateTenantCredentials('alerts-app');
    await repo.createTenant({
      name: 'Alerts App',
      slug: 'alerts-app',
      salt: creds.salt,
      publishableKey: creds.publishableKey,
      secretKeyHash: creds.secretKeyHash
    });

    const app = buildApp({ repository: repo });

    const res = await app.inject({
      method: 'POST',
      url: '/v1/breach/user-alerts',
      headers: { 'x-secret-key': creds.secretKey },
      payload: {
        pii_categories: ['Phone Numbers', 'PAN Cards']
      }
    });

    assert.strictEqual(res.statusCode, 200);
    const body = JSON.parse(res.body);
    assert.ok(body.alerts.en);
    assert.ok(body.alerts.hi);
    assert.ok(body.alerts.ta);
    assert.ok(body.alerts.te);
    assert.ok(body.alerts.bn);
    assert.ok(body.alerts.hi.body.includes('डिजिटल व्यक्तिगत डेटा संरक्षण अधिनियम, 2023'));
  });

  test('dispatches RTBF webhooks and generates cryptographic Certificate of Erasure', async () => {
    const repo = new VouchMemoryRepository();
    const creds = generateTenantCredentials('cert-app');
    const tenant = await repo.createTenant({
      name: 'Cert App',
      slug: 'cert-app',
      salt: creds.salt,
      publishableKey: creds.publishableKey,
      secretKeyHash: creds.secretKeyHash
    });

    // Register a mock webhook
    await repo.createWebhook({
      tenant_id: tenant.id,
      url: 'mock://processor.internal/vouch-webhook',
      secret: 'whsec_sample_secret_key_123',
      event_types: ['rtbf.erasure_request'],
      is_active: true
    });

    const app = buildApp({ repository: repo });

    const userHash = transformUserIdentifier(tenant.salt, '+919988776655');

    // Create DSAR
    const dsar = await repo.createDSAR({
      tenantId: tenant.id,
      userIdHash: userHash,
      requestType: 'RTBF_ERASURE',
      verificationToken: 'valid_token'
    });

    // 1. Dispatch RTBF Fan-Out
    const fanOutRes = await app.inject({
      method: 'POST',
      url: '/v1/rtbf/fan-out',
      headers: { 'x-secret-key': creds.secretKey },
      payload: {
        dsar_id: dsar.id
      }
    });

    assert.strictEqual(fanOutRes.statusCode, 200);
    const fanOutBody = JSON.parse(fanOutRes.body);
    assert.strictEqual(fanOutBody.deliveredCount, 1);
    assert.strictEqual(fanOutBody.finalStatus, 'CERTIFIED');

    // 2. Fetch Certificate of Erasure
    const certRes = await app.inject({
      method: 'GET',
      url: `/v1/rtbf/certificate/${dsar.id}`,
      headers: { 'x-secret-key': creds.secretKey }
    });

    assert.strictEqual(certRes.statusCode, 200);
    const certBody = JSON.parse(certRes.body);
    assert.ok(certBody.certificate.certificate_id.startsWith('VOUCH-RTBF-'));
    assert.strictEqual(certBody.certificate.data_residency_region, 'ap-south-1 (Mumbai, India)');
    assert.strictEqual(certBody.certificate.data_principal.user_id_hash, userHash);
    assert.strictEqual(certBody.certificate.cryptographic_seal.hash.length, 64);
  });
});
