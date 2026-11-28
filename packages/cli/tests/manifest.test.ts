import { test, describe } from 'node:test';
import * as assert from 'node:assert';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scanTarget } from '../src/engine/scanner.js';
import { formatManifestYaml } from '../src/engine/manifest-builder.js';
import * as yaml from 'yaml';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const fixtureDir = path.resolve(__dirname, 'fixtures/vulnerable-app');

describe('Vouch DPDP Manifest RoPA Builder', () => {
  test('builds compliant RoPA manifest with Mumbai residency and statutory legal holds', async () => {
    const result = await scanTarget(fixtureDir, { appName: 'fintech-test-app' });
    const manifest = result.manifest;

    assert.strictEqual(manifest.apiVersion, 'vouch.dpdp.io/v1alpha1');
    assert.strictEqual(manifest.kind, 'DPDPProcessingManifest');
    assert.strictEqual(manifest.metadata.name, 'fintech-test-app');
    assert.strictEqual(manifest.metadata.data_residency_region, 'ap-south-1 (Mumbai, India)');
    assert.strictEqual(manifest.metadata.enforcement_deadline, '2027-05-13');

    // Check Zero-PII control plane safeguard
    assert.strictEqual(manifest.spec.statutory_safeguards.zero_pii_control_plane, true);
    assert.strictEqual(manifest.spec.statutory_safeguards.log_retention_minimum_days, 365);
    assert.strictEqual(manifest.spec.statutory_safeguards.breach_reporting_sla_hours, 72);

    // Check RTBF orchestration and legal hold exemptions
    assert.strictEqual(manifest.spec.rtbf_orchestration.enabled, true);
    assert.ok(manifest.spec.rtbf_orchestration.legal_hold_exceptions_supported.includes('GST_ACT_8YR'));

    // Check formatting to YAML
    const yamlStr = formatManifestYaml(manifest);
    assert.ok(yamlStr.includes('vouch.dpdp.io/v1alpha1'));
    assert.ok(yamlStr.includes('ap-south-1 (Mumbai, India)'));

    // Parse back YAML to ensure clean syntax
    const parsed = yaml.parse(yamlStr);
    assert.strictEqual(parsed.kind, 'DPDPProcessingManifest');
  });
});
