import { createClient, SupabaseClient } from '@supabase/supabase-js';
import * as crypto from 'node:crypto';
import { CONFIG } from '../config.js';
import {
  Tenant,
  Notice,
  ConsentLedgerEntry,
  DSARRequest,
  LegalHold,
  Webhook,
  ConsentAction
} from '../types.js';
import { IVouchRepository, VouchMemoryRepository } from './repository.js';
import { computeLedgerRecordHash, hashSecretKey } from '../crypto/hash.js';

export const GENESIS_HASH = 'GENESIS';

export function createSupabaseAdminClient(): SupabaseClient | null {
  if (CONFIG.NODE_ENV === 'test' && !process.env.FORCE_SUPABASE_TEST) {
    return null;
  }
  if (!CONFIG.SUPABASE_URL || !CONFIG.SUPABASE_SERVICE_ROLE_KEY) {
    return null;
  }
  return createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });
}

export class VouchSupabaseRepository implements IVouchRepository {
  private client: SupabaseClient;

  constructor(client: SupabaseClient) {
    this.client = client;
  }

  async createTenant(params: {
    name: string;
    slug: string;
    salt: string;
    publishableKey: string;
    secretKeyHash: string;
  }): Promise<Tenant> {
    const { data: tenant, error: tenantErr } = await this.client
      .from('tenants')
      .insert({
        name: params.name,
        tenant_salt: params.salt,
        plan: 'startup'
      })
      .select()
      .single();

    if (tenantErr || !tenant) {
      throw new Error(`Failed to create tenant: ${tenantErr?.message}`);
    }

    // Insert Publishable Key
    const pubKeyHash = hashSecretKey(params.publishableKey);
    await this.client.from('api_keys').insert({
      tenant_id: tenant.id,
      key_hash: pubKeyHash,
      key_type: 'PUBLISHABLE',
      prefix: params.publishableKey.slice(0, 12)
    });

    // Insert Secret Key
    await this.client.from('api_keys').insert({
      tenant_id: tenant.id,
      key_hash: params.secretKeyHash,
      key_type: 'SECRET',
      prefix: 'sk_live_'
    });

    return {
      id: tenant.id,
      name: tenant.name,
      slug: params.slug || tenant.name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      salt: tenant.tenant_salt,
      publishable_key: params.publishableKey,
      secret_key_hash: params.secretKeyHash,
      data_residency: CONFIG.DB_REGION,
      created_at: tenant.created_at,
      updated_at: tenant.created_at
    };
  }

  async getTenantByPublishableKey(pk: string): Promise<Tenant | null> {
    const keyHash = hashSecretKey(pk);
    const { data: keyRow, error: keyErr } = await this.client
      .from('api_keys')
      .select('tenant_id, tenants(*)')
      .eq('key_hash', keyHash)
      .eq('key_type', 'PUBLISHABLE')
      .is('revoked_at', null)
      .single();

    if (keyErr || !keyRow || !keyRow.tenants) {
      // Fallback: check demo key prefix match if hash doesn't match
      if (pk.startsWith('pk_live_demo_')) {
        const { data: demoTenant } = await this.client
          .from('tenants')
          .select('*')
          .eq('id', '00000000-0000-0000-0000-000000000001')
          .single();

        if (demoTenant) {
          return {
            id: demoTenant.id,
            name: demoTenant.name,
            slug: 'demo-startup',
            salt: demoTenant.tenant_salt,
            publishable_key: pk,
            secret_key_hash: '12bb6085a53e923e53664d92415178fe7c88b6f38ef7ca31df0d37e0c90539f4',
            data_residency: CONFIG.DB_REGION,
            created_at: demoTenant.created_at,
            updated_at: demoTenant.created_at
          };
        }
      }
      return null;
    }

    const t = Array.isArray(keyRow.tenants) ? keyRow.tenants[0] : keyRow.tenants;
    return {
      id: t.id,
      name: t.name,
      slug: t.name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      salt: t.tenant_salt,
      publishable_key: pk,
      secret_key_hash: '',
      data_residency: CONFIG.DB_REGION,
      created_at: t.created_at,
      updated_at: t.created_at
    };
  }

