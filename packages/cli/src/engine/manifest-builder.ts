import { ScanFinding } from '../rules/types.js';
import { KNOWN_PROCESSORS } from '../constants.js';
import * as yaml from 'yaml';

export interface ManifestPurpose {
  id: string;
  name: string;
  description: {
    en: string;
    hi: string;
  };
  legal_basis: 'CONSENT' | 'LEGITIMATE_USE' | 'LEGAL_OBLIGATION';
  retention_days: number;
  statutory_retention_override?: {
    act: string;
    retention_years: number;
    description: string;
  };
  fields: string[];
}

export interface ManifestProcessor {
  name: string;
  role: 'DATA_PROCESSOR';
  category: string;
  data_residency: string;
  cross_border_transfer: boolean;
  dpa_signed: boolean;
}

export interface DPDPManifest {
  apiVersion: 'vouch.dpdp.io/v1alpha1';
  kind: 'DPDPProcessingManifest';
  metadata: {
    name: string;
    generated_by: '@vouchops/cli';
    generated_at: string;
    compliance_target: 'DPDP_ACT_2023_RULES_2025';
    data_residency_region: 'ap-south-1 (Mumbai, India)';
    enforcement_deadline: '2027-05-13';
  };
  spec: {
    data_fiduciary: {
      entity_type: 'STARTUP_OR_SMB';
      grievance_officer: {
        name: 'Designated Grievance Officer';
        email: 'privacy@example.com';
        redressal_timeline_days: 30;
      };
    };
    purposes: ManifestPurpose[];
    third_party_processors: ManifestProcessor[];
    statutory_safeguards: {
      zero_pii_control_plane: true;
      user_id_transformation: 'HMAC_SHA256(tenant_salt, user_id)';
      log_retention_minimum_days: 365;
      breach_reporting_sla_hours: 72;
    };
    rtbf_orchestration: {
      enabled: true;
      webhook_endpoint: '/api/vouch/rtbf-webhook';
      signature_verification: 'HMAC_SHA256';
      legal_hold_exceptions_supported: [
        'GST_ACT_8YR',
        'PMLA_KYC_5YR',
        'COMPANIES_ACT_8YR'
      ];
    };
  };
}

export function buildManifest(
  findings: ScanFinding[],
  appName: string = 'vouch-protected-app'
): DPDPManifest {
  const purposesMap = new Map<string, ManifestPurpose>();
  const processorsMap = new Map<string, ManifestProcessor>();

  // Default core purposes if any PII is detected
  for (const f of findings) {
    if (f.suggestedManifestEntry) {
      const entry = f.suggestedManifestEntry;
      const purposeId = entry.purposeSuggestion;

      if (!purposesMap.has(purposeId)) {
        let name = purposeId.replace(/_/g, ' ').toUpperCase();
        let legalHold: ManifestPurpose['statutory_retention_override'];

        if (entry.category === 'FINANCIAL_ID') {
          legalHold = {
            act: 'Central Goods and Services Tax Act (CGST), 2017 - Sec 36',
            retention_years: 8,
            description: 'Statutory mandate to retain books of accounts and tax invoices for 72 months (8 years).'
          };
        } else if (entry.category === 'GOVERNMENT_ID') {
          legalHold = {
            act: 'Prevention of Money Laundering Act (PMLA), 2002',
            retention_years: 5,
            description: 'Statutory mandate to preserve KYC identity records for 5 years after account closure.'
          };
        }

        purposesMap.set(purposeId, {
          id: purposeId,
          name,
          description: {
            en: `Processing for ${name.toLowerCase()} with itemized consent and zero-PII security safeguards.`,
            hi: `${name.toLowerCase()} के लिए डेटा प्रसंस्करण, डीपीआईडीपी अधिनियम 2023 के तहत सहमति के साथ।`
          },
          legal_basis: entry.legalBasis,
          retention_days: entry.retentionDays,
          statutory_retention_override: legalHold,
          fields: []
        });
      }

      const purpose = purposesMap.get(purposeId)!;
      if (!purpose.fields.includes(entry.field)) {
        purpose.fields.push(entry.field);
      }
    }

    // Check third party processors
    if (f.category === 'THIRD_PARTY_PROCESSOR') {
      for (const [key, proc] of Object.entries(KNOWN_PROCESSORS)) {
        if (f.snippet.toLowerCase().includes(key) || f.id.toLowerCase().includes(key)) {
          if (!processorsMap.has(proc.name)) {
            processorsMap.set(proc.name, {
              name: proc.name,
              role: 'DATA_PROCESSOR',
              category: proc.category,
              data_residency: proc.dataResidencyDefault,
              cross_border_transfer: proc.requiresTransferNotice,
              dpa_signed: false
            });
          }
        }
      }
    }
  }

  // Ensure at least basic account authentication purpose exists
  if (purposesMap.size === 0) {
    purposesMap.set('account_auth', {
      id: 'account_auth',
      name: 'ACCOUNT AUTHENTICATION & SECURITY',
      description: {
        en: 'Essential authentication and security verification under Section 4(1).',
        hi: 'खाता प्रमाणीकरण और सुरक्षा सत्यापन।'
      },
      legal_basis: 'CONSENT',
      retention_days: 365,
      fields: ['user.id', 'user.phone', 'user.email']
    });
  }

  return {
    apiVersion: 'vouch.dpdp.io/v1alpha1',
    kind: 'DPDPProcessingManifest',
    metadata: {
      name: appName,
      generated_by: '@vouchops/cli',
      generated_at: new Date().toISOString(),
      compliance_target: 'DPDP_ACT_2023_RULES_2025',
      data_residency_region: 'ap-south-1 (Mumbai, India)',
      enforcement_deadline: '2027-05-13'
    },
    spec: {
      data_fiduciary: {
        entity_type: 'STARTUP_OR_SMB',
        grievance_officer: {
          name: 'Designated Grievance Officer',
          email: 'privacy@example.com',
          redressal_timeline_days: 30
        }
      },
      purposes: Array.from(purposesMap.values()),
      third_party_processors: Array.from(processorsMap.values()),
      statutory_safeguards: {
        zero_pii_control_plane: true,
        user_id_transformation: 'HMAC_SHA256(tenant_salt, user_id)',
        log_retention_minimum_days: 365,
        breach_reporting_sla_hours: 72
      },
      rtbf_orchestration: {
        enabled: true,
        webhook_endpoint: '/api/vouch/rtbf-webhook',
        signature_verification: 'HMAC_SHA256',
        legal_hold_exceptions_supported: [
          'GST_ACT_8YR',
          'PMLA_KYC_5YR',
          'COMPANIES_ACT_8YR'
        ]
      }
    }
  };
}

export function formatManifestYaml(manifest: DPDPManifest): string {
  const header = `# ==============================================================================
# VOUCH (@vouchops) DPDP PROCESSING MANIFEST (RoPA)
# Statutory Record of Processing Activities under DPDP Act 2023 & DPDP Rules 2025
# Zero-PII Architecture | All data residency locked to Mumbai (ap-south-1)
# ==============================================================================

`;
  return header + yaml.stringify(manifest, { indent: 2 });
}
