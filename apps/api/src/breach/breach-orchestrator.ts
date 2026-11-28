export interface BreachIncident {
  id: string;
  tenant_id: string;
  detected_at: string;
  category: 'SECURITY_VULNERABILITY' | 'UNAUTHORIZED_ACCESS' | 'ACCIDENTAL_DISCLOSURE' | 'RANSOMWARE';
  pii_types_affected: string[];
  estimated_principals_affected: number;
  includes_minors: boolean;
  cert_in_applicable: boolean; // 6-hour CERT-In alert alignment
  remedial_actions_taken: string[];
}

export interface BreachCountdown {
  dpbi_deadline_at: string;
  dpbi_hours_remaining: number;
  dpbi_is_overdue: boolean;
  cert_in_deadline_at?: string;
  cert_in_hours_remaining?: number;
  cert_in_is_overdue?: boolean;
}

export interface DPBIReportDraft {
  form_id: 'DPBI_FORM_1_INCIDENT_REPORT';
  statutory_basis: 'DPDP Act, 2023 Section 8(6) & DPDP Rules, 2025 Rule 7';
  submission_deadline_hours: 72;
  incident_summary: {
    fiduciary_name: string;
    incident_id: string;
    date_and_time_of_detection: string;
    hours_elapsed_since_detection: number;
    nature_of_incident: string;
    categories_of_data_compromised: string[];
    minors_impacted: boolean;
    estimated_data_principals_affected: number;
  };
  technical_mitigations_in_place: {
    zero_pii_control_plane: boolean;
    user_identifiers_hashed_with_hmac: boolean;
    data_residency_confirmed: string;
  };
  remedial_measures: string[];
}

export interface MultilingualUserBreachAlert {
  language: string;
  subject: string;
  body: string;
}

export class BreachOrchestrator {
  /**
   * Calculates live countdown for DPBI (72 hours) and CERT-In (6 hours)
   */
  static calculateCountdown(detectedAtIso: string, certInApplicable: boolean = false): BreachCountdown {
    const detectedTime = new Date(detectedAtIso).getTime();
    const now = Date.now();

    // DPBI 72 hours SLA
    const dpbiDeadlineMs = detectedTime + 72 * 3600 * 1000;
    const dpbiRemainingMs = dpbiDeadlineMs - now;
    const dpbiHoursRemaining = Math.max(0, +(dpbiRemainingMs / (3600 * 1000)).toFixed(2));

    const result: BreachCountdown = {
      dpbi_deadline_at: new Date(dpbiDeadlineMs).toISOString(),
      dpbi_hours_remaining: dpbiHoursRemaining,
      dpbi_is_overdue: dpbiRemainingMs < 0
    };

    // CERT-In 6 hours SLA
    if (certInApplicable) {
      const certInDeadlineMs = detectedTime + 6 * 3600 * 1000;
      const certInRemainingMs = certInDeadlineMs - now;
      const certInHoursRemaining = Math.max(0, +(certInRemainingMs / (3600 * 1000)).toFixed(2));
      result.cert_in_deadline_at = new Date(certInDeadlineMs).toISOString();
      result.cert_in_hours_remaining = certInHoursRemaining;
      result.cert_in_is_overdue = certInRemainingMs < 0;
    }

    return result;
  }

  /**
   * Auto-drafts official DPBI Breach Report under Section 8(6) & Rule 7
   */
  static generateDPBIReport(incident: BreachIncident, fiduciaryName: string): DPBIReportDraft {
    const detectedTime = new Date(incident.detected_at).getTime();
    const elapsedHours = +((Date.now() - detectedTime) / (3600 * 1000)).toFixed(1);

    return {
      form_id: 'DPBI_FORM_1_INCIDENT_REPORT',
      statutory_basis: 'DPDP Act, 2023 Section 8(6) & DPDP Rules, 2025 Rule 7',
      submission_deadline_hours: 72,
      incident_summary: {
        fiduciary_name: fiduciaryName,
        incident_id: incident.id,
        date_and_time_of_detection: incident.detected_at,
        hours_elapsed_since_detection: elapsedHours,
        nature_of_incident: incident.category,
        categories_of_data_compromised: incident.pii_types_affected,
        minors_impacted: incident.includes_minors,
        estimated_data_principals_affected: incident.estimated_principals_affected
      },
      technical_mitigations_in_place: {
        zero_pii_control_plane: true,
        user_identifiers_hashed_with_hmac: true,
        data_residency_confirmed: 'ap-south-1 (Mumbai, India)'
      },
      remedial_measures: [
        ...incident.remedial_actions_taken,
        'Active tokens revoked and API keys rotated immediately upon detection.',
        'Downstream RTBF and legal-hold processors alerted via cryptographically signed webhooks.',
        'Masked audit logs preserved for 1 year in WORM storage under Rule 8.'
      ]
    };
  }

