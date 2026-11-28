export type IndianLanguageCode =
  | 'en' // English
  | 'hi' // Hindi
  | 'bn' // Bengali
  | 'ta' // Tamil
  | 'te' // Telugu
  | 'mr' // Marathi
  | 'gu' // Gujarati
  | 'kn' // Kannada
  | 'ml' // Malayalam
  | 'pa' // Punjabi
  | 'or' // Odia
  | 'as'; // Assamese

export interface IndianLanguageMeta {
  code: IndianLanguageCode;
  nativeName: string;
  englishName: string;
}

export const SUPPORTED_LANGUAGES: IndianLanguageMeta[] = [
  { code: 'en', nativeName: 'English', englishName: 'English' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi' },
  { code: 'bn', nativeName: 'বাংলা', englishName: 'Bengali' },
  { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil' },
  { code: 'te', nativeName: 'తెలుగు', englishName: 'Telugu' },
  { code: 'mr', nativeName: 'मराठी', englishName: 'Marathi' },
  { code: 'gu', nativeName: 'ગુજરાતી', englishName: 'Gujarati' },
  { code: 'kn', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada' },
  { code: 'ml', nativeName: 'മലയാളം', englishName: 'Malayalam' },
  { code: 'pa', nativeName: 'ਪੰਜਾਬੀ', englishName: 'Punjabi' },
  { code: 'or', nativeName: 'ଓଡ଼ିଆ', englishName: 'Odia' },
  { code: 'as', nativeName: 'অসমীয়া', englishName: 'Assamese' }
];

export interface NoticePurpose {
  id: string;
  name: string;
  description: Record<string, string>; // Multi-lingual descriptions
  legal_basis: 'CONSENT' | 'LEGITIMATE_USE' | 'LEGAL_OBLIGATION';
  retention_days: number;
  required?: boolean;
}

export interface ConsentNotice {
  id: string;
  version: string;
  title: string;
  description?: string;
  purposes: NoticePurpose[];
  languages: string[];
  is_active: boolean;
}

export interface VouchClientOptions {
  publishableKey: string;
  apiUrl?: string;
  userId?: string;
  locale?: IndianLanguageCode;
  isMinor?: boolean;
  guardianRef?: string;
}

export interface ConsentRecordResponse {
  success: boolean;
  record_hash: string;
  previous_hash: string;
  action: 'GRANTED' | 'WITHDRAWN';
  purpose_id: string;
  user_id_hash: string;
  created_at: string;
}

export interface ErasureResponse {
  success: boolean;
  dsar_id: string;
  status: string;
  verification_token?: string;
  statutory_deadline: string;
  legal_hold_applied: boolean;
}
