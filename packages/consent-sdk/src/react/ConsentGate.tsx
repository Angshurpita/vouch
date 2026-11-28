import React, { ReactNode } from 'react';
import { useConsent } from './context.js';
import { I18N_STRINGS } from '../i18n/strings.js';

export interface ConsentGateProps {
  purpose: string;
  children: ReactNode;
  fallback?: ReactNode;
}

export const ConsentGate: React.FC<ConsentGateProps> = ({ purpose, children, fallback }) => {
  const { hasConsent, grantConsent, locale, openModal, notice } = useConsent();
  const strings = I18N_STRINGS[locale] || I18N_STRINGS.en;

  const isGranted = hasConsent(purpose);

  if (isGranted) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  const purposeMeta = notice?.purposes.find(p => p.id === purpose);
  const purposeName = purposeMeta ? purposeMeta.name : purpose;

  return (
    <div
      style={{
        border: '1px dashed #64748b',
        borderRadius: '8px',
        padding: '16px',
        backgroundColor: '#0f172a',
        color: '#f8fafc',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        margin: '12px 0'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        <span style={{ fontSize: '18px' }}>🛡️</span>
        <strong style={{ fontSize: '14px', color: '#38bdf8' }}>DPDP Consent Required</strong>
      </div>
      <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: '#94a3b8', lineHeight: '1.4' }}>
        Under India's Digital Personal Data Protection Act, 2023, explicit itemized consent is required
        for <strong>{purposeName}</strong> before processing this feature.
      </p>
      <div style={{ display: 'flex', gap: '8px' }}>
        <button
          onClick={() => grantConsent(purpose)}
          style={{
            backgroundColor: '#0284c7',
            color: '#ffffff',
            border: 'none',
            padding: '6px 14px',
            borderRadius: '6px',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          {strings.acceptAll}
        </button>
        <button
          onClick={openModal}
          style={{
            backgroundColor: 'transparent',
            color: '#94a3b8',
            border: '1px solid #334155',
            padding: '6px 14px',
            borderRadius: '6px',
            fontSize: '12px',
            cursor: 'pointer'
          }}
        >
          {strings.savePreferences}
        </button>
      </div>
    </div>
  );
};
