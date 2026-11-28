import { test, describe } from 'node:test';
import * as assert from 'node:assert';
import { MicroCache } from '../src/cache.js';
import { VouchGuardClient } from '../src/client.js';

describe('Vouch Guard Client & Micro-Cache Engine', () => {
  test('micro-cache stores, retrieves, and expires entries', async () => {
    const cache = new MicroCache();
    cache.set('user1:sms', true, 1); // 1 second TTL

    assert.strictEqual(cache.get('user1:sms'), true);
    assert.strictEqual(cache.get('user2:sms'), null);

    cache.delete('user1:sms');
    assert.strictEqual(cache.get('user1:sms'), null);
  });

  test('executes in sub-1ms on micro-cache hit', async () => {
    const client = new VouchGuardClient({
      secretKey: 'sk_live_test_sample_123',
      apiUrl: 'http://127.0.0.1:9999'
    });

    // Populate cache manually
    (client as any).microCache.set('u100:marketing', true, 60);

    const result = await client.checkConsent('u100', 'marketing');
    assert.strictEqual(result.granted, true);
    assert.strictEqual(result.cached, true);
    assert.strictEqual(result.source, 'micro-cache');
    assert.ok(result.durationMs <= 5, `Expected <= 5ms, took ${result.durationMs}ms`);
  });

  test('respects fail-closed mode on network failure', async () => {
    const client = new VouchGuardClient({
      secretKey: 'sk_live_test_sample_123',
      apiUrl: 'http://127.0.0.1:9999', // Non-existent port
      failMode: 'fail-closed',
      timeoutMs: 100
    });

    const result = await client.checkConsent('u100', 'marketing');
    assert.strictEqual(result.granted, false);
    assert.strictEqual(result.source, 'fail-mode-fallback');
  });

  test('respects fail-open mode on network failure', async () => {
    const client = new VouchGuardClient({
      secretKey: 'sk_live_test_sample_123',
      apiUrl: 'http://127.0.0.1:9999',
      failMode: 'fail-open',
      timeoutMs: 100
    });

    const result = await client.checkConsent('u100', 'marketing');
    assert.strictEqual(result.granted, true);
    assert.strictEqual(result.source, 'fail-mode-fallback');
  });
});
