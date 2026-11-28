import { Command } from 'commander';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { scanTarget } from './engine/scanner.js';
import { renderTerminalReport } from './reporters/terminal.js';
import { generateSarif } from './reporters/sarif.js';
import { formatManifestYaml } from './engine/manifest-builder.js';
import { generateMarkdownReport } from './reporters/markdown.js';
import { startMcpServer } from './mcp/server.js';

export function createCli(): Command {
  const program = new Command();

  program
    .name('vouch-dpdp')
    .description('🛡️ Vouch (@vouchops) — Zero-PII DPDP Compliance & Shift-Left Discovery CLI')
    .version('0.1.0');

  program
    .command('scan [target]')
    .description('Scan codebase or directory for DPDP Act 2023 compliance, Indian PII leaks, and schema risks')
    .option('-s, --sarif [file]', 'Generate SARIF 2.1.0 report for GitHub Actions / PR annotations', 'vouch-report.sarif')
    .option('-m, --manifest [file]', 'Generate declarative RoPA dpdp-manifest.yaml', 'dpdp-manifest.yaml')
    .option('--md [file]', 'Generate detailed markdown risk assessment report', 'DPDP-RISK-ASSESSMENT.md')
    .option('--fail-on-critical', 'Exit with non-zero status code if CRITICAL findings exist (CI gate)')
    .option('--strict', 'Exit with non-zero status code if HIGH or CRITICAL findings exist')
    .option('--app-name <name>', 'Application name for RoPA manifest')
    .action(async (target = '.', options) => {
      try {
        const result = await scanTarget(target, {
          appName: options.appName
        });

        // 1. Output Terminal Summary
        const terminalOutput = renderTerminalReport(result);
        console.log(terminalOutput);

        // 2. Generate SARIF if requested
        if (options.sarif) {
          const sarifPath = typeof options.sarif === 'string' ? options.sarif : 'vouch-report.sarif';
          const sarifDoc = generateSarif(result);
          fs.writeFileSync(path.resolve(process.cwd(), sarifPath), JSON.stringify(sarifDoc, null, 2), 'utf-8');
          console.log(`  📄 SARIF report written to: ${sarifPath}`);
        }

        // 3. Generate YAML Manifest if requested
        if (options.manifest) {
          const manifestPath = typeof options.manifest === 'string' ? options.manifest : 'dpdp-manifest.yaml';
          const yamlDoc = formatManifestYaml(result.manifest);
          fs.writeFileSync(path.resolve(process.cwd(), manifestPath), yamlDoc, 'utf-8');
          console.log(`  📋 DPDP Manifest (RoPA) written to: ${manifestPath}`);
        }

        // 4. Generate Markdown Assessment if requested
        if (options.md) {
          const mdPath = typeof options.md === 'string' ? options.md : 'DPDP-RISK-ASSESSMENT.md';
          const mdDoc = generateMarkdownReport(result);
          fs.writeFileSync(path.resolve(process.cwd(), mdPath), mdDoc, 'utf-8');
          console.log(`  📝 Risk Assessment written to: ${mdPath}\n`);
        }

        // CI Gate exit codes
        if (options.failOnCritical && result.exposure.criticalCount > 0) {
          console.error(`\n❌ CI Gate Failure: ${result.exposure.criticalCount} CRITICAL DPDP violations detected.`);
          process.exit(1);
        }

        if (options.strict && (result.exposure.criticalCount > 0 || result.exposure.highCount > 0)) {
          console.error(`\n❌ CI Gate Failure (Strict): ${result.exposure.criticalCount + result.exposure.highCount} high/critical violations detected.`);
          process.exit(1);
        }
      } catch (err: any) {
        console.error('Scan execution error:', err?.message || err);
        process.exit(1);
      }
    });

  program
    .command('manifest [target]')
    .description('Generate declarative dpdp-manifest.yaml RoPA from codebase')
    .option('-o, --output <file>', 'Output file path', 'dpdp-manifest.yaml')
    .option('--app-name <name>', 'Application name')
    .action(async (target = '.', options) => {
      try {
        const result = await scanTarget(target, { appName: options.appName });
        const yamlDoc = formatManifestYaml(result.manifest);
        fs.writeFileSync(path.resolve(process.cwd(), options.output), yamlDoc, 'utf-8');
        console.log(`✅ dpdp-manifest.yaml generated successfully at: ${options.output}`);
        console.log(`   Purposes: ${result.manifest.spec.purposes.length}`);
        console.log(`   Processors: ${result.manifest.spec.third_party_processors.length}`);
      } catch (err: any) {
        console.error('Manifest generation error:', err?.message || err);
        process.exit(1);
      }
    });

  program
    .command('mcp')
    .description('Start Model Context Protocol (MCP) server over stdio for IDE integration (Cursor, Windsurf, Claude Code)')
    .action(() => {
      startMcpServer();
    });

  return program;
}

export function runCli(argv: string[] = process.argv): void {
  const program = createCli();
  program.parse(argv);
}
