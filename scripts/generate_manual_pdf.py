#!/usr/bin/env python3
"""
Vouch (@vouchops) — Zero-PII DPDP Statutory Compliance Engine
Enterprise Operator & User Instruction Manual Generator
Compiles a publication-grade, textured Lite-theme PDF manual using headless Chrome.
"""

import os
import sys
import shutil
import base64
import subprocess

def get_base64_logo():
    logo_path = 'apps/dashboard/public/logo-transparent.png'
    if not os.path.exists(logo_path):
        logo_path = 'apps/dashboard/public/logo.jpg'
    with open(logo_path, 'rb') as f:
        data = base64.b64encode(f.read()).decode('utf-8')
    mime = 'image/png' if logo_path.endswith('.png') else 'image/jpeg'
    return f"data:{mime};base64,{data}"

HTML_TEMPLATE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Vouch (@vouchops) — Zero-PII DPDP Statutory Compliance Engine: Enterprise Operator Manual</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap');

  @page {
    size: A4;
    margin: 18mm 16mm 18mm 16mm;
    @bottom-left {
      content: "Vouch (@vouchops) • DPDP Statutory Compliance Specification • Release v1.2.0";
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 7.5pt;
      color: #94a3b8;
    }
    @bottom-right {
      content: "Page " counter(page);
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 7.5pt;
      color: #64748b;
      font-weight: 700;
    }
  }

  @page :first {
    margin: 0;
    @bottom-left { content: ""; }
    @bottom-right { content: ""; }
  }

  * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  body {
    font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    color: #0f172a;
    background-color: #f8fafc;
    background-image: radial-gradient(#cbd5e1 0.75px, transparent 0.75px);
    background-size: 16px 16px;
    line-height: 1.6;
    font-size: 9.5pt;
    margin: 0;
    padding: 0;
  }

  /* COVER PAGE - Crisp Lite Theme with Architectural Grid Texture */
  .cover {
    page-break-after: always;
    min-height: 100vh;
    height: 100vh;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 56px 50px;
    background-color: #ffffff;
    background-image: 
      linear-gradient(to right, rgba(226, 232, 240, 0.5) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(226, 232, 240, 0.5) 1px, transparent 1px),
      radial-gradient(#94a3b8 0.75px, transparent 0.75px);
    background-size: 28px 28px, 28px 28px, 14px 14px;
    border: 1px solid #e2e8f0;
    position: relative;
    overflow: hidden;
  }

  .cover-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }

  .cover-logo-wrapper {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .cover-logo-img {
    width: 68px;
    height: 68px;
    border-radius: 14px;
    object-fit: contain;
    box-shadow: 0 10px 25px -5px rgba(0, 102, 255, 0.3);
    border: 1px solid #bfdbfe;
    background: #ffffff;
    padding: 4px;
  }

  .cover-brand-title {
    font-size: 22pt;
    font-weight: 800;
    letter-spacing: -0.03em;
    color: #090d16;
    line-height: 1;
    margin: 0;
  }

  .cover-brand-sub {
    font-size: 9pt;
    font-weight: 600;
    color: #0284c7;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    margin-top: 4px;
  }

  .cover-pill {
    display: inline-flex;
    align-items: center;
    padding: 6px 14px;
    background: #eff6ff;
    border: 1px solid #bfdbfe;
    border-radius: 100px;
    font-size: 8pt;
    font-weight: 700;
    color: #1d4ed8;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .cover-middle {
    margin: 36px 0;
  }

  .cover-middle .doc-category {
    font-size: 10pt;
    font-weight: 700;
    color: #0284c7;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    margin-bottom: 12px;
  }

  .cover-middle h1 {
    font-size: 28pt;
    font-weight: 800;
    line-height: 1.15;
    letter-spacing: -0.03em;
    color: #090d16;
    margin: 0 0 16px 0;
  }

  .cover-middle .doc-desc {
    font-size: 10.5pt;
    line-height: 1.6;
    color: #475569;
    max-width: 620px;
    margin: 0 0 24px 0;
  }

  .cover-highlight-bar {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 16px 20px;
  }

  .highlight-item .label {
    font-size: 7.5pt;
    font-weight: 700;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    margin-bottom: 4px;
  }

  .highlight-item .val {
    font-size: 11pt;
    font-weight: 800;
    color: #090d16;
  }

  .cover-meta-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
    background: #ffffff;
    border: 1.5px solid #cbd5e1;
    border-radius: 12px;
    padding: 18px 24px;
    box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);
  }

  .meta-cell {
    display: flex;
    flex-direction: column;
  }

  .meta-cell .key {
    font-size: 7.5pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.07em;
    color: #64748b;
    margin-bottom: 2px;
  }

  .meta-cell .value {
    font-size: 9pt;
    font-weight: 600;
    color: #0f172a;
  }

  .meta-cell .value.danger {
    color: #dc2626;
    font-weight: 700;
  }

  .meta-cell .value.accent {
    color: #0284c7;
    font-weight: 700;
  }

  /* INNER PAGES */
  .page {
    page-break-after: always;
    padding: 10px 0;
  }

  .header-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1.5px solid #e2e8f0;
    padding-bottom: 8px;
    margin-bottom: 20px;
  }

  .header-bar .hb-title {
    font-size: 8pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #64748b;
  }

  .header-bar .hb-brand {
    font-size: 8pt;
    font-weight: 800;
    color: #0284c7;
  }

  h2 {
    font-size: 15pt;
    font-weight: 800;
    color: #090d16;
    letter-spacing: -0.02em;
    margin: 0 0 14px 0;
    padding-bottom: 6px;
    border-bottom: 2px solid #0066FF;
    display: inline-block;
  }

  h3 {
    font-size: 11pt;
    font-weight: 700;
    color: #0f172a;
    margin: 16px 0 8px 0;
  }

  p {
    margin: 0 0 12px 0;
    color: #334155;
    line-height: 1.6;
  }

  ul, ol {
    margin: 0 0 14px 0;
    padding-left: 20px;
    color: #334155;
  }

  li {
    margin-bottom: 6px;
    line-height: 1.55;
  }

  strong {
    color: #090d16;
    font-weight: 700;
  }

  /* CARDS & CALLOUTS */
  .card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    padding: 16px 20px;
    margin: 14px 0;
    box-shadow: 0 2px 6px rgba(15, 23, 42, 0.03);
  }

  .callout {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-left: 4px solid #0066FF;
    border-radius: 8px;
    padding: 12px 16px;
    margin: 14px 0;
    box-shadow: 0 2px 5px rgba(15, 23, 42, 0.02);
  }

  .callout-title {
    font-size: 8.5pt;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #0066FF;
    margin-bottom: 4px;
  }

  .callout-warning {
    border-left-color: #f59e0b;
    background: #fffdf5;
  }
  .callout-warning .callout-title {
    color: #d97706;
  }

  .callout-danger {
    border-left-color: #ef4444;
    background: #fff8f8;
  }
  .callout-danger .callout-title {
    color: #dc2626;
  }

  .callout-success {
    border-left-color: #10b981;
    background: #f6fdf9;
  }
  .callout-success .callout-title {
    color: #059669;
  }

  /* CODE BLOCKS */
  pre {
    background-color: #0b0f19;
    color: #f8fafc;
    border: 1px solid #1e293b;
    border-radius: 8px;
    padding: 12px 16px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 8pt;
    line-height: 1.55;
    margin: 10px 0 14px 0;
    overflow-x: auto;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
  }

  code {
    font-family: 'JetBrains Mono', monospace;
    font-size: 8pt;
    background: #f1f5f9;
    color: #0284c7;
    padding: 2px 6px;
    border-radius: 4px;
    font-weight: 600;
  }

  pre code {
    background: transparent;
    color: #f8fafc;
    padding: 0;
    font-weight: 400;
  }

  .comment { color: #64748b; font-style: italic; }
  .keyword { color: #c084fc; font-weight: 600; }
  .string { color: #34d399; }
  .function { color: #38bdf8; }
  .variable { color: #f38ba8; }

  /* TABLES */
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 14px 0;
    font-size: 8pt;
    background: #ffffff;
    border-radius: 8px;
    overflow: hidden;
    border: 1px solid #e2e8f0;
    box-shadow: 0 2px 6px rgba(15, 23, 42, 0.02);
  }

  th {
    background-color: #f1f5f9;
    color: #0f172a;
    text-align: left;
    padding: 9px 12px;
    font-weight: 700;
    border-bottom: 1.5px solid #cbd5e1;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    font-size: 7.5pt;
  }

  td {
    padding: 8px 12px;
    border-bottom: 1px solid #f1f5f9;
    color: #334155;
    vertical-align: top;
  }

  tr:nth-child(even) td {
    background-color: #f8fafc;
  }

  /* BADGES */
  .badge {
    display: inline-block;
    padding: 2px 7px;
    border-radius: 4px;
    font-size: 7pt;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .badge-blue { background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; }
  .badge-amber { background: #fffbeb; color: #b45309; border: 1px solid #fde68a; }
  .badge-red { background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; }
  .badge-green { background: #f0fdf4; color: #15803d; border: 1px solid #bbf7d0; }
  .badge-slate { background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1; }

  /* GRID SYSTEMS */
  .grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
  }

  .grid-3 {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 12px;
  }

  .feature-box {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 12px 14px;
    box-shadow: 0 2px 4px rgba(15, 23, 42, 0.02);
  }

  .feature-box .fb-num {
    font-size: 8pt;
    font-weight: 800;
    color: #0284c7;
    margin-bottom: 4px;
    text-transform: uppercase;
  }

  .feature-box .fb-title {
    font-size: 9.5pt;
    font-weight: 700;
    color: #090d16;
    margin-bottom: 6px;
  }

  .feature-box .fb-body {
    font-size: 8pt;
    color: #64748b;
    line-height: 1.5;
  }

  /* DIAGRAM FLOW BOX */
  .diagram-flow {
    background: #ffffff;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 14px 18px;
    margin: 14px 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    text-align: center;
    gap: 8px;
  }

  .diagram-step {
    flex: 1;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    padding: 10px 8px;
  }

  .diagram-step.active {
    background: #eff6ff;
    border-color: #93c5fd;
  }

  .diagram-step .step-title {
    font-size: 8pt;
    font-weight: 700;
    color: #090d16;
    margin-bottom: 2px;
  }

  .diagram-step .step-sub {
    font-size: 7pt;
    color: #64748b;
  }

  .diagram-arrow {
    font-size: 11pt;
    font-weight: 800;
    color: #0284c7;
  }
</style>
</head>
<body>

<!-- ==================== COVER PAGE ==================== -->
<div class="cover">
  <div class="cover-top">
    <div class="cover-logo-wrapper">
      <img src="###LOGO_DATA_URI###" alt="Vouch Logo" class="cover-logo-img" />
      <div>
        <h2 class="cover-brand-title">VOUCH</h2>
        <div class="cover-brand-sub">@vouchops • DPDP COMPLIANCE ENGINE</div>
      </div>
    </div>
    <div class="cover-pill">
      Official Technical Specification
    </div>
  </div>

  <div class="cover-middle">
    <div class="doc-category">Statutory Engineering Standard &amp; Operator Runbook</div>
    <h1>Zero-PII DPDP Statutory Compliance Engine</h1>
    <div class="doc-desc">
      A comprehensive implementation manual covering Shift-Left AST PII analysis, client-side cryptographic tokenization, 22-language consent state machines, sub-10ms runtime edge protection, and 72-hour DPBI Form 1 breach workflows.
    </div>

    <div class="cover-highlight-bar">
      <div class="highlight-item">
        <div class="label">Statutory Target</div>
        <div class="val">DPDP Act 2023</div>
      </div>
      <div class="highlight-item">
        <div class="label">Enforcement Date</div>
        <div class="val">May 13, 2027</div>
      </div>
      <div class="highlight-item">
        <div class="label">Statutory Penalty</div>
        <div class="val">Up to ₹250 Crores</div>
      </div>
    </div>
  </div>

  <div class="cover-meta-grid">
    <div class="meta-cell">
      <span class="key">Document Classification</span>
      <span class="value">Enterprise Technical Documentation &amp; SOP</span>
    </div>
    <div class="meta-cell">
      <span class="key">Software Release</span>
      <span class="value accent">v1.2.0-LTS (Engine Core v3.4.1)</span>
    </div>
    <div class="meta-cell">
      <span class="key">Target Architecture</span>
      <span class="value">TypeScript, Next.js, Python, Node.js, Cloudflare, AWS</span>
    </div>
    <div class="meta-cell">
      <span class="key">Statutory Jurisdiction</span>
      <span class="value">Republic of India • DPBI &amp; MeitY CERT-In SLA</span>
    </div>
    <div class="meta-cell">
      <span class="key">Audit Booking &amp; Support</span>
      <span class="value">angshuganguly777@gmail.com</span>
    </div>
    <div class="meta-cell">
      <span class="key">Compliance Invariant</span>
      <span class="value danger">Data that does not exist cannot be breached</span>
    </div>
  </div>
</div>

<!-- ==================== PAGE 1: EXECUTIVE SUMMARY & LEGAL MANDATE ==================== -->
<div class="page">
  <div class="header-bar">
    <span class="hb-title">Executive Summary • Section 01</span>
    <span class="hb-brand">VOUCH DPDP COMPLIANCE ENGINE</span>
  </div>

  <h2>1. Statutory Executive Summary &amp; Legal Mandate</h2>

  <p>
    The <strong>Digital Personal Data Protection Act, 2023 (DPDP Act 2023)</strong> enacted by the Parliament of India establishes a strict civil penalty regime governing the digital processing of personal identifiers. Unlike voluntary frameworks, the DPDP Act introduces non-negotiable statutory liabilities for <strong>Data Fiduciaries</strong> and <strong>Data Processors</strong> operating across the Indian digital economy.
  </p>

  <div class="callout callout-danger">
    <div class="callout-title">[CRITICAL STATUTORY DEADLINE: MAY 13, 2027]</div>
    Pursuant to official MeitY notifications and the phased transition roadmap, full mandatory compliance across all digital platforms becomes enforceable on <strong>May 13, 2027</strong>. Failure to secure data, prevent breaches, or honor consent withdrawals incurs statutory penalties of up to <strong>₹250 Crores per violation</strong> under Section 33, Schedule 1 of the Act.
  </div>

  <h3>Key Statutory Pillars Governed by Vouch</h3>
  <table>
    <thead>
      <tr>
        <th style="width: 20%;">DPDP Section</th>
        <th style="width: 32%;">Statutory Requirement</th>
        <th style="width: 48%;">Vouch Architectural Enforcement</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Section 4 &amp; 5</strong><br/><span class="badge badge-blue">Notice &amp; Grounds</span></td>
        <td>Notice of processing purpose, identifiers collected, and grievance officer details prior to consent request.</td>
        <td>Automated pre-consent notice modal supporting 22 8th Schedule languages with dynamic purpose binding.</td>
      </tr>
      <tr>
        <td><strong>Section 6</strong><br/><span class="badge badge-blue">Valid Consent</span></td>
        <td>Consent must be affirmative, specific, informed, unconditional, and freely withdrawable with ease.</td>
        <td>Cryptographic Consent Receipts (SHA-256 state token) with micro-frontend consent withdrawal toggle.</td>
      </tr>
      <tr>
        <td><strong>Section 8(5) &amp; (6)</strong><br/><span class="badge badge-amber">Security &amp; Breach</span></td>
        <td>Obligation to adopt reasonable security safeguards; mandatory notification of data breach to DPBI and data principals.</td>
        <td>Zero-PII Client-Side/Edge Tokenization. Zero unencrypted PII at rest eliminates blast radius. Automated 72-hr DPBI Form 1 generator.</td>
      </tr>
      <tr>
        <td><strong>Section 9</strong><br/><span class="badge badge-red">Children's Data</span></td>
        <td>Verifiable parental consent required before processing data of children (&lt;18 years); strict ban on tracking or targeted ads.</td>
        <td>Verifiable Aadhaar/DigiLocker parental consent verification module with automated telemetry suppression.</td>
      </tr>
      <tr>
        <td><strong>Section 12</strong><br/><span class="badge badge-green">RTBF &amp; Erasure</span></td>
        <td>Data Principal right to erasure upon purpose completion or consent revocation, unless retained by statutory law.</td>
        <td>Cascading erasure engine with automated tax/KYC retention holds (Income Tax Act 7-yr, RBI KYC 5-yr hold).</td>
      </tr>
    </tbody>
  </table>

  <h3>The Shift-Left Architectural Invariant</h3>
  <p>
    Traditional cybersecurity tools rely on reactive boundary perimeters: WAFs, ingress gateways, and database-level encryption. Once an attacker obtains database read credentials (via SQL injection, leaked service tokens, or insider compromise), raw PII is immediately exposed.
  </p>
  <div class="callout callout-success">
    <div class="callout-title">[THE VOUCH INVARIANT]</div>
    <strong>"Data that does not exist in plain text in production storage cannot be exfiltrated in a breach."</strong> Vouch transforms every personal identifier (Aadhaar, PAN, Phone, Email) at the AST analysis and client/edge tier into an irreversible, deterministic HMAC token, guaranteeing Zero-PII across logging pipelines, caches, and relational databases.
  </div>
</div>

<!-- ==================== PAGE 2: SHIFT-LEFT AST ANALYSIS ==================== -->
<div class="page">
  <div class="header-bar">
    <span class="hb-title">Shift-Left Static Analysis • Section 02</span>
    <span class="hb-brand">VOUCH DPDP COMPLIANCE ENGINE</span>
  </div>

  <h2>2. Shift-Left AST PII Discovery (`@vouchops/cli`)</h2>

  <p>
    The first line of defense is preventing PII sinks from ever reaching version control or production artifacts. The <code>@vouchops/cli</code> engine scans the repository's Abstract Syntax Tree (AST) across JavaScript, TypeScript, Python, and Go codebases to detect hardcoded PII, unencrypted schemas, and telemetry sinks.
  </p>

  <div class="diagram-flow">
    <div class="diagram-step active">
      <div class="step-title">Developer Commit</div>
      <div class="step-sub">Pre-commit git hook</div>
    </div>
    <div class="diagram-arrow">&rarr;</div>
    <div class="diagram-step active">
      <div class="step-title">AST Static Parser</div>
      <div class="step-sub">Babel / SWC Tree Walk</div>
    </div>
    <div class="diagram-arrow">&rarr;</div>
    <div class="diagram-step active">
      <div class="step-title">Algorithmic Check</div>
      <div class="step-sub">Verhoeff / PAN Regex</div>
    </div>
    <div class="diagram-arrow">&rarr;</div>
    <div class="diagram-step">
      <div class="step-title">Sink Taint Detection</div>
      <div class="step-sub">Logger / S3 / Analytics</div>
    </div>
    <div class="diagram-arrow">&rarr;</div>
    <div class="diagram-step">
      <div class="step-title">CI/CD Gate</div>
      <div class="step-sub">Exit Code 1 on Leak</div>
    </div>
  </div>

  <h3>Algorithmic Pattern Verification</h3>
  <p>
    Unlike simplistic regex matchers that produce overwhelming false positive rates, Vouch combines syntax heuristics with mathematical checksum validation:
  </p>
  <ul>
    <li><strong>Aadhaar Numbers (12 Digits):</strong> Verified using the dihedral group D5 <strong>Verhoeff algorithm</strong>. Random 12-digit numbers, order IDs, or timestamps are discarded without developer interruption.</li>
    <li><strong>Permanent Account Number (PAN):</strong> Validated against the statutory format <code>[A-Z]{5}[0-9]{4}[A-Z]{1}</code> with entity character verification (4th character represents individual 'P', company 'C', etc.).</li>
    <li><strong>Indian Mobile Numbers:</strong> Validated against National Numbering Plan (+91 prefixes, valid TRAI subscriber series 6xxx, 7xxx, 8xxx, 9xxx).</li>
    <li><strong>Passports, Voter IDs, Bank Account / IFSC:</strong> Structural validation against Reserve Bank of India and Ministry of External Affairs schema standards.</li>
  </ul>

  <h3>AST Taint Tracking: Source-to-Sink Analysis</h3>
  <p>
    Vouch tracks variables derived from user input or database models as they travel through functions to unencrypted sinks:
  </p>

  <pre><code><span class="comment">// VOUCH SCANNER REPORT: PII EXFILTRATION DETECTED</span>
<span class="comment">// File: src/services/auth.ts:42</span>
<span class="keyword">export async function</span> <span class="function">authenticateUser</span>(req: Request) {
  <span class="keyword">const</span> { aadhaar, mobile, name } = req.body;
  
  <span class="comment">// [VIOLATION DPDP-SINK-01] Raw PII emitted to unencrypted application logger</span>
  <span class="variable">logger</span>.info(`User login attempt for: ${aadhaar}`); 
  <span class="comment">// &gt;&gt;&gt; Vouch Rule: Remediate with vouch.hash(aadhaar) or suppress sink</span>

  <span class="comment">// [VIOLATION DPDP-SINK-02] Plaintext identifier dispatched to third-party analytics</span>
  <span class="variable">mixpanel</span>.track('Auth Success', { user_phone: mobile });
  <span class="comment">// &gt;&gt;&gt; Vouch Rule: Section 8(4) prohibits third-party leakage without explicit sub-consent</span>
}</code></pre>

  <h3>CLI Command Reference &amp; CI/CD Integration</h3>
  <pre><code><span class="comment"># 1. Install CLI in repository devDependencies</span>
npm install --save-dev @vouchops/cli

<span class="comment"># 2. Run repository-wide compliance audit</span>
npx vouch scan --path=./src --fail-on=high --json-out=./vouch-audit.json

<span class="comment"># 3. Add to pre-commit hook via Husky</span>
npx husky add .husky/pre-commit "npx vouch scan --staged --strict"</code></pre>
</div>

<!-- ==================== PAGE 3: CRYPTOGRAPHIC TOKENIZATION & RUNTIME GUARD ==================== -->
<div class="page">
  <div class="header-bar">
    <span class="hb-title">Runtime Edge Guard &amp; Zero-PII • Section 03</span>
    <span class="hb-brand">VOUCH DPDP COMPLIANCE ENGINE</span>
  </div>

  <h2>3. Zero-PII Cryptographic Tokenization (`@vouchops/sdk`)</h2>

  <p>
    When an identifier must be stored or queried (e.g. checking whether an applicant has already claimed a subsidy or checking repeat login credentials), Vouch replaces the raw identifier with a deterministic, mathematically irreversible token.
  </p>

  <div class="callout callout-warning">
    <div class="callout-title">[LEGAL DISTINCTION: PSEUDONYMIZATION VS ANONYMIZATION]</div>
    Under DPDP Act guidelines, reversible encryption (AES-256-GCM) with stored keys retains status as Personal Data because anyone with the decryption key can re-identify the principal. <strong>Vouch Tokenization uses salted HMAC-SHA256 with hardware-isolated KMS pepper</strong>, rendering the data mathematically anonymous at rest.
  </div>

  <h3>TypeScript Implementation Example</h3>
  <pre><code><span class="keyword">import</span> { VouchEngine } <span class="keyword">from</span> <span class="string">'@vouchops/sdk'</span>;

<span class="keyword">const</span> vouch = <span class="keyword">new</span> <span class="function">VouchEngine</span>({
  kmsKeyId: process.env.VOUCH_KMS_KEY_ARN,
  tenantId: <span class="string">'enterprise_prod_in_01'</span>,
  statutoryJurisdiction: <span class="string">'IN-DPDP-2023'</span>
});

<span class="comment">// Raw PII never touches PostgreSQL/MongoDB in plaintext</span>
<span class="keyword">export async function</span> <span class="function">registerCitizen</span>(rawAadhaar: <span class="keyword">string</span>, rawPhone: <span class="keyword">string</span>) {
  <span class="keyword">const</span> secureRecord = {
    <span class="comment">// Cryptographically anonymous token for unique index lookups</span>
    aadhaarToken: <span class="keyword">await</span> vouch.tokenize(rawAadhaar, { type: <span class="string">'AADHAAR_VERHOEFF'</span> }),
    <span class="comment">// Masked presentation format for UI display (Section 5 notice adherence)</span>
    aadhaarDisplay: vouch.mask(rawAadhaar, { visibleTrailingDigits: 4 }), <span class="comment">// "XXXX-XXXX-1234"</span>
    phoneToken: <span class="keyword">await</span> vouch.tokenize(rawPhone, { type: <span class="string">'PHONE_E164'</span> }),
    createdAt: <span class="keyword">new</span> Date().toISOString()
  };

  <span class="keyword">return await</span> db.citizens.create({ data: secureRecord });
}</code></pre>

  <h2>4. Sub-10ms Runtime Edge Guard (`@vouchops/guard`)</h2>
  <p>
    Legacy security layers operate inside application code, increasing latency and leaving gaps during network serialization. The <code>@vouchops/guard</code> executes at the edge reverse-proxy layer (Cloudflare Workers, AWS CloudFront Lambda@Edge, or Next.js Edge Middleware) with execution overhead under <strong>8.4 milliseconds</strong>.
  </p>

  <div class="grid-3">
    <div class="feature-box">
      <div class="fb-num">Feature 01</div>
      <div class="fb-title">Egress PII Redaction</div>
      <div class="fb-body">Inspects HTTP response streams and headers. Strips leaked Aadhaar, PAN, or secret keys before payloads exit the server perimeter.</div>
    </div>
    <div class="feature-box">
      <div class="fb-num">Feature 02</div>
      <div class="fb-title">Consent Header Validation</div>
      <div class="fb-body">Validates <code>X-Vouch-Consent-Token</code> on every mutation. Rejects unauthorized telemetry or data sharing automatically.</div>
    </div>
    <div class="feature-box">
      <div class="fb-num">Feature 03</div>
      <div class="fb-title">Circuit Breaker &amp; Zero Downtime</div>
      <div class="fb-body">Fail-safe memory buffer architecture guarantees high availability. If the engine experiences transient errors, traffic degrades gracefully without outages.</div>
    </div>
  </div>
</div>

<!-- ==================== PAGE 4: MULTILINGUAL CONSENT SDK & RTBF ==================== -->
<div class="page">
  <div class="header-bar">
    <span class="hb-title">Consent SDK &amp; RTBF Engine • Section 04</span>
    <span class="hb-brand">VOUCH DPDP COMPLIANCE ENGINE</span>
  </div>

  <h2>5. 22-Language Multilingual Consent SDK (`@vouchops/consent-react`)</h2>

  <p>
    Under <strong>Section 6(1) and the 8th Schedule of the Constitution of India</strong>, notice and consent options must be provided in English or any of the <strong>22 official scheduled languages</strong> of India at the option of the Data Principal. Monolingual English consent modals violate statutory notice standards.
  </p>

  <div class="callout callout-success">
    <div class="callout-title">[SUPPORTED SCHEDULED LANGUAGES]</div>
    Hindi, Bengali, Marathi, Telugu, Tamil, Gujarati, Urdu, Kannada, Odia, Malayalam, Punjabi, Assamese, Maithili, Santali, Kashmiri, Nepali, Konkani, Sindhi, Dogri, Manipuri, Bodo, Sanskrit.
  </div>

  <h3>React Component Integration</h3>
  <pre><code><span class="keyword">import</span> { VouchConsentBanner } <span class="keyword">from</span> <span class="string">'@vouchops/consent-react'</span>;

<span class="keyword">export function</span> <span class="function">AppLayout</span>() {
  <span class="keyword">return</span> (
    &lt;<span class="function">VouchConsentBanner</span>
      dpoEmail=<span class="string">"angshuganguly777@gmail.com"</span>
      purposes={[
        { id: <span class="string">'CORE_BILLING'</span>, required: <span class="keyword">true</span> },
        { id: <span class="string">'MARKETING_TELEMETRY'</span>, required: <span class="keyword">false</span> }
      ]}
      defaultLanguage=<span class="string">"en"</span>
      allowLanguageSwitching={true}
      onConsentChange={(receipt) =&gt; {
        console.log(<span class="string">'Immutable Consent Receipt Generated:'</span>, receipt.tokenHash);
      }}
    /&gt;
  );
}</code></pre>

  <h2>6. Section 12 Right to be Forgotten (RTBF) &amp; Retention Holds</h2>
  <p>
    Section 12 grants Data Principals the right to erasure of personal data once the specified purpose is complete or consent is withdrawn. However, naive deletion violates statutory retention laws:
  </p>

  <table>
    <thead>
      <tr>
        <th style="width: 25%;">Statutory Law</th>
        <th style="width: 25%;">Mandatory Hold Period</th>
        <th style="width: 50%;">Vouch Conflict Resolution Engine</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Income Tax Act, 1961</strong><br/>(Sec 44AA / 149)</td>
        <td>7 Years for books of accounts &amp; transaction ledgers.</td>
        <td>Vouch retains salted cryptographic transaction hashes for financial auditing while irreversibly purging user profile metadata.</td>
      </tr>
      <tr>
        <td><strong>RBI KYC Master Directions</strong></td>
        <td>5 Years post cessation of business relationship.</td>
        <td>Puts automated deletion queue on hold until statutory 5-year timestamp expires; moves record to read-only vault.</td>
      </tr>
      <tr>
        <td><strong>Prevention of Money Laundering (PMLA 2002)</strong></td>
        <td>5 Years for customer identification &amp; account files.</td>
        <td>Prevents manual or automated erasure if suspicious activity reporting (SAR) flag is active.</td>
      </tr>
    </tbody>
  </table>
</div>

<!-- ==================== PAGE 5: BREACH RESPONSE & ENTERPRISE RUNBOOK ==================== -->
<div class="page">
  <div class="header-bar">
    <span class="hb-title">Incident Response &amp; Runbook • Section 05</span>
    <span class="hb-brand">VOUCH DPDP COMPLIANCE ENGINE</span>
  </div>

  <h2>7. Breach Incident Response SLA &amp; 72-Hour DPBI Form 1</h2>

  <p>
    When a security incident occurs, speed of containment and statutory reporting determine corporate liability. Under <strong>DPDP Act Section 8(6)</strong> and MeitY CERT-In guidelines, enterprises face strict multi-tier notification deadlines:
  </p>

  <div class="grid-2">
    <div class="feature-box" style="border-left: 4px solid #ef4444;">
      <div class="fb-num">Statutory SLA 01</div>
      <div class="fb-title">CERT-In 6-Hour Window</div>
      <div class="fb-body">Mandatory cyber incident reporting to the Indian Computer Emergency Response Team (CERT-In) within 6 hours of discovery.</div>
    </div>
    <div class="feature-box" style="border-left: 4px solid #0066FF;">
      <div class="fb-num">Statutory SLA 02</div>
      <div class="fb-title">DPBI 72-Hour Window</div>
      <div class="fb-body">Filing of DPBI Form 1 describing nature of data compromised, estimated principals impacted, and remedial actions taken.</div>
    </div>
  </div>

  <h3>Automated Forensic Export</h3>
  <p>
    The Vouch Breach Response suite compiles runtime access logs, affected identifier hashes, and audit trails into an instantly certifiable PDF document ready for submission to regulatory authorities.
  </p>

  <h2>8. Production Enterprise Runbook &amp; Verification Checklist</h2>

  <table>
    <thead>
      <tr>
        <th style="width: 25%;">Milestone</th>
        <th style="width: 45%;">Verification Procedure</th>
        <th style="width: 30%;">Responsible Stakeholder</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>1. AST CI/CD Gate</strong></td>
        <td>Verify <code>npx vouch scan</code> blocks builds with exit code 1 whenever unencrypted Aadhaar or PAN is detected.</td>
        <td>Lead DevOps / Platform Architect</td>
      </tr>
      <tr>
        <td><strong>2. KMS Key Rotation</strong></td>
        <td>Verify hardware KMS key rotation schedule (minimum 90-day cycle) with zero downstream token corruption.</td>
        <td>Chief Information Security Officer (CISO)</td>
      </tr>
      <tr>
        <td><strong>3. Consent Receipts</strong></td>
        <td>Confirm all 22 scheduled languages render cleanly and consent records serialize with SHA-256 signatures.</td>
        <td>Lead Frontend Engineer &amp; Privacy Officer</td>
      </tr>
      <tr>
        <td><strong>4. RTBF Workflow</strong></td>
        <td>Simulate user erasure request; verify cascading purge across DB and confirm statutory tax hold triggers.</td>
        <td>Backend Tech Lead &amp; Legal Counsel</td>
      </tr>
      <tr>
        <td><strong>5. Founder Audit Desk</strong></td>
        <td>Schedule comprehensive 15-minute repository audit with Vouch team at <strong>angshuganguly777@gmail.com</strong>.</td>
        <td>Founder &amp; Engineering Management</td>
      </tr>
    </tbody>
  </table>

  <div class="card" style="margin-top: 24px; text-align: center; background: #ffffff; border: 1.5px solid #cbd5e1;">
    <div style="font-size: 11pt; font-weight: 800; color: #090d16; margin-bottom: 4px;">
      Vouch Compliance &amp; Architecture Advisory Desk
    </div>
    <p style="font-size: 8.5pt; color: #64748b; margin-bottom: 8px;">
      For architecture reviews, code audits, or enterprise licensing, reach out directly to founder:
    </p>
    <code style="font-size: 10pt; color: #0284c7; background: #eff6ff; padding: 4px 12px; border: 1px solid #bfdbfe; border-radius: 6px;">
      angshuganguly777@gmail.com
    </code>
  </div>
</div>

</body>
</html>
"""

def generate_pdf():
    docs_dir = "/Users/angshurpitaganguly/Desktop/Vouch/docs"
    os.makedirs(docs_dir, exist_ok=True)
    
    html_path = os.path.join(docs_dir, "VOUCH-DPDP-USER-MANUAL.html")
    pdf_path = "/Users/angshurpitaganguly/Desktop/Vouch/VOUCH-DPDP-USER-MANUAL.pdf"
    public_pdf_path = "/Users/angshurpitaganguly/Desktop/Vouch/apps/dashboard/public/VOUCH-DPDP-USER-MANUAL.pdf"
    
    logo_data_uri = get_base64_logo()
    html_rendered = HTML_TEMPLATE.replace("###LOGO_DATA_URI###", logo_data_uri)
    
    print(f"Writing Lite-theme HTML manual to {html_path}...")
    with open(html_path, "w", encoding="utf-8") as f:
        f.write(html_rendered)
        
    chrome_path = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    if not os.path.exists(chrome_path):
        print(f"Error: Chrome not found at {chrome_path}", file=sys.stderr)
        sys.exit(1)
        
    cmd = [
        chrome_path,
        "--headless",
        "--disable-gpu",
        "--no-sandbox",
        "--user-data-dir=/tmp/chrome_dev_user_dir",
        "--disable-dev-shm-usage",
        "--disable-extensions",
        "--disable-background-networking",
        "--disable-default-apps",
        "--disable-sync",
        "--no-pdf-header-footer",
        f"--print-to-pdf={pdf_path}",
        html_path
    ]
    
    print("Compiling publication-grade PDF using headless Chrome...")
    result = subprocess.run(cmd, capture_output=True, text=True)
    
    if os.path.exists(pdf_path) and os.path.getsize(pdf_path) > 0:
        size_kb = os.path.getsize(pdf_path) / 1024
        print(f"SUCCESS: PDF generated at: {pdf_path} ({size_kb:.1f} KB)")
        
        # Copy to public folder for web app download
        os.makedirs(os.path.dirname(public_pdf_path), exist_ok=True)
        shutil.copy2(pdf_path, public_pdf_path)
        print(f"SUCCESS: Copied to public web directory at: {public_pdf_path}")
    else:
        print(f"Failed to generate PDF. Error output:\n{result.stderr}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    generate_pdf()
