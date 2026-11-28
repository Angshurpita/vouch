'use client';

import React from 'react';
import { useTheme } from './ThemeContext';
import {
  ChartBarIcon,
  AlertTriangleIcon,
  FileTextIcon,
  TrashErasureIcon,
  LockKeyIcon,
  SunIcon,
  MoonIcon,
  CalendarClockIcon,
  StatusDotIcon
} from './Icons';

export interface NavbarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onTabChange }) => {
  const { theme, toggleTheme, colors } = useTheme();

  const tabs = [
    { id: 'overview', label: 'Overview & Posture', icon: <ChartBarIcon size={16} /> },
    { id: 'breach', label: '72-Hour Breach Room', icon: <AlertTriangleIcon size={16} /> },
    { id: 'consent', label: 'Consent & Notices', icon: <FileTextIcon size={16} /> },
    { id: 'rtbf', label: 'RTBF & Legal Holds', icon: <TrashErasureIcon size={16} /> },
    { id: 'ledger', label: 'Audit Ledger', icon: <LockKeyIcon size={16} /> }
  ];

  return (
    <header
      style={{
        backgroundColor: colors.navBg,
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        borderBottom: `1px solid ${colors.navBorder}`,
        position: 'sticky',
        top: 0,
        zIndex: 50,
        padding: '0 24px',
        transition: 'background-color 0.25s ease, border-color 0.25s ease'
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
          <a
            href="/"
            style={{
              textDecoration: 'none',
              color: 'inherit',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              cursor: 'pointer'
            }}
          >
            <img
              src="/logo-transparent.png"
              alt="Vouch Logo"
              width={34}
              height={34}
              style={{ objectFit: 'contain', display: 'block' }}
            />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span
                  style={{
                    fontWeight: 800,
                    fontSize: '18px',
                    letterSpacing: '-0.5px',
                    color: colors.textPrimary
                  }}
                >
                  VOUCH
                </span>
                <span
                  style={{
                    fontSize: '11px',
                    color: colors.accent,
                    fontFamily: 'monospace',
                    fontWeight: 700,
                    backgroundColor: colors.accentBg,
                    padding: '1px 6px',
                    borderRadius: '4px'
                  }}
                >
                  @vouchops
                </span>
              </div>
              <span
                style={{
                  fontSize: '10px',
                  color: colors.textMuted,
                  display: 'block',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  fontWeight: 600
                }}
              >
                Zero-PII DPDP Engine
              </span>
            </div>
          </a>

          {/* Mumbai Residency Badge */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: colors.badgeBg,
              border: `1px solid ${colors.badgeBorder}`,
              borderRadius: '20px',
              padding: '4px 12px',
              fontSize: '11px',
              fontWeight: 600,
              color: colors.badgeText
            }}
          >
            <StatusDotIcon status="green" size={6} />
            <span>Mumbai (ap-south-1)</span>
          </div>
        </div>

        {/* Tab Navigation */}
        <nav style={{ display: 'flex', gap: '6px' }}>
          {tabs.map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: isActive ? colors.accentBg : 'transparent',
                  color: isActive ? colors.accent : colors.textSecondary,
                  border: isActive ? `1px solid ${colors.badgeBorder}` : '1px solid transparent',
                  borderRadius: '10px',
                  padding: '8px 14px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center' }}>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Actions: Theme Toggle + Book Audit CTA */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Theme Switcher Button */}
          <button
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              backgroundColor: colors.cardBg,
              border: `1px solid ${colors.cardBorder}`,
              color: colors.textPrimary,
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            {theme === 'dark' ? <SunIcon size={18} color="#facc15" /> : <MoonIcon size={18} color="#0284c7" />}
          </button>

          {/* Want an audit? Book a slot CTA */}
          <a
            href="https://cal.com/vouchops/audit"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: colors.accent,
              color: '#ffffff',
              padding: '9px 18px',
              borderRadius: '10px',
              fontSize: '13px',
              fontWeight: 700,
              textDecoration: 'none',
              boxShadow: `0 4px 14px ${colors.accentGlow}`,
              transition: 'all 0.2s ease'
            }}
          >
            <CalendarClockIcon size={16} color="#ffffff" />
            <span>Want an audit? Book a slot</span>
          </a>
        </div>
      </div>
    </header>
  );
};
