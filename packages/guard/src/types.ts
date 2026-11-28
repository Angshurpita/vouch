export type FailMode = 'fail-closed' | 'fail-open';

export type UserIdExtractor = (req: any) => string | undefined;

export interface VouchGuardOptions {
  secretKey: string; // sk_live_...
  apiUrl?: string;
  failMode?: FailMode; // default: 'fail-closed'
  timeoutMs?: number; // default: 200ms
  cacheTtlSeconds?: number; // default: 60s
  extractUserId?: UserIdExtractor;
  onConsentDenied?: (req: any, res: any, purpose: string) => void;
}

export interface ConsentCheckResult {
  granted: boolean;
  purpose_id: string;
  user_id_hash?: string;
  cached: boolean;
  source: 'micro-cache' | 'vouch-api' | 'fail-mode-fallback';
  durationMs: number;
}
