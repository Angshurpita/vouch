import { RuleDefinition, RuleContext, ScanFinding } from './types.js';
import { KNOWN_PROCESSORS } from '../constants.js';

export const thirdPartyRule: RuleDefinition = {
  id: 'DPDP-RULE-THIRD-PARTY-PROCESSORS',
  name: 'Third-Party Data Processor & Cross-Border Residency Scanner',
  category: 'THIRD_PARTY_PROCESSOR',
  severity: 'HIGH',
  statute: 'DPDP_SEC_16',
  penaltyCeilingInrCr: 250,
  description: 'Detects third-party telemetry, CRM, and payment processors in dependencies and environment templates.',
  recommendation: 'Under DPDP Sec 8(1) & Sec 16, Data Fiduciaries must disclose third-party processors to users in consent notices and verify cross-border transfer compliance.',
  evaluate: (ctx: RuleContext): ScanFinding[] => {
    const findings: ScanFinding[] = [];
    const isPackageJson = ctx.filePath.endsWith('package.json');
    const isEnvFile = ctx.filePath.includes('.env');

    if (!isPackageJson && !isEnvFile) {
      return [];
    }

    if (isPackageJson) {
      try {
        const pkg = JSON.parse(ctx.content);
        const deps = {
          ...pkg.dependencies,
          ...pkg.devDependencies
        };

        for (const [depName] of Object.entries(deps)) {
          const lowerName = depName.toLowerCase();
          for (const [key, processor] of Object.entries(KNOWN_PROCESSORS)) {
            if (lowerName.includes(key)) {
              // Find line number
              let targetLine = 1;
              for (let i = 0; i < ctx.lines.length; i++) {
                if (ctx.lines[i].includes(`"${depName}"`)) {
                  targetLine = i + 1;
                  break;
                }
              }

              findings.push({
                id: `DPDP-PROCESSOR-${processor.name}-${depName}`,
                ruleId: 'DPDP-THIRD-PARTY-DEP',
                category: 'THIRD_PARTY_PROCESSOR',
                severity: processor.dpdpRisk === 'HIGH' ? 'HIGH' : 'MEDIUM',
                statute: processor.requiresTransferNotice ? 'DPDP_SEC_16' : 'DPDP_SEC_4_7',
                penaltyCeilingInrCr: processor.requiresTransferNotice ? 250 : 50,
                file: ctx.filePath,
                line: targetLine,
                column: 1,
                snippet: `"${depName}": "${deps[depName]}"`,
                message: `Third-party Data Processor detected: ${processor.name} (${processor.category}). Data residency: ${processor.dataResidencyDefault}.`,
                recommendation: processor.requiresTransferNotice
                  ? `Notice required: User consent notice must disclose cross-border transfer to ${processor.name} (${processor.dataResidencyDefault}). Ensure DPA with processor.`
                  : `Ensure Data Processing Agreement (DPA) is active with ${processor.name} under DPDP Sec 8(1).`,
                suggestedManifestEntry: {
                  field: `processor.${key}`,
                  category: 'THIRD_PARTY_PROCESSOR',
                  purposeSuggestion: `vendor_${processor.category.toLowerCase()}`,
                  legalBasis: 'CONSENT',
                  retentionDays: 365
                }
              });
            }
          }
        }
      } catch {
        // If package.json is invalid JSON during scan, skip
      }
    }

    if (isEnvFile) {
      for (let lineIdx = 0; lineIdx < ctx.lines.length; lineIdx++) {
        const lineText = ctx.lines[lineIdx];
        const lineNum = lineIdx + 1;
        const upperLine = lineText.toUpperCase();

        for (const [key, processor] of Object.entries(KNOWN_PROCESSORS)) {
          if (upperLine.includes(key.toUpperCase())) {
            const colNum = lineText.toUpperCase().indexOf(key.toUpperCase()) + 1;
            findings.push({
              id: `DPDP-ENV-PROCESSOR-${key}-${lineNum}`,
              ruleId: 'DPDP-THIRD-PARTY-ENV',
              category: 'THIRD_PARTY_PROCESSOR',
              severity: processor.dpdpRisk === 'HIGH' ? 'HIGH' : 'MEDIUM',
              statute: processor.requiresTransferNotice ? 'DPDP_SEC_16' : 'DPDP_SEC_4_7',
              penaltyCeilingInrCr: processor.requiresTransferNotice ? 250 : 50,
              file: ctx.filePath,
              line: lineNum,
              column: colNum,
              snippet: lineText.trim().replace(/=.+$/, '=[REDACTED]'),
              message: `Environment configuration references Data Processor ${processor.name}.`,
              recommendation: `Include ${processor.name} in dpdp-manifest.yaml under declared data processors.`,
              suggestedManifestEntry: {
                field: `env.${key}`,
                category: 'THIRD_PARTY_PROCESSOR',
                purposeSuggestion: `vendor_${processor.category.toLowerCase()}`,
                legalBasis: 'CONSENT',
                retentionDays: 365
              }
            });
          }
        }
      }
    }

    return findings;
  }
};
