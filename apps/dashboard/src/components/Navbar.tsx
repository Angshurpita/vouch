import React from 'react';

export interface NavbarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'overview', label: 'Overview & Posture', icon: '📊' },
    { id: 'breach', label: '72-Hour Breach Room', icon: '🚨' },
    { id: 'consent', label: 'Consent & Notices', icon: '📝' },
    { id: 'rtbf', label: 'RTBF & Legal Holds', icon: '🗑️' },
    { id: 'ledger', label: 'Audit Ledger', icon: '🔒' }
  ];

  return (
    <header
      style={{
        backgroundColor: 'rgba(15, 23, 42, 0.85)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        padding: '0 24px'
      }}
    >
      <div
        style={{
          maxWidth: '1440px',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '68px'
        }}
      >
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <a href="/" style={{ textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <span style={{ fontSize: '24px' }}>🛡️</span>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontWeight: 800, fontSize: '18px', letterSpacing: '-0.5px', color: '#f8fafc' }}>
                  VOUCH
                </span>
                <span style={{ fontSize: '11px', color: '#38bdf8', fontFamily: 'monospace', fontWeight: 600 }}>
                  @vouchops
                </span>
              </div>
              <span style={{ fontSize: '10px', color: '#64748b', display: 'block', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Zero-PII DPDP Engine
              </span>
            </div>
          </a>

          {/* Mumbai Residency Badge */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: 'rgba(14, 165, 233, 0.1)',
              border: '1px solid rgba(14, 165, 233, 0.3)',
              borderRadius: '20px',
              padding: '4px 10px',
              fontSize: '11px',
              color: '#38bdf8'
            }}
          >
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#22c55e' }} />
            <span>Mumbai (ap-south-1)</span>
          </div>
        </div>

        {/* Tab Navigation */}
        <nav style={{ display: 'flex', gap: '4px' }}>
          {tabs.map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: isActive ? 'rgba(56, 189, 248, 0.15)' : 'transparent',
                  color: isActive ? '#38bdf8' : '#94a3b8',
                  border: isActive ? '1px solid rgba(56, 189, 248, 0.3)' : '1px solid transparent',
                  borderRadius: '8px',
                  padding: '8px 14px',
                  fontSize: '13px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Enforcement Deadline Pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: 'rgba(234, 179, 8, 0.1)',
            border: '1px solid rgba(234, 179, 8, 0.3)',
            borderRadius: '8px',
            padding: '6px 12px',
            fontSize: '11px',
            color: '#facc15'
          }}
        >
          <span>⚖️</span>
          <span>
            Enforcement: <strong>May 13, 2027</strong>
          </span>
        </div>
      </div>
    </header>
  );
};
