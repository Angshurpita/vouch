'use client';

import React, { useState, useEffect } from 'react';
import { useTheme } from './ThemeContext';
import {
  SunIcon,
  MoonIcon,
  CalendarClockIcon,
  BookOpenIcon,
  ArrowRightIcon
} from './Icons';

interface LandingNavbarProps {
  onOpenBooking: (topic?: string) => void;
  onOpenVideo?: () => void;
}

export const LandingNavbar: React.FC<LandingNavbarProps> = ({ onOpenBooking, onOpenVideo }) => {
  const { theme, toggleTheme, colors } = useTheme();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Trust Architecture', href: '#trust' },
    { label: 'Code SDK', href: '#code' },
    { label: 'User Manual', href: '#manual', hasIcon: true },
    { label: 'Live Dashboard', href: '/dashboard', isSpecial: true }
  ];

  const isDark = theme === 'dark';

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        width: '100%',
        padding: isScrolled ? '12px 16px' : '18px 24px',
        transition: 'padding 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
      }}
    >
      <div
        style={{
          maxWidth: '1240px',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 20px',
          borderRadius: '999px',
          backgroundColor: isDark
            ? (isScrolled ? 'rgba(7, 11, 22, 0.82)' : 'rgba(7, 11, 22, 0.65)')
            : (isScrolled ? 'rgba(255, 255, 255, 0.88)' : 'rgba(255, 255, 255, 0.75)'),
          backdropFilter: 'blur(24px) saturate(190%)',
          WebkitBackdropFilter: 'blur(24px) saturate(190%)',
          border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(15, 23, 42, 0.08)'}`,
          boxShadow: isDark
            ? '0 1px 0 rgba(255, 255, 255, 0.08) inset, 0 12px 32px -10px rgba(0, 0, 0, 0.6)'
            : '0 1px 0 rgba(255, 255, 255, 0.9) inset, 0 12px 32px -10px rgba(15, 23, 42, 0.08)',
          transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        {/* Brand */}
        <a
          href="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            textDecoration: 'none',
            color: 'inherit'
          }}
        >
          <img
            src="/logo-transparent.png"
            alt="Vouch Logo"
            width={32}
            height={32}
            style={{ objectFit: 'contain', display: 'block', flexShrink: 0 }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                fontWeight: 800,
                fontSize: '18px',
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
                fontWeight: 600,
                color: colors.accent,
                backgroundColor: isDark ? 'rgba(8, 120, 249, 0.16)' : 'rgba(8, 120, 249, 0.1)',
                padding: '2px 8px',
                borderRadius: '999px',
                border: `1px solid ${isDark ? 'rgba(8, 120, 249, 0.3)' : 'rgba(8, 120, 249, 0.2)'}`
              }}
            >
              @vouchops
            </span>
          </div>
        </a>

        {/* Desktop Links (Hidden on mobile < 860px via CSS) */}
        <nav
          className="desktop-nav"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '24px'
          }}
        >
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              style={{
                fontSize: '14px',
                fontWeight: 500,
                color: link.isSpecial ? colors.accent : colors.textSecondary,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'color 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                padding: '6px 10px',
                borderRadius: '8px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = colors.textPrimary;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = link.isSpecial ? colors.accent : colors.textSecondary;
              }}
            >
              {link.hasIcon && <BookOpenIcon size={14} color={colors.accent} />}
              <span>{link.label}</span>
              {link.isSpecial && (
                <span
                  style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    backgroundColor: '#10b981',
                    boxShadow: '0 0 6px #10b981'
                  }}
                />
              )}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Watch Product Intro Pill */}
          {onOpenVideo && (
            <button
              onClick={onOpenVideo}
              aria-label="View Product Intro"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                height: '38px',
                padding: '0 14px',
                borderRadius: '999px',
                fontSize: '13px',
                fontWeight: 650,
                backgroundColor: isDark ? 'rgba(8, 120, 249, 0.15)' : 'rgba(8, 120, 249, 0.08)',
                color: colors.accent,
                border: `1px solid ${isDark ? 'rgba(8, 120, 249, 0.3)' : 'rgba(8, 120, 249, 0.2)'}`,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                whiteSpace: 'nowrap'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = isDark ? 'rgba(8, 120, 249, 0.25)' : 'rgba(8, 120, 249, 0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = isDark ? 'rgba(8, 120, 249, 0.15)' : 'rgba(8, 120, 249, 0.08)';
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
              </svg>
              <span>Product Intro</span>
            </button>
          )}

          {/* Theme Switcher Pill */}
          <button
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '38px',
              height: '38px',
              borderRadius: '999px',
              border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 23, 42, 0.1)'}`,
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.04)',
              color: colors.textPrimary,
              cursor: 'pointer',
              transition: 'transform 0.2s ease, background-color 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            {isDark ? <SunIcon size={16} color="#facc15" /> : <MoonIcon size={16} color="#0878F9" />}
          </button>

          {/* Book Audit CTA Pill */}
          <button
            onClick={() => onOpenBooking('Navbar Header CTA')}
            className="navbar-cta-btn"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              height: '38px',
              padding: '0 16px',
              borderRadius: '999px',
              fontSize: '13px',
              fontWeight: 600,
              backgroundColor: '#0878F9',
              color: '#ffffff',
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 1px 0 rgba(255, 255, 255, 0.25) inset, 0 4px 16px rgba(8, 120, 249, 0.35)',
              transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s ease',
              whiteSpace: 'nowrap'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-1px) scale(1.02)';
              e.currentTarget.style.boxShadow = '0 1px 0 rgba(255, 255, 255, 0.35) inset, 0 8px 22px rgba(8, 120, 249, 0.45)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.boxShadow = '0 1px 0 rgba(255, 255, 255, 0.25) inset, 0 4px 16px rgba(8, 120, 249, 0.35)';
            }}
          >
            <CalendarClockIcon size={14} color="#ffffff" />
            <span>Book Audit</span>
          </button>

          {/* Mobile Menu Hamburger (Visible only on <= 860px) */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="mobile-hamburger-btn"
            aria-label="Toggle navigation menu"
            style={{
              display: 'none',
              alignItems: 'center',
              justifyContent: 'center',
              width: '38px',
              height: '38px',
              borderRadius: '999px',
              border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 23, 42, 0.1)'}`,
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.04)',
              color: colors.textPrimary,
              cursor: 'pointer'
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {mobileMenuOpen ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </>
              ) : (
                <>
                  <line x1="4" y1="8" x2="20" y2="8"></line>
                  <line x1="4" y1="16" x2="20" y2="16"></line>
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div
          style={{
            maxWidth: '1240px',
            margin: '8px auto 0',
            padding: '16px 20px',
            borderRadius: '20px',
            backgroundColor: isDark ? 'rgba(7, 11, 22, 0.95)' : 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(30px)',
            WebkitBackdropFilter: 'blur(30px)',
            border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 23, 42, 0.1)'}`,
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}
        >
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              style={{
                fontSize: '15px',
                fontWeight: 600,
                color: colors.textPrimary,
                textDecoration: 'none',
                padding: '10px 14px',
                borderRadius: '10px',
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(15, 23, 42, 0.04)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {link.hasIcon && <BookOpenIcon size={16} color={colors.accent} />}
                <span>{link.label}</span>
              </div>
              <ArrowRightIcon size={14} color={colors.textMuted} />
            </a>
          ))}
          {onOpenVideo && (
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenVideo();
              }}
              style={{
                fontSize: '15px',
                fontWeight: 650,
                color: colors.accent,
                backgroundColor: isDark ? 'rgba(8, 120, 249, 0.12)' : 'rgba(8, 120, 249, 0.08)',
                border: `1px solid ${isDark ? 'rgba(8, 120, 249, 0.25)' : 'rgba(8, 120, 249, 0.15)'}`,
                padding: '10px 14px',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="5 3 19 12 5 21 5 3"></polygon>
                </svg>
                <span>View Product Intro</span>
              </div>
              <ArrowRightIcon size={14} color={colors.accent} />
            </button>
          )}

          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenBooking('Mobile Drawer CTA');
            }}
            style={{
              marginTop: '4px',
              padding: '12px',
              borderRadius: '12px',
              backgroundColor: '#0878F9',
              color: '#ffffff',
              border: 'none',
              fontWeight: 700,
              fontSize: '14px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            <CalendarClockIcon size={16} color="#ffffff" />
            <span>Book DPDP Compliance Audit</span>
          </button>
        </div>
      )}

      {/* Responsive Styles Injection */}
      <style>{`
        @media (max-width: 860px) {
          .desktop-nav {
            display: none !important;
          }
          .mobile-hamburger-btn {
            display: inline-flex !important;
          }
          .navbar-cta-btn {
            display: none !important;
          }
        }
      `}</style>
    </header>
  );
};
