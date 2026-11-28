import { RuleDefinition, RuleContext, ScanFinding, PIICategory } from './types.js';

interface MongooseFieldDescriptor {
  pattern: RegExp;
  category: PIICategory;
  severity: ScanFinding['severity'];
  purposeSuggestion: string;
  legalBasis: 'CONSENT' | 'LEGITIMATE_USE' | 'LEGAL_OBLIGATION';
  retentionDays: number;
}

const MONGOOSE_PII_FIELDS: MongooseFieldDescriptor[] = [
  {
    pattern: /\b(phone|mobile|contactNumber|phoneNumber)\s*:\s*/i,
    category: 'CONTACT_INFO',
    severity: 'HIGH',
    purposeSuggestion: 'account_auth_sms',
    legalBasis: 'CONSENT',
    retentionDays: 365
  },
  {
    pattern: /\b(email|emailAddress|userEmail)\s*:\s*/i,
    category: 'CONTACT_INFO',
    severity: 'HIGH',
    purposeSuggestion: 'communication_email',
    legalBasis: 'CONSENT',
    retentionDays: 730
  },
  {
    pattern: /\b(pan|panNumber|panCard)\s*:\s*/i,
    category: 'FINANCIAL_ID',
    severity: 'CRITICAL',
    purposeSuggestion: 'tax_invoicing_gst',
    legalBasis: 'LEGAL_OBLIGATION',
    retentionDays: 2920
  },
  {
    pattern: /\b(aadhaar|aadhaarNo|aadhaarNumber)\s*:\s*/i,
    category: 'GOVERNMENT_ID',
    severity: 'CRITICAL',
    purposeSuggestion: 'identity_kyc',
    legalBasis: 'LEGAL_OBLIGATION',
    retentionDays: 1825
  },
  {
    pattern: /\b(dob|birthDate|dateOfBirth)\s*:\s*/i,
    category: 'DEMOGRAPHIC',
    severity: 'MEDIUM',
    purposeSuggestion: 'age_verification',
    legalBasis: 'CONSENT',
    retentionDays: 365
  },
  {
    pattern: /\b(isMinor|is_minor|parentConsent|guardianRef)\s*:\s*/i,
    category: 'CHILDREN_DATA',
    severity: 'CRITICAL',
    purposeSuggestion: 'verifiable_parental_consent',
    legalBasis: 'CONSENT',
    retentionDays: 365
  }
];

export const mongooseRule: RuleDefinition = {
  id: 'DPDP-RULE-MONGOOSE-SCHEMA',
  name: 'Mongoose / NoSQL Schema PII Discovery',
  category: 'CONTACT_INFO',
  severity: 'HIGH',
  statute: 'DPDP_SEC_4_7',
  penaltyCeilingInrCr: 50,
  description: 'Identifies PII fields defined inside Mongoose schemas (new Schema({ ... })).',
  recommendation: 'Ensure Mongoose models hook into Vouch RTBF erasure cascades via post-delete or pre-remove hooks.',
  evaluate: (ctx: RuleContext): ScanFinding[] => {
    if (!/\.(ts|js|mjs|cjs)$/.test(ctx.filePath)) {
      return [];
    }

    // Quick check if file is likely defining a Mongoose model or schema
    if (!ctx.content.includes('Schema') && !ctx.content.includes('mongoose')) {
      return [];
    }

    const findings: ScanFinding[] = [];

    for (let lineIdx = 0; lineIdx < ctx.lines.length; lineIdx++) {
      const lineText = ctx.lines[lineIdx];
      const lineNum = lineIdx + 1;

      for (const descriptor of MONGOOSE_PII_FIELDS) {
        const match = descriptor.pattern.exec(lineText);
        if (match) {
          const fieldKey = match[1];
          const colNum = match.index + 1;

          findings.push({
            id: `DPDP-MONGOOSE-${ctx.filePath}:${lineNum}:${fieldKey}`,
            ruleId: `DPDP-MONGOOSE-PII-${descriptor.category}`,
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
            column: colNum,
            snippet: lineText.trim().slice(0, 100),
            message: `Mongoose schema defines personal data property "${fieldKey}".`,
            recommendation: `Configure DPDP retention period (${descriptor.retentionDays} days) and register for RTBF webhook erasure.`,
            suggestedManifestEntry: {
              field: `mongoose.${fieldKey}`,
              category: descriptor.category,
              purposeSuggestion: descriptor.purposeSuggestion,
              legalBasis: descriptor.legalBasis,
              retentionDays: descriptor.retentionDays,
              isMinor: descriptor.category === 'CHILDREN_DATA'
            }
          });
        }
      }
    }

    return findings;
  }
};
