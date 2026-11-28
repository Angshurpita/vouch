import React from 'react';
import { FileTextIcon } from '../components/Icons';

export const RtbfView: React.FC = () => {
  const steps = [
    { title: '1. REQUESTED', status: 'completed', desc: 'Triggered from <PrivacyCenter/>' },
    { title: '2. OTP_VERIFIED', status: 'completed', desc: 'Principal identity verified' },
    { title: '3. DISPATCHING_WEBHOOKS', status: 'completed', desc: 'Signed HMAC fan-out' },
    { title: '4. LEGAL_HOLD_CHECK', status: 'active', desc: 'CGST 8-year statutory hold' },
    { title: '5. CERTIFIED', status: 'completed', desc: 'Cryptographic PDF issued' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* State Machine Visualizer */}
      <div
        style={{
          backgroundColor: 'rgba(30, 41, 59, 0.6)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '14px',
          padding: '24px'
        }}
      >
        <h3 style={{ margin: '0 0 16px', fontSize: '15px', color: '#f8fafc', fontWeight: 600 }}>
          Declarative RTBF State Machine Pipeline
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
          {steps.map(s => (
            <div
              key={s.title}
              style={{
                backgroundColor: s.status === 'active' ? 'rgba(234, 179, 8, 0.15)' : 'rgba(15, 23, 42, 0.6)',
                border: s.status === 'active' ? '1px solid #facc15' : '1px solid #334155',
                borderRadius: '8px',
                padding: '12px'
              }}
            >
              <div style={{ fontSize: '11px', fontWeight: 700, color: s.status === 'active' ? '#facc15' : '#38bdf8' }}>
                {s.title}
              </div>
              <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>{s.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Legal Holds Table */}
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
            <h3 style={{ margin: 0, fontSize: '15px', color: '#f8fafc', fontWeight: 600 }}>
              Active Statutory Legal Holds (Section 12 Exemptions)
            </h3>
            <span style={{ fontSize: '11px', color: '#64748b' }}>
              Statutory retentions mandated by Indian law override full erasure while non-exempt fields are scrubbed.
            </span>
          </div>

          <span
            style={{
              backgroundColor: 'rgba(34, 197, 94, 0.15)',
              color: '#4ade80',
              border: '1px solid rgba(34, 197, 94, 0.3)',
              padding: '4px 10px',
              borderRadius: '6px',
              fontSize: '11px',
              fontWeight: 600
            }}
          >
            Audit Defense Ready
          </span>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)', textAlign: 'left', color: '#94a3b8' }}>
              <th style={{ padding: '10px 12px' }}>User ID Hash (Zero-PII)</th>
              <th style={{ padding: '10px 12px' }}>Statute</th>
              <th style={{ padding: '10px 12px' }}>Mandate Reference</th>
              <th style={{ padding: '10px 12px' }}>Anonymized Fields</th>
              <th style={{ padding: '10px 12px' }}>Expires At</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
              <td style={{ padding: '12px', fontFamily: 'monospace', color: '#38bdf8' }}>e3b0c44298fc1c14...</td>
              <td style={{ padding: '12px', color: '#facc15', fontWeight: 600 }}>GST_ACT_8YR</td>
              <td style={{ padding: '12px', color: '#cbd5e1' }}>Central GST Act 2017, Sec 36 (Tax Invoices)</td>
              <td style={{ padding: '12px', color: '#94a3b8' }}>name, phone, ip_address</td>
              <td style={{ padding: '12px', color: '#94a3b8' }}>2034-11-23</td>
            </tr>
            <tr>
              <td style={{ padding: '12px', fontFamily: 'monospace', color: '#38bdf8' }}>7c9f80a42b109e23...</td>
              <td style={{ padding: '12px', color: '#facc15', fontWeight: 600 }}>PMLA_KYC_5YR</td>
              <td style={{ padding: '12px', color: '#cbd5e1' }}>Prevention of Money Laundering Act, 2002</td>
              <td style={{ padding: '12px', color: '#94a3b8' }}>device_id, location, session</td>
              <td style={{ padding: '12px', color: '#94a3b8' }}>2031-11-23</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Certificate of Erasure Viewer */}
      <div
        style={{
          backgroundColor: '#0f172a',
          border: '1px solid #1e293b',
          borderRadius: '14px',
          padding: '24px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileTextIcon size={16} color="#4ade80" />
              <h4 style={{ margin: 0, fontSize: '15px', color: '#4ade80' }}>
                Certified Proof of Erasure (Certificate ID: VOUCH-RTBF-20261123-9F2A)
              </h4>
            </div>
            <span style={{ fontSize: '11px', color: '#64748b' }}>
              Cryptographically signed with SHA-256 seal & archived in Mumbai (ap-south-1)
            </span>
          </div>

          <button
            onClick={() => alert('Certificate downloaded as tamper-proof PDF.')}
            style={{
              backgroundColor: '#1e293b',
              color: '#38bdf8',
              border: '1px solid #38bdf8',
              padding: '6px 14px',
              borderRadius: '6px',
              fontSize: '12px',
              cursor: 'pointer',
              fontWeight: 600
            }}
          >
            Download PDF Proof
          </button>
        </div>

        <div style={{ backgroundColor: '#1e293b', padding: '14px', borderRadius: '8px', fontSize: '11px', fontFamily: 'monospace', color: '#cbd5e1' }}>
          <div>Data Principal Hash: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855</div>
          <div>Cryptographic Seal: 9823f0a1c94b2981ef4091ab738e4110398bbac0124890ef981240192837bc9a</div>
          <div>Statutory Status: CERTIFIED_WITH_STATUTORY_LEGAL_HOLD (CGST Sec 36)</div>
        </div>
      </div>
    </div>
  );
};
