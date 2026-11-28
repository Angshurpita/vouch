import { RuleDefinition, RuleContext, ScanFinding } from './types.js';

const SENSITIVE_VAR_PATTERNS = [
  /req\.body\.(phone|mobile|email|pan|aadhaar|password|otp|token|name|address)/i,
  /user\.(phone|mobile|email|pan|aadhaar|password|token|name|dob)/i,
  /\b(phone|mobile|userEmail|userPhone|panNumber|aadhaarNumber|userAadhaar|rawUserPhone)\b/i,
  /\b(otp|secretKey|auth_token|bearerToken|private_key)\b/i
];

export const consoleLeaksRule: RuleDefinition = {
  id: 'DPDP-RULE-CONSOLE-LEAK',
  name: 'Unmasked PII Leak in Console / Logging Statements',
  category: 'UNPROTECTED_LOG',
  severity: 'HIGH',
  statute: 'DPDP_SEC_8_5',
  penaltyCeilingInrCr: 250,
  description: 'Detects personal data, authentication tokens, or government identifiers logged to stdout/logger without masking.',
  recommendation: 'Mask or truncate PII before logging (e.g., hash with SHA-256 or mask phone "+91 98*** **123"). Under DPDP Sec 8(5) & Rule 6, logs retained for audit must be masked.',
  evaluate: (ctx: RuleContext): ScanFinding[] => {
    // Only evaluate source files: JS, TS, JSX, TSX, MJS, CJS
    if (!/\.(ts|js|tsx|jsx|mjs|cjs)$/.test(ctx.filePath)) {
      return [];
    }

    const findings: ScanFinding[] = [];

    for (let lineIdx = 0; lineIdx < ctx.lines.length; lineIdx++) {
      const lineText = ctx.lines[lineIdx];
      const lineNum = lineIdx + 1;

      // Quick check if line contains a log invocation
      if (!/console\.(log|info|warn|error|debug)|logger\.(info|warn|error|debug)/.test(lineText)) {
        continue;
      }

      // Check for sensitive variable accesses within the log line
      for (const pattern of SENSITIVE_VAR_PATTERNS) {
        const match = pattern.exec(lineText);
        if (match) {
          const colNum = match.index + 1;
          const leakedVar = match[0];
          findings.push({
            id: `DPDP-LOG-LEAK-${ctx.filePath}:${lineNum}:${colNum}`,
            ruleId: 'DPDP-LOG-LEAK',
            category: 'UNPROTECTED_LOG',
            severity: 'HIGH',
            statute: 'DPDP_SEC_8_5',
            penaltyCeilingInrCr: 250,
            file: ctx.filePath,
            line: lineNum,
            column: colNum,
            snippet: lineText.trim().slice(0, 120),
            message: `Sensitive identifier "${leakedVar}" passed to logger/console without masking.`,
            recommendation: 'Replace with HMAC-SHA256 hash or apply Vouch masked logging helper: VouchLogger.mask(field).',
            suggestedManifestEntry: {
              field: leakedVar.replace(/[^a-zA-Z0-9_]/g, '_'),
              category: 'UNPROTECTED_LOG',
              purposeSuggestion: 'audit_logging',
              legalBasis: 'LEGAL_OBLIGATION',
              retentionDays: 365
            }
          });
          break; // Avoid multiple duplicate alerts for the same line
        }
      }
    }

    return findings;
  }
};
