'use client';

import React, { useState } from 'react';
import { useTheme } from './ThemeContext';

interface FaqItem {
  question: string;
  answer: string;
}

export const FaqSection: React.FC = () => {
  const { theme, colors } = useTheme();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs: FaqItem[] = [
    {
      question: 'How does Vouch guarantee that Zero PII is stored?',
      answer: 'Vouch utilizes client-side and edge HMAC-SHA256 one-way hashing with rotating cryptographic salts. Before any telemetry or audit record reaches our database, raw customer identifiers (phone numbers, Aadhaar, PAN, emails) are mathematically irreversibly hashed. We store only cryptographic proofs and purpose tokens, eliminating data liability entirely.'
    },
    {
      question: 'What is the 72-Hour Breach War Room and CERT-In requirement?',
      answer: 'Section 8(6) of the DPDP Act 2023 and CERT-In directions mandate reporting personal data breaches to the Data Protection Board of India and affected data principals within statutory deadlines. Vouch provides an automated 72-hour countdown timer, pre-drafted DPBI Form 1 notifications, and immutable audit logs to satisfy regulatory requirements without panic.'
    },
    {
      question: 'Which Indian languages are supported by the Consent SDK?',
      answer: 'The Vouch Multilingual Consent SDK natively supports all 22 official languages listed under the Eighth Schedule of the Indian Constitution, with pre-compiled legal templates for English, Hindi (हिन्दी), Tamil (தமிழ்), Telugu (తెలుగు), Marathi (मराठी), Bengali (বাংলা), and Kannada (ಕನ್ನಡ).'
    },
    {
      question: 'How fast is the runtime API Guard middleware?',
      answer: 'The Vouch Guard middleware is engineered with high-throughput in-memory Bloom filters and local LRU caches, executing purpose-limitation checks in sub-10 milliseconds (averaging 3.4ms in Mumbai ap-south-1 benchmarks). It introduces zero perceptible overhead to production API traffic.'
    },
    {
      question: 'How does Vouch handle Right to be Forgotten (RTBF) vs statutory tax holds?',
      answer: 'When a Data Principal exercises their right to erasure under Section 12, Vouch automatically evaluates conflicting statutory obligations. If an invoice or transaction is subject to the mandatory 7-year retention rule under Section 36 of the CGST Act, Vouch places the record in a Legal Hold state while revoking all marketing and secondary processing privileges.'
    },
    {
      question: 'What is the May 13, 2027 DPDP Act statutory deadline?',
      answer: 'The Government of India has notified the phased implementation schedule for the DPDP Act 2023, with full administrative and penalty enforcement taking effect by May 13, 2027. Non-compliance carries statutory penalties of up to ₹250 Crores per violation. Vouch prepares startups to be fully compliant in advance.'
    }
  ];

  const isDark = theme === 'dark';

  return (
    <section
      id="faq"
      style={{
        position: 'relative',
        zIndex: 10,
        padding: '60px 24px 90px',
        maxWidth: '960px',
        margin: '0 auto'
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: '44px' }}>
        <span
          style={{
            fontSize: '12px',
            fontFamily: 'Geist Mono, monospace',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '1px',
            color: colors.accent,
            backgroundColor: isDark ? 'rgba(8, 120, 249, 0.12)' : 'rgba(8, 120, 249, 0.08)',
            padding: '4px 12px',
            borderRadius: '999px',
            border: `1px solid ${isDark ? 'rgba(8, 120, 249, 0.25)' : 'rgba(8, 120, 249, 0.15)'}`
          }}
        >
          Frequently Asked Questions
        </span>
        <h2
          style={{
            fontSize: 'clamp(28px, 4vw, 42px)',
            fontWeight: 800,
            letterSpacing: '-0.04em',
            color: colors.textPrimary,
            margin: '14px 0 10px'
          }}
        >
          Questions Engineering Leaders Ask
        </h2>
        <p style={{ fontSize: '15px', color: colors.textSecondary, maxWidth: '560px', margin: '0 auto' }}>
          Everything you need to know about zero-PII architecture, statutory penalties, and deployment.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {faqs.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <div
              key={index}
              style={{
                borderRadius: '18px',
                backgroundColor: isDark ? 'rgba(11, 17, 32, 0.65)' : 'rgba(255, 255, 255, 0.85)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                border: `1px solid ${isOpen ? (isDark ? 'rgba(8, 120, 249, 0.35)' : 'rgba(8, 120, 249, 0.4)') : (isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.08)')}`,
                boxShadow: isOpen
                  ? (isDark ? '0 10px 30px -10px rgba(8, 120, 249, 0.2)' : '0 10px 30px -10px rgba(8, 120, 249, 0.12)')
                  : 'none',
                overflow: 'hidden',
                transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
            >
              <button
                onClick={() => setOpenIndex(isOpen ? null : index)}
                aria-expanded={isOpen}
                style={{
                  width: '100%',
                  padding: '20px 24px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '16px',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  textAlign: 'left',
                  color: colors.textPrimary
                }}
              >
                <span
                  style={{
                    fontSize: '16px',
                    fontWeight: 650,
                    letterSpacing: '-0.02em',
                    lineHeight: 1.4
                  }}
                >
                  {faq.question}
                </span>

                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    backgroundColor: isOpen ? '#0878F9' : (isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.05)'),
                    color: isOpen ? '#ffffff' : colors.textMuted,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    transition: 'all 0.25s ease',
                    transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)'
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </div>
              </button>

              {isOpen && (
                <div
                  style={{
                    padding: '0 24px 22px',
                    color: colors.textSecondary,
                    fontSize: '14px',
                    lineHeight: 1.65,
                    borderTop: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(15, 23, 42, 0.05)'}`,
                    paddingTop: '16px'
                  }}
                >
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
