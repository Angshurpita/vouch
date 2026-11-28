import { test, describe } from 'node:test';
import * as assert from 'node:assert';
import { buildApp } from '../src/server.js';

describe('Vouch API Health & Data Residency (ap-south-1 Mumbai)', () => {
  test('GET /health returns Mumbai residency and DPDP compliance framework', async () => {
    const app = buildApp();
    const res = await app.inject({
      method: 'GET',
      url: '/health'
    });

    assert.strictEqual(res.statusCode, 200);
    const body = JSON.parse(res.body);
    assert.strictEqual(body.status, 'ok');
    assert.strictEqual(body.data_residency, 'ap-south-1 (Mumbai, India)');
    assert.strictEqual(body.enforcement_deadline, '2027-05-13');
    assert.strictEqual(body.zero_pii_control_plane, true);
    assert.strictEqual(body.statutory_framework, 'DPDP_ACT_2023_AND_DPDP_RULES_2025');
  });
});
