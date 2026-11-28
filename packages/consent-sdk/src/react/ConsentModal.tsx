import React, { useState } from 'react';
import { useConsent } from './context.js';
import { I18N_STRINGS } from '../i18n/strings.js';
import { SUPPORTED_LANGUAGES } from '../types.js';

export interface ConsentModalProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const ConsentModal: React.FC<ConsentModalProps> = ({ isOpen, onClose }) => {
  const {
    notice,
    consents,
    locale,
    setLocale,
    grantConsent,
    withdrawConsent,
    isMinor,
    setMinorStatus,
    isModalOpen,
    closeModal
  } = useConsent();

  const [guardianRefInput, setGuardianRefInput] = useState<string>('');

  const active = isOpen !== undefined ? isOpen : isModalOpen;
  const handleClose = onClose || closeModal;

  if (!active || !notice) return null;

  const strings = I18N_STRINGS[locale] || I18N_STRINGS.en;

  const handleToggle = (purposeId: string, currentGranted: boolean) => {
    if (currentGranted) {
      withdrawConsent(purposeId);
    } else {
      grantConsent(purposeId);
    }
  };

  const handleAcceptAll = async () => {
    for (const p of notice.purposes) {
      await grantConsent(p.id);
    }
  };

  const handleWithdrawAll = async () => {
    for (const p of notice.purposes) {
      await withdrawConsent(p.id);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 99999,
        padding: '16px',
        fontFamily: 'system-ui, -apple-system, sans-serif'
      }}
    >
      <div
        style={{
          backgroundColor: '#0f172a',
          color: '#f8fafc',
          borderRadius: '12px',
          border: '1px solid #1e293b',
          maxWidth: '560px',
          width: '100%',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
        }}
      >
        {/* Header with Language Selector */}
        <div
          style={{
            padding: '20px',
            borderBottom: '1px solid #1e293b',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '20px' }}>🛡️</span>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>{strings.modalTitle}</h2>
            </div>
            <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#94a3b8' }}>{strings.modalSubtitle}</p>
          </div>

          {/* Regional Language Picker */}
          <select
            value={locale}
            onChange={e => setLocale(e.target.value as any)}
            style={{
              backgroundColor: '#1e293b',
              color: '#38bdf8',
              border: '1px solid #334155',
              borderRadius: '6px',
              padding: '4px 8px',
              fontSize: '12px',
              cursor: 'pointer'
            }}
          >
            {SUPPORTED_LANGUAGES.map(lang => (
              <option key={lang.code} value={lang.code}>
                {lang.nativeName} ({lang.englishName})
              </option>
            ))}
          </select>
        </div>

        {/* Scrollable Itemized Purposes Body */}
        <div style={{ padding: '20px', overflowY: 'auto', flex: 1 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {notice.purposes.map(purpose => {
              const isGranted = !!consents[purpose.id];
              const desc = purpose.description[locale] || purpose.description.en || '';

              return (
                <div
                  key={purpose.id}
                  style={{
                    backgroundColor: '#1e293b',
                    borderRadius: '8px',
                    padding: '12px 16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px'
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <strong style={{ fontSize: '14px' }}>{purpose.name}</strong>
                      <span
                        style={{
                          fontSize: '10px',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          backgroundColor: '#334155',
                          color: '#94a3b8'
                        }}
                      >
                        {purpose.retention_days}d retention
                      </span>
                    </div>
                    <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#94a3b8', lineHeight: '1.4' }}>
                      {desc}
                    </p>
                  </div>

                  {/* 1-Click Toggle Switch */}
                  <label style={{ position: 'relative', display: 'inline-block', width: '44px', height: '24px' }}>
                    <input
                      type="checkbox"
                      checked={isGranted}
                      onChange={() => handleToggle(purpose.id, isGranted)}
                      style={{ opacity: 0, width: 0, height: 0 }}
                    />
                    <span
                      style={{
                        position: 'absolute',
                        cursor: 'pointer',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: isGranted ? '#0284c7' : '#475569',
                        borderRadius: '24px',
                        transition: '0.2s'
                      }}
                    >
                      <span
                        style={{
                          position: 'absolute',
                          height: '18px',
                          width: '18px',
                          left: isGranted ? '23px' : '3px',
                          bottom: '3px',
                          backgroundColor: '#ffffff',
                          borderRadius: '50%',
                          transition: '0.2s'
                        }}
                      />
                    </span>
                  </label>
                </div>
              );
            })}
          </div>

          {/* Section 9 Verifiable Parental Consent */}
          <div
            style={{
              marginTop: '18px',
              padding: '12px',
              borderRadius: '8px',
              backgroundColor: '#1e293b',
              border: '1px solid #334155'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="checkbox"
                id="minor_consent_check"
                checked={isMinor}
                onChange={e => setMinorStatus(e.target.checked, guardianRefInput)}
                style={{ cursor: 'pointer' }}
              />
              <label htmlFor="minor_consent_check" style={{ fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                {strings.isMinorLabel}
              </label>
            </div>

            {isMinor && (
              <div style={{ marginTop: '10px' }}>
                <input
                  type="text"
                  placeholder={strings.guardianRefPlaceholder}
                  value={guardianRefInput}
                  onChange={e => {
                    setGuardianRefInput(e.target.value);
                    setMinorStatus(true, e.target.value);
                  }}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '8px',
                    borderRadius: '6px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #475569',
                    color: '#f8fafc',
                    fontSize: '12px'
                  }}
                />
              </div>
            )}
          </div>

          {/* Statutory Mumbai Residency Banner */}
          <div style={{ marginTop: '14px', fontSize: '11px', color: '#64748b', textAlign: 'center' }}>
            🔒 {strings.dataResidencyNotice}
          </div>
        </div>

        {/* Footer Actions */}
        <div
          style={{
            padding: '16px 20px',
            borderTop: '1px solid #1e293b',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={handleAcceptAll}
              style={{
                backgroundColor: '#0284c7',
                color: '#ffffff',
                border: 'none',
                padding: '8px 14px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              {strings.acceptAll}
            </button>
            <button
              onClick={handleWithdrawAll}
              style={{
                backgroundColor: 'transparent',
                color: '#94a3b8',
                border: '1px solid #334155',
                padding: '8px 14px',
                borderRadius: '6px',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              {strings.withdrawAll}
            </button>
          </div>

          <button
            onClick={handleClose}
            style={{
              backgroundColor: '#334155',
              color: '#f8fafc',
              border: 'none',
              padding: '8px 18px',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            {strings.close}
          </button>
        </div>
      </div>
    </div>
  );
};
