import * as crypto from 'node:crypto';
import {
  Tenant,
  Notice,
  ConsentLedgerEntry,
  DSARRequest,
  LegalHold,
  Webhook,
  ConsentAction
} from '../types.js';
import { computeLedgerRecordHash, GENESIS_HASH } from '../crypto/hash.js';

export interface IVouchRepository {
  // Tenant operations
  createTenant(params: { name: string; slug: string; salt: string; publishableKey: string; secretKeyHash: string }): Promise<Tenant>;
  getTenantByPublishableKey(pk: string): Promise<Tenant | null>;
  getTenantBySecretKeyHash(hash: string): Promise<Tenant | null>;
  getTenantById(id: string): Promise<Tenant | null>;

  // Notice operations
  createNotice(notice: Omit<Notice, 'id' | 'created_at'>): Promise<Notice>;
  getActiveNotice(tenantId: string): Promise<Notice | null>;

  // Consent Ledger (Append-Only)
  appendConsent(params: {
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
  }): Promise<ConsentLedgerEntry>;

  getLatestConsent(tenantId: string, userIdHash: string, purposeId: string): Promise<ConsentLedgerEntry | null>;
  getLedgerEntries(tenantId: string): Promise<ConsentLedgerEntry[]>;

  // DSAR & Legal Holds
  createDSAR(params: {
    tenantId: string;
    userIdHash: string;
    requestType: DSARRequest['request_type'];
    otpHash?: string;
    verificationToken?: string;
  }): Promise<DSARRequest>;

  getDSAR(id: string): Promise<DSARRequest | null>;
  getDSARByToken(token: string): Promise<DSARRequest | null>;
  updateDSARStatus(id: string, status: DSARRequest['status'], extra?: Partial<DSARRequest>): Promise<DSARRequest | null>;

  createLegalHold(params: Omit<LegalHold, 'id' | 'created_at'>): Promise<LegalHold>;
  getLegalHolds(tenantId: string, userIdHash: string): Promise<LegalHold[]>;

  // Webhooks
  createWebhook(params: Omit<Webhook, 'id' | 'created_at'>): Promise<Webhook>;
  getWebhooks(tenantId: string): Promise<Webhook[]>;
}

export class VouchMemoryRepository implements IVouchRepository {
  private tenants = new Map<string, Tenant>();
  private notices = new Map<string, Notice[]>();
  private ledger = new Map<string, ConsentLedgerEntry[]>(); // Keyed by tenantId
  private dsar = new Map<string, DSARRequest>();
  private legalHolds = new Map<string, LegalHold[]>();
  private webhooks = new Map<string, Webhook[]>();

