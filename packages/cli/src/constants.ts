export const STATUTORY_PENALTY_CEILINGS = {
  DPDP_SEC_8_5: 250,   // Failure to take reasonable security safeguards to prevent personal data breach
  DPDP_SEC_8_6: 200,   // Failure to notify Board and affected Data Principals of a personal data breach
  DPDP_SEC_9: 200,     // Non-fulfillment of obligations in relation to children
  DPDP_SEC_4_7: 50,    // Breach in notice and consent obligations
  DPDP_SEC_11_14: 50,  // Failure to fulfill rights of Data Principals (RTBF, grievance)
  DPDP_SEC_16: 250     // Cross-border data transfer violations
} as const;

export const DPDP_DEADLINE = '2027-05-13';

export const KNOWN_PROCESSORS: Record<string, {
  name: string;
  category: 'ANALYTICS' | 'PAYMENTS' | 'CRM_ENGAGEMENT' | 'COMMUNICATIONS' | 'OBSERVABILITY';
  dataResidencyDefault: 'MUMBAI_AP_SOUTH_1' | 'US_GLOBAL' | 'EU_GLOBAL' | 'UNKNOWN';
  dpdpRisk: 'HIGH' | 'MEDIUM' | 'LOW';
  requiresTransferNotice: boolean;
}> = {
  mixpanel: {
    name: 'Mixpanel',
    category: 'ANALYTICS',
    dataResidencyDefault: 'US_GLOBAL',
    dpdpRisk: 'HIGH',
    requiresTransferNotice: true
  },
  segment: {
    name: 'Twilio Segment',
    category: 'ANALYTICS',
    dataResidencyDefault: 'US_GLOBAL',
    dpdpRisk: 'HIGH',
    requiresTransferNotice: true
  },
  clevertap: {
    name: 'CleverTap',
    category: 'CRM_ENGAGEMENT',
    dataResidencyDefault: 'MUMBAI_AP_SOUTH_1',
    dpdpRisk: 'LOW',
    requiresTransferNotice: false
  },
  webengage: {
    name: 'WebEngage',
    category: 'CRM_ENGAGEMENT',
    dataResidencyDefault: 'MUMBAI_AP_SOUTH_1',
    dpdpRisk: 'LOW',
    requiresTransferNotice: false
  },
  razorpay: {
    name: 'Razorpay',
    category: 'PAYMENTS',
    dataResidencyDefault: 'MUMBAI_AP_SOUTH_1',
    dpdpRisk: 'LOW',
    requiresTransferNotice: false
  },
  cashfree: {
    name: 'Cashfree Payments',
    category: 'PAYMENTS',
    dataResidencyDefault: 'MUMBAI_AP_SOUTH_1',
    dpdpRisk: 'LOW',
    requiresTransferNotice: false
  },
  amplitude: {
    name: 'Amplitude',
    category: 'ANALYTICS',
    dataResidencyDefault: 'US_GLOBAL',
    dpdpRisk: 'HIGH',
    requiresTransferNotice: true
  },
  appsflyer: {
    name: 'AppsFlyer',
    category: 'ANALYTICS',
    dataResidencyDefault: 'US_GLOBAL',
    dpdpRisk: 'HIGH',
    requiresTransferNotice: true
  },
  sentry: {
    name: 'Sentry',
    category: 'OBSERVABILITY',
    dataResidencyDefault: 'US_GLOBAL',
    dpdpRisk: 'MEDIUM',
    requiresTransferNotice: true
  },
  datadog: {
    name: 'Datadog',
    category: 'OBSERVABILITY',
    dataResidencyDefault: 'US_GLOBAL',
    dpdpRisk: 'MEDIUM',
    requiresTransferNotice: true
  },
  stripe: {
    name: 'Stripe',
    category: 'PAYMENTS',
    dataResidencyDefault: 'US_GLOBAL',
    dpdpRisk: 'MEDIUM',
    requiresTransferNotice: true
  },
  intercom: {
    name: 'Intercom',
    category: 'COMMUNICATIONS',
    dataResidencyDefault: 'US_GLOBAL',
    dpdpRisk: 'HIGH',
    requiresTransferNotice: true
  }
};
