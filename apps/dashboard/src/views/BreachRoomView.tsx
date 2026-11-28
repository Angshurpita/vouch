import React, { useState, useEffect } from 'react';
import { vouchApi } from '../api/client';
import { useTheme } from '../components/ThemeContext';
import {
  AlertTriangleIcon,
  StatusDotIcon,
  LockKeyIcon,
  LightningFastIcon,
  FileTextIcon,
  GlobeIcon
} from '../components/Icons';

export const BreachRoomView: React.FC = () => {
  const [certInEnabled, setCertInEnabled] = useState<boolean>(true);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(72 * 3600 - 3600 * 2.5); // ~69.5 hours
  const [certInSecondsRemaining, setCertInSecondsRemaining] = useState<number>(6 * 3600 - 3600 * 1.5); // ~4.5 hours
  const [activeTab, setActiveTab] = useState<'dpbi' | 'alerts'>('dpbi');
  const [selectedLanguage, setSelectedLanguage] = useState<'en' | 'hi' | 'ta' | 'te' | 'bn'>('en');
  const [isLiveEngine, setIsLiveEngine] = useState<boolean>(false);

  // Sync with live DPBI statutory engine
  useEffect(() => {
    const detectedAt = new Date(Date.now() - 2.5 * 3600 * 1000).toISOString();
    vouchApi.getBreachCountdown(detectedAt, certInEnabled).then(countdown => {
      if (countdown) {
        setIsLiveEngine(true);
        if (countdown.dpbi?.seconds_remaining !== undefined) {
          setSecondsRemaining(countdown.dpbi.seconds_remaining);
        }
        if (countdown.cert_in?.hours_remaining !== undefined) {
          const certSecs = countdown.cert_in.hours_remaining * 3600 + (countdown.cert_in.minutes_remaining || 0) * 60;
          setCertInSecondsRemaining(certSecs);
        }
      }
    });
  }, [certInEnabled]);

  // Live timer tick
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsRemaining(prev => Math.max(0, prev - 1));
      setCertInSecondsRemaining(prev => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatHoursMinsSecs = (totalSecs: number) => {
    const h = Math.floor(totalSecs / 3600);
    const m = Math.floor((totalSecs % 3600) / 60);
    const s = totalSecs % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const sampleNotifications = {
    en: {
      title: 'English User Notification',
      body: `Subject: [Urgent Security Notice] Security incident notification under Section 8(6) of DPDP Act, 2023\n\nDear Data Principal,\n\nWe are writing to notify you under Section 8(6) of India's Digital Personal Data Protection Act, 2023. Our telemetry detected an unauthorized access attempt to analytics streams.\n\nOur systems utilize Zero-PII HMAC hashing and all cryptographic audit proofs are stored in Mumbai (ap-south-1). No plaintext government credentials or passwords were compromised.\n\nRecommended Action: Please review your active consents in our Privacy Center.\n\nDesignated Grievance Officer\nAcme Technologies Privacy Operations`
    },
    hi: {
      title: 'Hindi (हिन्दी) उपयोगकर्ता सूचना',
      body: `विषय: [महत्वपूर्ण गोपनीयता सूचना] डिजिटल व्यक्तिगत डेटा संरक्षण अधिनियम, 2023 की धारा 8(6) के तहत सूचना\n\nप्रिय डेटा स्वामी,\n\nहम आपको डीपीआईडीपी अधिनियम 2023 की धारा 8(6) के तहत सुरक्षा घटना के बारे में सूचित कर रहे हैं।\n\nहमारे सिस्टम ज़ीरो-पीआईआई एचएमएसी सुरक्षा का उपयोग करते हैं और सभी डेटा मुंबई (ap-south-1) में सुरक्षित है। कोई भी पासवर्ड या सरकारी पहचान पत्र सादे रूप में लीक नहीं हुआ है।\n\nसुझाव: कृपया हमारे गोपनीयता केंद्र में जाकर अपनी सहमति की समीक्षा करें।\n\nनामित शिकायत निवारण अधिकारी\nगोपनीयता संचालन टीम`
    },
    ta: {
      title: 'Tamil (தமிழ்) பயனர் அறிவிப்பு',
      body: `பொருள்: [முக்கிய தனியுரிமை அறிவிப்பு] டிஜிட்டல் தனிநபர் தரவுப் பாதுகாப்பு சட்டம், 2023 இன் பிரிவு 8(6) இன் கீழ் அறிவிப்பு\n\nஅன்புள்ள தரவு முதன்மையாளர்,\n\nபிரிவு 8(6) இன் கீழ் பாதுகாப்பு சம்பவம் குறித்து உங்களுக்கு அறிவிக்கிறோம். எங்கள் அமைப்புகள் Zero-PII குறியாக்கத்தைப் பயன்படுத்துகின்றன, மேலும் அனைத்து தரவுகளும் மும்பையில் (ap-south-1) பாதுகாக்கப்படுகின்றன.\n\nபரிந்துரை: தயவுசெய்து எங்கள் தனியುரிமை மையத்தில் உங்கள் ஒப்புதல்களை மதிப்பாய்வு செய்யவும்.\n\nதனியுரிமை குறைதீர்க்கும் அலுவலர்`
    },
    te: {
      title: 'Telugu (తెలుగు) వినియోగదారు నోటీసు',
      body: `విషయం: [ముఖ్యమైన గోప్యతా నోటీసు] డిజిటల్ వ్యక్తిగత డేటా రక్షణ చట్టం, 2023 లోని విభాగం 8(6) నోటీసు\n\nప్రియమైన డేటా ప్రిన్సిపాల్,\n\nవిభాగం 8(6) ప్రకారం భద్రతా సంఘటన గురించి మీకు తెలియజేస్తున్నాము. మా సిస్టమ్‌లు జీరో-PII భద్రతను ఉపయోగిస్తాయి మరియు మొత్తం డేటా ముంబై (ap-south-1) లో సురక్షితంగా ఉంది.\n\nసూచన: దయచేసి మా గోప్యతా కేంద్రంలో మీ సమ్మతిని సమీక్షించండి.\n\nగోప్యతా అధికారి`
    },
    bn: {
      title: 'Bengali (বাংলা) ব্যবহারকারী বিজ্ঞপ্তি',
      body: `বিষয়: [গুরুত্বপূর্ণ গোপনীয়তা বিজ্ঞপ্তি] ডিজিটাল ব্যক্তিগত ডেটা সুরক্ষা আইন, ২০২৩-এর ধারা ৮(৬) এর অধীনে বিজ্ঞপ্তি\n\nপ্রিয় ডেটা প্রিন্সিপাল,\n\nধারা ৮(৬) এর অধীনে একটি নিরাপত্তা ঘটনার বিষয়ে আপনাকে অবহিত করছি। আমাদের সিস্টেম জিরো-পিআইআই এনক্রিপশন ব্যবহার করে এবং সমস্ত ডেটা মুম্বাইতে (ap-south-1) সংরক্ষিত। কোনো পাসওয়ার্ড বা সরকারি পরিচয়পত্র ঝুঁকিতে নেই।\n\nসুপারিশ: অনুগ্রহ করে আমাদের গোপনীয়তা কেন্দ্রে গিয়ে আপনার সম্মতি পর্যালোচনা করুন।\n\nঅভিযোগ নিবারণ কর্মকর্তা`
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Live Countdowns Box */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: certInEnabled ? '1fr 1fr' : '1fr',
          gap: '20px'
        }}
      >
        {/* DPBI 72-Hour Timer */}
        <div
          style={{
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            border: '2px solid rgba(239, 68, 68, 0.4)',
            borderRadius: '16px',
            padding: '24px',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}
        >
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertTriangleIcon size={16} color="#f87171" />
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#f87171', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  DPBI Statutory Breach Deadline (Sec 8(6) & Rule 7)
                </span>
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <span
                  style={{
                    backgroundColor: isLiveEngine ? 'rgba(34, 197, 94, 0.2)' : 'rgba(234, 179, 8, 0.2)',
                    color: isLiveEngine ? '#86efac' : '#fde047',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    fontSize: '11px',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <StatusDotIcon status={isLiveEngine ? 'green' : 'amber'} size={6} />
                  <span>{isLiveEngine ? 'Live API Engine' : 'Standalone'}</span>
                </span>
                <span
                  style={{
                    backgroundColor: 'rgba(239, 68, 68, 0.2)',
                    color: '#fca5a5',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    fontSize: '11px',
                    fontWeight: 600
                  }}
                >
                  Max ₹200 Cr Penalty
                </span>
              </div>
            </div>
            <div style={{ fontSize: '42px', fontWeight: 800, fontFamily: 'monospace', color: '#f87171', letterSpacing: '2px' }}>
              {formatHoursMinsSecs(secondsRemaining)}
            </div>
            <p style={{ margin: '8px 0 0', fontSize: '12px', color: '#cbd5e1' }}>
              Mandatory submission of Form 1 to the Data Protection Board of India & affected Data Principals within 72 hours of detection.
            </p>
          </div>

          <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#94a3b8' }}>
            <LockKeyIcon size={14} color="#94a3b8" />
            <span>Protected by Vouch Zero-PII Invariant: Raw user identities are never exposed in incident logs.</span>
          </div>
        </div>

        {/* Optional CERT-In 6-Hour Timer */}
        {certInEnabled && (
          <div
            style={{
              backgroundColor: 'rgba(234, 179, 8, 0.1)',
              border: '2px solid rgba(234, 179, 8, 0.4)',
              borderRadius: '16px',
              padding: '24px',
              backdropFilter: 'blur(8px)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <LightningFastIcon size={16} color="#facc15" />
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#facc15', textTransform: 'uppercase', letterSpacing: '1px' }}>
                    CERT-In Cyber Security Incident Alert (6-Hour SLA)
                  </span>
                </div>
                <span
                  style={{
                    backgroundColor: 'rgba(234, 179, 8, 0.2)',
                    color: '#fef08a',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    fontSize: '11px',
                    fontWeight: 600
                  }}
                >
                  Statutory Rule 2022
                </span>
              </div>
              <div style={{ fontSize: '42px', fontWeight: 800, fontFamily: 'monospace', color: '#facc15', letterSpacing: '2px' }}>
                {formatHoursMinsSecs(certInSecondsRemaining)}
              </div>
              <p style={{ margin: '8px 0 0', fontSize: '12px', color: '#cbd5e1' }}>
                CERT-In Directions mandate initial reporting of confirmed cyber security incidents to incident@cert-in.org.in within 6 hours.
              </p>
            </div>

            <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                onClick={() => setCertInEnabled(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: '#94a3b8',
                  fontSize: '11px',
                  textDecoration: 'underline',
                  cursor: 'pointer'
                }}
              >
                Disable CERT-In 6-Hour alignment
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Toggle Bar between DPBI Form 1 and Multilingual Alerts */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          paddingBottom: '12px'
        }}
      >
        <button
          onClick={() => setActiveTab('dpbi')}
          style={{
            backgroundColor: activeTab === 'dpbi' ? 'rgba(56, 189, 248, 0.2)' : 'transparent',
            color: activeTab === 'dpbi' ? '#38bdf8' : '#94a3b8',
            border: activeTab === 'dpbi' ? '1px solid rgba(56, 189, 248, 0.4)' : '1px solid transparent',
            borderRadius: '8px',
            padding: '8px 16px',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <FileTextIcon size={16} color="currentColor" />
          <span>Auto-Drafted DPBI Form 1 Report</span>
        </button>

        <button
          onClick={() => setActiveTab('alerts')}
          style={{
            backgroundColor: activeTab === 'alerts' ? 'rgba(56, 189, 248, 0.2)' : 'transparent',
            color: activeTab === 'alerts' ? '#38bdf8' : '#94a3b8',
            border: activeTab === 'alerts' ? '1px solid rgba(56, 189, 248, 0.4)' : '1px solid transparent',
            borderRadius: '8px',
            padding: '8px 16px',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <GlobeIcon size={16} color="currentColor" />
          <span>Multilingual Customer Notifications (5 Languages)</span>
        </button>
      </div>

      {/* Content for DPBI Form 1 */}
      {activeTab === 'dpbi' && (
        <div
          style={{
            backgroundColor: 'rgba(30, 41, 59, 0.6)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '14px',
            padding: '24px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '16px', color: '#f8fafc', fontWeight: 600 }}>
                Data Protection Board of India — Form 1 Incident Report Draft
              </h3>
              <span style={{ fontSize: '11px', color: '#64748b' }}>
                Prescribed under Rule 7(1) of Digital Personal Data Protection Rules, 2025
              </span>
            </div>

            <button
              onClick={() => alert('DPBI Form 1 exported as official JSON/PDF package.')}
              style={{
                backgroundColor: '#0284c7',
                color: '#ffffff',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Export Signed Submission Package
            </button>
          </div>

          <pre
            style={{
              backgroundColor: '#0f172a',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '16px',
              color: '#cbd5e1',
              fontSize: '12px',
              fontFamily: 'monospace',
              overflowX: 'auto',
              lineHeight: 1.5
            }}
          >
{`{
  "form": "DPBI_FORM_1_INCIDENT_REPORT",
  "statutory_reference": "DPDP Act, 2023 Sec 8(6) & DPDP Rules, 2025 Rule 7",
  "data_fiduciary": "Acme Technologies India Private Limited",
  "data_residency": "ap-south-1 (Mumbai, India)",
  "incident_id": "VOUCH-INC-2026-0881",
  "nature_of_incident": "UNAUTHORIZED_ACCESS_STREAM",
  "detection_timestamp": "2026-11-23T20:30:00Z",
  "hours_to_mandatory_deadline": "69.5 hours remaining",
  "categories_of_data_compromised": [
    "Indian Mobile Numbers (HMAC-SHA256 Transformed)",
    "Email Hash Identifiers"
  ],
  "minors_affected": false,
  "technical_safeguards_in_place": {
    "zero_pii_control_plane": true,
    "user_id_transformation": "HMAC_SHA256(tenant_salt, user_id)",
    "audit_ledger_immutable": true,
    "hash_chain_verified": "TAMPER_FREE"
  },
  "remedial_measures_taken": [
    "Compromised API tokens revoked immediately upon detection.",
    "Signed RTBF webhooks dispatched to downstream processors.",
    "All masked audit logs archived in Mumbai WORM storage under Rule 8."
  ]
}`}
          </pre>
        </div>
      )}

      {/* Content for Multilingual User Notifications */}
      {activeTab === 'alerts' && (
        <div
          style={{
            backgroundColor: 'rgba(30, 41, 59, 0.6)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '14px',
            padding: '24px'
          }}
        >
          {/* Language selector pills */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
            {[
              { code: 'en', label: 'English' },
              { code: 'hi', label: 'हिन्दी (Hindi)' },
              { code: 'ta', label: 'தமிழ் (Tamil)' },
              { code: 'te', label: 'తెలుగు (Telugu)' },
              { code: 'bn', label: 'বাংলা (Bengali)' }
            ].map(l => (
              <button
                key={l.code}
                onClick={() => setSelectedLanguage(l.code as any)}
                style={{
                  backgroundColor: selectedLanguage === l.code ? '#0284c7' : '#1e293b',
                  color: selectedLanguage === l.code ? '#ffffff' : '#94a3b8',
                  border: '1px solid #334155',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  cursor: 'pointer',
                  fontWeight: 500
                }}
              >
                {l.label}
              </button>
            ))}
          </div>

          <div style={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', padding: '16px' }}>
            <h4 style={{ margin: '0 0 10px', fontSize: '14px', color: '#38bdf8' }}>
              {sampleNotifications[selectedLanguage].title}
            </h4>
            <pre
              style={{
                margin: 0,
                color: '#f8fafc',
                fontSize: '12px',
                fontFamily: 'system-ui, -apple-system, sans-serif',
                whiteSpace: 'pre-wrap',
                lineHeight: 1.6
              }}
            >
              {sampleNotifications[selectedLanguage].body}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
