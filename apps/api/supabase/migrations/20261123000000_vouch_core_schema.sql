-- ==============================================================================
-- VOUCH (@vouchops) SUPABASE POSTGRESQL SCHEMA (ap-south-1 Mumbai)
-- Zero-PII DPDP Consent-Ops & Cryptographically Verifiable Audit Ledger
-- DPDP Act 2023 & DPDP Rules 2025 Compliance Engine
-- ==============================================================================

-- Enable required cryptographic extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. TENANTS TABLE (Startup / SMB Fiduciary Isolation)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    salt VARCHAR(64) NOT NULL, -- 64-char hex salt for HMAC_SHA256(tenant_salt, user_id)
    publishable_key VARCHAR(120) NOT NULL UNIQUE, -- pk_live_...
    secret_key_hash VARCHAR(64) NOT NULL,        -- SHA256(sk_live_...)
    data_residency VARCHAR(50) NOT NULL DEFAULT 'ap-south-1',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tenants_slug ON tenants(slug);
CREATE INDEX IF NOT EXISTS idx_tenants_pk ON tenants(publishable_key);

-- ------------------------------------------------------------------------------
-- 2. NOTICES TABLE (Multilingual Compiled JSON Notices)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    version VARCHAR(50) NOT NULL, -- e.g. "2026.11.01" or "v1"
    title VARCHAR(255) NOT NULL,
    description TEXT,
    purposes JSONB NOT NULL, -- Array of itemized purposes with i18n descriptions
    languages JSONB NOT NULL DEFAULT '["en", "hi", "ta", "bn", "te", "mr", "gu", "kn"]'::jsonb,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_tenant_notice_version UNIQUE (tenant_id, version)
);

CREATE INDEX IF NOT EXISTS idx_notices_tenant ON notices(tenant_id);
CREATE INDEX IF NOT EXISTS idx_notices_tenant_active ON notices(tenant_id, is_active);

