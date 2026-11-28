import { RuleDefinition, RuleContext, ScanFinding, PIICategory } from './types.js';

interface PrismaFieldDescriptor {
  pattern: RegExp;
  category: PIICategory;
  severity: ScanFinding['severity'];
  purposeSuggestion: string;
  legalBasis: 'CONSENT' | 'LEGITIMATE_USE' | 'LEGAL_OBLIGATION';
  retentionDays: number;
}

const PRISMA_PII_FIELDS: PrismaFieldDescriptor[] = [
  {
    pattern: /\b(phone|mobile|contact_no|phoneNumber)\b/i,
    category: 'CONTACT_INFO',
    severity: 'HIGH',
    purposeSuggestion: 'account_auth_sms',
    legalBasis: 'CONSENT',
    retentionDays: 365
  },
  {
    pattern: /\b(email|emailAddress|user_email)\b/i,
    category: 'CONTACT_INFO',
    severity: 'HIGH',
    purposeSuggestion: 'communication_email',
    legalBasis: 'CONSENT',
    retentionDays: 730
  },
  {
    pattern: /\b(pan|pan_number|panCard)\b/i,
    category: 'FINANCIAL_ID',
    severity: 'CRITICAL',
    purposeSuggestion: 'tax_invoicing_gst',
    legalBasis: 'LEGAL_OBLIGATION',
    retentionDays: 2920 // 8 years statutory for GST
  },
  {
    pattern: /\b(aadhaar|aadhaar_no|uidai)\b/i,
    category: 'GOVERNMENT_ID',
    severity: 'CRITICAL',
    purposeSuggestion: 'identity_kyc',
    legalBasis: 'LEGAL_OBLIGATION',
    retentionDays: 1825
  },
  {
    pattern: /\b(dob|birth_date|dateOfBirth)\b/i,
    category: 'DEMOGRAPHIC',
    severity: 'MEDIUM',
    purposeSuggestion: 'age_verification',
    legalBasis: 'CONSENT',
    retentionDays: 365
  },
  {
    pattern: /\b(is_minor|isMinor|guardian_ref|guardian_consent)\b/i,
    category: 'CHILDREN_DATA',
    severity: 'CRITICAL',
    purposeSuggestion: 'verifiable_parental_consent',
    legalBasis: 'CONSENT',
    retentionDays: 365
  },
  {
    pattern: /\b(address|pincode|postal_code|city|state)\b/i,
    category: 'LOCATION',
    severity: 'MEDIUM',
    purposeSuggestion: 'order_delivery',
    legalBasis: 'CONSENT',
    retentionDays: 180
  }
];

export const prismaRule: RuleDefinition = {
  id: 'DPDP-RULE-PRISMA-SCHEMA',
  name: 'Prisma Schema PII Discovery & Data Inventory',
  category: 'CONTACT_INFO',
  severity: 'HIGH',
  statute: 'DPDP_SEC_4_7',
  penaltyCeilingInrCr: 50,
  description: 'Parses Prisma schema models and attributes to identify raw PII stored in databases.',
  recommendation: 'Register PII fields in dpdp-manifest.yaml, attach itemized consent notice, and implement Vouch RTBF erasure webhooks.',
  evaluate: (ctx: RuleContext): ScanFinding[] => {
    if (!ctx.filePath.endsWith('.prisma')) {
      return [];
    }

    const findings: ScanFinding[] = [];
    let currentModel: string | null = null;

    for (let lineIdx = 0; lineIdx < ctx.lines.length; lineIdx++) {
      const lineText = ctx.lines[lineIdx];
      const lineNum = lineIdx + 1;
      const trimmed = lineText.trim();

      // Check model start
      const modelMatch = /^model\s+(\w+)\s*\{/.exec(trimmed);
      if (modelMatch) {
        currentModel = modelMatch[1];
        continue;
      }

      if (trimmed === '}' && currentModel) {
        currentModel = null;
        continue;
      }

      if (currentModel && trimmed && !trimmed.startsWith('//') && !trimmed.startsWith('@@')) {
        // Field line format in prisma: fieldName FieldType attributes...
        const parts = trimmed.split(/\s+/);
        const fieldName = parts[0];

        for (const descriptor of PRISMA_PII_FIELDS) {
          if (descriptor.pattern.test(fieldName)) {
            const isEncrypted = trimmed.includes('@encrypted') || trimmed.includes('// @vouch:encrypted');
            const colNum = lineText.indexOf(fieldName) + 1;

            findings.push({
              id: `DPDP-PRISMA-${currentModel}-${fieldName}`,
              ruleId: `DPDP-PRISMA-PII-${descriptor.category}`,
              category: descriptor.category,
              severity: isEncrypted ? 'LOW' : descriptor.severity,
              statute: descriptor.category === 'FINANCIAL_ID' || descriptor.category === 'GOVERNMENT_ID'
                ? 'DPDP_SEC_8_5'
                : descriptor.category === 'CHILDREN_DATA'
                  ? 'DPDP_SEC_9'
                  : 'DPDP_SEC_4_7',
              penaltyCeilingInrCr: descriptor.category === 'CHILDREN_DATA' ? 200 : descriptor.category === 'FINANCIAL_ID' ? 250 : 50,
              file: ctx.filePath,
              line: lineNum,
              column: colNum > 0 ? colNum : 1,
              snippet: `${currentModel}.${fieldName} -> ${trimmed}`,
              message: `Model "${currentModel}" stores PII field "${fieldName}" (${descriptor.category}).`,
              recommendation: `Ensure field "${fieldName}" has itemized consent in ConsentGate and is registered for automated RTBF erasure.`,
              suggestedManifestEntry: {
                field: `${currentModel}.${fieldName}`,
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
    }

    return findings;
  }
};
