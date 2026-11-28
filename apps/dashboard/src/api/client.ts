export interface ApiHealthResponse {
  connected: boolean;
  service?: string;
  residency?: string;
  enforcementDeadline?: string;
  error?: string;
}

export interface LedgerRecordItem {
  id: string;
  user_id_hash: string;
  purpose_id: string;
  notice_version: string;
  action: 'GRANTED' | 'WITHDRAWN' | 'EXPIRED';
  previous_hash: string;
  record_hash: string;
  is_minor?: boolean;
  created_at: string;
}

export interface LedgerVerifyResult {
  tenant_id: string;
  tenant_slug: string;
  audit_status: 'TAMPER_FREE' | 'INTEGRITY_VIOLATION';
  valid: boolean;
  total_records_verified: number;
  broken_at_index: number | null;
  genesis_hash: string;
  latest_record_hash: string | null;
  data_residency: string;
  audited_at: string;
}

export interface BreachCountdownResult {
  detected_at: string;
  dpbi: {
    deadline_at: string;
    total_hours_allowed: number;
    hours_remaining: number;
    minutes_remaining: number;
    seconds_remaining: number;
    urgency_status: 'NORMAL' | 'ELEVATED' | 'CRITICAL' | 'STATUTE_EXPIRED';
    penalty_exposure: string;
  };
  cert_in?: {
    applicable: boolean;
    deadline_at: string;
    hours_remaining: number;
    minutes_remaining: number;
    urgency_status: 'CRITICAL' | 'NORMAL';
  };
}

export class VouchApiClient {
  private baseUrl: string;
  private secretKey: string;
  private publishableKey: string;

  constructor() {
    this.baseUrl = (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_VOUCH_API_URL) || 'http://localhost:3000';
    this.secretKey = (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_VOUCH_SECRET_KEY) || 'sk_live_demo_vouch_67890';
    this.publishableKey = (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_VOUCH_PUBLISHABLE_KEY) || 'pk_live_demo_vouch_12345';
  }

  getPublishableKey(): string {
    return this.publishableKey;
  }

  async checkHealth(): Promise<ApiHealthResponse> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);

      const res = await fetch(`${this.baseUrl}/health`, {
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (!res.ok) {
        return { connected: false, error: `HTTP ${res.status}` };
      }

      const data = await res.json() as any;
      return {
        connected: true,
        service: data.service,
        residency: data.data_residency,
        enforcementDeadline: data.enforcement_deadline
      };
    } catch (err: any) {
      return { connected: false, error: err?.message || 'Connection failed' };
    }
  }

  async getLedgerRecords(): Promise<{ count: number; records: LedgerRecordItem[] } | null> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);

      const res = await fetch(`${this.baseUrl}/v1/ledger/records`, {
        headers: {
          'x-secret-key': this.secretKey
        },
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (!res.ok) return null;
      return await res.json() as { count: number; records: LedgerRecordItem[] };
    } catch {
      return null;
    }
  }

  async verifyLedgerChain(): Promise<LedgerVerifyResult | null> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);

      const res = await fetch(`${this.baseUrl}/v1/consent/verify-chain`, {
        headers: {
          'x-secret-key': this.secretKey
        },
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (!res.ok) return null;
      return await res.json() as LedgerVerifyResult;
    } catch {
      return null;
    }
  }

  async getBreachCountdown(detectedAt: string, certIn: boolean = true): Promise<BreachCountdownResult | null> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);

      const res = await fetch(`${this.baseUrl}/v1/breach/countdown`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-secret-key': this.secretKey
        },
        body: JSON.stringify({
          detected_at: detectedAt,
          cert_in_applicable: certIn
        }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (!res.ok) return null;
      return await res.json() as BreachCountdownResult;
    } catch {
      return null;
    }
  }

  async getCertificate(dsarId: string): Promise<any | null> {
    try {
      const res = await fetch(`${this.baseUrl}/v1/rtbf/certificate/${dsarId}`, {
        headers: {
          'x-secret-key': this.secretKey
        }
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }
}

export const vouchApi = new VouchApiClient();
