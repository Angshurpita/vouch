import { RuleDefinition, RuleContext, ScanFinding } from './types.js';

// Verhoeff algorithm tables for Aadhaar checksum validation
const VERHOEFF_D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0]
];

const VERHOEFF_P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8]
];

export function validateVerhoeff(numStr: string): boolean {
  let c = 0;
  const digits = numStr.replace(/\D/g, '').split('').map(Number);
  const reversed = digits.reverse();
  for (let i = 0; i < reversed.length; i++) {
    c = VERHOEFF_D[c][VERHOEFF_P[i % 8][reversed[i]]];
  }
  return c === 0;
}

interface PatternDescriptor {
  id: string;
  name: string;
  regex: RegExp;
  category: ScanFinding['category'];
  severity: ScanFinding['severity'];
  statute: ScanFinding['statute'];
  penaltyCeilingInrCr: number;
  message: string;
  recommendation: string;
  manifestCategory: ScanFinding['category'];
  purposeSuggestion: string;
  legalBasis: 'CONSENT' | 'LEGITIMATE_USE' | 'LEGAL_OBLIGATION';
  retentionDays: number;
}

const INDIAN_PII_PATTERNS: PatternDescriptor[] = [
  {
    id: 'DPDP-IN-PAN',
    name: 'Indian Permanent Account Number (PAN) Exposure',
    // 5 alphabets, 4 digits, 1 alphabet
    regex: /\b([A-Z]{5}[0-9]{4}[A-Z]{1})\b/g,
    category: 'FINANCIAL_ID',
    severity: 'CRITICAL',
    statute: 'DPDP_SEC_8_5',
    penaltyCeilingInrCr: 250,
    message: 'Plaintext Indian PAN card number detected. PAN is financial PII requiring strict encryption and access control.',
    recommendation: 'Mask or HMAC-hash PAN on ingestion. Store only encrypted values in Mumbai (ap-south-1) with 8-year statutory KYC/GST retention ledger.',
    manifestCategory: 'FINANCIAL_ID',
    purposeSuggestion: 'tax_statutory_kyc',
    legalBasis: 'LEGAL_OBLIGATION',
    retentionDays: 2920 // 8 years
  },
  {
    id: 'DPDP-IN-AADHAAR',
    name: 'Indian Aadhaar Number Exposure',
    // 12 digits, often spaced or hyphenated: 4 digits + 4 digits + 4 digits
    // Negative lookbehind (?<!\+) prevents matching +91 mobile numbers
    regex: /(?<!\+)\b([2-9]{1}[0-9]{3}[-\s]?[0-9]{4}[-\s]?[0-9]{4})\b/g,
    category: 'GOVERNMENT_ID',
    severity: 'CRITICAL',
    statute: 'DPDP_SEC_8_5',
    penaltyCeilingInrCr: 250,
    message: 'Indian Aadhaar / UID number pattern detected. Aadhaar numbers must NEVER be stored in plaintext under Aadhaar Act & DPDP Sec 8(5).',
    recommendation: 'Use Aadhaar Virtual ID (VID) or Aadhaar Vault tokenization. Vouch Zero-PII control plane only accepts HMAC-SHA256 hashed identifiers.',
    manifestCategory: 'GOVERNMENT_ID',
    purposeSuggestion: 'identity_verification',
    legalBasis: 'LEGAL_OBLIGATION',
    retentionDays: 1825
  },
  {
    id: 'DPDP-IN-PHONE',
    name: 'Indian Mobile Phone Number Hardcoded / Exposed',
    // Indian numbers starting with 6,7,8,9 with optional +91/91/0 prefix
    regex: /(?:(?:\+91[\-\s]?)|(?:91[\-\s]?)|(?:\b0[\-\s]?))?([6-9]\d{9})\b/g,
    category: 'CONTACT_INFO',
    severity: 'HIGH',
    statute: 'DPDP_SEC_4_7',
    penaltyCeilingInrCr: 50,
    message: 'Raw 10-digit Indian mobile number detected. Phone numbers constitute personal data under DPDP Act 2023 Sec 2(t).',
    recommendation: 'Transform raw phone into HMAC_SHA256(tenant_salt, phone) prior to passing to telemetry, analytics, or Vouch control plane.',
    manifestCategory: 'CONTACT_INFO',
    purposeSuggestion: 'account_auth_otp',
    legalBasis: 'CONSENT',
    retentionDays: 365
  },
  {
    id: 'DPDP-IN-VOTER',
    name: 'Indian Voter ID (EPIC) Number Exposure',
    regex: /\b([A-Z]{3}[0-9]{7})\b/g,
    category: 'GOVERNMENT_ID',
    severity: 'CRITICAL',
    statute: 'DPDP_SEC_8_5',
    penaltyCeilingInrCr: 250,
    message: 'Indian Voter Identity Card (EPIC) format detected in plaintext.',
    recommendation: 'Mask before logging or storage. Ensure itemized consent is collected with Purpose ID "voter_kyc".',
    manifestCategory: 'GOVERNMENT_ID',
    purposeSuggestion: 'kyc_verification',
    legalBasis: 'CONSENT',
    retentionDays: 1095
  },
  {
    id: 'DPDP-IN-PASSPORT',
    name: 'Indian Passport Number Exposure',
    regex: /\b([A-PR-WYa-pr-wy][1-9][0-9]\s?[0-9]{4}[1-9])\b/g,
    category: 'GOVERNMENT_ID',
    severity: 'CRITICAL',
    statute: 'DPDP_SEC_8_5',
    penaltyCeilingInrCr: 250,
    message: 'Indian Passport Number format detected.',
    recommendation: 'Encrypt at rest in Mumbai region. Ensure explicit consent and 1-click RTBF erasure workflow.',
    manifestCategory: 'GOVERNMENT_ID',
    purposeSuggestion: 'travel_identity',
    legalBasis: 'CONSENT',
    retentionDays: 1095
  },
  {
    id: 'DPDP-CHILD-MINOR',
    name: 'Minor / Child Data Field Without Verifiable Parental Consent',
    regex: /\b(is_minor|isMinor|child_age|minor_guardian|guardian_consent|parental_consent)\b/gi,
    category: 'CHILDREN_DATA',
    severity: 'CRITICAL',
    statute: 'DPDP_SEC_9',
    penaltyCeilingInrCr: 200,
    message: 'Children data field identified. Section 9 of DPDP Act mandates Verifiable Parental Consent before processing minor data.',
    recommendation: 'Implement Vouch Parental Consent flow with guardian_ref verification. Tracking/behavioral monitoring of children is strictly prohibited.',
    manifestCategory: 'CHILDREN_DATA',
    purposeSuggestion: 'minor_educational_service',
    legalBasis: 'CONSENT',
    retentionDays: 365
  }
];

