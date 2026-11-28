import { test, describe } from 'node:test';
import * as assert from 'node:assert';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scanTarget, scanBuffer } from '../src/engine/scanner.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const fixtureDir = path.resolve(__dirname, 'fixtures/vulnerable-app');

describe('Vouch Shift-Left DPDP Scanner Engine', () => {
  test('scans vulnerable app fixture and detects all PII categories', async () => {
    const result = await scanTarget(fixtureDir, { appName: 'fintech-test-app' });

    assert.ok(result.scannedFilesCount >= 6, `Expected at least 6 files, found ${result.scannedFilesCount}`);
    assert.ok(result.findings.length >= 10, `Expected at least 10 findings, found ${result.findings.length}`);

    // Check categories
    const categories = new Set(result.findings.map(f => f.category));
    assert.ok(categories.has('FINANCIAL_ID'), 'Should detect FINANCIAL_ID (PAN)');
    assert.ok(categories.has('GOVERNMENT_ID'), 'Should detect GOVERNMENT_ID (Aadhaar)');
    assert.ok(categories.has('CONTACT_INFO'), 'Should detect CONTACT_INFO (Phone/Email)');
    assert.ok(categories.has('UNPROTECTED_LOG'), 'Should detect UNPROTECTED_LOG (console.log)');
    assert.ok(categories.has('CHILDREN_DATA'), 'Should detect CHILDREN_DATA (is_minor)');
    assert.ok(categories.has('THIRD_PARTY_PROCESSOR'), 'Should detect THIRD_PARTY_PROCESSOR');

    // Check specific rule detections
    const ruleIds = result.findings.map(f => f.ruleId);
    assert.ok(ruleIds.includes('DPDP-IN-PAN'), 'Should trigger DPDP-IN-PAN');
    assert.ok(ruleIds.includes('DPDP-IN-AADHAAR'), 'Should trigger DPDP-IN-AADHAAR');
    assert.ok(ruleIds.includes('DPDP-IN-PHONE'), 'Should trigger DPDP-IN-PHONE');
    assert.ok(ruleIds.includes('DPDP-CHILD-MINOR'), 'Should trigger DPDP-CHILD-MINOR');
    assert.ok(ruleIds.includes('DPDP-LOG-LEAK'), 'Should trigger DPDP-LOG-LEAK');
    assert.ok(ruleIds.some(r => r.startsWith('DPDP-PRISMA-PII')), 'Should trigger Prisma rule');
    assert.ok(ruleIds.some(r => r.startsWith('DPDP-MONGOOSE-PII')), 'Should trigger Mongoose rule');
    assert.ok(ruleIds.some(r => r.startsWith('DPDP-SQL-PII')), 'Should trigger SQL DDL rule');
    assert.ok(ruleIds.includes('DPDP-THIRD-PARTY-DEP'), 'Should trigger Third-party dependency rule');
    assert.ok(ruleIds.includes('DPDP-THIRD-PARTY-ENV'), 'Should trigger Third-party env rule');
  });

  test('scanBuffer evaluates string snippet correctly', () => {
    const code = `
      function registerUser(req, res) {
        console.log("Saving user:", req.body.phone);
        const pan = "ABCDE1234F";
        return { pan };
      }
    `;

    const result = scanBuffer(code, 'src/auth/register.ts');
    assert.strictEqual(result.scannedFilesCount, 1);
    assert.ok(result.findings.length >= 2, 'Should find at least 2 issues');

    const logLeak = result.findings.find(f => f.category === 'UNPROTECTED_LOG');
    assert.ok(logLeak, 'Should identify unprotected log leak');

    const panLeak = result.findings.find(f => f.ruleId === 'DPDP-IN-PAN');
    assert.ok(panLeak, 'Should identify PAN');
    assert.strictEqual(panLeak.penaltyCeilingInrCr, 250);
  });

  test('+91 Indian mobile number triggers DPDP-IN-PHONE and NOT DPDP-IN-AADHAAR', () => {
    const code = 'const user = { phone: "+919876543210" };';
    const result = scanBuffer(code, 'src/user.ts');

    const ruleIds = result.findings.map(f => f.ruleId);
    assert.ok(ruleIds.includes('DPDP-IN-PHONE'), 'Should trigger DPDP-IN-PHONE');
    assert.ok(!ruleIds.includes('DPDP-IN-AADHAAR'), 'Must NOT trigger DPDP-IN-AADHAAR');
  });
});
