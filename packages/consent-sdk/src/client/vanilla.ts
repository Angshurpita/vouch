import {
  ConsentNotice,
  VouchClientOptions,
  IndianLanguageCode,
  ConsentRecordResponse,
  ErasureResponse
} from '../types.js';

export class VouchConsentClient {
  private publishableKey: string;
  private apiUrl: string;
  private userId?: string;
  private locale: IndianLanguageCode;
  private isMinor: boolean;
  private guardianRef?: string;
  private notice: ConsentNotice | null = null;
  private consentState: Map<string, boolean> = new Map();
  private listeners: Map<string, Set<(data: any) => void>> = new Map();

  constructor(options: VouchClientOptions) {
    if (!options.publishableKey || !options.publishableKey.startsWith('pk_live_')) {
      throw new Error('VouchConsentClient requires a valid publishable key (pk_live_...)');
    }
    this.publishableKey = options.publishableKey;
    this.apiUrl = (options.apiUrl || 'https://api.vouch.dev').replace(/\/$/, '');
    this.userId = options.userId;
    this.locale = options.locale || 'en';
    this.isMinor = options.isMinor || false;
    this.guardianRef = options.guardianRef;
  }

  getLocale(): IndianLanguageCode {
    return this.locale;
  }

  setLocale(locale: IndianLanguageCode): void {
    this.locale = locale;
    this.emit('localeChange', locale);
  }

  setUserId(userId: string): void {
    this.userId = userId;
  }

  setMinorStatus(isMinor: boolean, guardianRef?: string): void {
    this.isMinor = isMinor;
    this.guardianRef = guardianRef;
  }

  async fetchNotice(): Promise<ConsentNotice> {
    const res = await fetch(`${this.apiUrl}/v1/notice`, {
      method: 'GET',
      headers: {
        'x-publishable-key': this.publishableKey
      }
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `Failed to fetch consent notice: ${res.status}`);
    }

    const data = await res.json();
    this.notice = data.notice;
    return data.notice;
  }

  getCachedNotice(): ConsentNotice | null {
    return this.notice;
  }

  async grantConsent(purposeId: string): Promise<ConsentRecordResponse> {
    return this.recordConsentAction(purposeId, 'GRANTED');
  }

  async withdrawConsent(purposeId: string): Promise<ConsentRecordResponse> {
    return this.recordConsentAction(purposeId, 'WITHDRAWN');
  }

  private async recordConsentAction(
    purposeId: string,
    action: 'GRANTED' | 'WITHDRAWN'
  ): Promise<ConsentRecordResponse> {
    const noticeVersion = this.notice ? this.notice.version : 'v1.0';

    const payload: Record<string, unknown> = {
      purpose_id: purposeId,
      notice_version: noticeVersion,
      action,
      language_code: this.locale,
      is_minor: this.isMinor
    };

    if (this.userId) {
      payload.raw_user_id = this.userId;
    }

    if (this.guardianRef) {
      payload.guardian_ref = this.guardianRef;
    }

    const res = await fetch(`${this.apiUrl}/v1/consent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-publishable-key': this.publishableKey
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `Failed to record consent: ${res.status}`);
    }

    const data: ConsentRecordResponse = await res.json();
    this.consentState.set(purposeId, action === 'GRANTED');
    this.emit('consentChange', { purposeId, action, granted: action === 'GRANTED' });
    return data;
  }

  async checkConsent(purposeId: string): Promise<boolean> {
    if (!this.userId) {
      return this.consentState.get(purposeId) || false;
    }

    const res = await fetch(
      `${this.apiUrl}/v1/consent/check?raw_user_id=${encodeURIComponent(this.userId)}&purpose_id=${encodeURIComponent(purposeId)}`,
      {
        method: 'GET',
        headers: {
          'x-publishable-key': this.publishableKey
        }
      }
    );

    if (!res.ok) {
      return false;
    }

    const data = await res.json();
    const granted = !!data.granted;
    this.consentState.set(purposeId, granted);
    return granted;
  }

  hasConsent(purposeId: string): boolean {
    return !!this.consentState.get(purposeId);
  }

  async requestErasure(): Promise<ErasureResponse> {
    if (!this.userId) {
      throw new Error('User ID is required to request Right to be Forgotten (RTBF) erasure.');
    }

    const res = await fetch(`${this.apiUrl}/v1/dsar/rtbf`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-publishable-key': this.publishableKey
      },
      body: JSON.stringify({ raw_user_id: this.userId })
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `Failed to initiate RTBF erasure: ${res.status}`);
    }

    return res.json();
  }

  async verifyErasure(dsarId: string, token: string): Promise<void> {
    const res = await fetch(`${this.apiUrl}/v1/dsar/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-publishable-key': this.publishableKey
      },
      body: JSON.stringify({ dsar_id: dsarId, token })
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `Verification failed: ${res.status}`);
    }

    this.consentState.clear();
    this.emit('erasureVerified', { dsarId });
  }

  on(event: string, callback: (data: any) => void): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
    return () => this.listeners.get(event)?.delete(callback);
  }

  private emit(event: string, data: any): void {
    const set = this.listeners.get(event);
    if (set) {
      set.forEach(cb => {
        try {
          cb(data);
        } catch {
          // ignore callback error
        }
      });
    }
  }
}
