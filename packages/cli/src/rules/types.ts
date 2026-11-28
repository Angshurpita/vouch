export type PIICategory =
  | 'FINANCIAL_ID'
  | 'GOVERNMENT_ID'
  | 'CONTACT_INFO'
  | 'DEMOGRAPHIC'
  | 'LOCATION'
  | 'HEALTH_BIOMETRIC'
  | 'CHILDREN_DATA'
  | 'UNPROTECTED_LOG'
  | 'THIRD_PARTY_PROCESSOR';

export type DPDPSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type DPDPStatute =
  | 'DPDP_SEC_4_7'   // Notice & Grounds for Processing (Up to ₹50 Cr)
  | 'DPDP_SEC_8_5'   // Reasonable Security Safeguards (Up to ₹250 Cr)
  | 'DPDP_SEC_8_6'   // Data Breach Notification (Up to ₹200 Cr)
  | 'DPDP_SEC_9'     // Obligations in Relation to Children (Up to ₹200 Cr)
  | 'DPDP_SEC_11_14' // Data Principal Rights & RTBF (Up to ₹50 Cr)
  | 'DPDP_SEC_16';   // Cross-Border Transfer of Personal Data (Up to ₹250 Cr)

export interface ScanFinding {
  id: string;
  ruleId: string;
  category: PIICategory;
  severity: DPDPSeverity;
  statute: DPDPStatute;
  penaltyCeilingInrCr: number; // Statutory ceiling in INR Crores
  file: string;
  line: number;
  column: number;
  snippet: string;
  message: string;
  recommendation: string;
  suggestedManifestEntry?: {
    field: string;
    category: PIICategory;
    purposeSuggestion: string;
    legalBasis: 'CONSENT' | 'LEGITIMATE_USE' | 'LEGAL_OBLIGATION';
    retentionDays: number;
    isMinor?: boolean;
  };
}

export interface RuleContext {
  filePath: string;
  content: string;
  lines: string[];
}

export interface RuleDefinition {
  id: string;
  name: string;
  category: PIICategory;
  severity: DPDPSeverity;
  statute: DPDPStatute;
  penaltyCeilingInrCr: number;
  description: string;
  recommendation: string;
  evaluate: (ctx: RuleContext) => ScanFinding[];
}

export interface ProcessorInfo {
  name: string;
  category: 'ANALYTICS' | 'PAYMENTS' | 'CRM_ENGAGEMENT' | 'COMMUNICATIONS' | 'OBSERVABILITY';
  dataResidencyDefault: 'MUMBAI_AP_SOUTH_1' | 'US_GLOBAL' | 'EU_GLOBAL' | 'UNKNOWN';
  dpdpRisk: 'HIGH' | 'MEDIUM' | 'LOW';
  requiresTransferNotice: boolean;
}
