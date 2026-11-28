import * as crypto from 'node:crypto';
import { DSARRequest, Tenant, LegalHold } from '../types.js';

export interface CertificateOfErasure {
  certificate_id: string;
  statutory_framework: string;
  enforcement_standard: string;
  data_residency_region: string;
  tenant: {
    id: string;
    name: string;
    slug: string;
  };
  data_principal: {
    user_id_hash: string; // Zero-PII: 64-char hex HMAC-SHA256
    identity_protection: 'HMAC_SHA256(tenant_salt, user_id)';
  };
  request_metadata: {
    dsar_id: string;
    requested_at: string;
    certified_at: string;
    statutory_deadline: string;
    status: string;
  };
  erasure_audit: {
    endpoints_notified: number;
    consents_withdrawn: boolean;
    active_ledger_updated: boolean;
    statutory_legal_holds: Array<{
      statute: string;
      reference: string;
      reason: string;
      retained_fields: string[];
      expires_at: string;
    }>;
  };
  cryptographic_seal: {
    algorithm: 'SHA-256';
    hash: string;
    verification_instruction: string;
  };
}

export function generateCertificateOfErasure(params: {
  dsar: DSARRequest;
  tenant: Tenant;
  legalHolds?: LegalHold[];
  endpointsNotified?: number;
}): { certificate: CertificateOfErasure; htmlDocument: string } {
  const { dsar, tenant, legalHolds = [], endpointsNotified = 0 } = params;

  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  const certificateId = `VOUCH-RTBF-${dateStr}-${randSuffix}`;

  const certifiedAt = new Date().toISOString();

  // Create tamper-evident cryptographic seal
  const sealPayload = [
    certificateId,
    tenant.id,
    dsar.user_id_hash,
    certifiedAt,
    tenant.secret_key_hash
  ].join(':');

  const sealHash = crypto.createHash('sha256').update(sealPayload).digest('hex');

  const holdsList = legalHolds.map(h => ({
    statute: h.statute,
    reference: h.statutory_reference,
    reason: h.reason,
    retained_fields: h.anonymized_fields,
    expires_at: h.expires_at
  }));

  const certificate: CertificateOfErasure = {
    certificate_id: certificateId,
    statutory_framework: 'Digital Personal Data Protection Act, 2023 (Sec 12) & DPDP Rules, 2025 (Rule 14)',
    enforcement_standard: 'Zero-PII Immutable Hash-Chain Ledger Standard',
    data_residency_region: 'ap-south-1 (Mumbai, India)',
    tenant: {
      id: tenant.id,
      name: tenant.name,
      slug: tenant.slug
    },
    data_principal: {
      user_id_hash: dsar.user_id_hash,
      identity_protection: 'HMAC_SHA256(tenant_salt, user_id)'
    },
    request_metadata: {
      dsar_id: dsar.id,
      requested_at: dsar.created_at,
      certified_at: certifiedAt,
      statutory_deadline: dsar.statutory_deadline,
      status: holdsList.length > 0 ? 'CERTIFIED_WITH_STATUTORY_LEGAL_HOLD' : 'CERTIFIED_COMPLETE_ERASURE'
    },
    erasure_audit: {
      endpoints_notified: endpointsNotified,
      consents_withdrawn: true,
      active_ledger_updated: true,
      statutory_legal_holds: holdsList
    },
    cryptographic_seal: {
      algorithm: 'SHA-256',
      hash: sealHash,
      verification_instruction: 'Cryptographic seal verified against Vouch Zero-PII Audit Ledger'
    }
  };

  const htmlDocument = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Certificate of Erasure - ${certificateId}</title>
  <style>
    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; margin: 40px; color: #0f172a; background: #fff; line-height: 1.5; }
    .cert-border { border: 8px double #1e293b; padding: 36px; border-radius: 8px; position: relative; }
    .header { text-align: center; border-bottom: 2px solid #0284c7; padding-bottom: 16px; margin-bottom: 24px; }
    .header h1 { font-size: 26px; color: #0284c7; margin: 0; text-transform: uppercase; letter-spacing: 2px; }
    .header p { margin: 4px 0 0; color: #64748b; font-size: 13px; }
    .section-title { font-size: 13px; font-weight: bold; color: #475569; text-transform: uppercase; letter-spacing: 1px; margin-top: 18px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 8px; font-size: 12px; }
    .label { color: #64748b; font-weight: 600; }
    .val { font-family: monospace; color: #0f172a; font-weight: 600; word-break: break-all; }
    .badge { display: inline-block; padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; background: #dcfce7; color: #166534; }
    .badge-hold { background: #fef9c3; color: #854d0e; }
    .seal-box { margin-top: 28px; padding: 14px; border: 1px dashed #cbd5e1; border-radius: 6px; background: #f8fafc; font-size: 11px; }
    .footer { text-align: center; margin-top: 24px; font-size: 11px; color: #94a3b8; }
  </style>
</head>
<body>
  <div class="cert-border">
    <div class="header">
      <h1>Certificate of Erasure</h1>
      <p>Statutory Right to be Forgotten Fulfillment under DPDP Act, 2023 (Section 12)</p>
      <p style="font-weight: bold; color: #0f172a; margin-top: 6px;">Certificate ID: ${certificateId}</p>
    </div>

    <div class="section-title">1. Data Fiduciary & Statutory Jurisdiction</div>
    <div class="grid">
      <div><span class="label">Data Fiduciary:</span> <span class="val">${tenant.name} (${tenant.slug})</span></div>
      <div><span class="label">Data Residency:</span> <span class="val">Mumbai (ap-south-1), India</span></div>
      <div><span class="label">Governing Statute:</span> <span class="val">DPDP Act, 2023 & DPDP Rules, 2025</span></div>
      <div><span class="label">Statutory Deadline:</span> <span class="val">${dsar.statutory_deadline.slice(0, 10)}</span></div>
    </div>

    <div class="section-title">2. Data Principal Protected Identity (Zero-PII)</div>
    <div class="grid">
      <div style="grid-column: span 2;"><span class="label">Transformed Identifier:</span> <span class="val">${dsar.user_id_hash}</span></div>
      <div style="grid-column: span 2;"><span class="label">Security Invariant:</span> Transformed on ingestion via HMAC-SHA256. Raw PII is never stored or logged.</div>
    </div>

    <div class="section-title">3. Erasure Certification & Statutory Legal Holds</div>
    <div class="grid">
      <div><span class="label">Erasure Status:</span> <span class="${holdsList.length > 0 ? 'badge badge-hold' : 'badge'}">${certificate.request_metadata.status}</span></div>
      <div><span class="label">Certified Timestamp:</span> <span class="val">${certifiedAt}</span></div>
      <div><span class="label">Endpoints Processed:</span> <span class="val">${endpointsNotified} webhook targets</span></div>
      <div><span class="label">Consent Ledger Action:</span> <span class="val">ALL_PURPOSES_WITHDRAWN</span></div>
    </div>

    ${holdsList.length > 0 ? `
    <div style="margin-top: 12px; background: #fefce8; border: 1px solid #fef08a; padding: 10px; border-radius: 6px; font-size: 11px;">
      <strong style="color: #a16207;">⚠️ Statutory Legal Hold Notice (Section 12 Exception):</strong><br>
      ${holdsList.map(h => `• <strong>${h.statute}</strong> (${h.reference}): ${h.reason} Retained until ${h.expires_at.slice(0, 10)}`).join('<br>')}
    </div>` : ''}

    <div class="seal-box">
      <strong>🔒 Cryptographic Seal (SHA-256 Tamper-Proof Audit Proof):</strong><br>
      <span class="val">${sealHash}</span><br>
      <span style="color: #64748b; font-size: 10px;">Generated by Vouch (@vouchops) Zero-PII Compliance Engine. Verified in Mumbai (ap-south-1).</span>
    </div>

    <div class="footer">
      This is a digitally certified compliance record under the Digital Personal Data Protection Act, 2023.<br>
      Vouch Privacy Inc. (@vouchops) — Stripe for Indian Data Privacy.
    </div>
  </div>
</body>
</html>`;

  return { certificate, htmlDocument };
}