export const indianPiiRule: RuleDefinition = {
  id: 'DPDP-RULE-INDIAN-PII',
  name: 'Indian PII & Government ID Scanner',
  category: 'GOVERNMENT_ID',
  severity: 'CRITICAL',
  statute: 'DPDP_SEC_8_5',
  penaltyCeilingInrCr: 250,
  description: 'Detects Indian PII formats including PAN, Aadhaar, Mobile Numbers, Voter ID, and Passport numbers.',
  recommendation: 'Transform all identifiers to HMAC-SHA256 hashes and apply itemized consent notices in English + Eighth Schedule Indian languages.',
  evaluate: (ctx: RuleContext): ScanFinding[] => {
    // Avoid scanning compiled binaries, lockfiles, minified files or git metadata
    if (
      ctx.filePath.endsWith('.lock') ||
      ctx.filePath.endsWith('.min.js') ||
      ctx.filePath.endsWith('.map') ||
      ctx.filePath.includes('/dist/') ||
      ctx.filePath.includes('/.git/')
    ) {
      return [];
    }

    const findings: ScanFinding[] = [];

    for (let lineIdx = 0; lineIdx < ctx.lines.length; lineIdx++) {
      const lineText = ctx.lines[lineIdx];
      const lineNum = lineIdx + 1;

      // Skip comment-only lines if they look like code comments explaining regexes
      const trimmed = lineText.trim();
      if (trimmed.startsWith('//') && trimmed.includes('regex')) continue;

      for (const pattern of INDIAN_PII_PATTERNS) {
        pattern.regex.lastIndex = 0;
        let match: RegExpExecArray | null;

        while ((match = pattern.regex.exec(lineText)) !== null) {
          const matchedVal = match[0];

          // Filter out obvious false positives (e.g. all repeating digits like 0000000000 or commit hashes)
          if (/^(.)\1+$/.test(matchedVal.replace(/[-\s]/g, ''))) {
            continue;
          }

          // If Aadhaar, filter out phone false positives and validate Verhoeff checksum
          if (pattern.id === 'DPDP-IN-AADHAAR') {
            const digitsOnly = matchedVal.replace(/\D/g, '');
            if (digitsOnly.length !== 12) continue;
            // Ignore if prefixed with 91 followed by 10-digit mobile starting with [6-9]
            if (/^91[6-9]\d{9}$/.test(digitsOnly)) {
              continue;
            }
            // Validate Verhoeff checksum (standard UIDAI Aadhaar checksum)
            if (!validateVerhoeff(digitsOnly)) {
              continue;
            }
          }

          // If phone number, avoid matching standard port numbers or dates
          if (pattern.id === 'DPDP-IN-PHONE') {
            const digitsOnly = matchedVal.replace(/\D/g, '');
            if (digitsOnly.length < 10) continue;
            // Ensure not a timestamp or common constant
            if (digitsOnly.startsWith('17') && digitsOnly.length >= 10) continue; // epoch
          }

          const colNum = match.index + 1;
          const snippet = lineText.trim().slice(0, 120);

          findings.push({
            id: `${pattern.id}-${ctx.filePath}:${lineNum}:${colNum}`,
            ruleId: pattern.id,
            category: pattern.category,
            severity: pattern.severity,
            statute: pattern.statute,
            penaltyCeilingInrCr: pattern.penaltyCeilingInrCr,
            file: ctx.filePath,
            line: lineNum,
            column: colNum,
            snippet,
            message: pattern.message,
            recommendation: pattern.recommendation,
            suggestedManifestEntry: {
              field: pattern.name.toLowerCase().replace(/[^a-z0-9]/g, '_'),
              category: pattern.manifestCategory,
              purposeSuggestion: pattern.purposeSuggestion,
              legalBasis: pattern.legalBasis,
              retentionDays: pattern.retentionDays,
              isMinor: pattern.category === 'CHILDREN_DATA'
            }
          });
        }
      }
    }

    return findings;
  }
};
