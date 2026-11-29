'use client';

import React, { useState } from 'react';
import { useTheme } from '../components/ThemeContext';
import { AmbientSkyCanvas } from '../components/AmbientSkyCanvas';
import { LandingNavbar } from '../components/LandingNavbar';
import { VouchEngineDeck } from '../components/VouchEngineDeck';
import { FaqSection } from '../components/FaqSection';
import { TiltCard } from '../components/TiltCard';
import { BookingModal } from '../components/BookingModal';
import { VideoModal } from '../components/VideoModal';
import {
  ShieldCheckIcon,
  TerminalIcon,
  ScaleLegalIcon,
  LockKeyIcon,
  CopyClipboardIcon,
  CheckIcon,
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
  const { theme, colors } = useTheme();
  const [copied, setCopied] = useState<boolean>(false);
  const [activeCodeTab, setActiveCodeTab] = useState<'cli' | 'react' | 'guard'>('cli');
  const [isBookingOpen, setIsBookingOpen] = useState<boolean>(false);
  const [isVideoOpen, setIsVideoOpen] = useState<boolean>(false);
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

  const isDark = theme === 'dark';

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: colors.bg,
        color: colors.textPrimary,
        fontFamily: "'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        position: 'relative',
        overflowX: 'hidden',
        transition: 'background-color 0.3s ease, color 0.3s ease'
      }}
    >
      {/* Akashic-Style Ambient Canvas Background */}
      <AmbientSkyCanvas />

      {/* Interactive Booking & Demo Query Modal */}
      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        defaultTopic={bookingTopic}
      />

      {/* Product Intro & Architecture Video Modal */}
      <VideoModal
        isOpen={isVideoOpen}
        onClose={() => setIsVideoOpen(false)}
        videoSrc="https://drive.google.com/file/d/1L8vxh4_fattxtvUUxNFZIQnSpEGQMl_S/view?usp=sharing"
        title="Vouch (@vouchops) — Quick Intro & Architecture"
      />

      {/* Responsive Floating Frosted Glass Navbar */}
      <LandingNavbar
        onOpenBooking={openBooking}
        onOpenVideo={() => setIsVideoOpen(true)}
      />

      {/* 1. HERO SECTION WITH STAGGERED KINETIC REVEAL */}
      <section
        style={{
          position: 'relative',
          zIndex: 10,
          padding: 'clamp(50px, 8vh, 90px) 24px clamp(30px, 5vh, 60px)',
          textAlign: 'center',
          maxWidth: '1120px',
          margin: '0 auto'
        }}
      >
        {/* Statutory Enforcement Pill Badge */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: isDark ? 'rgba(8, 120, 249, 0.14)' : 'rgba(8, 120, 249, 0.08)',
            border: `1px solid ${isDark ? 'rgba(8, 120, 249, 0.3)' : 'rgba(8, 120, 249, 0.2)'}`,
            padding: '6px 18px',
            borderRadius: '999px',
            fontSize: '12px',
            fontWeight: 650,
            color: colors.accent,
            marginBottom: '28px',
            boxShadow: `0 2px 14px ${isDark ? 'rgba(8, 120, 249, 0.25)' : 'rgba(8, 120, 249, 0.12)'}`,
            animation: 'wordFadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards'
          }}
        >
          <ShieldCheckIcon size={16} color={colors.accent} />
          <span>DPDP Act Statutory Enforcement Ready • May 13, 2027 Deadline</span>
        </div>

        {/* Hero Title (Akashic-style tight tracking & kinetic gradient) */}
        <h1
          style={{
            fontSize: 'clamp(38px, 6vw, 72px)',
            fontWeight: 900,
            lineHeight: 1.08,
            letterSpacing: '-0.045em',
            margin: '0 auto 24px',
            color: colors.textPrimary,
            maxWidth: '980px',
            textWrap: 'balance' as any
          }}
        >
          <span style={{ display: 'inline-block', animation: 'wordFadeUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.1s both' }}>
            DPDP Act Compliance in 15 Minutes.{' '}
          </span>{' '}
          <span
            style={{
              background: isDark
                ? 'linear-gradient(135deg, #38bdf8 0%, #60a5fa 40%, #a78bfa 100%)'
                : 'linear-gradient(135deg, #0284c7 0%, #2563eb 50%, #7c3aed 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              display: 'inline-block',
              animation: 'wordFadeUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.2s both'
            }}
          >
            Zero PII Stored.
          </span>
        </h1>

        {/* Hero Subtitle */}
        <p
          style={{
            fontSize: 'clamp(16px, 1.8vw, 20px)',
            color: colors.textSecondary,
            lineHeight: 1.55,
            maxWidth: '780px',
            margin: '0 auto 36px',
            fontWeight: 450,
            letterSpacing: '-0.015em',
            animation: 'wordFadeUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.3s both'
          }}
        >
          Shift-left PII discovery, multilingual consent capture, and sub-10ms API enforcement for Indian tech startups. Built to eliminate ₹250 Cr statutory exposure without storing a single byte of customer data.
        </p>

        {/* CLI Command Copy Pill Box */}
        <div
          style={{
            maxWidth: '540px',
            margin: '0 auto 36px',
            position: 'relative',
            animation: 'wordFadeUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.4s both'
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: isDark ? 'rgba(8, 13, 26, 0.8)' : 'rgba(255, 255, 255, 0.9)',
              border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 23, 42, 0.1)'}`,
              borderRadius: '999px',
              padding: '8px 10px 8px 18px',
              boxShadow: isDark
                ? '0 1px 0 rgba(255, 255, 255, 0.1) inset, 0 16px 36px -10px rgba(0, 0, 0, 0.6)'
                : '0 1px 0 rgba(255, 255, 255, 0.9) inset, 0 16px 36px -10px rgba(15, 23, 42, 0.08)',
              backdropFilter: 'blur(20px)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', overflow: 'hidden' }}>
              <TerminalIcon size={18} color={colors.accent} />
              <code
                style={{
                  fontFamily: 'Geist Mono, ui-monospace, Menlo, monospace',
                  fontSize: '13.5px',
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
                backgroundColor: copied
                  ? (isDark ? 'rgba(16, 185, 129, 0.25)' : 'rgba(16, 185, 129, 0.15)')
                  : (isDark ? 'rgba(8, 120, 249, 0.2)' : 'rgba(8, 120, 249, 0.1)'),
                color: copied ? '#10b981' : colors.accent,
                border: `1px solid ${copied ? 'rgba(16, 185, 129, 0.4)' : 'rgba(8, 120, 249, 0.3)'}`,
                padding: '6px 14px',
                borderRadius: '999px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                flexShrink: 0
              }}
            >
              {copied ? (
                <>
                  <CheckIcon size={14} color="#10b981" />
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
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '14px',
            flexWrap: 'wrap',
            animation: 'wordFadeUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.5s both'
          }}
        >
          {/* Primary Pill Button */}
          <button
            onClick={() => openBooking('Hero Primary Booking')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              backgroundColor: '#0878F9',
              color: '#ffffff',
              border: 'none',
              padding: '14px 28px',
              borderRadius: '999px',
              fontSize: '15px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 1px 0 rgba(255, 255, 255, 0.3) inset, 0 10px 28px rgba(8, 120, 249, 0.4)',
              transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px) scale(1.02)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'none';
            }}
          >
            <CalendarClockIcon size={18} color="#ffffff" />
            <span>Want an audit? Book a slot</span>
            <ArrowRightIcon size={16} color="#ffffff" />
          </button>

          {/* View Product Intro Pill Button */}
          <button
            onClick={() => setIsVideoOpen(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: isDark ? 'rgba(8, 120, 249, 0.15)' : 'rgba(8, 120, 249, 0.08)',
              color: colors.accent,
              border: `1px solid ${isDark ? 'rgba(8, 120, 249, 0.35)' : 'rgba(8, 120, 249, 0.25)'}`,
              padding: '14px 24px',
              borderRadius: '999px',
              fontSize: '15px',
              fontWeight: 650,
              cursor: 'pointer',
              backdropFilter: 'blur(16px)',
              boxShadow: `0 4px 16px ${isDark ? 'rgba(8, 120, 249, 0.2)' : 'rgba(8, 120, 249, 0.08)'}`,
              transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-1px) scale(1.02)';
              e.currentTarget.style.backgroundColor = isDark ? 'rgba(8, 120, 249, 0.25)' : 'rgba(8, 120, 249, 0.14)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.backgroundColor = isDark ? 'rgba(8, 120, 249, 0.15)' : 'rgba(8, 120, 249, 0.08)';
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
            <span>View Product Intro</span>
          </button>

          {/* Secondary Pill Button */}
          <a
            href="/dashboard"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.05)',
              color: colors.textPrimary,
              border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 23, 42, 0.1)'}`,
              padding: '14px 24px',
              borderRadius: '999px',
              fontSize: '15px',
              fontWeight: 600,
              textDecoration: 'none',
              backdropFilter: 'blur(16px)',
              transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-1px)';
              e.currentTarget.style.backgroundColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(15, 23, 42, 0.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.backgroundColor = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.05)';
            }}
          >
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981', boxShadow: '0 0 6px #10b981' }} />
            <span>Launch Live Console</span>
            <span aria-hidden="true">→</span>
          </a>
        </div>

        {/* Fine metadata subtitle */}
        <p
          style={{
            marginTop: '20px',
            fontSize: '13px',
            color: colors.textMuted,
            fontWeight: 500,
            letterSpacing: '-0.01em'
          }}
        >
          AWS Mumbai (ap-south-1) · 100% Data Sovereignty · Zero Cloud PII Persistence
        </p>
      </section>

      {/* 2. THE VOUCH ENGINE DECK (AKASHIC-STYLE HARDWARE SHOWCASE DISPLAY) */}
      <section
        style={{
          position: 'relative',
          zIndex: 10,
          padding: '10px 24px 80px',
          maxWidth: '1240px',
          margin: '0 auto'
        }}
      >
        <VouchEngineDeck />
      </section>

      {/* 3. ZERO-PII ENGINEERING ARCHITECTURE */}
      <section
        id="how-it-works"
        style={{
          position: 'relative',
          zIndex: 10,
          padding: '40px 24px 80px',
          maxWidth: '1120px',
          margin: '0 auto'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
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
            Zero-PII Engineering Architecture
          </span>
          <h2
            style={{
              fontSize: 'clamp(28px, 4vw, 42px)',
              fontWeight: 800,
              letterSpacing: '-0.04em',
              color: colors.textPrimary,
              margin: '12px 0 10px'
            }}
          >
            How Vouch Enforces DPDP Without Storing Data
          </h2>
          <p style={{ fontSize: '15px', color: colors.textSecondary, maxWidth: '640px', margin: '0 auto' }}>
            Watch a quick intro of our cryptographic control plane and sub-10ms edge middleware.
          </p>
        </div>

        <TiltCard
          maxTilt={3}
          style={{
            padding: 'clamp(20px, 3.5vw, 36px)',
            borderRadius: '24px'
          }}
        >
          <div
            style={{
              borderRadius: '16px',
              backgroundColor: isDark ? '#040710' : '#0f172a',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              overflow: 'hidden',
              minHeight: '360px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.6)'
            }}
          >
            {/* Top Terminal Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 18px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                backgroundColor: isDark ? 'rgba(6, 10, 20, 0.9)' : 'rgba(15, 23, 42, 0.9)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#ef4444' }} />
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#f59e0b' }} />
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#22c55e' }} />
                <span style={{ fontSize: '12px', color: '#94a3b8', marginLeft: '8px', fontFamily: 'Geist Mono, monospace' }}>
                  vouch-control-plane-sim.sh
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#38bdf8', fontWeight: 600 }}>
                <MapPinIcon size={12} color="#38bdf8" />
                <span>ap-south-1 (Mumbai)</span>
              </div>
            </div>

            {/* Terminal Body with Simulated Zero-PII Flow */}
            <div
              style={{
                padding: '24px',
                fontFamily: 'Geist Mono, ui-monospace, Menlo, monospace',
                fontSize: '13px',
                lineHeight: 1.8,
                color: '#e2e8f0',
                overflowX: 'auto'
              }}
            >
              <div><span style={{ color: '#38bdf8' }}>&gt;</span> npx @vouchops/cli@latest scan .</div>
              <div style={{ color: '#94a3b8' }}>[1/3] Scanning AST for PII sinks (Aadhaar, PAN, UPI, Phone)...</div>
              <div style={{ color: '#22c55e' }}>[PASS] Zero unconsented PII leaks detected in codebase</div>
              <div style={{ margin: '8px 0', borderTop: '1px dashed rgba(255, 255, 255, 0.1)' }} />
              <div><span style={{ color: '#38bdf8' }}>&gt;</span> curl -X POST https://api.vouch.dev/v1/consent \</div>
              <div style={{ paddingLeft: '24px', color: '#94a3b8' }}>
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
                borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                backgroundColor: isDark ? 'rgba(6, 10, 20, 0.85)' : 'rgba(15, 23, 42, 0.85)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px'
              }}
            >
              <div
                onClick={() => setIsVideoOpen(true)}
                style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}
              >
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(8, 120, 249, 0.25)',
                    border: '1px solid rgba(8, 120, 249, 0.4)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#38bdf8',
                    transition: 'transform 0.2s ease',
                    flexShrink: 0
                  }}
                >
                  <PlayVideoIcon size={16} color="#38bdf8" />
                </div>
                <div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#ffffff' }}>
                    Quick Intro &amp; Architecture Walkthrough
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#94a3b8', marginTop: '2px' }}>
                    Watch the zero-PII cryptographic control plane walkthrough
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  onClick={() => setIsVideoOpen(true)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    backgroundColor: 'rgba(8, 120, 249, 0.2)',
                    color: '#38bdf8',
                    border: '1px solid rgba(8, 120, 249, 0.4)',
                    padding: '8px 16px',
                    borderRadius: '999px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <PlayVideoIcon size={12} color="#38bdf8" />
                  <span>Watch Quick Intro</span>
                </button>

                <a
                  href="https://drive.google.com/file/d/1L8vxh4_fattxtvUUxNFZIQnSpEGQMl_S/view?usp=sharing"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    backgroundColor: 'rgba(255, 255, 255, 0.06)',
                    color: '#94a3b8',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    padding: '8px 14px',
                    borderRadius: '999px',
                    fontSize: '12px',
                    fontWeight: 600,
                    textDecoration: 'none',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <span>Drive Link</span>
                  <span aria-hidden="true" style={{ fontSize: '11px' }}>↗</span>
                </a>

                <button
                  onClick={() => openBooking('Architecture Demo Video Slot')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    backgroundColor: '#0878F9',
                    color: '#ffffff',
                    border: 'none',
                    padding: '8px 16px',
                    borderRadius: '999px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  <span>Book a slot</span>
                  <ArrowRightIcon size={12} color="#ffffff" />
                </button>
              </div>
            </div>
          </div>
        </TiltCard>
      </section>

      {/* 4. STATUTORY TRUST STRIP */}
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
            Statutory Guarantees
          </span>
          <h2
            style={{
              fontSize: 'clamp(28px, 4vw, 40px)',
              fontWeight: 800,
              letterSpacing: '-0.04em',
              color: colors.textPrimary,
              margin: '12px 0 10px'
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
              borderRadius: '24px',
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
                  backgroundColor: isDark ? 'rgba(8, 120, 249, 0.15)' : 'rgba(8, 120, 249, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: colors.accent,
                  marginBottom: '20px'
                }}
              >
                <LockKeyIcon size={24} color={colors.accent} />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '-0.03em', color: colors.textPrimary, margin: '0 0 10px' }}>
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
              borderRadius: '24px',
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
                  backgroundColor: isDark ? 'rgba(16, 185, 129, 0.15)' : 'rgba(16, 185, 129, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#10b981',
                  marginBottom: '20px'
                }}
              >
                <ScaleLegalIcon size={24} color="#10b981" />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '-0.03em', color: colors.textPrimary, margin: '0 0 10px' }}>
                Schedule 1 Notice in 12 Languages
              </h3>
              <p style={{ fontSize: '14px', color: colors.textSecondary, lineHeight: 1.6, margin: 0 }}>
                Drop-in React SDK guarantees statutory Section 5 compliance in English, Hindi, Tamil, Telugu, and other 8th Schedule languages with instant purpose consent receipts.
              </p>
            </div>
            <div style={{ marginTop: '24px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#10b981', fontWeight: 700 }}>
              <CheckCircleIcon size={14} color="#10b981" />
              <span>Section 5 Statutory Notice Guarantee</span>
            </div>
          </TiltCard>

          {/* Pillar 3 */}
          <TiltCard
            style={{
              padding: '32px',
              borderRadius: '24px',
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
                  backgroundColor: isDark ? 'rgba(99, 102, 241, 0.15)' : 'rgba(99, 102, 241, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#6366f1',
                  marginBottom: '20px'
                }}
              >
                <LightningFastIcon size={24} color="#6366f1" />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '-0.03em', color: colors.textPrimary, margin: '0 0 10px' }}>
                Sub-10ms Runtime API Guard
              </h3>
              <p style={{ fontSize: '14px', color: colors.textSecondary, lineHeight: 1.6, margin: 0 }}>
                High-throughput Fastify and Express middleware enforces statutory purpose limitation and consent revocation before SMS or notification dispatch.
              </p>
            </div>
            <div style={{ marginTop: '24px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#6366f1', fontWeight: 700 }}>
              <CheckCircleIcon size={14} color="#6366f1" />
              <span>Section 6 Purpose Gatekeeper</span>
            </div>
          </TiltCard>
        </div>
      </section>

      {/* 5. CODE PLAYGROUND */}
      <section
        id="code"
        style={{
          position: 'relative',
          zIndex: 10,
          padding: '20px 24px 80px',
          maxWidth: '1120px',
          margin: '0 auto'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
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
            Developer First
          </span>
          <h2
            style={{
              fontSize: 'clamp(28px, 4vw, 40px)',
              fontWeight: 800,
              letterSpacing: '-0.04em',
              color: colors.textPrimary,
              margin: '12px 0 10px'
            }}
          >
            3 Lines of Code to Eliminate Statutory Liability
          </h2>
          <p style={{ fontSize: '15px', color: colors.textSecondary, maxWidth: '640px', margin: '0 auto' }}>
            Choose your integration surface: CLI Pre-Commit Scanner, React Multilingual SDK, or Fastify Guard.
          </p>
        </div>

        <TiltCard
          maxTilt={2}
          style={{
            padding: '24px',
            borderRadius: '24px'
          }}
        >
          {/* Code Tab Switcher */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              borderBottom: `1px solid ${colors.codeBorder}`,
              paddingBottom: '16px',
              marginBottom: '20px',
              overflowX: 'auto'
            }}
          >
            {(['cli', 'react', 'guard'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveCodeTab(tab)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 16px',
                  borderRadius: '999px',
                  backgroundColor: activeCodeTab === tab ? '#0878F9' : (isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.05)'),
                  color: activeCodeTab === tab ? '#ffffff' : colors.textSecondary,
                  border: `1px solid ${activeCodeTab === tab ? '#0878F9' : 'transparent'}`,
                  fontSize: '13px',
                  fontWeight: 650,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  whiteSpace: 'nowrap'
                }}
              >
                <CodeBracketIcon size={14} color="currentColor" />
                <span>{codeSnippets[tab].title}</span>
              </button>
            ))}
          </div>

          {/* Code Block */}
          <pre
            style={{
              backgroundColor: isDark ? '#040710' : '#0f172a',
              color: '#e2e8f0',
              borderRadius: '16px',
              padding: '20px',
              fontFamily: 'Geist Mono, ui-monospace, Menlo, monospace',
              fontSize: '13.5px',
              lineHeight: 1.6,
              overflowX: 'auto',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              margin: 0
            }}
          >
            <code>{codeSnippets[activeCodeTab].code}</code>
          </pre>
        </TiltCard>
      </section>

      {/* 6. USER MANUAL DOWNLOAD SECTION */}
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
          maxTilt={2}
          style={{
            padding: 'clamp(28px, 4vw, 48px)',
            borderRadius: '24px'
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '36px', alignItems: 'center' }}>
            {/* Left Column: Manual Overview */}
            <div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: isDark ? 'rgba(8, 120, 249, 0.12)' : 'rgba(8, 120, 249, 0.08)',
                  border: `1px solid ${isDark ? 'rgba(8, 120, 249, 0.25)' : 'rgba(8, 120, 249, 0.15)'}`,
                  padding: '6px 14px',
                  borderRadius: '999px',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: colors.accent,
                  marginBottom: '16px'
                }}
              >
                <BookOpenIcon size={14} color={colors.accent} />
                <span>Official Engineering Specification • 1.2 MB PDF</span>
              </div>

              <h2
                style={{
                  fontSize: 'clamp(28px, 3.8vw, 40px)',
                  fontWeight: 900,
                  color: colors.textPrimary,
                  letterSpacing: '-0.04em',
                  margin: '0 0 16px',
                  lineHeight: 1.15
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

              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
                <a
                  href="/VOUCH-DPDP-USER-MANUAL.pdf"
                  download="VOUCH-DPDP-USER-MANUAL.pdf"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '10px',
                    backgroundColor: '#0878F9',
                    color: '#ffffff',
                    padding: '14px 28px',
                    borderRadius: '999px',
                    fontSize: '14px',
                    fontWeight: 700,
                    textDecoration: 'none',
                    boxShadow: '0 1px 0 rgba(255, 255, 255, 0.25) inset, 0 8px 24px rgba(8, 120, 249, 0.35)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <DownloadIcon size={18} color="#ffffff" />
                  <span>Download Manual (PDF • 1.2 MB)</span>
                </a>

                <button
                  onClick={() => openBooking('User Manual Walkthrough Request')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.05)',
                    color: colors.textPrimary,
                    border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 23, 42, 0.1)'}`,
                    padding: '13px 22px',
                    borderRadius: '999px',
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
                backgroundColor: isDark ? '#040710' : '#0f172a',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '18px',
                padding: '24px',
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)',
                fontFamily: 'Geist Mono, ui-monospace, Menlo, monospace',
                fontSize: '12px',
                lineHeight: 1.7,
                color: '#cbd5e1'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FileTextIcon size={16} color="#38bdf8" />
                  <span style={{ fontWeight: 700, color: '#ffffff' }}>VOUCH-DPDP-USER-MANUAL.pdf</span>
                </div>
                <span style={{ fontSize: '11px', color: '#38bdf8', backgroundColor: 'rgba(8, 120, 249, 0.15)', padding: '2px 8px', borderRadius: '4px' }}>
                  v1.0 • 28 Pages
                </span>
              </div>

              <div style={{ color: '#38bdf8', fontWeight: 700, marginBottom: '6px' }}>TABLE OF CONTENTS:</div>
              <div>01. Executive Overview &amp; May 13, 2027 Enforcement Scope</div>
              <div>02. Shift-Left Discovery: Verhoeff Checksum &amp; AST Engine</div>
              <div>03. Zero-PII Invariant: HMAC-SHA256 Client-Side Architecture</div>
              <div>04. Declarative RoPA Manifest (dpdp-manifest.yaml)</div>
              <div>05. Multilingual Consent Notices in 12 Schedule Languages</div>
              <div>06. Edge Runtime Enforcement Guard (&lt;10ms Middleware)</div>
              <div>07. Right to be Forgotten (RTBF) &amp; CGST Statutory Holds</div>
              <div>08. 72-Hour DPBI Form 1 &amp; CERT-In Incident Response SLA</div>
              <div style={{ marginTop: '12px', color: '#10b981', borderTop: '1px dashed rgba(255, 255, 255, 0.1)', paddingTop: '8px' }}>
                [STATUS] Document signed &amp; verified for production deployment
              </div>
            </div>
          </div>
        </TiltCard>
      </section>

      {/* 7. AKASHIC-STYLE FAQ ACCORDION */}
      <FaqSection />

      {/* 8. 15-MINUTE CODEBASE AUDIT & LIVE DEMO BOOKING */}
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
          maxTilt={2}
          style={{
            padding: 'clamp(32px, 5vw, 56px)',
            borderRadius: '28px'
          }}
        >
          <div style={{ maxWidth: '860px', margin: '0 auto', textAlign: 'center' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: isDark ? 'rgba(8, 120, 249, 0.12)' : 'rgba(8, 120, 249, 0.08)',
                border: `1px solid ${isDark ? 'rgba(8, 120, 249, 0.25)' : 'rgba(8, 120, 249, 0.15)'}`,
                padding: '6px 14px',
                borderRadius: '999px',
                fontSize: '12px',
                fontWeight: 700,
                color: colors.accent,
                marginBottom: '20px'
              }}
            >
              <CalendarClockIcon size={14} color={colors.accent} />
              <span>Complimentary 1-on-1 Founder &amp; Architect Consultation</span>
            </div>

            <h2
              style={{
                fontSize: 'clamp(30px, 4.5vw, 48px)',
                fontWeight: 900,
                letterSpacing: '-0.04em',
                color: colors.textPrimary,
                margin: '0 0 16px',
                lineHeight: 1.15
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
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(15, 23, 42, 0.03)',
                  border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.08)'}`,
                  borderRadius: '16px',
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
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(15, 23, 42, 0.03)',
                  border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.08)'}`,
                  borderRadius: '16px',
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
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(15, 23, 42, 0.03)',
                  border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.08)'}`,
                  borderRadius: '16px',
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
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(15, 23, 42, 0.03)',
                  border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.08)'}`,
                  borderRadius: '16px',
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

            {/* Primary Action Button */}
            <button
              onClick={() => openBooking('Audit Section CTA')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '12px',
                backgroundColor: '#0878F9',
                color: '#ffffff',
                border: 'none',
                padding: '16px 36px',
                borderRadius: '999px',
                fontSize: '16px',
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: '0 1px 0 rgba(255, 255, 255, 0.3) inset, 0 10px 30px rgba(8, 120, 249, 0.4)',
                transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px) scale(1.02)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'none';
              }}
            >
              <CalendarClockIcon size={20} color="#ffffff" />
              <span>Want an audit? Book a slot</span>
              <ArrowRightIcon size={18} color="#ffffff" />
            </button>
          </div>
        </TiltCard>
      </section>

      {/* 9. FOOTER WITH AKASHIC-STYLE GIANT HORIZON WATERMARK */}
      <footer
        style={{
          position: 'relative',
          zIndex: 10,
          borderTop: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.08)'}`,
          backgroundColor: isDark ? 'rgba(5, 7, 14, 0.9)' : 'rgba(248, 250, 252, 0.9)',
          backdropFilter: 'blur(20px)',
          padding: '60px 24px 40px',
          textAlign: 'center',
          overflow: 'hidden'
        }}
      >
        <div style={{ maxWidth: '1240px', margin: '0 auto', position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '16px' }}>
            <img
              src="/logo-transparent.png"
              alt="Vouch Logo"
              width={32}
              height={32}
              style={{ objectFit: 'contain' }}
            />
            <span style={{ fontWeight: 800, fontSize: '18px', letterSpacing: '-0.04em', color: colors.textPrimary }}>
              VOUCH (@vouchops)
            </span>
          </div>

          <p style={{ fontSize: '14px', color: colors.textSecondary, margin: '0 0 20px', maxWidth: '620px', marginLeft: 'auto', marginRight: 'auto' }}>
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
            <a
              href="/dashboard"
              style={{ color: colors.accent, textDecoration: 'none', fontWeight: 600 }}
            >
              Live Dashboard Console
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

          <div style={{ fontSize: '12px', color: colors.textMuted, marginTop: '24px' }}>
            © {new Date().getFullYear()} Vouch Technologies. Zero customer PII stored under any circumstances. Inquiries routed to angshuganguly777@gmail.com.
          </div>
        </div>

        {/* Akashic Signature Giant Horizon Watermark */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            bottom: '-15%',
            left: '50%',
            transform: 'translateX(-50%)',
            fontSize: 'clamp(100px, 20vw, 280px)',
            fontWeight: 900,
            letterSpacing: '-0.06em',
            lineHeight: 1,
            color: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(15, 23, 42, 0.03)',
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
            zIndex: 1,
            userSelect: 'none'
          }}
        >
          VOUCH
        </div>
      </footer>
    </div>
  );
}