-- ------------------------------------------------------------------------------
-- 3. CONSENT LEDGER (Append-Only Hash-Chained Immutable Audit Trail)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS consent_ledger (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id_hash CHAR(64) NOT NULL, -- OPAQUE HMAC_SHA256(salt, user_id). NEVER RAW PII!
    purpose_id VARCHAR(100) NOT NULL,
    notice_version VARCHAR(50) NOT NULL,
    action VARCHAR(20) NOT NULL CHECK (action IN ('GRANTED', 'WITHDRAWN', 'EXPIRED')),
    language_code VARCHAR(10) NOT NULL DEFAULT 'en',
    previous_hash CHAR(64) NOT NULL, -- SHA-256 of preceding ledger row (or 64 zeros for genesis)
    record_hash CHAR(64) NOT NULL,   -- SHA-256(previous_hash:tenant_id:user_id_hash:purpose_id:notice_version:action:created_at)
    ip_hash CHAR(64),                -- HMAC-hashed IP for fraud prevention without storing raw IP
    user_agent_masked VARCHAR(255),
    is_minor BOOLEAN NOT NULL DEFAULT false,
    guardian_ref_hash CHAR(64),      -- HMAC hash of guardian reference under Sec 9
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Fast lookup indexes for consent verification & audit proof reconstruction
CREATE INDEX IF NOT EXISTS idx_consent_tenant_user ON consent_ledger(tenant_id, user_id_hash);
CREATE INDEX IF NOT EXISTS idx_consent_tenant_user_purpose ON consent_ledger(tenant_id, user_id_hash, purpose_id);
CREATE INDEX IF NOT EXISTS idx_consent_created_at ON consent_ledger(created_at);
CREATE INDEX IF NOT EXISTS idx_consent_hash ON consent_ledger(record_hash);

-- ------------------------------------------------------------------------------
-- 4. NON-NEGOTIABLE IMMUTABILITY ENFORCEMENT (DPDP Sec 8(5) & Rule 6)
-- Prevent any UPDATE, DELETE, or TRUNCATE on the consent ledger.
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION prevent_consent_ledger_tampering()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'DPDP SEC 8(5) VIOLATION: consent_ledger is strictly append-only. Modifying or deleting audit records is prohibited.';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_consent_ledger_immutability ON consent_ledger;
CREATE TRIGGER trg_consent_ledger_immutability
BEFORE UPDATE OR DELETE ON consent_ledger
FOR EACH ROW
EXECUTE FUNCTION prevent_consent_ledger_tampering();

-- Revoke dangerous permissions on consent_ledger
REVOKE UPDATE, DELETE, TRUNCATE ON consent_ledger FROM PUBLIC;

-- ------------------------------------------------------------------------------
-- 5. DSAR REQUESTS TABLE (Right to be Forgotten / Erasure State Machine)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS dsar_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id_hash CHAR(64) NOT NULL,
    request_type VARCHAR(50) NOT NULL CHECK (request_type IN ('RTBF_ERASURE', 'ACCESS', 'RECTIFICATION', 'NOMINATION')),
    status VARCHAR(50) NOT NULL CHECK (status IN (
        'REQUESTED',
        'OTP_VERIFIED',
        'DISPATCHING_WEBHOOKS',
        'LEGAL_HOLD_CHECK',
        'CERTIFIED',
        'REJECTED'
    )),
    otp_hash VARCHAR(64),
    verification_token VARCHAR(128) UNIQUE,
    statutory_deadline TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '30 days'),
    legal_hold_applied BOOLEAN NOT NULL DEFAULT false,
    legal_hold_details JSONB,
    certificate_id VARCHAR(100),
    certificate_hash VARCHAR(64),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    certified_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_dsar_tenant_status ON dsar_requests(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_dsar_user_hash ON dsar_requests(tenant_id, user_id_hash);

-- ------------------------------------------------------------------------------
-- 6. LEGAL HOLDS TABLE (Statutory Exceptions to RTBF)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS legal_holds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id_hash CHAR(64) NOT NULL,
    statute VARCHAR(100) NOT NULL, -- e.g. 'GST_ACT_8YR', 'PMLA_KYC_5YR', 'COMPANIES_ACT_8YR'
    statutory_reference TEXT NOT NULL,
    reason TEXT NOT NULL,
    anonymized_fields JSONB NOT NULL DEFAULT '[]'::jsonb,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_legal_holds_user ON legal_holds(tenant_id, user_id_hash);

-- ------------------------------------------------------------------------------
-- 7. WEBHOOKS TABLE (Signed HMAC Fan-Out Orchestration)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS webhooks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    url VARCHAR(500) NOT NULL,
    secret VARCHAR(64) NOT NULL, -- Secret key for generating HMAC-SHA256 signatures
    event_types JSONB NOT NULL DEFAULT '["rtbf.requested", "consent.withdrawn", "consent.granted"]'::jsonb,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_webhooks_tenant ON webhooks(tenant_id, is_active);

-- ------------------------------------------------------------------------------
-- 8. ROW LEVEL SECURITY (RLS) POLICIES
-- Strict multi-tenant isolation at database engine level
-- ------------------------------------------------------------------------------
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE consent_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE dsar_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE legal_holds ENABLE ROW LEVEL SECURITY;
ALTER TABLE webhooks ENABLE ROW LEVEL SECURITY;

-- Base Tenant Isolation Policies (Scoped to app.current_tenant_id config when set)
CREATE POLICY tenant_isolation_notices ON notices
    FOR ALL
    USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid);

CREATE POLICY tenant_isolation_consent_ledger ON consent_ledger
    FOR ALL
    USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid);

CREATE POLICY tenant_isolation_dsar ON dsar_requests
    FOR ALL
    USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid);

CREATE POLICY tenant_isolation_legal_holds ON legal_holds
    FOR ALL
    USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid);

CREATE POLICY tenant_isolation_webhooks ON webhooks
    FOR ALL
    USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid);
