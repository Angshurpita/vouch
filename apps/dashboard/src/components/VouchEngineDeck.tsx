'use client';

import React, { useState, useEffect } from 'react';
import { useTheme } from './ThemeContext';
import {
  TerminalIcon,
  ShieldCheckIcon,
  CheckIcon,
  CopyClipboardIcon,
  AlertTriangleIcon,
  LightningFastIcon,
  CheckCircleIcon
} from './Icons';

interface Scene {
  id: string;
  tabLabel: string;
  title: string;
  description: string;
  badge: string;
  badgeColor: string;
}

export const VouchEngineDeck: React.FC = () => {
  const { theme, colors } = useTheme();
  const [activeScene, setActiveScene] = useState<number>(0);
  const [progress, setProgress] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [consentLanguage, setConsentLanguage] = useState<'en' | 'hi' | 'ta' | 'te'>('en');
  const [consentGranted, setConsentGranted] = useState<boolean>(false);

  const scenes: Scene[] = [
    {
      id: 'cli-scanner',
      tabLabel: '1. Shift-Left CLI',
      title: 'Static PII discovery before git commit',
      description: 'AST parser with Verhoeff Aadhaar algorithm, PAN, UPI, and phone scanners. Generates machine-verifiable RoPA and SARIF reports.',
      badge: 'AST ENGINE v1.2',
      badgeColor: '#0878F9'
    },
    {
      id: 'consent-sdk',
      tabLabel: '2. Multilingual Consent',
      title: 'Schedule 1 compliant capture in 12 languages',
      description: 'Zero-PII client-side SDK. Generates SHA-256 cryptographic receipts without sending user phone numbers or Aadhaar to any server.',
      badge: 'SCHEDULE 1 COMPLIANT',
      badgeColor: '#10B981'
    },
    {
      id: 'runtime-guard',
      tabLabel: '3. Sub-10ms Guard',
      title: 'Zero-PII Section 6 purpose enforcement',
      description: 'Statutory gatekeeper middleware for Express & Fastify. Intercepts outbound SMS/email dispatch and checks purpose limits in <10ms.',
      badge: '<10ms LATENCY',
      badgeColor: '#6366F1'
    },
    {
      id: 'breach-ledger',
      tabLabel: '4. 72h Breach Room',
      title: 'Statutory CERT-In countdown & immutable ledger',
      description: 'Real-time countdown timer to Section 8(6) reporting deadlines, blast-radius isolation, and SHA-256 hash-chain audit ledger.',
      badge: 'CERT-IN READY',
      badgeColor: '#F59E0B'
    }
  ];

  const SCENE_DURATION = 6500; // 6.5s per scene

  useEffect(() => {
    if (isPaused) return;

    const intervalTime = 50;
    const step = (intervalTime / SCENE_DURATION) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setActiveScene((current) => (current + 1) % scenes.length);
          return 0;
        }
        return prev + step;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, [isPaused, scenes.length]);

  const handleTabClick = (index: number) => {
    setActiveScene(index);
    setProgress(0);
  };

  const copyCode = (code: string, index: number) => {
    navigator.clipboard.writeText(code);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const isDark = theme === 'dark';

  const consentTexts = {
    en: {
      title: 'Data Collection & Purpose Consent Notice',
      text: 'Under Section 5 of the DPDP Act 2023, Vouch will process your contact details solely for transactional OTP verification. No secondary marketing is performed without explicit consent.',
      cta: 'Accept & Generate Receipt',
      status: 'Receipt generated: 0x9f83...4e21 (Zero PII stored)'
    },
    hi: {
      title: 'डेटा संग्रह एवं उद्देश्य सहमति सूचना',
      text: 'डीपीडीपी अधिनियम 2023 की धारा 5 के अंतर्गत, वाउचर आपके संपर्क विवरण का उपयोग केवल लेन-देन संबंधी ओटीपी सत्यापन के लिए करेगा। स्पष्ट सहमति के बिना कोई द्वितीयक विपणन नहीं किया जाएगा।',
      cta: 'स्वीकार करें और रसीद बनाएं',
      status: 'रसीद निर्मित: 0x9f83...4e21 (शून्य पीआईआई संग्रहित)'
    },
    ta: {
      title: 'தரவு சேகரிப்பு மற்றும் நோக்கம் ஒப்புதல் அறிவிப்பு',
      text: 'டிபிடிபி சட்டம் 2023 பிரிவு 5-ன் கீழ், உங்கள் தொடர்பு விவரங்கள் பரிவர்த்தனை ஓடிபி சரிபார்ப்பிற்கு மட்டுமே பயன்படுத்தப்படும்.',
      cta: 'ஏற்று ரசீது உருவாக்கவும்',
      status: 'ரசீது உருவாக்கப்பட்டது: 0x9f83...4e21'
    },
    te: {
      title: 'డేటా సేకరణ మరియు ప్రయోజన సమ్మతి నోటీసు',
      text: 'DPDP చట్టం 2023 సెక్షన్ 5 ప్రకారం, మీ సంప్రదింపు వివరాలు లావాదేవీల OTP ధృవీకరణ కోసం మాత్రమే ఉపయోగించబడతాయి.',
      cta: 'అంగీకరించి రసీదు రూపొందించండి',
      status: 'రసీదు రూపొందించబడింది: 0x9f83...4e21'
    }
  };

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      style={{
        maxWidth: '1100px',
        margin: '0 auto',
        position: 'relative'
      }}
    >
      {/* Hardware Monitor Frame (Akashic Deck Bezel) */}
      <div
        style={{
          borderRadius: '28px',
          backgroundColor: isDark ? '#080d1a' : '#ffffff',
          border: `1px solid ${isDark ? 'rgba(214, 232, 255, 0.2)' : 'rgba(15, 23, 42, 0.12)'}`,
          boxShadow: isDark
            ? '0 0 0 1px rgba(255, 255, 255, 0.05), 0 30px 80px -20px rgba(8, 120, 249, 0.25), 0 12px 30px -10px rgba(0, 0, 0, 0.8)'
            : '0 0 0 1px rgba(15, 23, 42, 0.05), 0 30px 80px -20px rgba(15, 23, 42, 0.1), 0 12px 30px -10px rgba(15, 23, 42, 0.08)',
          overflow: 'hidden',
          transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        {/* Hardware Bezel Screen Header (Camera Notch + Window dots) */}
        <div
          style={{
            position: 'relative',
            height: '42px',
            backgroundColor: isDark ? '#060a14' : '#f1f5f9',
            borderBottom: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.08)'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 18px'
          }}
        >
          {/* macOS window dots */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#ff5f56' }} />
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#ffbd2e' }} />
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#27c93f' }} />
          </div>

          {/* Center Hardware Camera Notch */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 0,
              transform: 'translateX(-50%)',
              height: '18px',
              width: '130px',
              backgroundColor: isDark ? '#03050a' : '#e2e8f0',
              borderRadius: '0 0 10px 10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: '#10b981',
                boxShadow: '0 0 6px #10b981'
              }}
            />
            <span
              style={{
                fontSize: '9px',
                fontFamily: 'Geist Mono, monospace',
                fontWeight: 700,
                color: isDark ? '#94a3b8' : '#64748b',
                letterSpacing: '0.04em'
              }}
            >
              VOUCH ENGINE
            </span>
          </div>

          {/* Active Status Badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span
              style={{
                fontSize: '11px',
                fontFamily: 'Geist Mono, monospace',
                color: scenes[activeScene].badgeColor,
                fontWeight: 600
              }}
            >
              {scenes[activeScene].badge}
            </span>
          </div>
        </div>

        {/* Interior Screen Display */}
        <div
          style={{
            padding: 'clamp(20px, 3.5vw, 36px)',
            minHeight: '380px',
            backgroundColor: isDark ? '#070b16' : '#ffffff'
          }}
        >
          {/* Scene 0: Shift-Left CLI AST Scanner */}
          {activeScene === 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(8, 120, 249, 0.15)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <TerminalIcon size={18} color="#0878F9" />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '15px', color: colors.textPrimary }}>
                      Static PII Pre-Commit Audit
                    </div>
                    <div style={{ fontSize: '12px', color: colors.textSecondary }}>
                      Scans codebase for unconsented Indian PII identifiers in AST nodes
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => copyCode('npx @vouchops/cli@latest scan .', 0)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.05)',
                    border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(15, 23, 42, 0.1)'}`,
                    color: colors.textPrimary,
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {copiedIndex === 0 ? <CheckIcon size={14} color="#10b981" /> : <CopyClipboardIcon size={14} color="currentColor" />}
                  <span>{copiedIndex === 0 ? 'Copied' : 'Copy Command'}</span>
                </button>
              </div>

              {/* Terminal Screen Output */}
              <div
                style={{
                  borderRadius: '14px',
                  backgroundColor: isDark ? '#04060c' : '#0f172a',
                  color: '#e2e8f0',
                  padding: '18px 20px',
                  fontFamily: 'Geist Mono, monospace',
                  fontSize: '13px',
                  lineHeight: 1.6,
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  overflowX: 'auto'
                }}
              >
                <div style={{ color: '#38bdf8' }}>$ npx @vouchops/cli@latest scan . --format=sarif</div>
                <div style={{ color: '#94a3b8', marginTop: '6px' }}>[vouch] Initializing Indian statutory ruleset (DPDP Act 2023)...</div>
                <div style={{ color: '#10b981', marginTop: '4px' }}>✔ [RULE-01] Aadhaar Verhoeff Checksum: 0 unconsented sinks detected</div>
                <div style={{ color: '#10b981' }}>✔ [RULE-02] PAN (Permanent Account Number) RegEx AST validation: 100% masked</div>
                <div style={{ color: '#10b981' }}>✔ [RULE-03] Indian VPA/UPI & Phone number sinks: verified purpose limitation</div>
                <div style={{ color: '#38bdf8', marginTop: '6px' }}>→ Generated: dpdp-manifest.yaml (Declarative RoPA)</div>
                <div style={{ color: '#a78bfa' }}>→ Exported: .github/reports/vouch-dpdp.sarif (GitHub Security Tab Ready)</div>
                <div style={{ color: '#10b981', fontWeight: 700, marginTop: '8px' }}>
                  RESULT: 0 Statutory Violations. ₹250 Cr Penalty Risk: ELIMINATED.
                </div>
              </div>
            </div>
          )}

          {/* Scene 1: Multilingual Consent SDK */}
          {activeScene === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(16, 185, 129, 0.15)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <ShieldCheckIcon size={18} color="#10B981" />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '15px', color: colors.textPrimary }}>
                      Schedule 1 Multilingual Consent Gate
                    </div>
                    <div style={{ fontSize: '12px', color: colors.textSecondary }}>
                      Test live language switching across Indian 8th Schedule languages
                    </div>
                  </div>
                </div>

                {/* Language Switcher Buttons */}
                <div style={{ display: 'flex', gap: '6px' }}>
                  {(['en', 'hi', 'ta', 'te'] as const).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setConsentLanguage(lang)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: 700,
                        backgroundColor: consentLanguage === lang ? '#10B981' : (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)'),
                        color: consentLanguage === lang ? '#ffffff' : colors.textPrimary,
                        border: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      {lang === 'en' ? 'English' : lang === 'hi' ? 'हिन्दी' : lang === 'ta' ? 'தமிழ்' : 'తెలుగు'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Interactive Consent Notice Widget */}
              <div
                style={{
                  borderRadius: '14px',
                  backgroundColor: isDark ? 'rgba(16, 185, 129, 0.05)' : 'rgba(16, 185, 129, 0.04)',
                  border: '1px solid rgba(16, 185, 129, 0.25)',
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '14px', color: isDark ? '#6ee7b7' : '#065f46' }}>
                  {consentTexts[consentLanguage].title}
                </div>
                <p style={{ fontSize: '13px', lineHeight: 1.5, color: colors.textSecondary, margin: 0 }}>
                  {consentTexts[consentLanguage].text}
                </p>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '6px', flexWrap: 'wrap', gap: '10px' }}>
                  <button
                    onClick={() => setConsentGranted(true)}
                    style={{
                      padding: '8px 18px',
                      borderRadius: '8px',
                      backgroundColor: consentGranted ? '#059669' : '#10b981',
                      color: '#ffffff',
                      border: 'none',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <CheckCircleIcon size={14} color="#ffffff" />
                    <span>{consentGranted ? 'Consent Cryptographically Signed' : consentTexts[consentLanguage].cta}</span>
                  </button>

                  <span style={{ fontSize: '11px', fontFamily: 'Geist Mono, monospace', color: isDark ? '#34d399' : '#047857' }}>
                    {consentGranted ? consentTexts[consentLanguage].status : 'Zero PII sent to backend'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Scene 2: Sub-10ms Runtime Guard */}
          {activeScene === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(99, 102, 241, 0.15)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <LightningFastIcon size={18} color="#6366F1" />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '15px', color: colors.textPrimary }}>
                      Sub-10ms Fastify & Express Guard
                    </div>
                    <div style={{ fontSize: '12px', color: colors.textSecondary }}>
                      Section 6 purpose enforcement with in-memory bloom filter validation
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '4px 10px',
                    borderRadius: '999px',
                    backgroundColor: 'rgba(99, 102, 241, 0.12)',
                    color: '#818cf8',
                    fontFamily: 'Geist Mono, monospace',
                    fontSize: '11px',
                    fontWeight: 700
                  }}
                >
                  <span>Avg Latency: 3.4ms</span>
                </div>
              </div>

              {/* Code Snippet Box */}
              <div
                style={{
                  borderRadius: '14px',
                  backgroundColor: isDark ? '#04060c' : '#0f172a',
                  color: '#e2e8f0',
                  padding: '16px 20px',
                  fontFamily: 'Geist Mono, monospace',
                  fontSize: '13px',
                  lineHeight: 1.6,
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  overflowX: 'auto'
                }}
              >
                <div style={{ color: '#94a3b8' }}>// Middleware purpose limitation enforcement</div>
                <div><span style={{ color: '#f43f5e' }}>import</span> {'{ requireConsent }'} <span style={{ color: '#f43f5e' }}>from</span> <span style={{ color: '#38bdf8' }}>'@vouchops/guard'</span>;</div>
                <div style={{ marginTop: '8px' }}>
                  app.<span style={{ color: '#38bdf8' }}>post</span>(
                  <span style={{ color: '#34d399' }}>'/api/v1/dispatch-promotional-sms'</span>,
                  <span style={{ color: '#a78bfa' }}>requireConsent</span>({'{'}
                  <div>&nbsp;&nbsp;purpose: <span style={{ color: '#34d399' }}>'marketing_sms'</span>,</div>
                  <div>&nbsp;&nbsp;onRevoked: (req, reply) =&gt; {'{'} reply.status(403).send({'{ error: \'ConsentWithdrawn\' }'}); {'}'}</div>
                  {'}'}),
                  <div>&nbsp;&nbsp;<span style={{ color: '#60a5fa' }}>async</span> (req, reply) =&gt; {'{'} /* Safe execution within DPDP Section 6 bounds */ {'}'}</div>
                  );
                </div>
              </div>
            </div>
          )}

          {/* Scene 3: 72-Hour Breach Room & Immutable Ledger */}
          {activeScene === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(245, 158, 11, 0.15)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <AlertTriangleIcon size={18} color="#F59E0B" />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '15px', color: colors.textPrimary }}>
                      Section 8(6) Statutory CERT-In War Room
                    </div>
                    <div style={{ fontSize: '12px', color: colors.textSecondary }}>
                      Mandatory 72-Hour breach countdown & immutable cryptographic ledger
                    </div>
                  </div>
                </div>

                <a
                  href="/dashboard"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    backgroundColor: '#F59E0B',
                    color: '#ffffff',
                    fontSize: '12px',
                    fontWeight: 700,
                    textDecoration: 'none'
                  }}
                >
                  <span>Open Breach Console</span>
                </a>
              </div>

              {/* Countdown & Ledger Visualizer */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '12px'
                }}
              >
                <div
                  style={{
                    padding: '16px',
                    borderRadius: '12px',
                    backgroundColor: isDark ? 'rgba(245, 158, 11, 0.08)' : 'rgba(245, 158, 11, 0.05)',
                    border: '1px solid rgba(245, 158, 11, 0.25)'
                  }}
                >
                  <div style={{ fontSize: '11px', color: colors.textSecondary, fontWeight: 600 }}>CERT-In Statutory Countdown</div>
                  <div style={{ fontSize: '24px', fontWeight: 800, color: '#f59e0b', fontFamily: 'Geist Mono, monospace', marginTop: '4px' }}>
                    71h : 54m : 22s
                  </div>
                  <div style={{ fontSize: '11px', color: isDark ? '#fbbf24' : '#b45309', marginTop: '4px' }}>
                    Status: Nominal • 0 Active Escalations
                  </div>
                </div>

                <div
                  style={{
                    padding: '16px',
                    borderRadius: '12px',
                    backgroundColor: isDark ? 'rgba(8, 120, 249, 0.08)' : 'rgba(8, 120, 249, 0.05)',
                    border: '1px solid rgba(8, 120, 249, 0.2)'
                  }}
                >
                  <div style={{ fontSize: '11px', color: colors.textSecondary, fontWeight: 600 }}>Cryptographic Hash Chain</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: colors.textPrimary, fontFamily: 'Geist Mono, monospace', marginTop: '8px' }}>
                    BLOCK #142857 → #142858
                  </div>
                  <div style={{ fontSize: '11px', color: '#10b981', marginTop: '4px' }}>
                    SHA-256 Ledger: 100% Tamper Evident
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Caption & Description Footer */}
        <div
          style={{
            padding: '16px clamp(20px, 3.5vw, 36px) 12px',
            backgroundColor: isDark ? '#050810' : '#f8fafc',
            borderTop: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.06)'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px'
          }}
        >
          <div>
            <h3
              style={{
                fontSize: 'clamp(16px, 2vw, 20px)',
                fontWeight: 700,
                color: colors.textPrimary,
                letterSpacing: '-0.03em',
                margin: 0
              }}
            >
              {scenes[activeScene].title}
            </h3>
            <p
              style={{
                fontSize: '13px',
                color: colors.textSecondary,
                marginTop: '4px',
                margin: 0,
                maxWidth: '700px'
              }}
            >
              {scenes[activeScene].description}
            </p>
          </div>

          <a
            href="/dashboard"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              fontWeight: 600,
              color: colors.accent,
              textDecoration: 'none',
              padding: '8px 14px',
              borderRadius: '999px',
              border: `1px solid ${isDark ? 'rgba(8, 120, 249, 0.3)' : 'rgba(8, 120, 249, 0.2)'}`,
              backgroundColor: isDark ? 'rgba(8, 120, 249, 0.1)' : 'rgba(8, 120, 249, 0.05)',
              transition: 'all 0.2s ease'
            }}
          >
            <span>Explore Live Console</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>

        {/* Akashic-Style 4-Step Animated Progress Tabs */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: '8px',
            padding: '12px clamp(20px, 3.5vw, 36px) 20px',
            backgroundColor: isDark ? '#050810' : '#f8fafc'
          }}
        >
          {scenes.map((scene, idx) => {
            const isActive = activeScene === idx;
            return (
              <button
                key={scene.id}
                onClick={() => handleTabClick(idx)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                {/* Progress bar line */}
                <div
                  style={{
                    height: '3px',
                    borderRadius: '2px',
                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 23, 42, 0.12)',
                    overflow: 'hidden',
                    marginBottom: '8px'
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      backgroundColor: isActive ? scene.badgeColor : (idx < activeScene ? scene.badgeColor : 'transparent'),
                      width: isActive ? `${progress}%` : (idx < activeScene ? '100%' : '0%'),
                      transition: isActive ? 'none' : 'width 0.2s ease'
                    }}
                  />
                </div>
                {/* Tab Label */}
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: isActive ? 700 : 500,
                    color: isActive ? colors.textPrimary : colors.textMuted,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                >
                  {scene.tabLabel}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
