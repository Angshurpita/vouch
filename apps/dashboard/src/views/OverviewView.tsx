import React from 'react';
import { StatCard } from '../components/StatCard';

export const OverviewView: React.FC<{ onNavigate: (tab: string) => void }> = ({ onNavigate }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Banner Alert */}
      <div
        style={{
          background: 'linear-gradient(90deg, rgba(14, 165, 233, 0.15) 0%, rgba(99, 102, 241, 0.15) 100%)',
          border: '1px solid rgba(56, 189, 248, 0.3)',
          borderRadius: '14px',
          padding: '18px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '18px' }}>🛡️</span>
            <strong style={{ fontSize: '15px', color: '#f8fafc' }}>
              Zero-PII DPDP Control Plane Active (May 13, 2027 Enforcement Ready)
            </strong>
          </div>
          <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#94a3b8' }}>
            All user identifiers are HMAC-SHA256 transformed on ingestion. Servers store zero raw names, phones, or emails.
          </p>
        </div>

        <button
          onClick={() => onNavigate('breach')}
          style={{
            backgroundColor: '#0284c7',
            color: '#ffffff',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          View Incident Room →
        </button>
      </div>

      {/* 4 Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
        <StatCard
          title="Max Statutory Penalty Shield"
          value="₹250 Cr"
          badge="Protected"
          badgeColor="green"
          subtitle="Highest applicable ceiling under DPDP Act 2023 Schedule"
          icon="⚖️"
        />

        <StatCard
          title="DPDP Readiness Score"
          value="96 / 100"
          badge="Audit Ready"
          badgeColor="green"
          subtitle="Shift-left discovery + edge consent SDK fully integrated"
          icon="📈"
        />

        <StatCard
          title="Active Consent Ledger Records"
          value="14,820"
          badge="Sub-10ms Hot Cache"
          badgeColor="blue"
          subtitle="99.4% cache hit rate via Mumbai Upstash Redis"
          icon="⚡"
          actionText="Inspect Ledger"
          onAction={() => onNavigate('ledger')}
        />

        <StatCard
          title="RTBF Erasures Certified"
          value="128"
          badge="100% Legal Holds Honored"
          badgeColor="yellow"
          subtitle="All tax & KYC statutory retentions certified"
          icon="📜"
          actionText="View Certificates"
          onAction={() => onNavigate('rtbf')}
        />
      </div>

      {/* Statutory Section Matrix & Shift-Left RoPA */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
        {/* Section Matrix */}
        <div
          style={{
            backgroundColor: 'rgba(30, 41, 59, 0.6)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '14px',
            padding: '20px'
          }}
        >
          <h3 style={{ margin: '0 0 16px 0', fontSize: '15px', color: '#f8fafc', fontWeight: 600 }}>
            Statutory Liability Breakdown (DPDP Act, 2023)
          </h3>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)', textAlign: 'left', color: '#94a3b8' }}>
                  <th style={{ padding: '8px 12px' }}>Statute</th>
                  <th style={{ padding: '8px 12px' }}>Obligation Area</th>
                  <th style={{ padding: '8px 12px' }}>Penalty Ceiling</th>
                  <th style={{ padding: '8px 12px' }}>Vouch Shield</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <td style={{ padding: '10px 12px', fontWeight: 600, color: '#38bdf8' }}>Sec 8(5)</td>
                  <td style={{ padding: '10px 12px' }}>Reasonable Security Safeguards & 1-Year Audit Logs</td>
                  <td style={{ padding: '10px 12px', color: '#f87171', fontWeight: 600 }}>₹250 Crores</td>
                  <td style={{ padding: '10px 12px', color: '#4ade80' }}>Zero-PII HMAC Hashing</td>
                </tr>
                <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <td style={{ padding: '10px 12px', fontWeight: 600, color: '#38bdf8' }}>Sec 8(6)</td>
                  <td style={{ padding: '10px 12px' }}>72-Hour DPBI Breach Notification</td>
                  <td style={{ padding: '10px 12px', color: '#f87171', fontWeight: 600 }}>₹200 Crores</td>
                  <td style={{ padding: '10px 12px', color: '#4ade80' }}>Live 72h Countdown & Alerts</td>
                </tr>
                <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <td style={{ padding: '10px 12px', fontWeight: 600, color: '#38bdf8' }}>Sec 9</td>
                  <td style={{ padding: '10px 12px' }}>Verifiable Parental Consent for Minors</td>
                  <td style={{ padding: '10px 12px', color: '#f87171', fontWeight: 600 }}>₹200 Crores</td>
                  <td style={{ padding: '10px 12px', color: '#4ade80' }}>is_minor + guardian_ref_hash</td>
                </tr>
                <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <td style={{ padding: '10px 12px', fontWeight: 600, color: '#38bdf8' }}>Sec 4–7</td>
                  <td style={{ padding: '10px 12px' }}>Itemized Multilingual Notice & 1-Click Withdrawal</td>
                  <td style={{ padding: '10px 12px', color: '#f87171', fontWeight: 600 }}>₹50 Crores</td>
                  <td style={{ padding: '10px 12px', color: '#4ade80' }}>12 Indian Languages SDK</td>
                </tr>
                <tr>
                  <td style={{ padding: '10px 12px', fontWeight: 600, color: '#38bdf8' }}>Sec 11–14</td>
                  <td style={{ padding: '10px 12px' }}>Right to be Forgotten (RTBF) & Grievance</td>
                  <td style={{ padding: '10px 12px', color: '#f87171', fontWeight: 600 }}>₹50 Crores</td>
                  <td style={{ padding: '10px 12px', color: '#4ade80' }}>Signed RTBF Fan-Out Webhooks</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* RoPA Manifest Quick Card */}
        <div
          style={{
            backgroundColor: 'rgba(30, 41, 59, 0.6)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '14px',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span>📋</span>
              <h3 style={{ margin: 0, fontSize: '15px', color: '#f8fafc', fontWeight: 600 }}>
                Declarative RoPA Manifest
              </h3>
            </div>
            <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 12px' }}>
              Generated via <code>npx vouch-dpdp scan</code>
            </p>

            <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '8px', fontSize: '11px', fontFamily: 'monospace' }}>
              <div style={{ color: '#38bdf8' }}>apiVersion: vouch.dpdp.io/v1alpha1</div>
              <div style={{ color: '#94a3b8' }}>kind: DPDPProcessingManifest</div>
              <div style={{ color: '#a5b4fc' }}>residency: ap-south-1 (Mumbai)</div>
              <div style={{ color: '#4ade80' }}>purposes_mapped: 8 itemized</div>
              <div style={{ color: '#facc15' }}>processors_disclosed: 3 vendors</div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('consent')}
            style={{
              marginTop: '16px',
              backgroundColor: '#1e293b',
              color: '#38bdf8',
              border: '1px solid #334155',
              padding: '8px',
              borderRadius: '6px',
              fontSize: '12px',
              cursor: 'pointer',
              fontWeight: 600
            }}
          >
            Configure Purposes & Notices →
          </button>
        </div>
      </div>
    </div>
  );
};
