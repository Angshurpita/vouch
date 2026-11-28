import React, { ReactNode } from 'react';

export interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  badge?: string;
  badgeColor?: 'green' | 'yellow' | 'red' | 'blue';
  icon?: string;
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
  const badgeStyles = {
    green: { bg: 'rgba(34, 197, 94, 0.15)', text: '#4ade80', border: 'rgba(34, 197, 94, 0.3)' },
    yellow: { bg: 'rgba(234, 179, 8, 0.15)', text: '#facc15', border: 'rgba(234, 179, 8, 0.3)' },
    red: { bg: 'rgba(239, 68, 68, 0.15)', text: '#f87171', border: 'rgba(239, 68, 68, 0.3)' },
    blue: { bg: 'rgba(56, 189, 248, 0.15)', text: '#38bdf8', border: 'rgba(56, 189, 248, 0.3)' }
  }[badgeColor];

  return (
    <div
      style={{
        backgroundColor: 'rgba(30, 41, 59, 0.6)',
        backdropFilter: 'blur(8px)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '14px',
        padding: '20px',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.25)'
      }}
    >
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
          <span style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500 }}>{title}</span>
          {icon && <span style={{ fontSize: '18px' }}>{icon}</span>}
        </div>

        <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
          <span style={{ fontSize: '28px', fontWeight: 700, color: '#f8fafc', letterSpacing: '-0.5px' }}>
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
                fontWeight: 600
              }}
            >
              {badge}
            </span>
          )}
        </div>

        {subtitle && (
          <p style={{ margin: '6px 0 0 0', fontSize: '12px', color: '#64748b', lineHeight: 1.4 }}>
            {subtitle}
          </p>
        )}
      </div>

      {children && <div style={{ marginTop: '14px' }}>{children}</div>}

      {actionText && onAction && (
        <button
          onClick={onAction}
          style={{
            marginTop: '14px',
            alignSelf: 'flex-start',
            background: 'none',
            border: 'none',
            padding: 0,
            color: '#38bdf8',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          {actionText} →
        </button>
      )}
    </div>
  );
};
