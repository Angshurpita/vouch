import { test, describe } from 'node:test';
import * as assert from 'node:assert';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MCP_TOOLS } from '../src/mcp/tools.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const fixtureDir = path.resolve(__dirname, 'fixtures/vulnerable-app');

describe('Vouch MCP (Model Context Protocol) Server Tools', () => {
  test('lists all 4 developer privacy tools for Cursor/Windsurf/Claude Code', () => {
    const toolNames = MCP_TOOLS.map(t => t.name);
    assert.ok(toolNames.includes('vouch_scan_directory'));
    assert.ok(toolNames.includes('vouch_scan_file'));
    assert.ok(toolNames.includes('vouch_generate_manifest'));
    assert.ok(toolNames.includes('vouch_calculate_penalty'));
  });

  test('vouch_scan_directory executes and returns risk metrics', async () => {
    const tool = MCP_TOOLS.find(t => t.name === 'vouch_scan_directory')!;
    const output: any = await tool.handler({ directory: fixtureDir });

    assert.ok(output.filesScanned >= 5);
    assert.ok(output.totalFindings >= 10);
    assert.strictEqual(output.maxStatutoryCeilingCr, 250);
    assert.ok(output.findings.length > 0);
  });

  test('vouch_scan_file executes on code buffer with PAN leak', async () => {
    const tool = MCP_TOOLS.find(t => t.name === 'vouch_scan_file')!;
    const output: any = await tool.handler({
      filePath: 'src/billing.ts',
      content: 'const customerPan = "ABCDE1234F";'
    });

    assert.strictEqual(output.findings.length, 1);
    assert.strictEqual(output.findings[0].ruleId, 'DPDP-IN-PAN');
  });

  test('vouch_generate_manifest outputs valid YAML', async () => {
    const tool = MCP_TOOLS.find(t => t.name === 'vouch_generate_manifest')!;
    const output: any = await tool.handler({ directory: fixtureDir, appName: 'mcp-demo' });

    assert.ok(output.manifestYaml.includes('apiVersion: vouch.dpdp.io/v1alpha1'));
    assert.ok(output.purposes.length > 0);
  });
});