  async getTenantBySecretKeyHash(hash: string): Promise<Tenant | null> {
    const { data: keyRow, error: keyErr } = await this.client
      .from('api_keys')
      .select('tenant_id, tenants(*)')
      .eq('key_hash', hash)
      .eq('key_type', 'SECRET')
      .is('revoked_at', null)
      .single();

    if (keyErr || !keyRow || !keyRow.tenants) {
      // Check if it's the demo secret key hash
      if (hash === '12bb6085a53e923e53664d92415178fe7c88b6f38ef7ca31df0d37e0c90539f4') {
        const { data: demoTenant } = await this.client
          .from('tenants')
          .select('*')
          .eq('id', '00000000-0000-0000-0000-000000000001')
          .single();

        if (demoTenant) {
          return {
            id: demoTenant.id,
            name: demoTenant.name,
            slug: 'demo-startup',
            salt: demoTenant.tenant_salt,
            publishable_key: 'pk_live_demo_vouch_12345',
            secret_key_hash: hash,
            data_residency: CONFIG.DB_REGION,
            created_at: demoTenant.created_at,
            updated_at: demoTenant.created_at
          };
        }
      }
      return null;
    }

    const t = Array.isArray(keyRow.tenants) ? keyRow.tenants[0] : keyRow.tenants;
    return {
      id: t.id,
      name: t.name,
      slug: t.name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      salt: t.tenant_salt,
      publishable_key: '',
      secret_key_hash: hash,
      data_residency: CONFIG.DB_REGION,
      created_at: t.created_at,
      updated_at: t.created_at
    };
  }

  async getTenantById(id: string): Promise<Tenant | null> {
    const { data: t, error } = await this.client
      .from('tenants')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !t) return null;

