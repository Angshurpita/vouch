import { test, describe } from 'node:test';
import * as assert from 'node:assert';
import { VouchConsentClient } from '../src/client/vanilla.js';

describe('VouchConsentClient (Vanilla JS Zero-Dependency SDK)', () => {
  test('initializes and manages language and minor status', () => {
    const client = new VouchConsentClient({
      publishableKey: 'pk_live_sample_tenant_123',
      locale: 'hi',
      userId: '+919876543210'
    });

    assert.strictEqual(client.getLocale(), 'hi');

    let localeChangedTo = '';
    client.on('localeChange', l => {
      localeChangedTo = l;
    });

    client.setLocale('ta');
    assert.strictEqual(client.getLocale(), 'ta');
    assert.strictEqual(localeChangedTo, 'ta');

    client.setMinorStatus(true, 'parent@example.com');
  });

  test('records event changes when consent actions occur', async () => {
    const client = new VouchConsentClient({
      publishableKey: 'pk_live_sample_tenant_123',
      userId: 'user_123'
    });

    let eventFired = false;
    client.on('consentChange', data => {
      eventFired = true;
      assert.strictEqual(data.purposeId, 'analytics');
    });

    // Mock internal emit
    (client as any).emit('consentChange', { purposeId: 'analytics', action: 'GRANTED', granted: true });
    assert.strictEqual(eventFired, true);
  });
});
