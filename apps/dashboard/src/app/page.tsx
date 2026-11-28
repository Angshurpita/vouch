'use client';

import React, { useState } from 'react';
import { useTheme } from '../components/ThemeContext';
import { LiquidBackground } from '../components/LiquidBackground';
import { TiltCard } from '../components/TiltCard';
import { BookingModal } from '../components/BookingModal';
import {
  ShieldCheckIcon,
  TerminalIcon,
  ScaleLegalIcon,
  LockKeyIcon,
  CopyClipboardIcon,
  CheckIcon,
  SunIcon,
  MoonIcon,
  CalendarClockIcon,
  ArrowRightIcon,
  LightningFastIcon,
  PlayVideoIcon,
  CodeBracketIcon,
  DatabaseIcon,
  CheckCircleIcon,
  MapPinIcon,
  DownloadIcon,
  BookOpenIcon,
  FileTextIcon
} from '../components/Icons';

export default function LandingPage() {
  const { theme, toggleTheme, colors } = useTheme();
  const [copied, setCopied] = useState<boolean>(false);
  const [activeCodeTab, setActiveCodeTab] = useState<'cli' | 'react' | 'guard'>('cli');
  const [isBookingOpen, setIsBookingOpen] = useState<boolean>(false);
  const [bookingTopic, setBookingTopic] = useState<string>('');

  const openBooking = (topic: string = '') => {
    setBookingTopic(topic);
    setIsBookingOpen(true);
  };

  const cliCommand = 'npx @vouchops/cli@latest scan .';

  const handleCopy = () => {
    navigator.clipboard.writeText(cliCommand);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const codeSnippets = {
    cli: {
      title: '1. Shift-Left CLI Scan',
      subtitle: 'Static PII detection before git commit',
      lang: 'bash',
      code: `$ npx @vouchops/cli@latest scan .

[vouch] Scanning repository for Indian PII patterns...
[PASS] Aadhaar Verhoeff Checksum: 0 unconsented sinks
[PASS] PAN / UPI / Phone patterns: verified
[PASS] Declarative RoPA manifest generated: dpdp-manifest.yaml
[PASS] SARIF report exported for GitHub Actions CI/CD`
    },
    react: {
      title: '2. React Multilingual SDK',
      subtitle: 'Schedule 1 compliant consent capture in 12 languages',
      lang: 'tsx',
      code: `import { ConsentGate } from '@vouchops/consent-react';

export function CheckoutForm() {
  return (
    <ConsentGate
      purpose="marketing_sms"
      languages={['en', 'hi', 'ta', 'te', 'mr']}
      onConsentGranted={(receipt) => {
        // receipt.record_hash is stored; zero PII sent
        console.log("Consent receipt:", receipt.record_hash);
      }}
    />
  );
}`
    },
    guard: {
      title: '3. Sub-10ms Runtime Guard',
      subtitle: 'Zero-PII middleware enforcement for Node / Fastify',
      lang: 'typescript',
      code: `import { requireConsent } from '@vouchops/guard';

// Enforce DPDP Section 6 purpose limitation in <10ms
app.post(
  '/api/v1/dispatch-promotional-sms',
  requireConsent({
    purpose: 'marketing_sms',
    onRevoked: (req, reply) => {
      reply.status(403).send({ error: 'ConsentWithdrawn' });
    }
  }),
  async (req, reply) => {
    // Process request safely within DPDP statutory bounds
  }
);`
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: colors.bg,
        color: colors.textPrimary,
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
        position: 'relative',
        overflowX: 'hidden',
        transition: 'background-color 0.25s ease, color 0.25s ease'
      }}
    >
      {/* 3D Liquid Interactive Background */}
      <LiquidBackground />

      {/* Interactive Booking & Demo Query Modal */}
      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        defaultTopic={bookingTopic}
      />

      {/* TOP NAVIGATION */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
          backgroundColor: colors.navBg,
          borderBottom: `1px solid ${colors.navBorder}`,
          padding: '0 24px',
          transition: 'all 0.25s ease'
        }}
      >
        <div
          style={{
            maxWidth: '1240px',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: '72px'
          }}
        >
          {/* Brand Logo & Name */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <img
              src="/logo-transparent.png"
              alt="Vouch Logo"
              width={36}
              height={36}
              style={{ objectFit: 'contain', display: 'block' }}
            />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span
                  style={{
                    fontWeight: 800,
                    fontSize: '20px',
                    letterSpacing: '-0.5px',
                    color: colors.textPrimary
                  }}
                >
                  VOUCH
                </span>
                <span
                  style={{
                    fontSize: '11px',
                    color: colors.accent,
                    fontFamily: 'monospace',
                    fontWeight: 700,
                    backgroundColor: colors.accentBg,
                    padding: '2px 6px',
                    borderRadius: '4px'
                  }}
                >
                  @vouchops
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: '28px' }}>
            <a
              href="#how-it-works"
              style={{
                fontSize: '14px',
                color: colors.textSecondary,
                textDecoration: 'none',
                fontWeight: 600,
                transition: 'color 0.2s'
              }}
            >
              How It Works
            </a>
            <a
              href="#trust"
              style={{
                fontSize: '14px',
                color: colors.textSecondary,
                textDecoration: 'none',
                fontWeight: 600,
                transition: 'color 0.2s'
              }}
            >
              Trust Architecture
            </a>
            <a
              href="#code"
              style={{
                fontSize: '14px',
                color: colors.textSecondary,
                textDecoration: 'none',
                fontWeight: 600,
                transition: 'color 0.2s'
              }}
            >
              Code SDK
            </a>
            <a
              href="#manual"
              style={{
                fontSize: '14px',
                color: colors.textSecondary,
                textDecoration: 'none',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'color 0.2s'
              }}
            >
              <BookOpenIcon size={14} color={colors.accent} />
              <span>User Manual</span>
            </a>
            <a
              href="#audit"
              style={{
                fontSize: '14px',
                color: colors.accent,
                textDecoration: 'none',
                fontWeight: 700,
                transition: 'color 0.2s'
              }}
            >
              Book Audit
            </a>
          </nav>

          {/* Right Action: Theme Switcher & Book Slot CTA */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
              title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                backgroundColor: colors.cardBg,
                border: `1px solid ${colors.cardBorder}`,
                color: colors.textPrimary,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: colors.cardSpecular
              }}
            >
              {theme === 'dark' ? <SunIcon size={18} color="#facc15" /> : <MoonIcon size={18} color="#0284c7" />}
            </button>

            {/* Want an audit? Book a slot CTA */}
            <button
              onClick={() => openBooking('Navbar Header CTA')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: colors.accent,
                color: '#ffffff',
                border: 'none',
                padding: '10px 18px',
                borderRadius: '12px',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: `0 4px 16px ${colors.accentGlow}`,
                transition: 'all 0.2s ease'
              }}
            >
              <CalendarClockIcon size={16} color="#ffffff" />
              <span>Want an audit? Book a slot</span>
            </button>
          </div>
        </div>
      </header>

      {/* 1. HERO SECTION */}
      <section
        style={{
          position: 'relative',
          zIndex: 10,
          padding: '80px 24px 60px',
          textAlign: 'center',
          maxWidth: '1100px',
          margin: '0 auto'
        }}
      >
        {/* Statutory Badge */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: colors.badgeBg,
            border: `1px solid ${colors.badgeBorder}`,
            padding: '6px 16px',
            borderRadius: '999px',
            fontSize: '12px',
            fontWeight: 700,
            color: colors.badgeText,
            marginBottom: '28px',
            boxShadow: `0 2px 10px ${colors.accentGlow}`
          }}
        >
          <ShieldCheckIcon size={16} color={colors.badgeText} />
          <span>DPDP Act Statutory Enforcement Ready • May 13, 2027 Deadline</span>
        </div>

        {/* Hero Title */}
        <h1
          style={{
            fontSize: 'clamp(36px, 5.5vw, 64px)',
            fontWeight: 900,
            lineHeight: 1.1,
            letterSpacing: '-1.5px',
            margin: '0 auto 24px',
            color: colors.textPrimary,
            maxWidth: '960px'
          }}
        >
          DPDP Act Compliance in 15 Minutes.{' '}
          <span
            style={{
              background: theme === 'dark'
                ? 'linear-gradient(135deg, #38bdf8 0%, #818cf8 50%, #c084fc 100%)'
                : 'linear-gradient(135deg, #0284c7 0%, #4f46e5 50%, #7c3aed 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              display: 'inline-block'
            }}
          >
            Zero PII Stored.
          </span>
        </h1>

        {/* Hero Subtitle */}
        <p
          style={{
            fontSize: 'clamp(16px, 2vw, 19px)',
            color: colors.textSecondary,
            lineHeight: 1.6,
            maxWidth: '760px',
            margin: '0 auto 36px',
            fontWeight: 450
          }}
        >
          Shift-left PII discovery, multilingual consent capture, and sub-10ms API enforcement for Indian tech startups. Built to eliminate ₹250 Cr statutory exposure without storing a single byte of customer data.
        </p>

        {/* Copy-to-Clipboard CLI Box */}
        <div
          style={{
            maxWidth: '560px',
            margin: '0 auto 36px',
            position: 'relative'
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: colors.codeBg,
              border: `1px solid ${colors.codeBorder}`,
              borderRadius: '14px',
              padding: '12px 16px',
              boxShadow: colors.cardShadow,
              backdropFilter: 'blur(20px)',
              transition: 'border-color 0.2s'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', overflow: 'hidden' }}>
              <TerminalIcon size={18} color={colors.accent} />
              <code
                style={{
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                  fontSize: '14px',
                  color: colors.textPrimary,
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden'
                }}
              >
                {cliCommand}
              </code>
            </div>

            <button
              onClick={handleCopy}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: copied ? (theme === 'dark' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(34, 197, 94, 0.15)') : colors.accentBg,
                color: copied ? (theme === 'dark' ? '#4ade80' : '#15803d') : colors.accent,
                border: `1px solid ${copied ? 'rgba(34, 197, 94, 0.4)' : colors.badgeBorder}`,
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                flexShrink: 0
              }}
            >
              {copied ? (
                <>
                  <CheckIcon size={14} color="currentColor" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <CopyClipboardIcon size={14} color="currentColor" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* CTA Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <button
            onClick={() => openBooking('Hero Primary Booking')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              backgroundColor: colors.accent,
              color: '#ffffff',
              border: 'none',
              padding: '14px 28px',
              borderRadius: '14px',
              fontSize: '15px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: `0 8px 24px ${colors.accentGlow}`,
              transition: 'all 0.2s ease'
            }}
          >
            <CalendarClockIcon size={18} color="#ffffff" />
            <span>Want an audit? Book a slot</span>
            <ArrowRightIcon size={16} color="#ffffff" />
          </button>

          <a
            href="#manual"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              backgroundColor: colors.cardBg,
              color: colors.textPrimary,
              border: `1px solid ${colors.cardBorder}`,
              padding: '14px 24px',
              borderRadius: '14px',
              fontSize: '15px',
              fontWeight: 600,
              textDecoration: 'none',
              backdropFilter: 'blur(16px)',
              transition: 'all 0.2s ease'
            }}
          >
            <DownloadIcon size={18} color={colors.accent} />
            <span>Download User Manual (PDF)</span>
          </a>
        </div>
      </section>

      {/* 2. DEMO VIDEO / INTERACTIVE ARCHITECTURE PREVIEW */}
      <section
        id="how-it-works"
        style={{
          position: 'relative',
          zIndex: 10,
          padding: '40px 24px 80px',
          maxWidth: '1100px',
          margin: '0 auto'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <span
            style={{
              fontSize: '12px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '1px',
              color: colors.accent
            }}
          >
            Zero-PII Engineering Architecture
          </span>
          <h2
            style={{
              fontSize: 'clamp(28px, 4vw, 40px)',
              fontWeight: 800,
              color: colors.textPrimary,
              margin: '8px 0 12px'
            }}
          >
            How Vouch Enforces DPDP Without Storing Data
          </h2>
          <p style={{ fontSize: '15px', color: colors.textSecondary, maxWidth: '640px', margin: '0 auto' }}>
            Watch the 90-second overview of our cryptographic control plane and sub-10ms edge middleware.
          </p>
        </div>

        <TiltCard
          maxTilt={4}
          style={{
            padding: '36px',
            border: `1px solid ${colors.cardBorder}`
          }}
        >
          <div
            style={{
              borderRadius: '12px',
              backgroundColor: colors.codeBg,
              border: `1px solid ${colors.codeBorder}`,
              overflow: 'hidden',
              minHeight: '360px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative'
            }}
          >
            {/* Top Terminal Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 18px',
                borderBottom: `1px solid ${colors.codeBorder}`,
                backgroundColor: theme === 'dark' ? 'rgba(15, 23, 42, 0.8)' : 'rgba(241, 245, 249, 0.9)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#ef4444' }} />
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#f59e0b' }} />
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#22c55e' }} />
                <span style={{ fontSize: '12px', color: colors.textMuted, marginLeft: '8px', fontFamily: 'monospace' }}>
                  vouch-control-plane-sim.sh
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: colors.accent, fontWeight: 600 }}>
                <MapPinIcon size={12} color={colors.accent} />
                <span>ap-south-1 (Mumbai)</span>
              </div>
            </div>

            {/* Terminal Body with Simulated Zero-PII Flow */}
            <div
              style={{
                padding: '24px',
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                fontSize: '13px',
                lineHeight: 1.8,
                color: colors.textPrimary
              }}
            >
              <div><span style={{ color: colors.accent }}>&gt;</span> npx @vouchops/cli@latest scan .</div>
              <div style={{ color: colors.textSecondary }}>[1/3] Scanning AST for PII sinks (Aadhaar, PAN, UPI, Phone)...</div>
              <div style={{ color: '#22c55e' }}>[PASS] Zero unconsented PII leaks detected in codebase</div>
              <div style={{ margin: '8px 0', borderTop: `1px dashed ${colors.codeBorder}` }} />
              <div><span style={{ color: colors.accent }}>&gt;</span> curl -X POST https://api.vouch.dev/v1/consent \</div>
              <div style={{ paddingLeft: '24px', color: colors.textSecondary }}>
                -H &quot;X-Vouch-Client: web-sdk&quot; \<br />
                -d &apos;&#123;&quot;user_id&quot;: &quot;user_919876543210&quot;, &quot;purpose&quot;: &quot;marketing_sms&quot;&#125;&apos;
              </div>
              <div style={{ color: '#818cf8', marginTop: '6px' }}>
                [vouch-engine] Transforming user identifier on edge...<br />
                [invariant] user_id_hash = HMAC_SHA256(&quot;user_919876543210&quot;, SECRET_KEY)<br />
                [invariant] Raw PII discarded before database persistence. Zero PII stored.
              </div>
              <div style={{ color: '#22c55e', marginTop: '6px' }}>
                HTTP/2 201 Created • response_time: 4.8ms • record_hash: 9a81b2c4e5f01234...5678
              </div>
            </div>

            {/* Overlay Play Video Trigger */}
            <div
              style={{
                padding: '16px 24px',
                borderTop: `1px solid ${colors.codeBorder}`,
                backgroundColor: theme === 'dark' ? 'rgba(15, 23, 42, 0.7)' : 'rgba(255, 255, 255, 0.8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: colors.accentBg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: colors.accent
                  }}
                >
                  <PlayVideoIcon size={14} color={colors.accent} />
                </div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: colors.textPrimary }}>
                    90-Second Architecture Overview
                  </div>
                  <div style={{ fontSize: '11px', color: colors.textSecondary }}>
                    Watch how HMAC-SHA256 ensures complete zero-PII compliance
                  </div>
                </div>
              </div>

              <button
                onClick={() => openBooking('Architecture Demo Video Slot')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: colors.accent,
                  color: '#ffffff',
                  border: 'none',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                <span>Want an audit? Book a slot</span>
                <ArrowRightIcon size={12} color="#ffffff" />
              </button>
            </div>
          </div>
        </TiltCard>
      </section>

      {/* 3. TRUST STRIP */}
      <section
        id="trust"
        style={{
          position: 'relative',
          zIndex: 10,
          padding: '20px 24px 80px',
          maxWidth: '1240px',
          margin: '0 auto'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <span
            style={{
              fontSize: '12px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '1px',
              color: colors.accent
            }}
          >
            Statutory Guarantees
          </span>
          <h2
            style={{
              fontSize: 'clamp(28px, 4vw, 38px)',
              fontWeight: 800,
              color: colors.textPrimary,
              margin: '8px 0 12px'
            }}
          >
            Built Specifically For India&apos;s DPDP Act, 2023
          </h2>
          <p style={{ fontSize: '15px', color: colors.textSecondary, maxWidth: '640px', margin: '0 auto' }}>
            Designed so engineering teams achieve compliance without operational friction or regulatory risk.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
          {/* Pillar 1 */}
          <TiltCard
            style={{
              padding: '32px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}
          >
            <div>
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '14px',
                  backgroundColor: colors.accentBg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: colors.accent,
                  marginBottom: '20px'
                }}
              >
                <LockKeyIcon size={24} color={colors.accent} />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: colors.textPrimary, margin: '0 0 10px' }}>
                Zero-PII Control Plane
              </h3>
              <p style={{ fontSize: '14px', color: colors.textSecondary, lineHeight: 1.6, margin: 0 }}>
                All user phone numbers, emails, and identifiers are converted into irreversible HMAC-SHA256 hashes on the edge before entering the audit ledger. Vouch never sees, stores, or transmits raw customer PII.
              </p>
            </div>
            <div style={{ marginTop: '24px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: colors.accent, fontWeight: 700 }}>
              <CheckCircleIcon size={14} color={colors.accent} />
              <span>Section 8(5) Tamper-Evident Ledger</span>
            </div>
          </TiltCard>

          {/* Pillar 2 */}
          <TiltCard
            style={{
              padding: '32px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}
          >
            <div>
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '14px',
                  backgroundColor: colors.accentBg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: colors.accent,
                  marginBottom: '20px'
                }}
              >
                <ScaleLegalIcon size={24} color={colors.accent} />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: colors.textPrimary, margin: '0 0 10px' }}>
                B2B Data Processor Model
              </h3>
              <p style={{ fontSize: '14px', color: colors.textSecondary, lineHeight: 1.6, margin: 0 }}>
                Vouch operates strictly as a B2B Data Processor under DPDP Act Section 8(1)—not an intermediary Rule 4 Consent Manager. You maintain 100% legal fiduciary authority without handing control to external brokers.
              </p>
            </div>
            <div style={{ marginTop: '24px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: colors.accent, fontWeight: 700 }}>
              <CheckCircleIcon size={14} color={colors.accent} />
              <span>Zero Rule 4 Intermediary Exposure</span>
            </div>
          </TiltCard>

          {/* Pillar 3 */}
          <TiltCard
            style={{
              padding: '32px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}
          >
            <div>
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '14px',
                  backgroundColor: colors.accentBg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: colors.accent,
                  marginBottom: '20px'
                }}
              >
                <LightningFastIcon size={24} color={colors.accent} />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: colors.textPrimary, margin: '0 0 10px' }}>
                May 13, 2027 Enforcement Ready
              </h3>
              <p style={{ fontSize: '14px', color: colors.textSecondary, lineHeight: 1.6, margin: 0 }}>
                Covers the statutory matrix: Section 5 itemized notices in 12 languages, Section 8(6) 72-hour breach countdown room, Section 9 minor parental consent verification, and Section 12 certified right-to-erasure.
              </p>
            </div>
            <div style={{ marginTop: '24px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: colors.accent, fontWeight: 700 }}>
              <CheckCircleIcon size={14} color={colors.accent} />
              <span>Full ₹250 Cr Penalty Shield</span>
            </div>
          </TiltCard>
        </div>
      </section>

      {/* 4. 3-STEP CODE INTEGRATION PREVIEW */}
      <section
        id="code"
        style={{
          position: 'relative',
          zIndex: 10,
          padding: '20px 24px 80px',
          maxWidth: '1240px',
          margin: '0 auto'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <span
            style={{
              fontSize: '12px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '1px',
              color: colors.accent
            }}
          >
            Developer-First SDK
          </span>
          <h2
            style={{
              fontSize: 'clamp(28px, 4vw, 38px)',
              fontWeight: 800,
              color: colors.textPrimary,
              margin: '8px 0 12px'
            }}
          >
            3 Steps To Full DPDP Compliance
          </h2>
          <p style={{ fontSize: '15px', color: colors.textSecondary, maxWidth: '640px', margin: '0 auto' }}>
            From static analysis in your CI/CD to runtime consent enforcement in under 10 milliseconds.
          </p>
        </div>

        {/* Tab Selector */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '8px',
            marginBottom: '24px',
            flexWrap: 'wrap'
          }}
        >
          {(['cli', 'react', 'guard'] as const).map(tabKey => {
            const isActive = activeCodeTab === tabKey;
            const item = codeSnippets[tabKey];
            return (
              <button
                key={tabKey}
                onClick={() => setActiveCodeTab(tabKey)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 20px',
                  borderRadius: '12px',
                  backgroundColor: isActive ? colors.accent : colors.cardBg,
                  color: isActive ? '#ffffff' : colors.textSecondary,
                  border: `1px solid ${isActive ? colors.accent : colors.cardBorder}`,
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: isActive ? `0 4px 14px ${colors.accentGlow}` : 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                <CodeBracketIcon size={16} color={isActive ? '#ffffff' : colors.textSecondary} />
                <span>{item.title}</span>
              </button>
            );
          })}
        </div>

        {/* Active Code Display Card */}
        <TiltCard
          maxTilt={4}
          style={{
            maxWidth: '920px',
            margin: '0 auto',
            padding: '32px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: colors.textPrimary }}>
                {codeSnippets[activeCodeTab].title}
              </h3>
              <p style={{ margin: '4px 0 0', fontSize: '13px', color: colors.textSecondary }}>
                {codeSnippets[activeCodeTab].subtitle}
              </p>
            </div>
            <span
              style={{
                fontSize: '11px',
                fontFamily: 'monospace',
                backgroundColor: colors.accentBg,
                color: colors.accent,
                padding: '4px 10px',
                borderRadius: '6px',
                fontWeight: 700
              }}
            >
              {codeSnippets[activeCodeTab].lang}
            </span>
          </div>

          <pre
            style={{
              backgroundColor: colors.codeBg,
              border: `1px solid ${colors.codeBorder}`,
              borderRadius: '12px',
              padding: '20px',
              fontSize: '13px',
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
              color: colors.textPrimary,
              lineHeight: 1.6,
              overflowX: 'auto',
              margin: 0
            }}
          >
            <code>{codeSnippets[activeCodeTab].code}</code>
          </pre>
        </TiltCard>
      </section>

      {/* 5. USER MANUAL DOWNLOAD SECTION */}
      <section
        id="manual"
        style={{
          position: 'relative',
          zIndex: 10,
          padding: '20px 24px 80px',
          maxWidth: '1240px',
          margin: '0 auto'
        }}
      >
        <TiltCard
          maxTilt={3}
          style={{
            padding: '48px',
            border: `1px solid ${colors.badgeBorder}`,
            boxShadow: `0 20px 50px -15px ${colors.accentGlow}`
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '36px', alignItems: 'center' }}>
            {/* Left Column: Manual Overview & Highlights */}
            <div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: colors.badgeBg,
                  border: `1px solid ${colors.badgeBorder}`,
                  padding: '6px 14px',
                  borderRadius: '999px',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: colors.badgeText,
                  marginBottom: '16px'
                }}
              >
                <BookOpenIcon size={14} color={colors.badgeText} />
                <span>Official Engineering Specification • 1.2 MB PDF</span>
              </div>

              <h2
                style={{
                  fontSize: 'clamp(28px, 3.8vw, 40px)',
                  fontWeight: 900,
                  color: colors.textPrimary,
                  letterSpacing: '-1px',
                  margin: '0 0 16px',
                  lineHeight: 1.2
                }}
              >
                Download the Vouch DPDP Implementation Manual
              </h2>

              <p
                style={{
                  fontSize: '15px',
                  color: colors.textSecondary,
                  lineHeight: 1.6,
                  margin: '0 0 24px'
                }}
              >
                The comprehensive architectural and statutory reference manual for CTOs, Data Protection Officers, and engineering leads. Contains complete integration specs, AST regex rules, and statutory incident playbooks.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '32px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: colors.textPrimary }}>
                  <CheckCircleIcon size={16} color={colors.accent} />
                  <span><strong>Chapter 1–2:</strong> Statutory Matrix &amp; Shift-Left CLI AST Scanning Rulebook</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: colors.textPrimary }}>
                  <CheckCircleIcon size={16} color={colors.accent} />
                  <span><strong>Chapter 3–4:</strong> Schedule 1 Multilingual React SDK &amp; Sub-10ms Fastify Guard</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: colors.textPrimary }}>
                  <CheckCircleIcon size={16} color={colors.accent} />
                  <span><strong>Chapter 5–6:</strong> Section 12 RTBF State Machine &amp; 72-Hour DPBI Incident Room</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                {/* 1-Click PDF Download */}
                <a
                  href="/VOUCH-DPDP-USER-MANUAL.pdf"
                  download="VOUCH-DPDP-USER-MANUAL.pdf"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '10px',
                    backgroundColor: colors.accent,
                    color: '#ffffff',
                    padding: '14px 28px',
                    borderRadius: '12px',
                    fontSize: '14px',
                    fontWeight: 700,
                    textDecoration: 'none',
                    boxShadow: `0 6px 20px ${colors.accentGlow}`,
                    transition: 'all 0.2s ease'
                  }}
                >
                  <DownloadIcon size={18} color="#ffffff" />
                  <span>Download Manual (PDF • 886 KB)</span>
                </a>

                {/* Consultation trigger */}
                <button
                  onClick={() => openBooking('User Manual Walkthrough Request')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    backgroundColor: colors.cardBg,
                    color: colors.textPrimary,
                    border: `1px solid ${colors.cardBorder}`,
                    padding: '13px 22px',
                    borderRadius: '12px',
                    fontSize: '14px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <CalendarClockIcon size={16} color={colors.accent} />
                  <span>Book Architecture Walkthrough</span>
                </button>
              </div>
            </div>

            {/* Right Column: Visual Document Preview Card */}
            <div
              style={{
                backgroundColor: colors.codeBg,
                border: `1px solid ${colors.codeBorder}`,
                borderRadius: '16px',
                padding: '28px',
                boxShadow: colors.cardShadow,
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                fontSize: '12px',
                lineHeight: 1.7,
                color: colors.textSecondary
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', borderBottom: `1px solid ${colors.codeBorder}`, paddingBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FileTextIcon size={16} color={colors.accent} />
                  <span style={{ fontWeight: 700, color: colors.textPrimary }}>VOUCH-DPDP-USER-MANUAL.pdf</span>
                </div>
                <span style={{ fontSize: '11px', color: colors.badgeText, backgroundColor: colors.badgeBg, padding: '2px 8px', borderRadius: '4px' }}>
                  v1.0 • 28 Pages
                </span>
              </div>

              <div style={{ color: colors.accent, fontWeight: 700, marginBottom: '6px' }}>TABLE OF CONTENTS:</div>
              <div>01. Executive Overview &amp; May 13, 2027 Enforcement Scope</div>
              <div>02. Shift-Left Discovery: Verhoeff Checksum &amp; AST Engine</div>
              <div>03. Zero-PII Invariant: HMAC-SHA256 Client-Side Architecture</div>
              <div>04. Declarative RoPA Manifest (dpdp-manifest.yaml)</div>
              <div>05. Multilingual Consent Notices in 12 Schedule Languages</div>
              <div>06. Edge Runtime Enforcement Guard (&lt;10ms Middleware)</div>
              <div>07. Right to be Forgotten (RTBF) &amp; CGST Statutory Holds</div>
              <div>08. 72-Hour DPBI Form 1 &amp; CERT-In Incident Response SLA</div>
              <div style={{ marginTop: '12px', color: '#22c55e', borderTop: `1px dashed ${colors.codeBorder}`, paddingTop: '8px' }}>
                [STATUS] Document signed &amp; verified for production deployment
              </div>
            </div>
          </div>
        </TiltCard>
      </section>

      {/* 6. 15-MINUTE CODEBASE AUDIT & LIVE DEMO BOOKING */}
      <section
        id="audit"
        style={{
          position: 'relative',
          zIndex: 10,
          padding: '20px 24px 100px',
          maxWidth: '1240px',
          margin: '0 auto'
        }}
      >
        <TiltCard
          maxTilt={3}
          style={{
            padding: '48px',
            border: `1px solid ${colors.badgeBorder}`,
            boxShadow: `0 24px 48px -12px ${colors.accentGlow}`
          }}
        >
          <div style={{ maxWidth: '860px', margin: '0 auto', textAlign: 'center' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: colors.badgeBg,
                border: `1px solid ${colors.badgeBorder}`,
                padding: '6px 14px',
                borderRadius: '999px',
                fontSize: '12px',
                fontWeight: 700,
                color: colors.badgeText,
                marginBottom: '20px'
              }}
            >
              <CalendarClockIcon size={14} color={colors.badgeText} />
              <span>Complimentary 1-on-1 Founder &amp; Architect Consultation</span>
            </div>

            <h2
              style={{
                fontSize: 'clamp(30px, 4.5vw, 44px)',
                fontWeight: 900,
                letterSpacing: '-1px',
                color: colors.textPrimary,
                margin: '0 0 16px'
              }}
            >
              Book a Free 15-Minute DPDP Codebase Audit
            </h2>

            <p
              style={{
                fontSize: '16px',
                color: colors.textSecondary,
                lineHeight: 1.6,
                margin: '0 0 40px'
              }}
            >
              Sit down with our compliance engineers to evaluate your codebase against the Data Protection Board of India&apos;s statutory checklist before the May 13, 2027 enforcement deadline.
            </p>

            {/* Audit Deliverables Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '20px',
                textAlign: 'left',
                marginBottom: '40px'
              }}
            >
              <div
                style={{
                  backgroundColor: colors.cardBg,
                  border: `1px solid ${colors.cardBorder}`,
                  borderRadius: '12px',
                  padding: '20px'
                }}
              >
                <div style={{ color: colors.accent, marginBottom: '10px' }}>
                  <TerminalIcon size={20} />
                </div>
                <div style={{ fontWeight: 700, fontSize: '15px', color: colors.textPrimary, marginBottom: '6px' }}>
                  1. Static PII Discovery
                </div>
                <div style={{ fontSize: '13px', color: colors.textSecondary, lineHeight: 1.5 }}>
                  Full scan of your GitHub/GitLab repositories detecting unconsented Aadhaar, PAN, and UPI data sinks.
                </div>
              </div>

              <div
                style={{
                  backgroundColor: colors.cardBg,
                  border: `1px solid ${colors.cardBorder}`,
                  borderRadius: '12px',
                  padding: '20px'
                }}
              >
                <div style={{ color: colors.accent, marginBottom: '10px' }}>
                  <ScaleLegalIcon size={20} />
                </div>
                <div style={{ fontWeight: 700, fontSize: '15px', color: colors.textPrimary, marginBottom: '6px' }}>
                  2. RoPA &amp; Purpose Matrix
                </div>
                <div style={{ fontSize: '13px', color: colors.textSecondary, lineHeight: 1.5 }}>
                  Review of your Section 5 purpose limitation disclosures and third-party data processor agreements.
                </div>
              </div>

              <div
                style={{
                  backgroundColor: colors.cardBg,
                  border: `1px solid ${colors.cardBorder}`,
                  borderRadius: '12px',
                  padding: '20px'
                }}
              >
                <div style={{ color: colors.accent, marginBottom: '10px' }}>
                  <LightningFastIcon size={20} />
                </div>
                <div style={{ fontWeight: 700, fontSize: '15px', color: colors.textPrimary, marginBottom: '6px' }}>
                  3. 72-Hour Breach Readiness
                </div>
                <div style={{ fontSize: '13px', color: colors.textSecondary, lineHeight: 1.5 }}>
                  Stress-test your CERT-In (6-hour) and DPBI (72-hour) incident response workflows to prevent ₹200 Cr penalties.
                </div>
              </div>

              <div
                style={{
                  backgroundColor: colors.cardBg,
                  border: `1px solid ${colors.cardBorder}`,
                  borderRadius: '12px',
                  padding: '20px'
                }}
              >
                <div style={{ color: colors.accent, marginBottom: '10px' }}>
                  <DatabaseIcon size={20} />
                </div>
                <div style={{ fontWeight: 700, fontSize: '15px', color: colors.textPrimary, marginBottom: '6px' }}>
                  4. Zero-PII Blueprint
                </div>
                <div style={{ fontSize: '13px', color: colors.textSecondary, lineHeight: 1.5 }}>
                  Architecture diagram showing how to integrate HMAC hashing and hot caching without database migrations.
                </div>
              </div>
            </div>

            {/* Primary Action Button (Opens Modal with dispatch to angshuganguly777@gmail.com) */}
            <button
              onClick={() => openBooking('Audit Section CTA')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '12px',
                backgroundColor: colors.accent,
                color: '#ffffff',
                border: 'none',
                padding: '16px 36px',
                borderRadius: '14px',
                fontSize: '16px',
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: `0 8px 28px ${colors.accentGlow}`,
                transition: 'all 0.2s ease'
              }}
            >
              <CalendarClockIcon size={20} color="#ffffff" />
              <span>Want an audit? Book a slot</span>
              <ArrowRightIcon size={18} color="#ffffff" />
            </button>
          </div>
        </TiltCard>
      </section>

      {/* FOOTER */}
      <footer
        style={{
          position: 'relative',
          zIndex: 10,
          borderTop: `1px solid ${colors.navBorder}`,
          backgroundColor: colors.navBg,
          backdropFilter: 'blur(16px)',
          padding: '40px 24px',
          textAlign: 'center'
        }}
      >
        <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '16px' }}>
            <img
              src="/logo-transparent.png"
              alt="Vouch Logo"
              width={28}
              height={28}
              style={{ objectFit: 'contain' }}
            />
            <span style={{ fontWeight: 800, fontSize: '16px', color: colors.textPrimary }}>
              VOUCH (@vouchops)
            </span>
          </div>

          <p style={{ fontSize: '13px', color: colors.textSecondary, margin: '0 0 12px', maxWidth: '600px', marginLeft: 'auto', marginRight: 'auto' }}>
            Zero-PII DPDP Act Compliance &amp; Consent-Ops Engine for Indian Technology Startups.
            Locked to Mumbai (ap-south-1).
          </p>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '20px', fontSize: '13px', color: colors.textMuted, flexWrap: 'wrap' }}>
            <a
              href="https://github.com/Angshurpita/vouch"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: colors.accent, textDecoration: 'none', fontWeight: 600 }}
            >
              GitHub Repository
            </a>
            <span>•</span>
            <a
              href="https://www.npmjs.com/package/@vouchops/cli"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: colors.accent, textDecoration: 'none', fontWeight: 600 }}
            >
              npm @vouchops/cli
            </a>
            <span>•</span>
            <a
              href="/VOUCH-DPDP-USER-MANUAL.pdf"
              download="VOUCH-DPDP-USER-MANUAL.pdf"
              style={{ color: colors.accent, textDecoration: 'none', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            >
              <DownloadIcon size={14} color={colors.accent} />
              <span>User Manual (PDF)</span>
            </a>
            <span>•</span>
            <button
              onClick={() => openBooking('Footer Link')}
              style={{
                background: 'none',
                border: 'none',
                color: colors.accent,
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '13px',
                padding: 0
              }}
            >
              Want an audit? Book a slot
            </button>
          </div>

          <div style={{ fontSize: '11px', color: colors.textMuted, marginTop: '20px' }}>
            © {new Date().getFullYear()} Vouch Technologies. Zero customer PII stored under any circumstances. Inquiries routed to angshuganguly777@gmail.com.
          </div>
        </div>
      </footer>
    </div>
  );
}
