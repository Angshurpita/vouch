import pc from 'picocolors';
import { ScanResult } from '../engine/scanner.js';
import * as path from 'node:path';

export function renderTerminalReport(result: ScanResult): string {
  const { exposure, findings, scannedFilesCount, durationMs, targetPath } = result;

  const lines: string[] = [];

  // Header Banner
  lines.push('');
  lines.push(pc.cyan('╔════════════════════════════════════════════════════════════════════════════════════╗'));
  lines.push(pc.cyan('║') + pc.bold(pc.white('  🛡️  VOUCH (@vouchops) — ZERO-PII DPDP SHIFT-LEFT DISCOVERY ENGINE               ')) + pc.cyan('║'));
  lines.push(pc.cyan('║') + pc.dim('     Digital Personal Data Protection Act, 2023 & DPDP Rules, 2025                  ') + pc.cyan('║'));
  lines.push(pc.cyan('╚════════════════════════════════════════════════════════════════════════════════════╝'));
  lines.push('');

  // Target & Timing Info
  lines.push(
    pc.dim('  Target: ') + pc.bold(path.relative(process.cwd(), targetPath) || '.') +
    pc.dim('  •  Files Scanned: ') + pc.bold(String(scannedFilesCount)) +
    pc.dim('  •  Time: ') + pc.bold(`${durationMs}ms`) +
    pc.dim('  •  Enforcement: ') + pc.yellow(pc.bold(`May 13, 2027 (${exposure.daysRemainingUntilEnforcement}d)`))
  );
  lines.push('');

  // Exposure & Risk Scorecard
  const tierColor =
    exposure.riskTier === 'CRITICAL EXPOSURE'
      ? pc.red
      : exposure.riskTier === 'HIGH RISK'
        ? pc.yellow
        : exposure.riskTier === 'MODERATE RISK'
          ? pc.blue
          : pc.green;

  lines.push(pc.bold('  ┌─ STATUTORY PENALTY EXPOSURE SCORECARD ─────────────────────────────────────────┐'));
  lines.push(
    `  │  Risk Status:             ${tierColor(pc.bold(exposure.riskTier.padEnd(20)))}                         │`
  );
  lines.push(
    `  │  DPDP Readiness Score:    ${pc.bold(`${exposure.dpdpReadinessScore}/100`.padEnd(20))}                         │`
  );
  lines.push(
    `  │  Max Statutory Ceiling:   ${pc.red(pc.bold(`₹${exposure.maxStatutoryCeilingCr} Crores`.padEnd(20)))} (Under DPDP Schedule)   │`
  );
  lines.push(
    `  │  Total Findings:          ${pc.bold(String(exposure.totalFindings).padEnd(20))}                         │`
  );
  lines.push(
    `  │  Severity Breakdown:      ${pc.red(pc.bold(`${exposure.criticalCount} Critical`))}  ` +
    `${pc.yellow(`${exposure.highCount} High`)}  ` +
    `${pc.blue(`${exposure.mediumCount} Medium`)}  ` +
    `${pc.dim(`${exposure.lowCount} Low`)}         │`
  );
  lines.push(pc.bold('  └────────────────────────────────────────────────────────────────────────────────┘'));
  lines.push('');

  // Statutory Exposure Breakdown
  lines.push(pc.bold('  ⚖️  STATUTORY EXPOSURE BY DPDP ACT SECTION:'));
  for (const item of Object.values(exposure.statuteBreakdown)) {
    if (item.findingCount > 0) {
      const ceilingStr = pc.red(pc.bold(`₹${item.penaltyCeilingCr} Cr Max`));
      lines.push(
        `    • ${pc.bold(item.name)}: ` +
        `${pc.yellow(`${item.findingCount} finding(s)`)} [${ceilingStr}]`
      );
    }
  }
  lines.push('');

  // Findings Details
  if (findings.length === 0) {
    lines.push(pc.green(pc.bold('  ✅ ZERO PII LEAKS DETECTED! Your codebase is clean under DPDP standards.')));
    lines.push('');
  } else {
    lines.push(pc.bold(`  🔍 DISCOVERED PII LEAKS & NON-COMPLIANCE FINDINGS (${findings.length}):`));
    lines.push('');

    // Show top 25 findings to keep terminal readable if many
    const displayFindings = findings.slice(0, 25);

    for (let i = 0; i < displayFindings.length; i++) {
      const f = displayFindings[i];
      const relFile = path.relative(process.cwd(), f.file);
      const loc = `${relFile}:${f.line}:${f.column}`;

      const badge =
        f.severity === 'CRITICAL'
          ? pc.bgRed(pc.black(pc.bold(' CRITICAL ')))
          : f.severity === 'HIGH'
            ? pc.bgYellow(pc.black(pc.bold(' HIGH ')))
            : f.severity === 'MEDIUM'
              ? pc.bgBlue(pc.black(pc.bold(' MEDIUM ')))
              : pc.bgWhite(pc.black(pc.bold(' LOW ')));

      lines.push(`  ${pc.bold(String(i + 1).padStart(2))}. ${badge} ${pc.bold(pc.white(f.ruleId))}  ${pc.dim(loc)}`);
      lines.push(`      ${pc.white(f.message)}`);
      lines.push(`      ${pc.dim('Snippet:')} ${pc.italic(pc.cyan(f.snippet))}`);
      lines.push(`      ${pc.dim('Statutory Risk:')} ${pc.red(`Penalty up to ₹${f.penaltyCeilingInrCr} Cr`)} (${f.statute})`);
      lines.push(`      ${pc.green('Remediation:')} ${f.recommendation}`);
      lines.push('');
    }

    if (findings.length > 25) {
      lines.push(pc.dim(`  ... and ${findings.length - 25} more findings. See vouch-report.sarif or DPDP-RISK-ASSESSMENT.md.`));
      lines.push('');
    }
  }

  // RoPA & Manifest Summary
  const { purposes, third_party_processors } = result.manifest.spec;
  lines.push(pc.bold('  📋 AUTOMATED RECORD OF PROCESSING ACTIVITIES (RoPA) INVENTORY:'));
  lines.push(`    • Purposes Discovered:    ${pc.cyan(pc.bold(String(purposes.length)))} itemized purpose(s)`);
  lines.push(`    • Data Processors:        ${pc.cyan(pc.bold(String(third_party_processors.length)))} third-party vendor(s)`);
  lines.push(`    • Residency Enforcement:  ${pc.green(pc.bold('ap-south-1 (Mumbai, India)'))}`);
  lines.push('');

  // Call to Action
  lines.push(pc.bold(pc.magenta('  🚀 NEXT STEPS TO REACH COMPLIANCE IN 15 MINUTES:')));
  lines.push(`    1. Review the generated declarative RoPA: ${pc.cyan('dpdp-manifest.yaml')}`);
  lines.push(`    2. Embed Vouch Zero-PII Consent SDK:     ${pc.cyan('<ConsentGate purpose="marketing_sms"/>')}`);
  lines.push(`    3. Enforce sub-10ms backend runtime:      ${pc.cyan('app.use(requireConsent("marketing_sms"))')}`);
  lines.push(`    4. Register 1 RTBF webhook handler:       ${pc.cyan('POST /api/vouch/rtbf-webhook')}`);
  lines.push('');

  return lines.join('\n');
}
