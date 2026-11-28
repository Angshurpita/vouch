'use client';

import React, { ReactNode } from 'react';
import { useTheme } from './ThemeContext';

export interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  badge?: string;
  badgeColor?: 'green' | 'yellow' | 'red' | 'blue';
  icon?: ReactNode;
  actionText?: string;
  onAction?: () => void;
  children?: ReactNode;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  badge,
  badgeColor = 'blue',
  icon,
  actionText,
  onAction,
  children
}) => {
  const { theme, colors } = useTheme();

  const badgeStyles = {
    green: {
      bg: theme === 'dark' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(34, 197, 94, 0.12)',
      text: theme === 'dark' ? '#4ade80' : '#15803d',
      border: theme === 'dark' ? 'rgba(34, 197, 94, 0.3)' : 'rgba(34, 197, 94, 0.3)'
    },
    yellow: {
      bg: theme === 'dark' ? 'rgba(234, 179, 8, 0.15)' : 'rgba(234, 179, 8, 0.12)',
      text: theme === 'dark' ? '#facc15' : '#a16207',
      border: theme === 'dark' ? 'rgba(234, 179, 8, 0.3)' : 'rgba(234, 179, 8, 0.3)'
    },
    red: {
      bg: theme === 'dark' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(239, 68, 68, 0.12)',
      text: theme === 'dark' ? '#f87171' : '#b91c1c',
      border: theme === 'dark' ? 'rgba(239, 68, 68, 0.3)' : 'rgba(239, 68, 68, 0.3)'
    },
    blue: {
      bg: theme === 'dark' ? 'rgba(56, 189, 248, 0.15)' : 'rgba(2, 132, 199, 0.12)',
      text: theme === 'dark' ? '#38bdf8' : '#0284c7',
      border: theme === 'dark' ? 'rgba(56, 189, 248, 0.3)' : 'rgba(2, 132, 199, 0.3)'
    }
  }[badgeColor];

  return (
    <div
      style={{
        backgroundColor: colors.cardBg,
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        border: `1px solid ${colors.cardBorder}`,
        borderRadius: '16px',
        padding: '22px',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxShadow: colors.cardShadow,
        transition: 'all 0.25s ease'
      }}
    >
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
          <span style={{ fontSize: '13px', color: colors.textSecondary, fontWeight: 600 }}>{title}</span>
          {icon && (
            <div style={{ color: colors.accent, display: 'flex', alignItems: 'center' }}>
              {icon}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
          <span style={{ fontSize: '28px', fontWeight: 800, color: colors.textPrimary, letterSpacing: '-0.5px' }}>
            {value}
          </span>
          {badge && (
            <span
              style={{
                backgroundColor: badgeStyles.bg,
                color: badgeStyles.text,
                border: `1px solid ${badgeStyles.border}`,
                padding: '2px 8px',
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: 700
              }}
            >
              {badge}
            </span>
          )}
        </div>

        {subtitle && (
          <p style={{ margin: '8px 0 0 0', fontSize: '12px', color: colors.textMuted, lineHeight: 1.5 }}>
            {subtitle}
          </p>
        )}
      </div>

      {children && <div style={{ marginTop: '16px' }}>{children}</div>}

      {actionText && onAction && (
        <button
          onClick={onAction}
          style={{
            marginTop: '16px',
            alignSelf: 'flex-start',
            background: 'none',
            border: 'none',
            padding: 0,
            color: colors.accent,
            fontSize: '12px',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          {actionText}
          <span style={{ transition: 'transform 0.15s' }}>→</span>
        </button>
      )}
    </div>
  );
};
