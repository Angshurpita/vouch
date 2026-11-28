export const CONFIG = {
  PORT: Number(process.env.PORT) || 4000,
  HOST: process.env.HOST || '0.0.0.0',
  NODE_ENV: process.env.NODE_ENV || 'development',
  DB_REGION: process.env.VOUCH_DB_REGION || 'ap-south-1',
  get DATA_RESIDENCY(): string {
    const region = this.DB_REGION;
    if (region === 'ap-northeast-1') return 'ap-northeast-1 (Tokyo - MVP Testing)';
    if (region === 'ap-south-1') return 'ap-south-1 (Mumbai, India)';
    return `${region} (Configured Region)`;
  },
  ENFORCEMENT_DEADLINE: '2027-05-13',
  REDIS_URL: process.env.REDIS_URL || process.env.UPSTASH_REDIS_REST_URL || '',
  UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN || '',
  DATABASE_URL: process.env.DATABASE_URL || '',
  SUPABASE_URL: process.env.SUPABASE_URL || 'https://oehvniouvcoeqbhgoiya.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY || 'sb_publishable_0pJPDpnfNUDzupzbmElFYA_muuEBF_2',
  DEFAULT_CONSENT_CACHE_TTL_SECONDS: 86400, // 24 hours
  STATUTORY_DSAR_DEADLINE_DAYS: 30
};
