'use client';

import React, { useState, useEffect } from 'react';
import { StatCard } from '../components/StatCard';
import { useTheme } from '../components/ThemeContext';
import { vouchApi } from '../api/client';
import {
  ShieldCheckIcon,
  ScaleLegalIcon,
  TrendingUpIcon,
  LightningFastIcon,
  FileTextIcon,
  ArrowRightIcon
} from '../components/Icons';

export const OverviewView: React.FC<{ onNavigate: (tab: string) => void }> = ({ onNavigate }) => {
  const { colors, theme } = useTheme();
  const [recordCount, setRecordCount] = useState<number>(0);

  useEffect(() => {
    vouchApi.getLedgerRecords().then(data => {
      if (data && data.records) {
        setRecordCount(data.records.length);
      }
    });
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Banner Alert */}
      <div
        style={{
          background: theme === 'dark'
            ? 'linear-gradient(90deg, rgba(14, 165, 233, 0.15) 0%, rgba(99, 102, 241, 0.15) 100%)'
            : 'linear-gradient(90deg, rgba(2, 132, 199, 0.08) 0%, rgba(99, 102, 241, 0.08) 100%)',
          border: `1px solid ${colors.badgeBorder}`,
          borderRadius: '16px',
          padding: '20px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
          boxShadow: colors.cardShadow
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              backgroundColor: colors.accentBg,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: colors.accent,
              flexShrink: 0
            }}
          >
            <ShieldCheckIcon size={22} color={colors.accent} />
          </div>
          <div>
            <strong style={{ fontSize: '15px', color: colors.textPrimary, fontWeight: 700 }}>
              Zero-PII DPDP Control Plane Active (May 13, 2027 Enforcement Ready)
            </strong>
            <p style={{ margin: '4px 0 0', fontSize: '12px', color: colors.textSecondary, lineHeight: 1.4 }}>
              All user identifiers are HMAC-SHA256 transformed on ingestion. Servers store zero raw names, phone numbers, or emails.
            </p>
          </div>
        </div>

        <button
          onClick={() => onNavigate('breach')}
          style={{
            backgroundColor: colors.accent,
            color: '#ffffff',
            border: 'none',
            padding: '9px 18px',
            borderRadius: '10px',
            fontSize: '12px',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            boxShadow: `0 4px 14px ${colors.accentGlow}`,
            transition: 'all 0.2s ease',
            flexShrink: 0
          }}
        >
          <span>View Incident Room</span>
          <ArrowRightIcon size={14} color="#ffffff" />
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
          icon={<ScaleLegalIcon size={20} />}
        />

        <StatCard
          title="DPDP Readiness Score"
          value="100 / 100"
          badge="Audit Ready"
          badgeColor="green"
          subtitle="Shift-left discovery + edge consent SDK fully integrated"
          icon={<TrendingUpIcon size={20} />}
        />

        <StatCard
          title="Active Consent Ledger Records"
          value={recordCount > 0 ? recordCount.toLocaleString() : 'Zero-PII Armed'}
          badge="Sub-10ms Hot Cache"
          badgeColor="blue"
          subtitle="Cryptographically hash-chained in Mumbai (ap-south-1)"
          icon={<LightningFastIcon size={20} />}
          actionText="Inspect Ledger"
          onAction={() => onNavigate('ledger')}
        />

        <StatCard
          title="RTBF Erasures Certified"
          value="Enforced"
          badge="100% Legal Holds Honored"
          badgeColor="yellow"
          subtitle="Tax & KYC statutory retentions certified under Sec 12"
          icon={<FileTextIcon size={20} />}
          actionText="View Certificates"
          onAction={() => onNavigate('rtbf')}
        />
      </div>

      {/* Statutory Section Matrix & Shift-Left RoPA */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
        {/* Section Matrix */}
        <div
          style={{
            backgroundColor: colors.cardBg,
            backdropFilter: 'blur(20px) saturate(180%)',
            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
            border: `1px solid ${colors.cardBorder}`,
            borderRadius: '16px',
            padding: '24px',
            boxShadow: colors.cardShadow
          }}
        >
          <h3 style={{ margin: '0 0 16px 0', fontSize: '15px', color: colors.textPrimary, fontWeight: 700 }}>
            Statutory Liability Breakdown (DPDP Act, 2023)
          </h3>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${colors.cardBorder}`, textAlign: 'left', color: colors.textSecondary }}>
                  <th style={{ padding: '10px 12px' }}>Statute</th>
                  <th style={{ padding: '10px 12px' }}>Obligation Area</th>
                  <th style={{ padding: '10px 12px' }}>Penalty Ceiling</th>
                  <th style={{ padding: '10px 12px' }}>Vouch Shield</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: `1px solid ${colors.cardBorder}` }}>
                  <td style={{ padding: '12px', fontWeight: 700, color: colors.accent }}>Sec 8(5)</td>
                  <td style={{ padding: '12px', color: colors.textPrimary }}>Reasonable Security Safeguards & 1-Year Audit Logs</td>
                  <td style={{ padding: '12px', color: '#ef4444', fontWeight: 700 }}>₹250 Crores</td>
                  <td style={{ padding: '12px', color: '#22c55e', fontWeight: 600 }}>Zero-PII HMAC Hashing</td>
                </tr>
                <tr style={{ borderBottom: `1px solid ${colors.cardBorder}` }}>
                  <td style={{ padding: '12px', fontWeight: 700, color: colors.accent }}>Sec 8(6)</td>
                  <td style={{ padding: '12px', color: colors.textPrimary }}>72-Hour DPBI Breach Notification</td>
                  <td style={{ padding: '12px', color: '#ef4444', fontWeight: 700 }}>₹200 Crores</td>
                  <td style={{ padding: '12px', color: '#22c55e', fontWeight: 600 }}>Live 72h Countdown & Alerts</td>
                </tr>
                <tr style={{ borderBottom: `1px solid ${colors.cardBorder}` }}>
                  <td style={{ padding: '12px', fontWeight: 700, color: colors.accent }}>Sec 9</td>
                  <td style={{ padding: '12px', color: colors.textPrimary }}>Verifiable Parental Consent for Minors</td>
                  <td style={{ padding: '12px', color: '#ef4444', fontWeight: 700 }}>₹200 Crores</td>
                  <td style={{ padding: '12px', color: '#22c55e', fontWeight: 600 }}>is_minor + guardian_ref_hash</td>
                </tr>
                <tr style={{ borderBottom: `1px solid ${colors.cardBorder}` }}>
                  <td style={{ padding: '12px', fontWeight: 700, color: colors.accent }}>Sec 4–7</td>
                  <td style={{ padding: '12px', color: colors.textPrimary }}>Itemized Multilingual Notice & 1-Click Withdrawal</td>
                  <td style={{ padding: '12px', color: '#ef4444', fontWeight: 700 }}>₹50 Crores</td>
                  <td style={{ padding: '12px', color: '#22c55e', fontWeight: 600 }}>12 Indian Languages SDK</td>
                </tr>
                <tr>
                  <td style={{ padding: '12px', fontWeight: 700, color: colors.accent }}>Sec 11–14</td>
                  <td style={{ padding: '12px', color: colors.textPrimary }}>Right to be Forgotten (RTBF) & Grievance</td>
                  <td style={{ padding: '12px', color: '#ef4444', fontWeight: 700 }}>₹50 Crores</td>
                  <td style={{ padding: '12px', color: '#22c55e', fontWeight: 600 }}>Signed RTBF Fan-Out Webhooks</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* RoPA Manifest Quick Card */}
        <div
          style={{
            backgroundColor: colors.cardBg,
            backdropFilter: 'blur(20px) saturate(180%)',
            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
            border: `1px solid ${colors.cardBorder}`,
            borderRadius: '16px',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: colors.cardShadow
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <FileTextIcon size={18} color={colors.accent} />
              <h3 style={{ margin: 0, fontSize: '15px', color: colors.textPrimary, fontWeight: 700 }}>
                Declarative RoPA Manifest
              </h3>
            </div>
            <p style={{ fontSize: '12px', color: colors.textSecondary, margin: '0 0 14px' }}>
              Generated via <code>npx @vouchops/cli@latest scan .</code>
            </p>

            <div
              style={{
                backgroundColor: colors.codeBg,
                border: `1px solid ${colors.codeBorder}`,
                padding: '14px',
                borderRadius: '10px',
                fontSize: '11px',
                fontFamily: 'monospace',
                lineHeight: 1.6
              }}
            >
              <div style={{ color: colors.accent, fontWeight: 600 }}>apiVersion: vouch.dpdp.io/v1alpha1</div>
              <div style={{ color: colors.textSecondary }}>kind: DPDPProcessingManifest</div>
              <div style={{ color: '#818cf8' }}>residency: ap-south-1 (Mumbai)</div>
              <div style={{ color: '#10b981' }}>purposes_mapped: 8 itemized</div>
              <div style={{ color: '#f59e0b' }}>processors_disclosed: 3 vendors</div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('consent')}
            style={{
              marginTop: '18px',
              backgroundColor: colors.cardBg,
              color: colors.accent,
              border: `1px solid ${colors.cardBorder}`,
              padding: '10px',
              borderRadius: '8px',
              fontSize: '12px',
              cursor: 'pointer',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              transition: 'all 0.15s ease'
            }}
          >
            <span>Configure Purposes & Notices</span>
            <ArrowRightIcon size={14} color={colors.accent} />
          </button>
        </div>
      </div>
    </div>
  );
};
