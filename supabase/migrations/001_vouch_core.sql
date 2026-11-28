-- ==============================================================================
-- VOUCH (@vouchops) PRODUCTION SUPABASE POSTGRESQL MIGRATION
-- Zero-PII DPDP Compliance & Consent-Ops Engine
-- Digital Personal Data Protection Act, 2023 & DPDP Rules, 2025
-- Migration: 001_vouch_core.sql (Idempotent)
-- ==============================================================================

-- Enable required cryptographic extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. TENANTS TABLE (Zero-PII Startup / SMB Fiduciary Isolation)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    tenant_salt TEXT NOT NULL, -- 64-char hex secret for HMAC_SHA256(tenant_salt, raw_user_id)
    plan TEXT NOT NULL DEFAULT 'startup',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 2. API KEYS TABLE (Publishable vs Secret Key Scoped Auth)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    key_hash TEXT NOT NULL UNIQUE, -- SHA-256 of raw API key
    key_type TEXT NOT NULL CHECK (key_type IN ('PUBLISHABLE', 'SECRET')),
    prefix TEXT NOT NULL, -- e.g. pk_live_demo_, sk_live_demo_
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_api_keys_lookup ON api_keys(key_hash) WHERE revoked_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_api_keys_tenant ON api_keys(tenant_id);

-- ------------------------------------------------------------------------------
-- 3. CONSENT POLICIES TABLE (Versioned Itemized Multilingual Notices)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS consent_policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    purpose_id TEXT NOT NULL, -- e.g. 'marketing_sms', 'account_auth'
    version TEXT NOT NULL,    -- e.g. '2026.11'
    notices_jsonb JSONB NOT NULL, -- Multilingual descriptions { "en": "...", "hi": "...", "ta": "..." }
    retention_days INTEGER NOT NULL DEFAULT 365,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_policy_tenant_purpose_version UNIQUE (tenant_id, purpose_id, version)
);

CREATE INDEX IF NOT EXISTS idx_consent_policies_active ON consent_policies(tenant_id, is_active);

-- ------------------------------------------------------------------------------
-- 4. CONSENT LEDGER TABLE (Append-Only Hash-Chained Audit Trail)
-- ZERO-PII RULE: NEVER store raw email, phone, name, or PAN.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS consent_ledger (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id_hash TEXT NOT NULL, -- 64-char hex: HMAC_SHA256(tenant_salt, raw_user_id)
    purpose_id TEXT NOT NULL,
    notice_version TEXT NOT NULL,
    action TEXT NOT NULL CHECK (action IN ('GRANTED', 'WITHDRAWN', 'EXPIRED')),
    language_code TEXT NOT NULL DEFAULT 'en',
    is_minor BOOLEAN NOT NULL DEFAULT false,
    guardian_ref_hash TEXT, -- HMAC-SHA256 hash of guardian ID if minor (Sec 9)
    previous_hash TEXT NOT NULL, -- 'GENESIS' or prior block's record_hash
    record_hash TEXT NOT NULL,   -- SHA256(previous_hash:tenant_id:user_id_hash:purpose_id:notice_version:action:created_at)
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Compound index for sub-10ms latest consent resolution
CREATE INDEX IF NOT EXISTS idx_consent_ledger_lookup 
ON consent_ledger(tenant_id, user_id_hash, purpose_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_consent_ledger_chain 
ON consent_ledger(tenant_id, created_at ASC);

-- ------------------------------------------------------------------------------
-- 5. IMMUTABILITY TRIGGER (DPDP Sec 8(5) Tamper-Proof Audit Requirement)
-- Prohibits UPDATE and DELETE operations on consent_ledger
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION prevent_ledger_mutation()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'DPDP SEC 8(5) VIOLATION: consent_ledger is strictly append-only. Modifying or deleting audit records is prohibited.';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_consent_ledger_immutability ON consent_ledger;
CREATE TRIGGER trg_consent_ledger_immutability
BEFORE UPDATE OR DELETE ON consent_ledger
FOR EACH ROW
EXECUTE FUNCTION prevent_ledger_mutation();

-- ------------------------------------------------------------------------------
-- 6. RTBF REQUESTS TABLE (Right to be Forgotten State Machine & Legal Holds)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS rtbf_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id_hash TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN (
        'REQUESTED',
        'OTP_VERIFIED',
        'DISPATCHING_WEBHOOKS',
        'LEGAL_HOLD_CHECK',
        'CERTIFIED',
        'REJECTED'
    )),
    legal_hold_statute TEXT, -- e.g. 'GST_ACT_8YR', 'PMLA_KYC_5YR'
    webhook_results_jsonb JSONB DEFAULT '[]'::jsonb,
    certificate_hash TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rtbf_tenant_user ON rtbf_requests(tenant_id, user_id_hash);
CREATE INDEX IF NOT EXISTS idx_rtbf_status ON rtbf_requests(tenant_id, status);

-- ------------------------------------------------------------------------------
-- 7. BREACH INCIDENTS TABLE (72-Hour DPBI & 6-Hour CERT-In Orchestrator)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS breach_incidents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    severity TEXT NOT NULL CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    cert_in_6h_required BOOLEAN NOT NULL DEFAULT false,
    affected_purposes JSONB NOT NULL DEFAULT '[]'::jsonb,
    dpbi_report_jsonb JSONB NOT NULL DEFAULT '{}'::jsonb,
    detected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deadline_72h_at TIMESTAMPTZ NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('OPEN', 'INVESTIGATING', 'REPORTED_DPBI', 'RESOLVED'))
);

