import { test, describe } from 'node:test';
import * as assert from 'node:assert';
import { requireConsent, configureVouchGuard, defaultUserIdExtractor } from '../src/express.js';

describe('Vouch Express Runtime Guard Middleware', () => {
  test('extracts user identifier correctly from headers, body, or user object', () => {
    // 1. From req.user
    const req1: any = { user: { id: 'usr_abc_123' }, headers: {} };
    assert.strictEqual(defaultUserIdExtractor(req1), 'usr_abc_123');

    // 2. From x-user-id header
    const req2: any = { headers: { 'x-user-id': 'usr_header_456' } };
    assert.strictEqual(defaultUserIdExtractor(req2), 'usr_header_456');

    // 3. From body
    const req3: any = { headers: {}, body: { phone: '+919876543210' } };
    assert.strictEqual(defaultUserIdExtractor(req3), '+919876543210');
  });

  test('allows request when consent is active and blocks with 403 when missing', async () => {
    const guardClient = configureVouchGuard({
      secretKey: 'sk_live_sample_express_test_123',
      apiUrl: 'http://127.0.0.1:9999',
      failMode: 'fail-closed'
    });

    // Populate mock consent in client cache: user_allowed has consent, user_denied does not
    (guardClient as any).microCache.set('user_allowed:marketing_sms', true, 60);
    (guardClient as any).microCache.set('user_denied:marketing_sms', false, 60);

    const middleware = requireConsent('marketing_sms');

    // 1. Test Allowed Request
    let nextCalled = false;
    const reqAllowed: any = {
      headers: { 'x-user-id': 'user_allowed' }
    };
    const resAllowed: any = {
      status: () => resAllowed,
      json: () => resAllowed
    };

    await middleware(reqAllowed, resAllowed, () => {
      nextCalled = true;
    });

    assert.strictEqual(nextCalled, true);
    assert.strictEqual(reqAllowed.vouchConsent.verified, true);
    assert.strictEqual(reqAllowed.vouchConsent.purpose_id, 'marketing_sms');

    // 2. Test Denied Request (user_denied) -> HTTP 403 Forbidden
    let deniedStatusCode = 0;
    let deniedPayload: any = null;
    let deniedNextCalled = false;

    const reqDenied: any = {
      headers: { 'x-user-id': 'user_denied' }
    };
    const resDenied: any = {
      status: (code: number) => {
        deniedStatusCode = code;
        return resDenied;
      },
      json: (data: any) => {
        deniedPayload = data;
        return resDenied;
      }
    };

    await middleware(reqDenied, resDenied, () => {
      deniedNextCalled = true;
    });

    assert.strictEqual(deniedNextCalled, false);
    assert.strictEqual(deniedStatusCode, 403);
    assert.strictEqual(deniedPayload.error, 'DPDP_CONSENT_REQUIRED');
    assert.strictEqual(deniedPayload.statute, 'DPDP_SEC_6');

    // 3. Test Missing Identity -> HTTP 401 Identity Required
    let noIdStatusCode = 0;
    let noIdPayload: any = null;

    const reqNoId: any = { headers: {} };
    const resNoId: any = {
      status: (code: number) => {
        noIdStatusCode = code;
        return resNoId;
      },
      json: (data: any) => {
        noIdPayload = data;
        return resNoId;
      }
    };

    await middleware(reqNoId, resNoId, () => {});

    assert.strictEqual(noIdStatusCode, 401);
    assert.strictEqual(noIdPayload.error, 'IDENTITY_REQUIRED');
  });
});