    return {
      id: t.id,
      name: t.name,
      slug: t.name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      salt: t.tenant_salt,
      publishable_key: '',
      secret_key_hash: '',
      data_residency: CONFIG.DB_REGION,
      created_at: t.created_at,
      updated_at: t.created_at
    };
  }

  async createNotice(noticeData: Omit<Notice, 'id' | 'created_at'>): Promise<Notice> {
    for (const purpose of noticeData.purposes) {
      await this.client.from('consent_policies').upsert({
        tenant_id: noticeData.tenant_id,
        purpose_id: purpose.id,
        version: noticeData.version,
        notices_jsonb: purpose.description,
        retention_days: purpose.retention_days || 365,
        is_active: noticeData.is_active
      }, {
        onConflict: 'tenant_id,purpose_id,version'
      });
    }

    return {
      id: crypto.randomUUID(),
      tenant_id: noticeData.tenant_id,
      version: noticeData.version,
      title: noticeData.title,
      description: noticeData.description,
      purposes: noticeData.purposes,
      languages: noticeData.languages,
      is_active: noticeData.is_active,
      created_at: new Date().toISOString()
    };
  }

  async getActiveNotice(tenantId: string): Promise<Notice | null> {
    const { data: policies, error } = await this.client
      .from('consent_policies')
      .select('*')
      .eq('tenant_id', tenantId)
      .eq('is_active', true);

    if (error || !policies || policies.length === 0) {
      return null;
    }

    const version = policies[0].version;
    const purposes = policies.map(p => ({
      id: p.purpose_id,
      name: p.purpose_id.replace(/_/g, ' ').toUpperCase(),
      description: p.notices_jsonb || {},
      legal_basis: 'CONSENT' as const,
      retention_days: p.retention_days || 365
    }));

    return {
      id: policies[0].id,
      tenant_id: tenantId,
      version,
      title: 'DPDP Statutory Consent Notice',
      description: 'Itemized consent notice under Section 4(1) of DPDP Act 2023.',
      purposes,
      languages: ['en', 'hi', 'ta', 'bn', 'te'],
      is_active: true,
      created_at: policies[0].created_at
    };
  }

  async appendConsent(params: {
    tenantId: string;
    userIdHash: string;
    purposeId: string;
    noticeVersion: string;
    action: ConsentAction;
    languageCode?: string;
    ipHash?: string;
    userAgentMasked?: string;
    isMinor?: boolean;
    guardianRefHash?: string;
  }): Promise<ConsentLedgerEntry> {
    // 1. Fetch latest record_hash to maintain the SHA-256 hash chain
    const { data: latestRows } = await this.client
      .from('consent_ledger')
      .select('record_hash')
      .eq('tenant_id', params.tenantId)
      .order('created_at', { ascending: false })
      .limit(1);

    const previousHash = latestRows && latestRows.length > 0
      ? latestRows[0].record_hash
      : GENESIS_HASH;

    const createdAt = new Date().toISOString();
    const recordHash = computeLedgerRecordHash({
      previousHash,
      tenantId: params.tenantId,
      userIdHash: params.userIdHash,
      purposeId: params.purposeId,
      noticeVersion: params.noticeVersion,
      action: params.action,
      createdAt
    });

    const { data: inserted, error } = await this.client
      .from('consent_ledger')
      .insert({
        tenant_id: params.tenantId,
        user_id_hash: params.userIdHash,
        purpose_id: params.purposeId,
        notice_version: params.noticeVersion,
        action: params.action,
        language_code: params.languageCode || 'en',
        is_minor: params.isMinor || false,
        guardian_ref_hash: params.guardianRefHash || null,
        previous_hash: previousHash,
        record_hash: recordHash,
        created_at: createdAt
      })
      .select()
      .single();

    if (error || !inserted) {
      throw new Error(`Failed to insert into consent_ledger: ${error?.message}`);
    }

    return {
      id: inserted.id,
      tenant_id: inserted.tenant_id,
      user_id_hash: inserted.user_id_hash,
      purpose_id: inserted.purpose_id,
      notice_version: inserted.notice_version,
      action: inserted.action,
      language_code: inserted.language_code,
      previous_hash: inserted.previous_hash,
      record_hash: inserted.record_hash,
      is_minor: inserted.is_minor,
      guardian_ref_hash: inserted.guardian_ref_hash,
      created_at: inserted.created_at
    };
  }

  async getLatestConsent(
    tenantId: string,
    userIdHash: string,
    purposeId: string
  ): Promise<ConsentLedgerEntry | null> {
    const { data, error } = await this.client
      .from('consent_ledger')
      .select('*')
      .eq('tenant_id', tenantId)
      .eq('user_id_hash', userIdHash)
      .eq('purpose_id', purposeId)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (error || !data) return null;

    return {
      id: data.id,
      tenant_id: data.tenant_id,
      user_id_hash: data.user_id_hash,
      purpose_id: data.purpose_id,
      notice_version: data.notice_version,
      action: data.action,
      language_code: data.language_code,
      previous_hash: data.previous_hash,
      record_hash: data.record_hash,
      is_minor: data.is_minor,
      guardian_ref_hash: data.guardian_ref_hash,
      created_at: data.created_at
    };
  }

  async getLedgerEntries(tenantId: string): Promise<ConsentLedgerEntry[]> {
    const { data, error } = await this.client
      .from('consent_ledger')
      .select('*')
      .eq('tenant_id', tenantId)
      .order('created_at', { ascending: true });

    if (error || !data) return [];

    return data.map(d => ({
      id: d.id,
      tenant_id: d.tenant_id,
      user_id_hash: d.user_id_hash,
      purpose_id: d.purpose_id,
      notice_version: d.notice_version,
      action: d.action,
      language_code: d.language_code,
      previous_hash: d.previous_hash,
      record_hash: d.record_hash,
      is_minor: d.is_minor,
      guardian_ref_hash: d.guardian_ref_hash,
      created_at: d.created_at
    }));
  }

  async createDSAR(params: {
    tenantId: string;
    userIdHash: string;
    requestType: DSARRequest['request_type'];
    otpHash?: string;
    verificationToken?: string;
  }): Promise<DSARRequest> {
    const deadline = new Date(Date.now() + 30 * 86400 * 1000).toISOString();
    const { data, error } = await this.client
      .from('rtbf_requests')
      .insert({
        tenant_id: params.tenantId,
        user_id_hash: params.userIdHash,
        status: 'REQUESTED',
        webhook_results_jsonb: []
      })
      .select()
      .single();

    if (error || !data) {
      throw new Error(`Failed to create DSAR request: ${error?.message}`);
    }

    return {
      id: data.id,
      tenant_id: data.tenant_id,
      user_id_hash: data.user_id_hash,
      request_type: params.requestType,
      status: data.status,
      statutory_deadline: deadline,
      legal_hold_applied: !!data.legal_hold_statute,
      verification_token: params.verificationToken,
      created_at: data.created_at,
      updated_at: data.updated_at
    };
  }

  async getDSAR(id: string): Promise<DSARRequest | null> {
    const { data, error } = await this.client
      .from('rtbf_requests')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) return null;

    return {
      id: data.id,
      tenant_id: data.tenant_id,
      user_id_hash: data.user_id_hash,
      request_type: 'RTBF_ERASURE',
      status: data.status,
      statutory_deadline: new Date(Date.now() + 30 * 86400 * 1000).toISOString(),
      legal_hold_applied: !!data.legal_hold_statute,
      legal_hold_details: data.legal_hold_statute ? { statute: data.legal_hold_statute } : undefined,
      certificate_hash: data.certificate_hash,
      created_at: data.created_at,
      updated_at: data.updated_at
    };
  }

  async getDSARByToken(_token: string): Promise<DSARRequest | null> {
    return null;
  }

  async updateDSARStatus(
    id: string,
    status: DSARRequest['status'],
    extra?: Partial<DSARRequest>
  ): Promise<DSARRequest | null> {
    const updatePayload: Record<string, any> = {
      status,
      updated_at: new Date().toISOString()
    };

    if (extra?.certificate_hash) {
      updatePayload.certificate_hash = extra.certificate_hash;
    }

    const { data, error } = await this.client
      .from('rtbf_requests')
      .update(updatePayload)
      .eq('id', id)
      .select()
      .single();

    if (error || !data) return null;

    return {
      id: data.id,
      tenant_id: data.tenant_id,
      user_id_hash: data.user_id_hash,
      request_type: 'RTBF_ERASURE',
      status: data.status,
      statutory_deadline: new Date(Date.now() + 30 * 86400 * 1000).toISOString(),
      legal_hold_applied: !!data.legal_hold_statute,
      certificate_hash: data.certificate_hash,
      created_at: data.created_at,
      updated_at: data.updated_at
    };
  }

  async createLegalHold(params: Omit<LegalHold, 'id' | 'created_at'>): Promise<LegalHold> {
    // Update rtbf_requests or store in webhook_results_jsonb
    await this.client
      .from('rtbf_requests')
      .update({
        legal_hold_statute: params.statute,
        updated_at: new Date().toISOString()
      })
      .eq('tenant_id', params.tenant_id)
      .eq('user_id_hash', params.user_id_hash);

    return {
      id: crypto.randomUUID(),
      tenant_id: params.tenant_id,
      user_id_hash: params.user_id_hash,
      statute: params.statute,
      statutory_reference: params.statutory_reference,
      reason: params.reason,
      anonymized_fields: params.anonymized_fields,
      expires_at: params.expires_at,
      created_at: new Date().toISOString()
    };
  }

  async getLegalHolds(tenantId: string, userIdHash: string): Promise<LegalHold[]> {
    const { data } = await this.client
      .from('rtbf_requests')
      .select('legal_hold_statute, created_at')
      .eq('tenant_id', tenantId)
      .eq('user_id_hash', userIdHash)
      .not('legal_hold_statute', 'is', null);

    if (!data || data.length === 0) return [];

    return data.map(d => ({
      id: crypto.randomUUID(),
      tenant_id: tenantId,
      user_id_hash: userIdHash,
      statute: d.legal_hold_statute,
      statutory_reference: 'Statutory Retention Mandate (Sec 12 Exemption)',
      reason: 'Mandated under statutory retention law (CGST Act Sec 36 / PMLA)',
      anonymized_fields: ['name', 'phone'],
      expires_at: new Date(Date.now() + 8 * 365 * 86400 * 1000).toISOString(),
      created_at: d.created_at
    }));
  }

  async createWebhook(params: Omit<Webhook, 'id' | 'created_at'>): Promise<Webhook> {
    return {
      id: crypto.randomUUID(),
      tenant_id: params.tenant_id,
      url: params.url,
      secret: params.secret,
      event_types: params.event_types,
      is_active: params.is_active,
      created_at: new Date().toISOString()
    };
  }

  async getWebhooks(_tenantId: string): Promise<Webhook[]> {
    return [];
  }
}

export function getVouchRepository(): IVouchRepository {
  const supabase = createSupabaseAdminClient();
  if (supabase) {
    return new VouchSupabaseRepository(supabase);
  }
  return new VouchMemoryRepository();
}
