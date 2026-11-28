import { ScanFinding, DPDPStatute } from '../rules/types.js';
import { STATUTORY_PENALTY_CEILINGS } from '../constants.js';

export interface StatuteExposure {
  statute: DPDPStatute;
  name: string;
  penaltyCeilingCr: number;
  findingCount: number;
  criticalCount: number;
  highCount: number;
  activeExposureCr: number;
}

export interface ExposureReport {
  totalFindings: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  maxStatutoryCeilingCr: number;
  estimatedPenaltyExposureCr: number;
  dpdpReadinessScore: number; // 0 (worst) to 100 (ready)
  riskTier: 'CRITICAL EXPOSURE' | 'HIGH RISK' | 'MODERATE RISK' | 'COMPLIANT';
  statuteBreakdown: Record<DPDPStatute, StatuteExposure>;
  categoriesIdentified: string[];
  daysRemainingUntilEnforcement: number;
}

const STATUTE_NAMES: Record<DPDPStatute, string> = {
  DPDP_SEC_8_5: 'Section 8(5): Failure to Protect Data / Inadequate Security Safeguards',
  DPDP_SEC_8_6: 'Section 8(6): Failure to Notify Board & Principals of Personal Data Breach',
  DPDP_SEC_9: 'Section 9: Breach of Obligations in Relation to Children',
  DPDP_SEC_4_7: 'Sections 4-7: Notice & Grounds for Processing (Itemized Consent)',
  DPDP_SEC_11_14: 'Sections 11-14: Rights of Data Principals (RTBF Erasure & Grievance)',
  DPDP_SEC_16: 'Section 16: Cross-Border Data Transfer Violations'
};

export function calculateExposure(findings: ScanFinding[]): ExposureReport {
  let criticalCount = 0;
  let highCount = 0;
  let mediumCount = 0;
  let lowCount = 0;

  const categoriesSet = new Set<string>();

  const statuteMap: Record<DPDPStatute, StatuteExposure> = {
    DPDP_SEC_8_5: {
      statute: 'DPDP_SEC_8_5',
      name: STATUTE_NAMES.DPDP_SEC_8_5,
      penaltyCeilingCr: STATUTORY_PENALTY_CEILINGS.DPDP_SEC_8_5,
      findingCount: 0,
      criticalCount: 0,
      highCount: 0,
      activeExposureCr: 0
    },
    DPDP_SEC_8_6: {
      statute: 'DPDP_SEC_8_6',
      name: STATUTE_NAMES.DPDP_SEC_8_6,
      penaltyCeilingCr: STATUTORY_PENALTY_CEILINGS.DPDP_SEC_8_6,
      findingCount: 0,
      criticalCount: 0,
      highCount: 0,
      activeExposureCr: 0
    },
    DPDP_SEC_9: {
      statute: 'DPDP_SEC_9',
      name: STATUTE_NAMES.DPDP_SEC_9,
      penaltyCeilingCr: STATUTORY_PENALTY_CEILINGS.DPDP_SEC_9,
      findingCount: 0,
      criticalCount: 0,
      highCount: 0,
      activeExposureCr: 0
    },
    DPDP_SEC_4_7: {
      statute: 'DPDP_SEC_4_7',
      name: STATUTE_NAMES.DPDP_SEC_4_7,
      penaltyCeilingCr: STATUTORY_PENALTY_CEILINGS.DPDP_SEC_4_7,
      findingCount: 0,
      criticalCount: 0,
      highCount: 0,
      activeExposureCr: 0
    },
    DPDP_SEC_11_14: {
      statute: 'DPDP_SEC_11_14',
      name: STATUTE_NAMES.DPDP_SEC_11_14,
      penaltyCeilingCr: STATUTORY_PENALTY_CEILINGS.DPDP_SEC_11_14,
      findingCount: 0,
      criticalCount: 0,
      highCount: 0,
      activeExposureCr: 0
    },
    DPDP_SEC_16: {
      statute: 'DPDP_SEC_16',
      name: STATUTE_NAMES.DPDP_SEC_16,
      penaltyCeilingCr: STATUTORY_PENALTY_CEILINGS.DPDP_SEC_16,
      findingCount: 0,
      criticalCount: 0,
      highCount: 0,
      activeExposureCr: 0
    }
  };

  for (const f of findings) {
    categoriesSet.add(f.category);
    if (f.severity === 'CRITICAL') criticalCount++;
    else if (f.severity === 'HIGH') highCount++;
    else if (f.severity === 'MEDIUM') mediumCount++;
    else lowCount++;

    const entry = statuteMap[f.statute];
    if (entry) {
      entry.findingCount++;
      if (f.severity === 'CRITICAL') entry.criticalCount++;
      if (f.severity === 'HIGH') entry.highCount++;
      // If at least one finding under this statute, active statutory ceiling applies
      entry.activeExposureCr = entry.penaltyCeilingCr;
    }
  }

  // Max single statute ceiling
  let maxStatutoryCeilingCr = 0;
  for (const entry of Object.values(statuteMap)) {
    if (entry.findingCount > 0 && entry.penaltyCeilingCr > maxStatutoryCeilingCr) {
      maxStatutoryCeilingCr = entry.penaltyCeilingCr;
    }
  }

  // Estimated risk exposure in INR Crores
  // Weighted: Critical = 100%, High = 50%, Med = 20% of respective statutory buckets
  let estimatedExposure = 0;
  for (const entry of Object.values(statuteMap)) {
    if (entry.criticalCount > 0) {
      estimatedExposure = Math.max(estimatedExposure, entry.penaltyCeilingCr);
    } else if (entry.highCount > 0) {
      estimatedExposure = Math.max(estimatedExposure, Math.round(entry.penaltyCeilingCr * 0.5));
    } else if (entry.findingCount > 0) {
      estimatedExposure = Math.max(estimatedExposure, Math.round(entry.penaltyCeilingCr * 0.2));
    }
  }

  // Readiness score: 100 minus weighted penalties
  const deductions = (criticalCount * 25) + (highCount * 12) + (mediumCount * 5) + (lowCount * 1);
  const dpdpReadinessScore = Math.max(0, 100 - deductions);

  let riskTier: ExposureReport['riskTier'] = 'COMPLIANT';
  if (criticalCount > 0 || estimatedExposure >= 200) {
    riskTier = 'CRITICAL EXPOSURE';
  } else if (highCount > 0 || estimatedExposure >= 50) {
    riskTier = 'HIGH RISK';
  } else if (mediumCount > 0) {
    riskTier = 'MODERATE RISK';
  }

  // Days remaining until enforcement deadline: May 13, 2027
  const enforcementDate = new Date('2027-05-13T00:00:00Z').getTime();
  const now = new Date('2026-11-23T00:00:00Z').getTime();
  const daysRemaining = Math.max(0, Math.ceil((enforcementDate - now) / (1000 * 60 * 60 * 24)));

  return {
    totalFindings: findings.length,
    criticalCount,
    highCount,
    mediumCount,
    lowCount,
    maxStatutoryCeilingCr,
    estimatedPenaltyExposureCr: estimatedExposure,
    dpdpReadinessScore,
    riskTier,
    statuteBreakdown: statuteMap,
    categoriesIdentified: Array.from(categoriesSet),
    daysRemainingUntilEnforcement: daysRemaining
  };
}
