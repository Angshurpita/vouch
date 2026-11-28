import { ScanResult } from '../engine/scanner.js';
import { ALL_RULES } from '../rules/index.js';
import * as path from 'node:path';

export interface SarifRule {
  id: string;
  name: string;
  shortDescription: { text: string };
  fullDescription: { text: string };
  defaultConfiguration: {
    level: 'error' | 'warning' | 'note';
  };
  help: { text: string; markdown: string };
  properties: {
    category: string;
    statute: string;
    penaltyCeilingInrCr: number;
    tags: string[];
  };
}

export interface SarifResult {
  ruleId: string;
  level: 'error' | 'warning' | 'note';
  message: { text: string };
  locations: Array<{
    physicalLocation: {
      artifactLocation: { uri: string; uriBaseId: string };
      region: {
        startLine: number;
        startColumn: number;
        snippet?: { text: string };
      };
    };
  }>;
}

export interface SarifReport {
  $schema: string;
  version: '2.1.0';
  runs: Array<{
    tool: {
      driver: {
        name: string;
        organization: string;
        semanticVersion: string;
        informationUri: string;
        rules: SarifRule[];
      };
    };
    results: SarifResult[];
  }>;
}

export function generateSarif(result: ScanResult, baseDir: string = process.cwd()): SarifReport {
  const sarifRules: SarifRule[] = ALL_RULES.map((rule) => {
    const level: 'error' | 'warning' | 'note' =
      rule.severity === 'CRITICAL' ? 'error' : rule.severity === 'HIGH' ? 'error' : rule.severity === 'MEDIUM' ? 'warning' : 'note';

    return {
      id: rule.id,
      name: rule.name,
      shortDescription: { text: rule.name },
      fullDescription: { text: rule.description },
      defaultConfiguration: { level },
      help: {
        text: `${rule.recommendation} (Statutory ceiling: ₹${rule.penaltyCeilingInrCr} Cr under ${rule.statute})`,
        markdown: `### DPDP Remediation\n\n${rule.recommendation}\n\n**Statutory Exposure:** Up to ₹${rule.penaltyCeilingInrCr} Crores under **${rule.statute}**.`
      },
      properties: {
        category: rule.category,
        statute: rule.statute,
        penaltyCeilingInrCr: rule.penaltyCeilingInrCr,
        tags: ['privacy', 'dpdp', 'security', 'india-compliance', rule.category.toLowerCase()]
      }
    };
  });

  const sarifResults: SarifResult[] = result.findings.map((f) => {
    const level: 'error' | 'warning' | 'note' =
      f.severity === 'CRITICAL' || f.severity === 'HIGH'
        ? 'error'
        : f.severity === 'MEDIUM'
          ? 'warning'
          : 'note';

    const relativeUri = path.relative(baseDir, f.file).replace(/\\/g, '/');

    return {
      ruleId: f.ruleId,
      level,
      message: {
        text: `[DPDP Act ${f.statute} - Max ₹${f.penaltyCeilingInrCr} Cr] ${f.message}`
      },
      locations: [
        {
          physicalLocation: {
            artifactLocation: {
              uri: relativeUri,
              uriBaseId: '%SRCROOT%'
            },
            region: {
              startLine: f.line,
              startColumn: f.column,
              snippet: {
                text: f.snippet
              }
            }
          }
        }
      ]
    };
  });

  return {
    $schema: 'https://raw.githubusercontent.com/oasis-tcs/sarif-spec/master/Schemata/sarif-schema-2.1.0.json',
    version: '2.1.0',
    runs: [
      {
        tool: {
          driver: {
            name: 'vouch-dpdp',
            organization: 'Vouch Privacy Inc (@vouchops)',
            semanticVersion: '0.1.0',
            informationUri: 'https://github.com/vouchops/vouch',
            rules: sarifRules
          }
        },
        results: sarifResults
      }
    ]
  };
}