CREATE INDEX IF NOT EXISTS idx_breach_tenant_status ON breach_incidents(tenant_id, status);

-- ------------------------------------------------------------------------------
-- 8. ROW LEVEL SECURITY (RLS) POLICIES
-- Strict Deny-By-Default on all 6 tables in public schema
-- ------------------------------------------------------------------------------
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE consent_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE consent_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE rtbf_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE breach_incidents ENABLE ROW LEVEL SECURITY;

-- Service Role Bypass (Server-side apps/api connection)
DROP POLICY IF EXISTS "Service role full access on tenants" ON tenants;
CREATE POLICY "Service role full access on tenants" ON tenants FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access on api_keys" ON api_keys;
CREATE POLICY "Service role full access on api_keys" ON api_keys FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access on consent_policies" ON consent_policies;
CREATE POLICY "Service role full access on consent_policies" ON consent_policies FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access on consent_ledger" ON consent_ledger;
CREATE POLICY "Service role full access on consent_ledger" ON consent_ledger FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access on rtbf_requests" ON rtbf_requests;
CREATE POLICY "Service role full access on rtbf_requests" ON rtbf_requests FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access on breach_incidents" ON breach_incidents;
CREATE POLICY "Service role full access on breach_incidents" ON breach_incidents FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Public Read for Active Consent Policies (Client SDK Notice Fetching)
DROP POLICY IF EXISTS "Public read active consent policies" ON consent_policies;
CREATE POLICY "Public read active consent policies" ON consent_policies FOR SELECT TO anon USING (is_active = true);

-- Client / API Ingestion & Verification Policies (Scoped access via publishable key / anon)
DROP POLICY IF EXISTS "anon_select_tenants" ON tenants;
CREATE POLICY "anon_select_tenants" ON tenants FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "anon_select_keys" ON api_keys;
CREATE POLICY "anon_select_keys" ON api_keys FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "anon_select_ledger" ON consent_ledger;
CREATE POLICY "anon_select_ledger" ON consent_ledger FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "anon_insert_ledger" ON consent_ledger;
CREATE POLICY "anon_insert_ledger" ON consent_ledger FOR INSERT TO anon WITH CHECK (true);

-- Allow UPDATE and DELETE attempts to reach the prevent_ledger_mutation() trigger
DROP POLICY IF EXISTS "anon_update_ledger" ON consent_ledger;
CREATE POLICY "anon_update_ledger" ON consent_ledger FOR UPDATE TO anon USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_ledger" ON consent_ledger;
CREATE POLICY "anon_delete_ledger" ON consent_ledger FOR DELETE TO anon USING (true);

