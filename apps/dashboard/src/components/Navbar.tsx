'use client';

import React, { useState } from 'react';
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const tabs = [
    { id: 'overview', label: 'Overview & Posture', icon: <ChartBarIcon size={16} /> },
    { id: 'breach', label: '72-Hour Breach Room', icon: <AlertTriangleIcon size={16} /> },
    { id: 'consent', label: 'Consent & Notices', icon: <FileTextIcon size={16} /> },
    { id: 'rtbf', label: 'RTBF & Legal Holds', icon: <TrashErasureIcon size={16} /> },
    { id: 'ledger', label: 'Audit Ledger', icon: <LockKeyIcon size={16} /> }
  ];

  const isDark = theme === 'dark';

  return (
    <header
      style={{
        backgroundColor: isDark ? 'rgba(7, 11, 22, 0.82)' : 'rgba(255, 255, 255, 0.88)',
        backdropFilter: 'blur(24px) saturate(190%)',
        WebkitBackdropFilter: 'blur(24px) saturate(190%)',
        borderBottom: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.08)'}`,
        position: 'sticky',
        top: 0,
        zIndex: 50,
        padding: '0 20px',
        transition: 'all 0.25s ease'
      }}
    >
      <div
        style={{
          maxWidth: '1440px',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '66px',
          gap: '12px'
        }}
      >
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexShrink: 0 }}>
          <a
            href="/"
            style={{
              textDecoration: 'none',
              color: 'inherit',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}
          >
            <img
              src="/logo-transparent.png"
              alt="Vouch Logo"
              width={32}
              height={32}
              style={{ objectFit: 'contain', display: 'block' }}
            />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span
                  style={{
                    fontWeight: 800,
                    fontSize: '17px',
                    letterSpacing: '-0.04em',
                    color: colors.textPrimary
                  }}
                >
                  VOUCH
                </span>
                <span
                  style={{
                    fontSize: '11px',
                    fontFamily: 'Geist Mono, monospace',
                    fontWeight: 700,
                    color: colors.accent,
                    backgroundColor: isDark ? 'rgba(8, 120, 249, 0.15)' : 'rgba(8, 120, 249, 0.1)',
                    padding: '2px 6px',
                    borderRadius: '4px'
                  }}
                >
                  @vouchops
                </span>
              </div>
            </div>
          </a>

          {/* Mumbai Residency Badge */}
          <div
            className="residency-badge"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: isDark ? 'rgba(16, 185, 129, 0.12)' : 'rgba(16, 185, 129, 0.08)',
              border: `1px solid ${isDark ? 'rgba(16, 185, 129, 0.25)' : 'rgba(16, 185, 129, 0.15)'}`,
              borderRadius: '999px',
              padding: '3px 10px',
              fontSize: '11px',
              fontWeight: 650,
              color: '#10b981'
            }}
          >
            <StatusDotIcon status="green" size={6} />
            <span>ap-south-1</span>
          </div>
        </div>

        {/* Desktop Tab Navigation (Scrollable horizontally if needed) */}
        <nav
          className="dashboard-desktop-nav"
          style={{
            display: 'flex',
            gap: '4px',
            overflowX: 'auto',
            padding: '4px'
          }}
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  backgroundColor: isActive
                    ? (isDark ? 'rgba(8, 120, 249, 0.16)' : 'rgba(8, 120, 249, 0.1)')
                    : 'transparent',
                  color: isActive ? colors.accent : colors.textSecondary,
                  border: isActive
                    ? `1px solid ${isDark ? 'rgba(8, 120, 249, 0.3)' : 'rgba(8, 120, 249, 0.2)'}`
                    : '1px solid transparent',
                  borderRadius: '999px',
                  padding: '7px 14px',
                  fontSize: '12.5px',
                  fontWeight: isActive ? 700 : 500,
                  cursor: 'pointer',
                  transition: 'all 0.15s cubic-bezier(0.16, 1, 0.3, 1)',
                  whiteSpace: 'nowrap'
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center' }}>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
          {/* Theme Switcher Button */}
          <button
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '36px',
              height: '36px',
              borderRadius: '999px',
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.05)',
              border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(15, 23, 42, 0.1)'}`,
              color: colors.textPrimary,
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            {isDark ? <SunIcon size={16} color="#facc15" /> : <MoonIcon size={16} color="#0878F9" />}
          </button>

          {/* Book Audit CTA */}
          <a
            href="https://cal.com/vouchops/audit"
            target="_blank"
            rel="noopener noreferrer"
            className="dash-audit-btn"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: '#0878F9',
              color: '#ffffff',
              padding: '8px 16px',
              borderRadius: '999px',
              fontSize: '12.5px',
              fontWeight: 700,
              textDecoration: 'none',
              boxShadow: '0 1px 0 rgba(255, 255, 255, 0.25) inset, 0 4px 14px rgba(8, 120, 249, 0.35)',
              whiteSpace: 'nowrap'
            }}
          >
            <CalendarClockIcon size={14} color="#ffffff" />
            <span>Book Audit</span>
          </a>

          {/* Mobile Tab Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="dash-mobile-toggle"
            aria-label="Toggle navigation tabs"
            style={{
              display: 'none',
              alignItems: 'center',
              justifyContent: 'center',
              width: '36px',
              height: '36px',
              borderRadius: '999px',
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.05)',
              border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(15, 23, 42, 0.1)'}`,
              color: colors.textPrimary,
              cursor: 'pointer'
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="4" y1="8" x2="20" y2="8"></line>
              <line x1="4" y1="16" x2="20" y2="16"></line>
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          style={{
            padding: '12px 0 16px',
            borderTop: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.06)'}`,
            display: 'flex',
            flexDirection: 'column',
            gap: '6px'
          }}
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  onTabChange(tab.id);
                  setMobileMenuOpen(false);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  backgroundColor: isActive
                    ? (isDark ? 'rgba(8, 120, 249, 0.16)' : 'rgba(8, 120, 249, 0.1)')
                    : 'transparent',
                  color: isActive ? colors.accent : colors.textPrimary,
                  border: 'none',
                  borderRadius: '10px',
                  padding: '10px 14px',
                  fontSize: '14px',
                  fontWeight: isActive ? 700 : 500,
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Responsive Styles Injection */}
      <style>{`
        @media (max-width: 990px) {
          .residency-badge {
            display: none !important;
          }
        }
        @media (max-width: 820px) {
          .dashboard-desktop-nav {
            display: none !important;
          }
          .dash-mobile-toggle {
            display: inline-flex !important;
          }
          .dash-audit-btn {
            display: none !important;
          }
        }
      `}</style>
    </header>
  );
};