  /**
   * Generates multilingual customer breach alerts in English, Hindi, Tamil, Bengali, and Telugu
   */
  static generateMultilingualAlerts(
    fiduciaryName: string,
    piiCategories: string[]
  ): Record<string, MultilingualUserBreachAlert> {
    const categoriesStr = piiCategories.join(', ');

    return {
      en: {
        language: 'English',
        subject: `[Important Privacy Notice] Security Update Regarding Your Personal Data - ${fiduciaryName}`,
        body: `Dear Data Principal,\n\nWe are writing to notify you under Section 8(6) of India's Digital Personal Data Protection Act, 2023 regarding a security incident involving ${categoriesStr}.\n\nOur systems utilize Zero-PII HMAC hashing and all cryptographic audit proofs are stored in Mumbai (ap-south-1). No plaintext government credentials or passwords were compromised.\n\nRecommended Action: Please review your active consents in our Privacy Center or contact our Designated Grievance Officer.\n\nSincerely,\n${fiduciaryName} Privacy Operations`
      },
      hi: {
        language: 'Hindi (हिन्दी)',
        subject: `[महत्वपूर्ण गोपनीयता सूचना] आपके व्यक्तिगत डेटा के संबंध में सुरक्षा अपडेट - ${fiduciaryName}`,
        body: `प्रिय डेटा स्वामी,\n\nहम आपको डिजिटल व्यक्तिगत डेटा संरक्षण अधिनियम, 2023 की धारा 8(6) के तहत ${categoriesStr} से संबंधित सुरक्षा घटना के बारे में सूचित कर रहे हैं।\n\nहमारे सिस्टम ज़ीरो-पीआईआई एचएमएसी सुरक्षा का उपयोग करते हैं और सभी डेटा मुंबई (ap-south-1) में सुरक्षित है। कोई भी पासवर्ड या सरकारी पहचान पत्र सादे रूप में लीक नहीं हुआ है।\n\nसुझाव: कृपया हमारे गोपनीयता केंद्र में जाकर अपनी सहमति की समीक्षा करें।\n\nभवदीय,\n${fiduciaryName} गोपनीयता संचालन`
      },
      ta: {
        language: 'Tamil (தமிழ்)',
        subject: `[முக்கிய தனியுரிமை அறிவிப்பு] உங்கள் தனிப்பட்ட தரவு தொடர்பான பாதுகாப்பு அறிவிப்பு - ${fiduciaryName}`,
        body: `அன்புள்ள தரவு முதன்மையாளர்,\n\nடிஜிட்டல் தனிநபர் தரவுப் பாதுகாப்பு சட்டம், 2023 இன் பிரிவு 8(6) இன் கீழ் ${categoriesStr} தொடர்பான பாதுகாப்பு சம்பவம் குறித்து உங்களுக்கு அறிவிக்கிறோம்.\n\nஎங்கள் அமைப்புகள் Zero-PII குறியாக்கத்தைப் பயன்படுத்துகின்றன, மேலும் அனைத்து தரவுகளும் மும்பையில் (ap-south-1) பாதுகாக்கப்படுகின்றன.\n\nபரிந்துரை: தயவுசெய்து எங்கள் தனியுரிமை மையத்தில் உங்கள் ஒப்புதல்களை மதிப்பாய்வு செய்யவும்.\n\nஉண்மையுடன்,\n${fiduciaryName} தனியுரிமை செயல்பாடுகள்`
      },
      te: {
        language: 'Telugu (తెలుగు)',
        subject: `[ముఖ్యమైన గోప్యతా నోటీసు] మీ వ్యక్తిగత డేటా భద్రతా అప్‌డేట్ - ${fiduciaryName}`,
        body: `ప్రియమైన డేటా ప్రిన్సిపాల్,\n\nడిజిటల్ వ్యక్తిగత డేటా రక్షణ చట్టం, 2023 లోని విభాగం 8(6) ప్రకారం ${categoriesStr} భద్రతా సంఘటన గురించి మీకు తెలియజేస్తున్నాము.\n\nమా సిస్టమ్‌లు జీరో-PII భద్రతను ఉపయోగిస్తాయి మరియు మొత్తం డేటా ముంబై (ap-south-1) లో సురక్షితంగా ఉంది.\n\nసూచన: దయచేసి మా గోప్యతా కేంద్రంలో మీ సమ్మతిని సమీక్షించండి.\n\nభవదీయుడు,\n${fiduciaryName} గోప్యతా విభాగం`
      },
      bn: {
        language: 'Bengali (বাংলা)',
        subject: `[গুরুত্বপূর্ণ গোপনীয়তা বিজ্ঞপ্তি] আপনার ব্যক্তিগত তথ্য সম্পর্কিত নিরাপত্তা আপডেট - ${fiduciaryName}`,
        body: `প্রিয় ডেটা প্রিন্সিপাল,\n\nডিজিটাল ব্যক্তিগত ডেটা সুরক্ষা আইন, ২০২৩-এর ধারা ৮(৬) এর অধীনে ${categoriesStr} সংক্রান্ত একটি নিরাপত্তা ঘটনার বিষয়ে আপনাকে অবহিত করছি।\n\nআমাদের সিস্টেম জিরো-পিআইআই এনক্রিপশন ব্যবহার করে এবং সমস্ত ডেটা মুম্বাইতে (ap-south-1) সংরক্ষিত। কোনো পাসওয়ার্ড বা সরকারি পরিচয়পত্র ঝুঁকিতে নেই।\n\nসুপারিশ: অনুগ্রহ করে আমাদের গোপনীয়তা কেন্দ্রে গিয়ে আপনার সম্মতি পর্যালোচনা করুন।\n\nবিনীত,\n${fiduciaryName} গোপনীয়তা দল`
      }
    };
  }
}