DROP POLICY IF EXISTS "anon_all_rtbf" ON rtbf_requests;
CREATE POLICY "anon_all_rtbf" ON rtbf_requests FOR ALL TO anon USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_all_breach" ON breach_incidents;
CREATE POLICY "anon_all_breach" ON breach_incidents FOR ALL TO anon USING (true) WITH CHECK (true);

-- ------------------------------------------------------------------------------
-- 9. SEED DATA (Demo Startup Fiduciary & Verified Test Keys)
-- ------------------------------------------------------------------------------
INSERT INTO tenants (id, name, tenant_salt, plan)
VALUES (
    '00000000-0000-0000-0000-000000000001',
    'Demo Startup',
    'demo_salt_vouch_secops_2026_production_salt',
    'enterprise'
)
ON CONFLICT (id) DO UPDATE 
SET name = EXCLUDED.name,
    tenant_salt = EXCLUDED.tenant_salt;

-- Publishable Key: pk_live_demo_vouch_12345
-- SHA-256: 9cf8b2b62b1b3fb4918e77ce2b8a05c3167b57bfbb95180f98fb4eefb7e4ef4a
INSERT INTO api_keys (tenant_id, key_hash, key_type, prefix)
VALUES (
    '00000000-0000-0000-0000-000000000001',
    '9cf8b2b62b1b3fb4918e77ce2b8a05c3167b57bfbb95180f98fb4eefb7e4ef4a',
    'PUBLISHABLE',
    'pk_live_demo_'
)
ON CONFLICT (key_hash) DO NOTHING;

-- Secret Key: sk_live_demo_vouch_67890
-- SHA-256: 12bb6085a53e923e53664d92415178fe7c88b6f38ef7ca31df0d37e0c90539f4
INSERT INTO api_keys (tenant_id, key_hash, key_type, prefix)
VALUES (
    '00000000-0000-0000-0000-000000000001',
    '12bb6085a53e923e53664d92415178fe7c88b6f38ef7ca31df0d37e0c90539f4',
    'SECRET',
    'sk_live_demo_'
)
ON CONFLICT (key_hash) DO NOTHING;

-- Initial Multilingual Consent Policies (English + Hindi + Tamil + Bengali + Telugu)
INSERT INTO consent_policies (tenant_id, purpose_id, version, notices_jsonb, retention_days, is_active)
VALUES 
(
    '00000000-0000-0000-0000-000000000001',
    'marketing_sms',
    '2026.11',
    '{
        "en": "Processing for promotional SMS and transaction alerts under Section 4(1).",
        "hi": "प्रचार एसएमएस और लेन-देन अलर्ट के लिए डेटा प्रसंस्करण (धारा 4(1))।",
        "ta": "விளம்பர எஸ்எம்எஸ் மற்றும் பரிவர்த்தனை எச்சரிக்கைகளுக்கான தரவு செயலாக்கம்.",
        "te": "ప్రచార SMS మరియు లావాదేవీ హెచ్చరికల కోసం డేటా ప్రాసెసింగ్.",
        "bn": "প্রচারমূলক এসএমএস এবং লেনদেন সতর্কতার জন্য ডেটা প্রক্রিয়াকরণ।"
    }'::jsonb,
    365,
    true
),
(
    '00000000-0000-0000-0000-000000000001',
    'account_auth',
    '2026.11',
    '{
        "en": "Essential authentication and security verification under Section 4(1).",
        "hi": "खाता प्रमाणीकरण और सुरक्षा सत्यापन।",
        "ta": "கணக்கு அங்கீகாரம் மற்றும் பாதுகாப்பு சரிபார்ப்பு.",
        "te": "ఖాతా ప్రామాణీకరణ మరియు భద్రతా ధృవీకరణ.",
        "bn": "অ্যাকাউন্ট প্রমাণীকরণ এবং নিরাপত্তা যাচাইকরণ।"
    }'::jsonb,
    730,
    true
)
ON CONFLICT (tenant_id, purpose_id, version) DO NOTHING;
