'use client';

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { OverviewView } from './views/OverviewView';
import { BreachRoomView } from './views/BreachRoomView';
import { ConsentNoticesView } from './views/ConsentNoticesView';
import { RtbfView } from './views/RtbfView';
import { LedgerView } from './views/LedgerView';
import { vouchApi, ApiHealthResponse } from './api/client';
import { useTheme } from './components/ThemeContext';
import { StatusDotIcon } from './components/Icons';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [apiStatus, setApiStatus] = useState<ApiHealthResponse | null>(null);
  const { colors, theme } = useTheme();

  useEffect(() => {
    vouchApi.checkHealth().then(status => setApiStatus(status));
  }, []);

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: colors.bg,
        color: colors.textPrimary,
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        transition: 'background-color 0.25s ease, color 0.25s ease'
      }}
    >
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Live API / Fallback Connection Status Banner */}
      <div style={{ maxWidth: '1440px', margin: '0 auto', padding: '16px 24px 0' }}>
        {apiStatus && apiStatus.connected ? (
          <div
            style={{
              backgroundColor: theme === 'dark' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.08)',
              border: `1px solid ${theme === 'dark' ? 'rgba(34, 197, 94, 0.3)' : 'rgba(34, 197, 94, 0.25)'}`,
              borderRadius: '10px',
              padding: '10px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '12px',
              color: theme === 'dark' ? '#4ade80' : '#15803d'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <StatusDotIcon status="green" size={8} />
              <span>
                <strong>Live Connected:</strong> Vouch Control Plane API & Supabase PostgreSQL ({apiStatus.residency || 'ap-northeast-1 / ap-south-1'})
              </span>
            </div>
            <span style={{ color: theme === 'dark' ? '#86efac' : '#16a34a', fontSize: '11px', fontWeight: 600 }}>
              Statutory Deadline: May 13, 2027 Enforcement
            </span>
          </div>
        ) : (
          <div
            style={{
              backgroundColor: theme === 'dark' ? 'rgba(234, 179, 8, 0.1)' : 'rgba(234, 179, 8, 0.08)',
              border: `1px solid ${theme === 'dark' ? 'rgba(234, 179, 8, 0.3)' : 'rgba(234, 179, 8, 0.25)'}`,
              borderRadius: '10px',
              padding: '10px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '12px',
              color: theme === 'dark' ? '#facc15' : '#a16207'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <StatusDotIcon status="amber" size={8} />
              <span>
                <strong>Zero-PII Mode:</strong> API in disconnected state. Operating with local cryptographic verification and hot cache.
              </span>
            </div>
            <span style={{ color: theme === 'dark' ? '#fde047' : '#b45309', fontSize: '11px', fontWeight: 600 }}>
              Start backend: <code>pnpm --filter @vouchops/api start</code>
            </span>
          </div>
        )}
      </div>

      <main style={{ maxWidth: '1440px', margin: '0 auto', padding: '24px' }}>
        {activeTab === 'overview' && <OverviewView onNavigate={setActiveTab} />}
        {activeTab === 'breach' && <BreachRoomView />}
        {activeTab === 'consent' && <ConsentNoticesView />}
        {activeTab === 'rtbf' && <RtbfView />}
        {activeTab === 'ledger' && <LedgerView />}
      </main>

      {/* Footer */}
      <footer
        style={{
          borderTop: `1px solid ${colors.cardBorder}`,
          padding: '24px',
          textAlign: 'center',
          fontSize: '12px',
          color: colors.textMuted,
          marginTop: '40px'
        }}
      >
        Vouch (@vouchops) — Zero-PII DPDP Compliance & Consent-Ops Engine for Indian Startups.
        Locked to Mumbai (ap-south-1).
      </footer>
    </div>
  );
};
