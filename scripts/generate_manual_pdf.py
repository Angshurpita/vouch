#!/usr/bin/env python3
"""
Vouch (@vouchops) User Instruction Manual & Technical Documentation PDF Generator
Generates a publication-grade, beautifully styled PDF documentation manual using headless Chrome.
"""

import os
import subprocess
import sys

HTML_CONTENT = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Vouch (@vouchops) — Zero-PII DPDP Compliance Engine: User Instruction Manual</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap');

  @page {
    size: A4;
    margin: 20mm 16mm 20mm 16mm;
    @bottom-left {
      content: "Vouch (@vouchops) User Manual • v0.1.0";
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 8pt;
      color: #94a3b8;
    }
    @bottom-right {
      content: "Page " counter(page);
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 8pt;
      color: #94a3b8;
      font-weight: 600;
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
    color: #1e293b;
    background-color: #ffffff;
    line-height: 1.6;
    font-size: 10pt;
    margin: 0;
    padding: 0;
  }

  /* Cover Page */
  .cover {
    page-break-after: always;
    height: 100vh;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 70px 60px;
    background: linear-gradient(135deg, #090d16 0%, #0f172a 50%, #1e1b4b 100%);
    color: #ffffff;
  }

  .cover-header {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .logo-badge {
    background: linear-gradient(135deg, #38bdf8 0%, #0284c7 100%);
    width: 52px;
    height: 52px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 26px;
    box-shadow: 0 10px 25px rgba(2, 132, 199, 0.4);
  }

  .cover-title-group h1 {
    font-size: 34pt;
    font-weight: 800;
    margin: 0 0 12px 0;
    line-height: 1.15;
    background: linear-gradient(to right, #38bdf8, #818cf8, #c084fc);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .cover-title-group .subtitle {
    font-size: 14pt;
    font-weight: 400;
    color: #cbd5e1;
    margin: 0 0 24px 0;
    line-height: 1.5;
  }

  .cover-meta-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
    margin-top: 30px;
    padding-top: 24px;
    border-top: 1px solid rgba(255, 255, 255, 0.15);
  }

  .meta-item .meta-label {
    font-size: 8pt;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: #94a3b8;
    margin-bottom: 4px;
  }

  .meta-item .meta-value {
    font-size: 11pt;
    font-weight: 600;
    color: #f8fafc;
  }

  .tag-pill {
    display: inline-block;
    padding: 4px 10px;
    background: rgba(56, 189, 248, 0.15);
    border: 1px solid rgba(56, 189, 248, 0.4);
    border-radius: 20px;
    color: #38bdf8;
    font-size: 8pt;
    font-weight: 600;
    margin-right: 6px;
  }

  /* Content typography */
  h1, h2, h3, h4 {
    font-weight: 700;
    color: #0f172a;
    page-break-after: avoid;
  }

  h1 {
    font-size: 19pt;
    border-bottom: 2px solid #0284c7;
    padding-bottom: 8px;
    margin-top: 28pt;
    margin-bottom: 14pt;
  }

  h2 {
    font-size: 14pt;
    color: #0369a1;
    margin-top: 20pt;
    margin-bottom: 10pt;
    border-left: 4px solid #0284c7;
    padding-left: 10px;
  }

  h3 {
    font-size: 11pt;
    color: #1e293b;
    margin-top: 14pt;
    margin-bottom: 6pt;
  }

  p {
    margin: 0 0 10pt 0;
    color: #334155;
  }

  /* Code Blocks */
  pre {
    background-color: #0f172a;
    color: #f8fafc;
    border-radius: 8px;
    padding: 12px 16px;
    font-family: 'JetBrains Mono', Consolas, monospace;
    font-size: 8pt;
    line-height: 1.5;
    overflow-x: auto;
    page-break-inside: avoid;
    border: 1px solid #1e293b;
    margin: 8pt 0 12pt 0;
  }

  code {
    font-family: 'JetBrains Mono', Consolas, monospace;
    font-size: 8.5pt;
    background-color: #f1f5f9;
    color: #0369a1;
    padding: 2px 5px;
    border-radius: 4px;
    border: 1px solid #e2e8f0;
  }

  pre code {
    background: transparent;
    color: inherit;
    padding: 0;
    border: none;
    font-size: inherit;
  }

  /* Tables */
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 12pt 0;
    font-size: 8.5pt;
    page-break-inside: avoid;
  }

  th {
    background-color: #f8fafc;
    color: #0f172a;
    font-weight: 700;
    text-align: left;
    padding: 8px 10px;
    border-bottom: 2px solid #cbd5e1;
    border-top: 1px solid #e2e8f0;
  }

  td {
    padding: 7px 10px;
    border-bottom: 1px solid #e2e8f0;
    color: #334155;
    vertical-align: top;
  }

  tr:nth-child(even) td {
    background-color: #fdfdfd;
  }

  /* Callouts */
  .callout {
    padding: 12px 16px;
    border-radius: 8px;
    margin: 12pt 0;
    page-break-inside: avoid;
    font-size: 9pt;
  }

  .callout-penalty {
    background-color: #fef2f2;
    border-left: 4px solid #ef4444;
    color: #991b1b;
  }

  .callout-important {
    background-color: #eff6ff;
    border-left: 4px solid #3b82f6;
    color: #1e40af;
  }

  .callout-tip {
    background-color: #f0fdf4;
    border-left: 4px solid #22c55e;
    color: #166534;
  }

  .callout-title {
    font-weight: 700;
    margin-bottom: 4px;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .page-break {
    page-break-before: always;
  }

  .architecture-box {
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 14px;
    margin: 12pt 0;
    font-family: 'JetBrains Mono', monospace;
    font-size: 7.8pt;
    line-height: 1.4;
    page-break-inside: avoid;
  }

  ul, ol {
    margin: 0 0 10pt 0;
    padding-left: 20px;
  }

  li {
    margin-bottom: 4pt;
    color: #334155;
  }
</style>
</head>
<body>

<!-- COVER PAGE -->
<div class="cover">
  <div>
    <div class="cover-header">
      <div class="logo-badge">🛡️</div>
      <div>
        <span style="font-size: 14pt; font-weight: 700; letter-spacing: 0.5px;">VOUCH</span>
        <span style="font-size: 10pt; color: #94a3b8; margin-left: 8px;">(@vouchops)</span>
      </div>
    </div>
  </div>

  <div class="cover-title-group">
    <div style="margin-bottom: 16px;">
      <span class="tag-pill">DPDP Act 2023 Compliant</span>
      <span class="tag-pill">Zero-PII Control Plane</span>
      <span class="tag-pill">Production Manual v0.1.0</span>
    </div>
    <h1>Zero-PII DPDP Compliance Engine</h1>
    <div class="subtitle">Complete User Instruction Manual, Architecture Guide & Technical API Reference for Indian Startups & DevSecOps Teams</div>
    <p style="color: #94a3b8; font-size: 10pt; max-width: 600px;">
      Comprehensive documentation covering the Shift-Left PII Discovery CLI, Edge-First Multilingual React Consent SDK, Sub-10ms Runtime Guard Middleware, and Cryptographic Hash-Chained Audit Ledger.
    </p>
  </div>

  <div>
    <div class="cover-meta-grid">
      <div class="meta-item">
        <div class="meta-label">Published Packages</div>
        <div class="meta-value">@vouchops/{cli, consent-react, guard}</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Compliance Mandate</div>
        <div class="meta-value">India DPDP Act 2023 (May 2027)</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Registry</div>
        <div class="meta-value">public npm (v0.1.0)</div>
      </div>
    </div>
  </div>
</div>

<!-- PAGE BREAK: EXECUTIVE SUMMARY & ARCHITECTURE -->
<div class="page-break"></div>

<h1>1. Executive Overview & Architecture</h1>

<p>
  The <strong>Digital Personal Data Protection Act, 2023 (DPDP Act)</strong> establishes a stringent legal framework for processing digital personal data in India. Non-compliance carries statutory penalties of up to <strong>₹250 Crore per violation</strong>, enforced by the Data Protection Board of India (DPBI).
</p>

<p>
  <strong>Vouch (@vouchops)</strong> is an end-to-end, zero-PII developer platform that solves DPDP compliance at every stage of the software lifecycle—from static analysis and pull requests to browser consent capture and sub-10ms API runtime enforcement.
</p>

<div class="callout callout-penalty">
  <div class="callout-title">⚠️ Statutory Penalty Ceilings under DPDP Act 2023 (Schedule 1)</div>
  <table style="margin: 6px 0 0 0; background: transparent;">
    <tr><th>Statute</th><th>Description</th><th>Max Ceiling</th></tr>
    <tr><td><strong>Section 8(5)</strong></td><td>Failure to take reasonable security safeguards to prevent personal data breach</td><td><strong>₹250 Crore</strong></td></tr>
    <tr><td><strong>Section 8(6)</strong></td><td>Failure to notify the Board (DPBI) and Data Principals within 72 hours of a breach</td><td><strong>₹200 Crore</strong></td></tr>
    <tr><td><strong>Section 9</strong></td><td>Non-fulfillment of obligations in relation to processing children's data</td><td><strong>₹200 Crore</strong></td></tr>
    <tr><td><strong>Section 16</strong></td><td>Cross-border transfer of personal data to blacklisted foreign jurisdictions</td><td><strong>₹250 Crore</strong></td></tr>
    <tr><td><strong>Section 6 & 7</strong></td><td>Breach of itemized notice and multilingual consent obligations</td><td><strong>₹50 Crore</strong></td></tr>
    <tr><td><strong>Section 11–14</strong></td><td>Failure to fulfill Data Principal Rights (Right to Erasure / RTBF, Grievance Redressal)</td><td><strong>₹50 Crore</strong></td></tr>
  </table>
</div>

<h2>Zero-PII Cryptographic Control Plane</h2>
<p>
  Unlike legacy compliance tools that ingest raw customer databases, Vouch operates on a strict <strong>Zero-PII Architecture</strong>. Plaintext identifiers (phone numbers, email addresses, Aadhaar, PAN) are never stored or transmitted to the Vouch control plane.
</p>

<div class="architecture-box">
[Client / Gateway]                                      [Vouch Control Plane]
  Raw PII: "+91 98765 43210"
         │
         ▼ (SHA-256 + Tenant Salt)
  user_id_hash: "e3b0c44298fc1c149afbf4c8996fb924..."
         │
         ├─────────────────────────────────────────────► Ingests ONLY user_id_hash
         │                                               Never stores plaintext PII
         ▼
[Cryptographic Ledger Record]
  record_hash = SHA256(prev_hash + tenant_id + user_id_hash + purpose_id + action + timestamp)
  (Provides tamper-evident proof for Data Protection Board audits)
</div>

<h2>The Vouchops Ecosystem Packages</h2>
<table>
  <tr>
    <th>Package</th>
    <th>Purpose</th>
    <th>Target Environment</th>
  </tr>
  <tr>
    <td><code>@vouchops/cli</code></td>
    <td>Shift-left PII scanner, RoPA manifest generator, SARIF reporter, MCP server</td>
    <td>CLI, CI/CD (GitHub Actions), AI IDEs (Cursor/Claude)</td>
  </tr>
  <tr>
    <td><code>@vouchops/consent-react</code></td>
    <td>Multilingual consent banners, granular purpose gating, Data Principal self-service portal</td>
    <td>React 18+, Next.js client components, Vanilla JS (&lt;15KB)</td>
  </tr>
  <tr>
    <td><code>@vouchops/guard</code></td>
    <td>Sub-10ms micro-cached API middleware for runtime consent verification & fail-closed security</td>
    <td>Node.js, Express, Next.js Server Components, Edge Middleware</td>
  </tr>
</table>

<!-- PAGE BREAK: CLI GUIDE -->
<div class="page-break"></div>

<h1>2. @vouchops/cli (vouch-dpdp)</h1>

<p>
  <code>@vouchops/cli</code> provides the binary command <code>vouch-dpdp</code>. It performs shift-left static analysis across codebases, identifies unmasked Indian PII, flags cross-border processor exposures, generates declarative RoPA manifests, and integrates into GitHub Actions.
</p>

<h2>Installation</h2>
<pre><code># Global installation via npm
npm install -g @vouchops/cli

# Or run instantly via npx / pnpm dlx
npx @vouchops/cli scan .
pnpm --package=@vouchops/cli dlx vouch-dpdp scan .</code></pre>

<h2>Command Reference</h2>

<h3>1. <code>vouch-dpdp scan [target]</code></h3>
<p>
  Recursively scans directories or files for DPDP compliance violations, database schema leaks, and telemetry egress.
</p>

<table>
  <tr><th>Option / Flag</th><th>Default</th><th>Description</th></tr>
  <tr>
    <td><code>[target]</code></td>
    <td><code>.</code> (current dir)</td>
    <td>File or directory path to scan.</td>
  </tr>
  <tr>
    <td><code>-s, --sarif [file]</code></td>
    <td><code>vouch-report.sarif</code></td>
    <td>Generates a SARIF 2.1.0 report for native GitHub Code Scanning alerts.</td>
  </tr>
  <tr>
    <td><code>-m, --manifest [file]</code></td>
    <td><code>dpdp-manifest.yaml</code></td>
    <td>Generates a declarative Record of Processing Activities (RoPA) manifest.</td>
  </tr>
  <tr>
    <td><code>--md [file]</code></td>
    <td><code>DPDP-RISK-ASSESSMENT.md</code></td>
    <td>Generates an executive Markdown risk audit document.</td>
  </tr>
  <tr>
    <td><code>--fail-on-critical</code></td>
    <td><code>false</code></td>
    <td>CI Gate: Exits with non-zero exit code (1) if any CRITICAL severity violation is detected.</td>
  </tr>
  <tr>
    <td><code>--strict</code></td>
    <td><code>false</code></td>
    <td>Strict CI Gate: Exits with code 1 if any HIGH or CRITICAL severity violation is detected.</td>
  </tr>
  <tr>
    <td><code>--app-name &lt;name&gt;</code></td>
    <td>auto-detected</td>
    <td>Application / tenant name recorded in the generated RoPA manifest.</td>
  </tr>
</table>

<h4>Example Scan Usages:</h4>
<pre><code># Quick terminal summary
vouch-dpdp scan ./src

# Complete CI run with SARIF upload and strict failure on high/critical findings
vouch-dpdp scan . --sarif vouch-report.sarif --manifest dpdp-manifest.yaml --strict

# Custom output paths for reports
vouch-dpdp scan ./apps/api -s ./reports/audit.sarif --md ./reports/RISK.md --fail-on-critical</code></pre>

<h3>2. <code>vouch-dpdp manifest [target]</code></h3>
<p>
  Extracts detected data purposes, entity schemas, and third-party processors into a declarative <code>dpdp-manifest.yaml</code> file (Section 8 RoPA mandate).
</p>
<pre><code># Generate RoPA manifest
vouch-dpdp manifest . -o dpdp-manifest.yaml --app-name "PaymentsEngine"</code></pre>

<h3>3. <code>vouch-dpdp mcp</code></h3>
<p>
  Launches the <strong>Model Context Protocol (MCP)</strong> server over <code>stdio</code>. Enables AI coding assistants (Cursor, Windsurf, Claude Code, Antigravity) to automatically audit code for DPDP compliance as you write.
</p>

<h4>Configuring in Cursor (<code>~/.cursor/mcp.json</code>):</h4>
<pre><code>{
  "mcpServers": {
    "vouch-dpdp": {
      "command": "npx",
      "args": ["-y", "@vouchops/cli", "mcp"]
    }
  }
}</code></pre>

<h4>Available MCP Tools:</h4>
<ul>
  <li><code>vouch_scan_directory(directory, appName?)</code>: Audits an entire repository folder and returns exposure metrics, statutory ceilings, and line-level findings.</li>
  <li><code>vouch_scan_file(filePath, content?)</code>: Analyzes a single file or unsaved IDE buffer for Aadhaar, PAN, phone leaks, or schema hazards.</li>
  <li><code>vouch_generate_manifest(directory, appName?)</code>: Generates the declarative RoPA YAML structure directly inside the IDE.</li>
</ul>

<!-- PAGE BREAK: DETECTION RULES -->
<div class="page-break"></div>

<h2>DPDP Rules & Detection Engine</h2>

<p>
  <code>vouch-dpdp</code> features custom regex heuristics, AST pattern matchers, and checksum validators specialized for the Indian tech ecosystem:
</p>

<table>
  <tr>
    <th>Rule ID</th>
    <th>Severity</th>
    <th>Statutory Ground</th>
    <th>Description & Validation Logic</th>
  </tr>
  <tr>
    <td><code>DPDP-IN-AADHAAR</code></td>
    <td><span style="color: #dc2626; font-weight:700;">CRITICAL</span></td>
    <td>DPDP Sec 8(5) / Aadhaar Act</td>
    <td>Matches 12-digit numbers with Verhoeff checksum algorithm verification. Flags unmasked storage or logging.</td>
  </tr>
  <tr>
    <td><code>DPDP-IN-PAN</code></td>
    <td><span style="color: #dc2626; font-weight:700;">CRITICAL</span></td>
    <td>DPDP Sec 8(5)</td>
    <td>Validates 10-character alphanumeric Indian PAN numbers matching <code>[A-Z]{5}[0-9]{4}[A-Z]</code>.</td>
  </tr>
  <tr>
    <td><code>DPDP-CHILDREN-DATA</code></td>
    <td><span style="color: #dc2626; font-weight:700;">CRITICAL</span></td>
    <td>DPDP Sec 9 (₹200 Cr)</td>
    <td>Detects minor indicators (<code>isMinor</code>, <code>age &lt; 18</code>, <code>schoolName</code>, <code>guardianRef</code>) lacking verifiable parental consent.</td>
  </tr>
  <tr>
    <td><code>DPDP-IN-PHONE</code></td>
    <td><span style="color: #ea580c; font-weight:700;">HIGH</span></td>
    <td>DPDP Sec 8(5)</td>
    <td>Matches Indian mobile numbers starting with prefixes 6, 7, 8, or 9 (with or without +91 / 0 prefix).</td>
  </tr>
  <tr>
    <td><code>DPDP-CONSOLE-LEAK</code></td>
    <td><span style="color: #ea580c; font-weight:700;">HIGH</span></td>
    <td>DPDP Sec 8(5)</td>
    <td>Flags <code>console.log()</code> or <code>logger.info()</code> statements dumping user objects, JWTs, or raw headers.</td>
  </tr>
  <tr>
    <td><code>DPDP-SCHEMA-PRISMA</code></td>
    <td><span style="color: #ea580c; font-weight:700;">HIGH</span></td>
    <td>DPDP Sec 6 RoPA</td>
    <td>Detects PII fields in Prisma schemas without documentation of data retention or encryption decorators.</td>
  </tr>
  <tr>
    <td><code>DPDP-SCHEMA-MONGOOSE</code></td>
    <td><span style="color: #ea580c; font-weight:700;">HIGH</span></td>
    <td>DPDP Sec 6 RoPA</td>
    <td>Audits Mongoose schema definitions for unencrypted Indian PII properties.</td>
  </tr>
  <tr>
    <td><code>DPDP-PROCESSOR-CROSSBORDER</code></td>
    <td><span style="color: #d97706; font-weight:700;">MEDIUM</span></td>
    <td>DPDP Sec 16 (₹250 Cr)</td>
    <td>Flags foreign cloud processors (Mixpanel, Sentry US, Segment) lacking cross-border data transfer notices.</td>
  </tr>
</table>

<h2>GitHub Actions CI/CD Integration</h2>
<p>
  Integrate <code>vouch-dpdp</code> into your pull request pipelines to automatically fail builds on critical compliance regressions and render security annotations:
</p>

<pre><code>name: "DPDP Compliance Security Gate"
on: [push, pull_request]

jobs:
  dpdp-audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Install pnpm
        uses: pnpm/action-setup@v3
        with:
          version: 9

      - name: Run Vouch DPDP Audit
        run: |
          pnpm dlx @vouchops/cli scan . \
            --sarif vouch-report.sarif \
            --manifest dpdp-manifest.yaml \
            --fail-on-critical

      - name: Upload SARIF to GitHub Code Scanning
        uses: github/codeql-action/upload-sarif@v3
        if: always()
        with:
          sarif_file: vouch-report.sarif</code></pre>

<!-- PAGE BREAK: REACT CONSENT SDK -->
<div class="page-break"></div>

<h1>3. @vouchops/consent-react</h1>

<p>
  <code>@vouchops/consent-react</code> is an edge-first, zero-dependency multilingual consent SDK designed specifically for Indian consumer web apps. Weighing <strong>&lt;15KB gzipped</strong>, it supports <strong>12 official Indian languages</strong> under the 8th Schedule of the Constitution of India.
</p>

<h2>Installation</h2>
<pre><code>pnpm add @vouchops/consent-react
# or
npm install @vouchops/consent-react</code></pre>

<h2>Supported Indian Languages</h2>
<p>
  Section 6(1) of the DPDP Act mandates that every consent notice must be presented in English or any language specified in the Eighth Schedule to the Constitution. The SDK provides native translations for:
</p>

<table>
  <tr><th>Code</th><th>Native Name</th><th>English</th><th>Code</th><th>Native Name</th><th>English</th></tr>
  <tr><td><code>en</code></td><td>English</td><td>English</td><td><code>gu</code></td><td>ગુજરાતી</td><td>Gujarati</td></tr>
  <tr><td><code>hi</code></td><td>हिन्दी</td><td>Hindi</td><td><code>kn</code></td><td>ಕನ್ನಡ</td><td>Kannada</td></tr>
  <tr><td><code>bn</code></td><td>বাংলা</td><td>Bengali</td><td><code>ml</code></td><td>മലയാളം</td><td>Malayalam</td></tr>
  <tr><td><code>ta</code></td><td>தமிழ்</td><td>Tamil</td><td><code>pa</code></td><td>ਪੰਜਾਬੀ</td><td>Punjabi</td></tr>
  <tr><td><code>te</code></td><td>తెలుగు</td><td>Telugu</td><td><code>or</code></td><td>ଓଡ଼ିଆ</td><td>Odia</td></tr>
  <tr><td><code>mr</code></td><td>मराठी</td><td>Marathi</td><td><code>as</code></td><td>অসমীয়া</td><td>Assamese</td></tr>
</table>

<h2>Root Provider Setup (<code>ConsentProvider</code>)</h2>
<p>Wrap your root application component with <code>&lt;ConsentProvider&gt;</code>:</p>

<pre><code>import React from 'react';
import { ConsentProvider, ConsentModal } from '@vouchops/consent-react';

export function App() {
  return (
    &lt;ConsentProvider
      publishableKey="pk_live_your_tenant_key"
      apiUrl="https://api.vouch.dev"
      userId="user_9876543210"        // Raw ID is automatically hashed client-side
      locale="hi"                       // Default to Hindi (or 'en')
      isMinor={false}                  // Set true if user is under 18
    &gt;
      &lt;YourAppComponents /&gt;
      
      {/* Self-rendering accessible modal */}
      &lt;ConsentModal /&gt;
    &lt;/ConsentProvider&gt;
  );
}</code></pre>

<h2>Core Hook: <code>useConsent()</code></h2>
<p>Access full consent status and actions anywhere in your React component hierarchy:</p>

<pre><code>import { useConsent } from '@vouchops/consent-react';

export function NotificationSettings() {
  const {
    hasConsent,
    grantConsent,
    withdrawConsent,
    locale,
    setLocale,
    openModal
  } = useConsent();

  const isMarketingAllowed = hasConsent('marketing_push');

  return (
    &lt;div&gt;
      &lt;label&gt;
        &lt;input
          type="checkbox"
          checked={isMarketingAllowed}
          onChange={(e) =&gt; {
            if (e.target.checked) {
              grantConsent('marketing_push');
            } else {
              withdrawConsent('marketing_push');
            }
          }}
        /&gt;
        Promotional Notifications (WhatsApp / SMS)
      &lt;/label&gt;

      &lt;button onClick={() =&gt; setLocale('ta')}&gt;தமிழ்&lt;/button&gt;
      &lt;button onClick={openModal}&gt;View Privacy Notice&lt;/button&gt;
    &lt;/div&gt;
  );
}</code></pre>

<!-- PAGE BREAK: UI COMPONENTS & VANILLA JS -->
<div class="page-break"></div>

<h2>Pre-Built React Components</h2>

<h3>1. <code>&lt;ConsentGate&gt;</code> (Feature Level Enforcement)</h3>
<p>
  Prevents third-party trackers, pixels, or features from rendering or loading until explicit consent has been granted by the Data Principal:
</p>

<pre><code>import { ConsentGate } from '@vouchops/consent-react';

export function CheckoutPage() {
  return (
    &lt;div&gt;
      &lt;h1&gt;Complete Purchase&lt;/h1&gt;

      {/* Analytics will only initialize if user granted 'telemetry_tracking' */}
      &lt;ConsentGate
        purpose="telemetry_tracking"
        fallback={&lt;p&gt;Analytics paused per DPDP privacy preference.&lt;/p&gt;}
      &gt;
        &lt;MixpanelTracker /&gt;
      &lt;/ConsentGate&gt;
    &lt;/div&gt;
  );
}</code></pre>

<h3>2. <code>&lt;PrivacyCenter&gt;</code> (Self-Service Data Principal Portal)</h3>
<p>
  A complete, turnkey interface complying with <strong>DPDP Sections 11–13</strong>. It provides:
</p>
<ul>
  <li>Itemized consent toggle switches with multilingual explanations.</li>
  <li>Instant one-click consent withdrawal.</li>
  <li><strong>Right to be Forgotten (RTBF)</strong> erasure request submission with 2-step OTP verification.</li>
  <li>Statutory Legal Hold notifications (e.g. GST/PMLA retention notices).</li>
</ul>

<pre><code>import { PrivacyCenter } from '@vouchops/consent-react';

export function UserSettingsPage() {
  return (
    &lt;div className="max-w-4xl mx-auto py-8"&gt;
      &lt;h2&gt;Privacy & DPDP Data Rights&lt;/h2&gt;
      &lt;PrivacyCenter /&gt;
    &lt;/div&gt;
  );
}</code></pre>

<h2>Vanilla JS / Non-React Usage (<code>VouchConsentClient</code>)</h2>
<p>For apps using Vue, Angular, Svelte, or plain HTML/JavaScript:</p>

<pre><code>import { VouchConsentClient } from '@vouchops/consent-react';

const vouch = new VouchConsentClient({
  publishableKey: 'pk_live_your_key',
  apiUrl: 'https://api.vouch.dev',
  userId: 'customer_789',
  locale: 'bn' // Bengali
});

// Fetch active notice
const notice = await vouch.fetchNotice();

// Grant consent for a purpose
await vouch.grantConsent('credit_score_analysis');

// Listen to consent changes
vouch.on('consentChange', ({ purposeId, granted }) =&gt; {
  console.log(`Purpose ${purposeId} is now ${granted ? 'GRANTED' : 'REVOKED'}`);
});

// Trigger RTBF Erasure request
const { dsar_id } = await vouch.requestErasure();
await vouch.verifyErasure(dsar_id, '123456'); // Submit OTP</code></pre>

<!-- PAGE BREAK: RUNTIME GUARD -->
<div class="page-break"></div>

<h1>4. @vouchops/guard</h1>

<p>
  <code>@vouchops/guard</code> is a sub-10ms runtime middleware for Node.js, Express, and Next.js backends. It intercepts API requests and verifies that active, unrevoked consent exists in the cryptographic ledger before allowing sensitive data processing.
</p>

<h2>Installation</h2>
<pre><code>pnpm add @vouchops/guard
# or
npm install @vouchops/guard</code></pre>

<h2>Architecture & Performance</h2>
<p>
  DPDP enforcement must not introduce latency into high-volume payment or authentication paths. Vouch Guard uses a <strong>Tier-0 In-Memory Micro-Cache</strong>:
</p>

<div class="architecture-box">
Incoming Request
      │
      ▼
[Tier-0: MicroCache (Local Memory)]  ────────► HIT  (&lt;0.5ms) ──► Allow Route Next()
      │
      ▼ MISS (or expired TTL)
[Tier-1: Vouch API (AbortController)] ───────► 200 OK (5-15ms) ──► Cache & Next()
      │
      ▼ TIMEOUT / NETWORK FAULT
[FailMode Strategy]
      ├── 'fail-closed': Return 403 Forbidden (FinTech default)
      └── 'fail-open'  : Log warning & allow (non-critical telemetry)
</div>

<h2>Express.js Integration</h2>

<h3>1. Initialize Guard</h3>
<pre><code>import express from 'express';
import { configureVouchGuard, requireConsent } from '@vouchops/guard';

const app = express();
app.use(express.json());

// Configure once at application startup
configureVouchGuard({
  secretKey: 'sk_live_your_secret_key',
  apiUrl: 'https://api.vouch.dev',
  failMode: 'fail-closed',      // Blocks route on missing consent or API failure
  timeoutMs: 200,               // 200ms abort controller timeout
  cacheTtlSeconds: 60           // Local in-memory micro-cache TTL
});</code></pre>

<h3>2. Protect Routes with <code>requireConsent()</code></h3>
<pre><code>// Automatic User ID resolution from req.user, headers, or body
app.post('/api/credit/evaluate',
  requireConsent('credit_bureau_inquiry'),
  async (req, res) =&gt; {
    // Verified! (req.vouchConsent contains audit proof)
    console.log('Consent verified in:', req.vouchConsent.durationMs, 'ms');
    res.json({ status: 'Processing credit score evaluation' });
  }
);

// Route with custom error callback
app.post('/api/marketing/blast',
  requireConsent('promotional_messaging', {
    onConsentDenied: (req, res, purpose) =&gt; {
      res.status(403).json({
        error: 'DPDP_CONSENT_REQUIRED',
        message: 'User has opted out of promotional communications.',
        appeal_url: '/privacy/preferences'
      });
    }
  }),
  (req, res) =&gt; {
    res.json({ sent: true });
  }
);</code></pre>

<!-- PAGE BREAK: GUARD NEXTJS & APIS -->
<div class="page-break"></div>

<h2>Next.js Route Handlers & Edge Middleware</h2>
<p>Use <code>verifyNextConsent</code> in Next.js App Router (<code>app/api/.../route.ts</code>):</p>

<pre><code>import { NextRequest, NextResponse } from 'next/server';
import { verifyNextConsent } from '@vouchops/guard';

const GUARD_CONFIG = {
  secretKey: process.env.VOUCH_SECRET_KEY!,
  failMode: 'fail-closed' as const
};

export async function POST(req: NextRequest) {
  // Verifies x-user-id header against Vouch ledger
  const check = await verifyNextConsent(req, 'third_party_ad_sync', GUARD_CONFIG);

  if (!check.granted) {
    return NextResponse.json(
      {
        error: 'DPDP_CONSENT_REQUIRED',
        statute: 'DPDP_ACT_2023_SEC_6',
        purpose: check.purpose_id
      },
      { status: 403 }
    );
  }

  return NextResponse.json({ success: true, cached: check.cached });
}</code></pre>

<h1>5. Control Plane Endpoints & Ledger Auditing</h1>

<p>
  The Vouch API orchestrates the cryptographic ledger, handles 72-hour breach countdowns, and coordinates DSAR erasure requests.
</p>

<h2>Key REST API Endpoints</h2>

<table>
  <tr>
    <th>Method & Endpoint</th>
    <th>Auth Header</th>
    <th>Function & Compliance Role</th>
  </tr>
  <tr>
    <td><code>GET /v1/notice</code></td>
    <td><code>x-publishable-key</code></td>
    <td>Fetches active multilingual consent notice, purpose definitions, and retention rules.</td>
  </tr>
  <tr>
    <td><code>POST /v1/consent/record</code></td>
    <td><code>x-publishable-key</code></td>
    <td>Appends a new <code>GRANTED</code> or <code>WITHDRAWN</code> event to the cryptographic hash chain.</td>
  </tr>
  <tr>
    <td><code>GET /v1/consent/check</code></td>
    <td><code>x-secret-key</code></td>
    <td>High-speed check used by <code>@vouchops/guard</code> to verify unrevoked consent status.</td>
  </tr>
  <tr>
    <td><code>POST /v1/dsar/erasure</code></td>
    <td><code>x-publishable-key</code></td>
    <td>Initiates Data Principal Right to Erasure (RTBF) workflow and issues OTP token.</td>
  </tr>
  <tr>
    <td><code>POST /v1/dsar/verify</code></td>
    <td><code>x-publishable-key</code></td>
    <td>Verifies OTP and triggers automated deletion webhooks across processors.</td>
  </tr>
  <tr>
    <td><code>GET /v1/ledger/verify</code></td>
    <td><code>x-secret-key</code></td>
    <td>Audits entire cryptographic ledger hash-chain and confirms zero tampering.</td>
  </tr>
  <tr>
    <td><code>POST /v1/breach/trigger</code></td>
    <td><code>x-secret-key</code></td>
    <td>Starts the statutory 72-Hour Breach Countdown Clock and generates CERT-In reports.</td>
  </tr>
</table>

<h2>Cryptographic Ledger Verification Algorithm</h2>
<p>
  Every consent transaction is mathematically tied to the preceding record:
</p>
<pre><code>// Chain validation rule:
Record[N].record_hash === SHA-256(
  Record[N].previous_hash +
  Record[N].tenant_id +
  Record[N].user_id_hash +
  Record[N].purpose_id +
  Record[N].action +
  Record[N].timestamp
)</code></pre>

<!-- PAGE BREAK: CHEAT SHEET -->
<div class="page-break"></div>

<h1>6. Quick Command Cheat Sheet & Troubleshooting</h1>

<h2>CLI Quick Commands</h2>
<table style="font-size: 8pt;">
  <tr><th>Task</th><th>Command</th></tr>
  <tr><td>Basic directory scan</td><td><code>vouch-dpdp scan ./src</code></td></tr>
  <tr><td>Scan & generate SARIF for GitHub</td><td><code>vouch-dpdp scan . --sarif vouch-report.sarif</code></td></tr>
  <tr><td>Generate declarative RoPA YAML</td><td><code>vouch-dpdp manifest . -o dpdp-manifest.yaml --app-name "App"</code></td></tr>
  <tr><td>Strict CI quality gate</td><td><code>vouch-dpdp scan . --strict --fail-on-critical</code></td></tr>
  <tr><td>Start MCP server for Cursor / Claude</td><td><code>vouch-dpdp mcp</code></td></tr>
</table>

<h2>Common Error Codes & Resolutions</h2>
<table>
  <tr><th>Error Code</th><th>Root Cause</th><th>Recommended Action</th></tr>
  <tr>
    <td><code>DPDP_CONSENT_REQUIRED (403)</code></td>
    <td>User has not granted or has withdrawn consent for this specific purpose.</td>
    <td>Direct user to <code>&lt;ConsentModal&gt;</code> or <code>&lt;PrivacyCenter&gt;</code> to grant consent.</td>
  </tr>
  <tr>
    <td><code>IDENTITY_REQUIRED (401)</code></td>
    <td><code>@vouchops/guard</code> could not resolve <code>userId</code> from request.</td>
    <td>Provide <code>x-user-id</code> header or configure custom <code>extractUserId</code> in guard options.</td>
  </tr>
  <tr>
    <td><code>LEGAL_HOLD_APPLIED (200)</code></td>
    <td>Erasure requested, but record subject to statutory retention (GST, PMLA).</td>
    <td>Display legal hold notice explaining core invoices are preserved per statutory mandate.</td>
  </tr>
  <tr>
    <td><code>ERR_PNPM_FAILED_TO_PUBLISH (404)</code></td>
    <td>NPM organization scope does not exist or token lacks org permission.</td>
    <td>Ensure <code>vouchops</code> org exists on npm and use an Automation token.</td>
  </tr>
</table>

<h2>DPDP Readiness Score Calculation</h2>
<div class="architecture-box">
Readiness Score = 100 - (CRITICAL_COUNT × 25) - (HIGH_COUNT × 10) - (MEDIUM_COUNT × 3)
  • Score ≥ 85: LOW RISK (Ready for DPDP enforcement)
  • Score 60-84: MEDIUM RISK (Remediate PII schemas & unmasked logs)
  • Score &lt; 60: CRITICAL RISK (Violates Section 8/9; high penalty liability)
</div>

<div style="margin-top: 30pt; padding: 14pt; border: 1px solid #cbd5e1; border-radius: 8px; background: #f8fafc; text-align: center;">
  <strong style="color: #0f172a; font-size: 11pt;">Vouch (@vouchops) DPDP Compliance Platform</strong><br>
  <span style="color: #64748b; font-size: 8.5pt;">
    Open Source Core • Published on npm under MIT License • Maintained by Vouchops Engineering<br>
    Documentation Version 0.1.0 • Updated November 2026
  </span>
</div>

</body>
</html>
"""

def generate_pdf():
    docs_dir = "/Users/angshurpitaganguly/Desktop/Vouch/docs"
    os.makedirs(docs_dir, exist_ok=True)
    
    html_path = os.path.join(docs_dir, "VOUCH-DPDP-USER-MANUAL.html")
    pdf_path = "/Users/angshurpitaganguly/Desktop/Vouch/VOUCH-DPDP-USER-MANUAL.pdf"
    
    print(f"Writing HTML source to {html_path}...")
    with open(html_path, "w", encoding="utf-8") as f:
        f.write(HTML_CONTENT)
        
    chrome_path = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    if not os.path.exists(chrome_path):
        print(f"Error: Chrome not found at {chrome_path}", file=sys.stderr)
        sys.exit(1)
        
    cmd = [
        chrome_path,
        "--headless",
        "--disable-gpu",
        f"--print-to-pdf={pdf_path}",
        "--no-pdf-header-footer",
        html_path
    ]
    
    print(f"Generating PDF using headless Chrome...")
    result = subprocess.run(cmd, capture_output=True, text=True)
    
    if os.path.exists(pdf_path) and os.path.getsize(pdf_path) > 0:
        size_kb = os.path.getsize(pdf_path) / 1024
        print(f"SUCCESS: PDF generated at: {pdf_path} ({size_kb:.1f} KB)")
    else:
        print(f"Failed to generate PDF. Error output:\n{result.stderr}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    generate_pdf()
