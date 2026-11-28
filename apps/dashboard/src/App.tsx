'use client';

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { OverviewView } from './views/OverviewView';
import { BreachRoomView } from './views/BreachRoomView';
import { ConsentNoticesView } from './views/ConsentNoticesView';
import { RtbfView } from './views/RtbfView';
import { LedgerView } from './views/LedgerView';
import { vouchApi, ApiHealthResponse } from './api/client';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [apiStatus, setApiStatus] = useState<ApiHealthResponse | null>(null);

  useEffect(() => {
    vouchApi.checkHealth().then(status => setApiStatus(status));
  }, []);

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#090d16',
        color: '#f8fafc',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
      }}
    >
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Live API / Fallback Connection Status Banner */}
      <div style={{ maxWidth: '1440px', margin: '0 auto', padding: '16px 24px 0' }}>
        {apiStatus && apiStatus.connected ? (
          <div
            style={{
              backgroundColor: 'rgba(34, 197, 94, 0.1)',
              border: '1px solid rgba(34, 197, 94, 0.3)',
              borderRadius: '8px',
              padding: '10px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '12px',
              color: '#4ade80'
            }}
          >
            <span>
              🟢 <strong>Live Connected:</strong> Vouch Control Plane API & Supabase PostgreSQL ({apiStatus.residency || 'ap-northeast-1 / ap-south-1'})
            </span>
            <span style={{ color: '#86efac', fontSize: '11px' }}>
              Statutory Deadline: May 13, 2027 Enforcement
            </span>
          </div>
        ) : (
          <div
            style={{
              backgroundColor: 'rgba(234, 179, 8, 0.1)',
              border: '1px solid rgba(234, 179, 8, 0.3)',
              borderRadius: '8px',
              padding: '10px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '12px',
              color: '#facc15'
            }}
          >
            <span>
              🟡 <strong>Offline Demo Mode:</strong> Backend API at <code>http://localhost:3000</code> is offline. Rendering cached compliance telemetry with local Zero-PII mock guards.
            </span>
            <span style={{ color: '#fde047', fontSize: '11px' }}>
              Start with: <code>pnpm --filter @vouchops/api start</code>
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
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          padding: '24px',
          textAlign: 'center',
          fontSize: '12px',
          color: '#64748b',
          marginTop: '40px'
        }}
      >
        Vouch (@vouchops) — Zero-PII DPDP Compliance & Consent-Ops Engine for Indian Startups.
        Locked to Mumbai (ap-south-1).
      </footer>
    </div>
  );
};
