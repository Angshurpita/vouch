import { RuleDefinition, RuleContext, ScanFinding, PIICategory } from './types.js';

interface SQLColumnDescriptor {
  pattern: RegExp;
  category: PIICategory;
  severity: ScanFinding['severity'];
  purposeSuggestion: string;
  legalBasis: 'CONSENT' | 'LEGITIMATE_USE' | 'LEGAL_OBLIGATION';
  retentionDays: number;
}

const SQL_PII_COLUMNS: SQLColumnDescriptor[] = [
  {
    pattern: /\b(phone|mobile|phone_number|contact_no)\b/i,
    category: 'CONTACT_INFO',
    severity: 'HIGH',
    purposeSuggestion: 'account_auth_sms',
    legalBasis: 'CONSENT',
    retentionDays: 365
  },
  {
    pattern: /\b(email|email_address|user_email)\b/i,
    category: 'CONTACT_INFO',
    severity: 'HIGH',
    purposeSuggestion: 'communication_email',
    legalBasis: 'CONSENT',
    retentionDays: 730
  },
  {
    pattern: /\b(pan|pan_number|pan_card)\b/i,
    category: 'FINANCIAL_ID',
    severity: 'CRITICAL',
    purposeSuggestion: 'tax_invoicing_gst',
    legalBasis: 'LEGAL_OBLIGATION',
    retentionDays: 2920
  },
  {
    pattern: /\b(aadhaar|aadhaar_number|uidai_no)\b/i,
    category: 'GOVERNMENT_ID',
    severity: 'CRITICAL',
    purposeSuggestion: 'identity_kyc',
    legalBasis: 'LEGAL_OBLIGATION',
    retentionDays: 1825
  },
  {
    pattern: /\b(dob|birth_date|date_of_birth)\b/i,
    category: 'DEMOGRAPHIC',
    severity: 'MEDIUM',
    purposeSuggestion: 'age_verification',
    legalBasis: 'CONSENT',
    retentionDays: 365
  },
  {
    pattern: /\b(is_minor|guardian_ref|parent_consent)\b/i,
    category: 'CHILDREN_DATA',
    severity: 'CRITICAL',
    purposeSuggestion: 'verifiable_parental_consent',
    legalBasis: 'CONSENT',
    retentionDays: 365
  }
];

export const sqlRule: RuleDefinition = {
  id: 'DPDP-RULE-SQL-DDL',
  name: 'SQL DDL / Migration PII Discovery',
  category: 'CONTACT_INFO',
  severity: 'HIGH',
  statute: 'DPDP_SEC_4_7',
  penaltyCeilingInrCr: 50,
  description: 'Scans SQL migration and DDL scripts (CREATE TABLE) for columns holding personal data.',
  recommendation: 'Apply column-level encryption or pseudonymization (e.g. pgcrypto) and configure Vouch RTBF erasure queries.',
  evaluate: (ctx: RuleContext): ScanFinding[] => {
    if (!ctx.filePath.endsWith('.sql')) {
      return [];
    }

    const findings: ScanFinding[] = [];
    let currentTable = 'unknown_table';

    for (let lineIdx = 0; lineIdx < ctx.lines.length; lineIdx++) {
      const lineText = ctx.lines[lineIdx];
      const lineNum = lineIdx + 1;
      const trimmed = lineText.trim();

      const tableMatch = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([`"']?(\w+)[`"']?)/i.exec(trimmed);
      if (tableMatch) {
        currentTable = tableMatch[2] || tableMatch[1];
        continue;
      }

      // Check column definitions (typically word followed by type like VARCHAR, TEXT, etc.)
      for (const descriptor of SQL_PII_COLUMNS) {
        const colMatch = descriptor.pattern.exec(trimmed);
        if (colMatch && /(VARCHAR|TEXT|CHAR|INT|NUMERIC|BIGINT|JSON|JSONB|DATE|TIMESTAMP)/i.test(trimmed)) {
          const colName = colMatch[1];
          const colNum = lineText.indexOf(colName) + 1;

          findings.push({
            id: `DPDP-SQL-${currentTable}-${colName}:${lineNum}`,
            ruleId: `DPDP-SQL-PII-${descriptor.category}`,
            category: descriptor.category,
            severity: descriptor.severity,
            statute: descriptor.category === 'FINANCIAL_ID' || descriptor.category === 'GOVERNMENT_ID'
              ? 'DPDP_SEC_8_5'
              : descriptor.category === 'CHILDREN_DATA'
                ? 'DPDP_SEC_9'
                : 'DPDP_SEC_4_7',
            penaltyCeilingInrCr: descriptor.category === 'CHILDREN_DATA' ? 200 : descriptor.category === 'FINANCIAL_ID' ? 250 : 50,
            file: ctx.filePath,
            line: lineNum,
            column: colNum > 0 ? colNum : 1,
            snippet: `${currentTable}.${colName} -> ${trimmed}`,
            message: `Table "${currentTable}" defines personal data column "${colName}".`,
            recommendation: 'Ensure table is included in Vouch RTBF erasure cascade and sensitive values are encrypted at rest in Mumbai region.',
            suggestedManifestEntry: {
              field: `${currentTable}.${colName}`,
              category: descriptor.category,
              purposeSuggestion: descriptor.purposeSuggestion,
              legalBasis: descriptor.legalBasis,
              retentionDays: descriptor.retentionDays,
              isMinor: descriptor.category === 'CHILDREN_DATA'
            }
          });
          break;
        }
      }
    }

    return findings;
  }
};
