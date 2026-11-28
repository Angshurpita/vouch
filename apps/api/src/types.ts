export type ConsentAction = 'GRANTED' | 'WITHDRAWN' | 'EXPIRED';

export type DSARStatus =
  | 'REQUESTED'
  | 'OTP_VERIFIED'
  | 'DISPATCHING_WEBHOOKS'
  | 'LEGAL_HOLD_CHECK'
  | 'CERTIFIED'
  | 'REJECTED';

export type DSARType = 'RTBF_ERASURE' | 'ACCESS' | 'RECTIFICATION' | 'NOMINATION';

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  salt: string; // 64-char hex secret
  publishable_key: string; // pk_live_...
  secret_key_hash: string; // SHA256(sk_live_...)
  data_residency: string;
  created_at: string;
  updated_at: string;
}

export interface NoticePurpose {
  id: string;
  name: string;
  description: Record<string, string>; // e.g. { en: "...", hi: "...", ta: "..." }
  legal_basis: 'CONSENT' | 'LEGITIMATE_USE' | 'LEGAL_OBLIGATION';
  retention_days: number;
  statutory_retention_override?: {
    act: string;
    retention_years: number;
    description: string;
  };
}

export interface Notice {
  id: string;
  tenant_id: string;
  version: string;
  title: string;
  description?: string;
  purposes: NoticePurpose[];
  languages: string[];
  is_active: boolean;
  created_at: string;
}

export interface ConsentLedgerEntry {
  id: string;
  tenant_id: string;
  user_id_hash: string; // 64-char hex HMAC-SHA256
  purpose_id: string;
  notice_version: string;
  action: ConsentAction;
  language_code: string;
  previous_hash: string;
  record_hash: string;
  ip_hash?: string;
  user_agent_masked?: string;
  is_minor: boolean;
  guardian_ref_hash?: string;
  created_at: string;
}

export interface DSARRequest {
  id: string;
  tenant_id: string;
  user_id_hash: string;
  request_type: DSARType;
  status: DSARStatus;
  otp_hash?: string;
  verification_token?: string;
  statutory_deadline: string;
  legal_hold_applied: boolean;
  legal_hold_details?: Record<string, unknown>;
  certificate_id?: string;
  certificate_hash?: string;
  created_at: string;
  updated_at: string;
  certified_at?: string;
}

export interface LegalHold {
  id: string;
  tenant_id: string;
  user_id_hash: string;
  statute: string; // e.g. "GST_ACT_8YR", "PMLA_KYC_5YR"
  statutory_reference: string;
  reason: string;
  anonymized_fields: string[];
  expires_at: string;
  created_at: string;
}

export interface Webhook {
  id: string;
  tenant_id: string;
  url: string;
  secret: string;
  event_types: string[];
  is_active: boolean;
  created_at: string;
}
