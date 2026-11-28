'use client';

import { useState } from 'react';

export default function LandingPage() {
  const [copied, setCopied] = useState(false);

  const cliCommand = 'npx @vouchops/cli@latest scan .';

  const handleCopy = () => {
    navigator.clipboard.writeText(cliCommand);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#090d16',
        color: '#f8fafc',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        overflowX: 'hidden'
      }}
    >
      {/* Background glow effects */}
      <div
        style={{
          position: 'absolute',
          top: '-150px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '800px',
          height: '400px',
          background: 'radial-gradient(circle, rgba(2, 132, 199, 0.15) 0%, rgba(99, 102, 241, 0.08) 50%, transparent 80%)',
          filter: 'blur(80px)',
          pointerEvents: 'none',
          zIndex: 0
        }}
      />

      {/* TOP NAVIGATION */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          backdropFilter: 'blur(16px)',
          backgroundColor: 'rgba(9, 13, 22, 0.8)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          padding: '0 24px'
        }}
      >
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: '68px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '24px' }}>🛡️</span>
            <div>
              <span style={{ fontWeight: 800, fontSize: '18px', letterSpacing: '-0.5px', color: '#f8fafc' }}>
                VOUCH
              </span>
              <span style={{ fontSize: '11px', color: '#38bdf8', fontFamily: 'monospace', fontWeight: 600, marginLeft: '6px' }}>
                @vouchops
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <a
              href="#pricing"
              style={{
                fontSize: '13px',
                color: '#94a3b8',
                textDecoration: 'none',
                fontWeight: 500,
                transition: 'color 0.2s'
              }}
            >
              Pricing
            </a>
            <a
              href="#code"
              style={{
                fontSize: '13px',
                color: '#94a3b8',
                textDecoration: 'none',
                fontWeight: 500,
                transition: 'color 0.2s'
              }}
            >
              How It Works
            </a>
            <a
              href="/dashboard"
              style={{
                fontSize: '13px',
                color: '#f8fafc',
                textDecoration: 'none',
                fontWeight: 600,
                padding: '8px 16px',
                borderRadius: '8px',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                backdropFilter: 'blur(8px)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              Live Dashboard ➔
            </a>
          </div>
        </div>
      </header>

      {/* SECTION 1: HERO */}
      <section
        style={{
          position: 'relative',
          zIndex: 1,
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '70px 24px 40px',
          textAlign: 'center'
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 14px',
            borderRadius: '9999px',
            backgroundColor: 'rgba(56, 189, 248, 0.1)',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            color: '#38bdf8',
            fontSize: '12px',
            fontWeight: 600,
            marginBottom: '24px'
          }}
        >
          <span>🇮🇳</span>
          <span>India DPDP Act 2023 Statutory Compliance Edition</span>
          <span style={{ color: '#0284c7' }}>•</span>
          <span style={{ color: '#cbd5e1' }}>v0.1.1 on npm</span>
        </div>

        <h1
          style={{
            fontSize: 'clamp(32px, 5vw, 56px)',
            fontWeight: 800,
            lineHeight: 1.15,
            letterSpacing: '-1.5px',
            margin: '0 auto 20px',
            maxWidth: '900px',
            background: 'linear-gradient(180deg, #ffffff 0%, #cbd5e1 70%, #94a3b8 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}
        >
          DPDP Act Compliance in 15 Minutes. <br />
          <span
            style={{
              background: 'linear-gradient(90deg, #38bdf8 0%, #818cf8 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            Zero PII Stored.
          </span>
        </h1>

        <p
          style={{
            fontSize: 'clamp(15px, 2vw, 18px)',
            color: '#94a3b8',
            maxWidth: '680px',
            margin: '0 auto 36px',
            lineHeight: 1.6
          }}
        >
          Shift-left discovery, multilingual consent capture, and sub-10ms API enforcement for Indian tech startups. Built for the May 13, 2027 enforcement deadline.
        </p>

        {/* Copy-to-clipboard CLI box */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            backgroundColor: 'rgba(15, 23, 42, 0.75)',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            borderRadius: '12px',
            padding: '8px 12px 8px 18px',
            backdropFilter: 'blur(16px)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
            marginBottom: '32px',
            maxWidth: '100%',
            overflowX: 'auto'
          }}
        >
          <span style={{ color: '#38bdf8', fontFamily: 'monospace', fontWeight: 600, marginRight: '10px' }}>$</span>
          <code
            style={{
              fontFamily: 'monospace',
              fontSize: '14px',
              color: '#f8fafc',
              marginRight: '16px',
              whiteSpace: 'nowrap'
            }}
          >
            {cliCommand}
          </code>
          <button
            onClick={handleCopy}
            style={{
              backgroundColor: copied ? '#059669' : '#0284c7',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              padding: '6px 14px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'background-color 0.2s',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            {copied ? '✓ Copied' : 'Copy'}
          </button>
        </div>

        {/* Action Buttons */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '16px',
            flexWrap: 'wrap'
          }}
        >
          <a
            href="https://cal.com/vouchops/audit"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              backgroundColor: '#0284c7',
              color: '#ffffff',
              padding: '14px 28px',
              borderRadius: '10px',
              fontSize: '15px',
              fontWeight: 700,
              textDecoration: 'none',
              boxShadow: '0 4px 20px rgba(2, 132, 199, 0.35)',
              transition: 'transform 0.2s, background-color 0.2s',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <span>📅</span>
            <span>Book Free 15-Min Codebase Audit</span>
          </a>

          <a
            href="/dashboard"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              color: '#f8fafc',
              padding: '14px 28px',
              borderRadius: '10px',
              fontSize: '15px',
              fontWeight: 600,
              textDecoration: 'none',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              backdropFilter: 'blur(8px)',
              transition: 'background-color 0.2s'
            }}
          >
            Open Live Dashboard ➔
          </a>
        </div>
      </section>

      {/* SECTION 2: DEMO VIDEO SLOT */}
      <section
        style={{
          maxWidth: '1000px',
          margin: '0 auto 60px',
          padding: '0 24px'
        }}
      >
        <div
          style={{
            position: 'relative',
            borderRadius: '16px',
            overflow: 'hidden',
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.15)',
            aspectRatio: '16 / 9',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '24px'
          }}
        >
          {/* Top video title bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              paddingBottom: '14px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#ef4444' }} />
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#eab308' }} />
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#22c55e' }} />
              <span style={{ fontSize: '13px', color: '#94a3b8', marginLeft: '8px', fontWeight: 500 }}>
                Vouch Zero-PII Compliance Engine — 90-Second Walkthrough
              </span>
            </div>
            <span
              style={{
                fontSize: '11px',
                color: '#38bdf8',
                backgroundColor: 'rgba(56, 189, 248, 0.12)',
                padding: '4px 10px',
                borderRadius: '6px',
                fontWeight: 600
              }}
            >
              1:30 DEMO
            </span>
          </div>

          {/* Center Play Button Overlay & Terminal Simulation */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '16px'
            }}
          >
            <div
              style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                backgroundColor: 'rgba(2, 132, 199, 0.3)',
                border: '2px solid rgba(56, 189, 248, 0.6)',
                backdropFilter: 'blur(12px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 0 30px rgba(56, 189, 248, 0.4)'
              }}
            >
              <div
                style={{
                  width: 0,
                  height: 0,
                  borderTop: '12px solid transparent',
                  borderBottom: '12px solid transparent',
                  borderLeft: '20px solid #ffffff',
                  marginLeft: '4px'
                }}
              />
            </div>
            <div style={{ textAlign: 'center' }}>
              <span style={{ fontSize: '15px', fontWeight: 600, color: '#f8fafc', display: 'block' }}>
                Watch Vouch in Action
              </span>
              <span style={{ fontSize: '12px', color: '#64748b' }}>
                Shift-Left Scan ➔ React Multilingual SDK ➔ Sub-10ms Runtime Guard
              </span>
            </div>
          </div>

          {/* Bottom video tags */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '12px',
              color: '#64748b',
              borderTop: '1px solid rgba(255, 255, 255, 0.08)',
              paddingTop: '14px'
            }}
          >
            <span>📍 Enforcing Mumbai (ap-south-1) Residency</span>
            <span>🔒 Tamper-Evident SHA-256 Ledger Chain</span>
          </div>
        </div>
      </section>

      {/* SECTION 3: TRUST STRIP */}
      <section
        style={{
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          backgroundColor: 'rgba(15, 23, 42, 0.4)',
          backdropFilter: 'blur(16px)',
          padding: '30px 24px',
          margin: '0 0 80px 0'
        }}
      >
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '24px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
            <span style={{ fontSize: '24px' }}>🛡️</span>
            <div>
              <strong style={{ fontSize: '14px', color: '#f8fafc', display: 'block', marginBottom: '4px' }}>
                Zero-PII Control Plane (HMAC-SHA256)
              </strong>
              <span style={{ fontSize: '12px', color: '#94a3b8', lineHeight: 1.5 }}>
                Customer identifiers are hashed client-side with a tenant-isolated salt. Plaintext PII is never stored or transmitted.
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
            <span style={{ fontSize: '24px' }}>⚡</span>
            <div>
              <strong style={{ fontSize: '14px', color: '#f8fafc', display: 'block', marginBottom: '4px' }}>
                B2B Processor (Not a Rule 4 Consent Manager)
              </strong>
              <span style={{ fontSize: '12px', color: '#94a3b8', lineHeight: 1.5 }}>
                Zero regulatory middleman friction. Pure developer infrastructure deployed directly inside your code repository.
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
            <span style={{ fontSize: '24px' }}>⚖️</span>
            <div>
              <strong style={{ fontSize: '14px', color: '#f8fafc', display: 'block', marginBottom: '4px' }}>
                Built for May 13, 2027 Enforcement
              </strong>
              <span style={{ fontSize: '12px', color: '#94a3b8', lineHeight: 1.5 }}>
                Shields against statutory penalty ceilings of up to ₹250 Cr under Section 8(5) &amp; Section 8(6) with automated audit proof.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: 3-STEP CODE PREVIEW */}
      <section
        id="code"
        style={{
          maxWidth: '1200px',
          margin: '0 auto 100px',
          padding: '0 24px'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <h2
            style={{
              fontSize: 'clamp(26px, 3.5vw, 38px)',
              fontWeight: 800,
              letterSpacing: '-1px',
              margin: '0 0 12px 0',
              color: '#f8fafc'
            }}
          >
            How Vouch Works in 3 Steps
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '15px', maxWidth: '600px', margin: '0 auto' }}>
            From shift-left CLI discovery to user-facing consent widgets and sub-10ms API enforcement.
          </p>
        </div>

        {/* 3-Column Code Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '24px'
          }}
        >
          {/* Card 1: CLI Scanner */}
          <div
            style={{
              backgroundColor: 'rgba(15, 23, 42, 0.7)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '14px',
              overflow: 'hidden',
              backdropFilter: 'blur(16px)',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <div
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '16px' }}>1️⃣</span>
                <span style={{ fontWeight: 700, fontSize: '13px', color: '#f8fafc' }}>
                  Shift-Left Discovery &amp; RoPA
                </span>
              </div>
              <span style={{ fontSize: '10px', color: '#38bdf8', fontFamily: 'monospace' }}>@vouchops/cli</span>
            </div>

            <div style={{ padding: '20px', flex: 1 }}>
              <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 14px 0', lineHeight: 1.5 }}>
                Scans codebases for Aadhaar (Verhoeff checksum), PAN, mobile numbers, log leaks, and generates declarative RoPA <code>dpdp-manifest.yaml</code>.
              </p>
              <pre
                style={{
                  backgroundColor: '#090d16',
                  borderRadius: '8px',
                  padding: '12px',
                  margin: 0,
                  fontSize: '11px',
                  fontFamily: 'monospace',
                  color: '#38bdf8',
                  lineHeight: 1.5,
                  overflowX: 'auto',
                  border: '1px solid rgba(255, 255, 255, 0.05)'
                }}
              >
{`# Run anywhere in 1 command
npx @vouchops/cli@latest scan . \\
  --sarif vouch-report.sarif \\
  --manifest dpdp-manifest.yaml \\
  --fail-on-critical

# Result: 
# ✔ Aadhaar/PAN Heuristics (0 leaks)
# ✔ RoPA manifest generated (Sec 8)`}
              </pre>
            </div>
          </div>

          {/* Card 2: React Consent SDK */}
          <div
            style={{
              backgroundColor: 'rgba(15, 23, 42, 0.7)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '14px',
              overflow: 'hidden',
              backdropFilter: 'blur(16px)',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <div
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '16px' }}>2️⃣</span>
                <span style={{ fontWeight: 700, fontSize: '13px', color: '#f8fafc' }}>
                  Multilingual Consent Gate
                </span>
              </div>
              <span style={{ fontSize: '10px', color: '#818cf8', fontFamily: 'monospace' }}>@vouchops/consent-react</span>
            </div>

            <div style={{ padding: '20px', flex: 1 }}>
              <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 14px 0', lineHeight: 1.5 }}>
                Edge-first consent gate (&lt;15KB) with native translations for 12 official Indian languages under Section 6.
              </p>
              <pre
                style={{
                  backgroundColor: '#090d16',
                  borderRadius: '8px',
                  padding: '12px',
                  margin: 0,
                  fontSize: '11px',
                  fontFamily: 'monospace',
                  color: '#a5b4fc',
                  lineHeight: 1.5,
                  overflowX: 'auto',
                  border: '1px solid rgba(255, 255, 255, 0.05)'
                }}
              >
{`import { ConsentGate } from '@vouchops/consent-react';

export function Checkout() {
  return (
    <ConsentGate
      purpose="marketing_sms"
      fallback={<OptInNotice locale="hi" />}
    >
      <WhatsAppPromoTracker />
    </ConsentGate>
  );
}`}
              </pre>
            </div>
          </div>

          {/* Card 3: Backend Runtime Guard */}
          <div
            style={{
              backgroundColor: 'rgba(15, 23, 42, 0.7)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '14px',
              overflow: 'hidden',
              backdropFilter: 'blur(16px)',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <div
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '16px' }}>3️⃣</span>
                <span style={{ fontWeight: 700, fontSize: '13px', color: '#f8fafc' }}>
                  Sub-10ms Runtime Guard
                </span>
              </div>
              <span style={{ fontSize: '10px', color: '#4ade80', fontFamily: 'monospace' }}>@vouchops/guard</span>
            </div>

            <div style={{ padding: '20px', flex: 1 }}>
              <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 14px 0', lineHeight: 1.5 }}>
                In-memory micro-cached API middleware that intercepts requests and enforces unrevoked consent with fail-closed security.
              </p>
              <pre
                style={{
                  backgroundColor: '#090d16',
                  borderRadius: '8px',
                  padding: '12px',
                  margin: 0,
                  fontSize: '11px',
                  fontFamily: 'monospace',
                  color: '#86efac',
                  lineHeight: 1.5,
                  overflowX: 'auto',
                  border: '1px solid rgba(255, 255, 255, 0.05)'
                }}
              >
{`import { requireConsent } from '@vouchops/guard';

// Sub-10ms in-memory verification
app.post(
  '/api/credit/evaluate',
  requireConsent('marketing_sms'),
  async (req, res) => {
    // Verified against ledger chain!
    res.json({ success: true });
  }
);`}
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: 2-TIER PRICING */}
      <section
        id="pricing"
        style={{
          maxWidth: '1000px',
          margin: '0 auto 120px',
          padding: '0 24px'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <h2
            style={{
              fontSize: 'clamp(26px, 3.5vw, 38px)',
              fontWeight: 800,
              letterSpacing: '-1px',
              margin: '0 0 12px 0',
              color: '#f8fafc'
            }}
          >
            Simple, Transparent Pricing
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '15px' }}>
            Start with our open-source tools or deploy the full Zero-PII enterprise control plane.
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '28px',
            alignItems: 'stretch'
          }}
        >
          {/* Tier 1: Open Source CLI */}
          <div
            style={{
              backgroundColor: 'rgba(15, 23, 42, 0.5)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '16px',
              padding: '36px 30px',
              backdropFilter: 'blur(16px)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}
          >
            <div>
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#94a3b8',
                  textTransform: 'uppercase',
                  letterSpacing: '0.8px',
                  display: 'block',
                  marginBottom: '10px'
                }}
              >
                Developer Open-Source
              </span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '14px' }}>
                <span style={{ fontSize: '38px', fontWeight: 800, color: '#f8fafc' }}>₹0</span>
                <span style={{ fontSize: '13px', color: '#64748b' }}>forever free</span>
              </div>
              <p style={{ fontSize: '13px', color: '#94a3b8', lineHeight: 1.5, marginBottom: '24px' }}>
                For engineering teams that need immediate shift-left scanning and RoPA generation in CI/CD.
              </p>

              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 32px 0', fontSize: '13px' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', color: '#cbd5e1' }}>
                  <span style={{ color: '#22c55e' }}>✓</span> Shift-left CLI scanner (<code>vouch-dpdp scan</code>)
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', color: '#cbd5e1' }}>
                  <span style={{ color: '#22c55e' }}>✓</span> Aadhaar Verhoeff checksum &amp; PAN heuristics
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', color: '#cbd5e1' }}>
                  <span style={{ color: '#22c55e' }}>✓</span> Declarative RoPA <code>dpdp-manifest.yaml</code> builder
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', color: '#cbd5e1' }}>
                  <span style={{ color: '#22c55e' }}>✓</span> GitHub Actions SARIF reporter &amp; PR gates
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', color: '#cbd5e1' }}>
                  <span style={{ color: '#22c55e' }}>✓</span> Model Context Protocol (MCP) for Cursor/Claude
                </li>
              </ul>
            </div>

            <button
              onClick={handleCopy}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                color: '#f8fafc',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'background-color 0.2s'
              }}
            >
              {copied ? '✓ Copied npx command' : 'Run via npx in Terminal'}
            </button>
          </div>

          {/* Tier 2: Design Partner Plan */}
          <div
            style={{
              backgroundColor: 'rgba(15, 23, 42, 0.85)',
              border: '2px solid rgba(56, 189, 248, 0.4)',
              borderRadius: '16px',
              padding: '36px 30px',
              backdropFilter: 'blur(20px)',
              boxShadow: '0 12px 40px rgba(2, 132, 199, 0.25)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative'
            }}
          >
            {/* Featured Badge */}
            <div
              style={{
                position: 'absolute',
                top: '-14px',
                right: '24px',
                backgroundColor: '#0284c7',
                color: '#ffffff',
                fontSize: '11px',
                fontWeight: 700,
                padding: '4px 12px',
                borderRadius: '9999px',
                letterSpacing: '0.5px'
              }}
            >
              MOST POPULAR
            </div>

            <div>
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#38bdf8',
                  textTransform: 'uppercase',
                  letterSpacing: '0.8px',
                  display: 'block',
                  marginBottom: '10px'
                }}
              >
                Design Partner Plan
              </span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '14px' }}>
                <span style={{ fontSize: '38px', fontWeight: 800, color: '#f8fafc' }}>₹15,000–₹25,000</span>
                <span style={{ fontSize: '13px', color: '#94a3b8' }}>/ month</span>
              </div>
              <p style={{ fontSize: '13px', color: '#94a3b8', lineHeight: 1.5, marginBottom: '24px' }}>
                Turnkey DPDP compliance for Indian consumer tech &amp; FinTech startups. Direct slack channel with founders.
              </p>

              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 32px 0', fontSize: '13px' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', color: '#f8fafc' }}>
                  <span style={{ color: '#38bdf8' }}>✓</span> <strong>Everything in Open Source CLI</strong>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', color: '#f8fafc' }}>
                  <span style={{ color: '#38bdf8' }}>✓</span> Zero-PII Hosted Control Plane &amp; Immutable Ledger
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', color: '#f8fafc' }}>
                  <span style={{ color: '#38bdf8' }}>✓</span> <code>@vouchops/consent-react</code> SDK (12 Indian languages)
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', color: '#f8fafc' }}>
                  <span style={{ color: '#38bdf8' }}>✓</span> <code>@vouchops/guard</code> sub-10ms micro-cache middleware
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', color: '#f8fafc' }}>
                  <span style={{ color: '#38bdf8' }}>✓</span> 72-Hour Breach Room with automated CERT-In reports
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', color: '#f8fafc' }}>
                  <span style={{ color: '#38bdf8' }}>✓</span> Shared Slack/WhatsApp channel with founding engineers
                </li>
              </ul>
            </div>

            <a
              href="https://cal.com/vouchops/audit"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#0284c7',
                color: '#ffffff',
                fontSize: '14px',
                fontWeight: 700,
                textAlign: 'center',
                textDecoration: 'none',
                boxShadow: '0 4px 16px rgba(2, 132, 199, 0.4)',
                boxSizing: 'border-box',
                display: 'block',
                transition: 'background-color 0.2s'
              }}
            >
              Book Free 15-Min Codebase Audit ➔
            </a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer
        style={{
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          padding: '36px 24px',
          textAlign: 'center',
          fontSize: '12px',
          color: '#64748b',
          backgroundColor: 'rgba(9, 13, 22, 0.9)'
        }}
      >
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>🛡️</span>
            <span style={{ color: '#f8fafc', fontWeight: 700 }}>Vouch (@vouchops)</span>
            <span>— Zero-PII DPDP Act Compliance Engine</span>
          </div>

          <div style={{ display: 'flex', gap: '20px' }}>
            <a href="/dashboard" style={{ color: '#94a3b8', textDecoration: 'none' }}>Live Dashboard</a>
            <a href="https://github.com/vouchops" target="_blank" rel="noopener noreferrer" style={{ color: '#94a3b8', textDecoration: 'none' }}>GitHub</a>
            <a href="https://cal.com/vouchops/audit" target="_blank" rel="noopener noreferrer" style={{ color: '#38bdf8', textDecoration: 'none' }}>Book Audit</a>
          </div>
        </div>
        <div style={{ marginTop: '16px', color: '#475569' }}>
          Data residency enforced in Mumbai (ap-south-1). Statutory enforcement target: May 13, 2027.
        </div>
      </footer>
    </div>
  );
}
