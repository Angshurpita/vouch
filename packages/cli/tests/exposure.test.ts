import { test, describe } from 'node:test';
import * as assert from 'node:assert';
import { calculateExposure } from '../src/engine/exposure.js';
import { ScanFinding } from '../src/rules/types.js';

describe('Vouch DPDP Penalty Exposure & Readiness Engine', () => {
  test('evaluates clean findings with 100 readiness and COMPLIANT status', () => {
    const report = calculateExposure([]);
    assert.strictEqual(report.totalFindings, 0);
    assert.strictEqual(report.criticalCount, 0);
    assert.strictEqual(report.maxStatutoryCeilingCr, 0);
    assert.strictEqual(report.dpdpReadinessScore, 100);
    assert.strictEqual(report.riskTier, 'COMPLIANT');
  });

  test('maps CRITICAL findings to statutory ₹250 Cr ceiling and CRITICAL EXPOSURE tier', () => {
    const mockFindings: ScanFinding[] = [
      {
        id: '1',
        ruleId: 'DPDP-IN-PAN',
        category: 'FINANCIAL_ID',
        severity: 'CRITICAL',
        statute: 'DPDP_SEC_8_5',
        penaltyCeilingInrCr: 250,
        file: 'test.ts',
        line: 1,
        column: 1,
        snippet: 'ABCDE1234F',
        message: 'PAN leak',
        recommendation: 'Mask PAN'
      },
      {
        id: '2',
        ruleId: 'DPDP-CHILD-MINOR',
        category: 'CHILDREN_DATA',
        severity: 'CRITICAL',
        statute: 'DPDP_SEC_9',
        penaltyCeilingInrCr: 200,
        file: 'minor.ts',
        line: 5,
        column: 1,
        snippet: 'is_minor: true',
        message: 'Minor data',
        recommendation: 'Add parental consent'
      }
    ];

    const report = calculateExposure(mockFindings);
    assert.strictEqual(report.totalFindings, 2);
    assert.strictEqual(report.criticalCount, 2);
    assert.strictEqual(report.maxStatutoryCeilingCr, 250);
    assert.strictEqual(report.riskTier, 'CRITICAL EXPOSURE');
    assert.strictEqual(report.statuteBreakdown.DPDP_SEC_8_5.findingCount, 1);
    assert.strictEqual(report.statuteBreakdown.DPDP_SEC_9.findingCount, 1);
    assert.ok(report.dpdpReadinessScore <= 50, 'Readiness should drop below 50');
  });
});
