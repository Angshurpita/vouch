import { test, describe } from 'node:test';
import * as assert from 'node:assert';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scanTarget } from '../src/engine/scanner.js';
import { generateSarif } from '../src/reporters/sarif.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const fixtureDir = path.resolve(__dirname, 'fixtures/vulnerable-app');

describe('Vouch SARIF 2.1.0 Reporter', () => {
  test('generates valid SARIF schema and rule results', async () => {
    const result = await scanTarget(fixtureDir);
    const sarif = generateSarif(result, fixtureDir);

    assert.strictEqual(sarif.version, '2.1.0');
    assert.ok(sarif.$schema.includes('sarif-schema-2.1.0.json'));
    assert.strictEqual(sarif.runs.length, 1);

    const run = sarif.runs[0];
    assert.strictEqual(run.tool.driver.name, 'vouch-dpdp');
    assert.ok(run.tool.driver.rules.length > 0, 'Must have defined rules in driver');
    assert.strictEqual(run.results.length, result.findings.length);

    // Verify first result has required SARIF fields
    const firstResult = run.results[0];
    assert.ok(firstResult.ruleId);
    assert.ok(firstResult.message.text);
    assert.ok(['error', 'warning', 'note'].includes(firstResult.level));
    assert.ok(firstResult.locations.length > 0);
    assert.ok(firstResult.locations[0].physicalLocation.region.startLine >= 1);
  });
});