  async createTenant(params: {
    name: string;
    slug: string;
    salt: string;
    publishableKey: string;
    secretKeyHash: string;
  }): Promise<Tenant> {
    const tenant: Tenant = {
      id: crypto.randomUUID(),
      name: params.name,
      slug: params.slug,
      salt: params.salt,
      publishable_key: params.publishableKey,
      secret_key_hash: params.secretKeyHash,
      data_residency: 'ap-south-1',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    this.tenants.set(tenant.id, tenant);
    return tenant;
  }

  async getTenantByPublishableKey(pk: string): Promise<Tenant | null> {
    for (const t of this.tenants.values()) {
      if (t.publishable_key === pk) return t;
    }
    return null;
  }

  async getTenantBySecretKeyHash(hash: string): Promise<Tenant | null> {
    for (const t of this.tenants.values()) {
      if (t.secret_key_hash === hash) return t;
    }
    return null;
  }

  async getTenantById(id: string): Promise<Tenant | null> {
    return this.tenants.get(id) || null;
  }

  async createNotice(noticeData: Omit<Notice, 'id' | 'created_at'>): Promise<Notice> {
    const notice: Notice = {
      ...noticeData,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString()
    };
    const list = this.notices.get(notice.tenant_id) || [];
    // Mark previous as inactive if this one is active
    if (notice.is_active) {
      list.forEach(n => (n.is_active = false));
    }
    list.push(notice);
    this.notices.set(notice.tenant_id, list);
    return notice;
  }

  async getActiveNotice(tenantId: string): Promise<Notice | null> {
    const list = this.notices.get(tenantId) || [];
    return list.find(n => n.is_active) || null;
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
    const tenantLedger = this.ledger.get(params.tenantId) || [];
    const previousHash = tenantLedger.length > 0
      ? tenantLedger[tenantLedger.length - 1].record_hash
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

    const entry: ConsentLedgerEntry = {
      id: crypto.randomUUID(),
      tenant_id: params.tenantId,
      user_id_hash: params.userIdHash,
      purpose_id: params.purposeId,
      notice_version: params.noticeVersion,
      action: params.action,
      language_code: params.languageCode || 'en',
      previous_hash: previousHash,
      record_hash: recordHash,
      ip_hash: params.ipHash,
      user_agent_masked: params.userAgentMasked,
      is_minor: params.isMinor || false,
      guardian_ref_hash: params.guardianRefHash,
      created_at: createdAt
    };

    tenantLedger.push(entry);
    this.ledger.set(params.tenantId, tenantLedger);
    return entry;
  }

  async getLatestConsent(
    tenantId: string,
    userIdHash: string,
    purposeId: string
  ): Promise<ConsentLedgerEntry | null> {
    const tenantLedger = this.ledger.get(tenantId) || [];
    // Traverse backwards to find latest action
    for (let i = tenantLedger.length - 1; i >= 0; i--) {
      const entry = tenantLedger[i];
      if (entry.user_id_hash === userIdHash && entry.purpose_id === purposeId) {
        return entry;
      }
    }
    return null;
  }

  async getLedgerEntries(tenantId: string): Promise<ConsentLedgerEntry[]> {
    return [...(this.ledger.get(tenantId) || [])];
  }

  async createDSAR(params: {
    tenantId: string;
    userIdHash: string;
    requestType: DSARRequest['request_type'];
    otpHash?: string;
    verificationToken?: string;
  }): Promise<DSARRequest> {
    const req: DSARRequest = {
      id: crypto.randomUUID(),
      tenant_id: params.tenantId,
      user_id_hash: params.userIdHash,
      request_type: params.requestType,
      status: 'REQUESTED',
      otp_hash: params.otpHash,
      verification_token: params.verificationToken,
      statutory_deadline: new Date(Date.now() + 30 * 86400 * 1000).toISOString(),
      legal_hold_applied: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    this.dsar.set(req.id, req);
    return req;
  }

  async getDSAR(id: string): Promise<DSARRequest | null> {
    return this.dsar.get(id) || null;
  }

  async getDSARByToken(token: string): Promise<DSARRequest | null> {
    for (const r of this.dsar.values()) {
      if (r.verification_token === token) return r;
    }
    return null;
  }

  async updateDSARStatus(
    id: string,
    status: DSARRequest['status'],
    extra?: Partial<DSARRequest>
  ): Promise<DSARRequest | null> {
    const req = this.dsar.get(id);
    if (!req) return null;
    const updated: DSARRequest = {
      ...req,
      ...extra,
      status,
      updated_at: new Date().toISOString(),
      certified_at: status === 'CERTIFIED' ? new Date().toISOString() : req.certified_at
    };
    this.dsar.set(id, updated);
    return updated;
  }

  async createLegalHold(params: Omit<LegalHold, 'id' | 'created_at'>): Promise<LegalHold> {
    const hold: LegalHold = {
      ...params,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString()
    };
    const list = this.legalHolds.get(params.tenant_id) || [];
    list.push(hold);
    this.legalHolds.set(params.tenant_id, list);
    return hold;
  }

  async getLegalHolds(tenantId: string, userIdHash: string): Promise<LegalHold[]> {
    const list = this.legalHolds.get(tenantId) || [];
    return list.filter(h => h.user_id_hash === userIdHash);
  }

  async createWebhook(params: Omit<Webhook, 'id' | 'created_at'>): Promise<Webhook> {
    const webhook: Webhook = {
      ...params,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString()
    };
    const list = this.webhooks.get(params.tenant_id) || [];
    list.push(webhook);
    this.webhooks.set(params.tenant_id, list);
    return webhook;
  }

  async getWebhooks(tenantId: string): Promise<Webhook[]> {
    return [...(this.webhooks.get(tenantId) || [])];
  }
}
