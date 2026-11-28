import React, { useState } from 'react';
import { useConsent } from './context.js';
import { I18N_STRINGS } from '../i18n/strings.js';
import { SUPPORTED_LANGUAGES } from '../types.js';

export const PrivacyCenter: React.FC = () => {
  const {
    client,
    notice,
    consents,
    locale,
    setLocale,
    grantConsent,
    withdrawConsent
  } = useConsent();

  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [dsarId, setDsarId] = useState<string | null>(null);
  const [otpToken, setOtpToken] = useState<string>('');
  const [erasureStatus, setErasureStatus] = useState<string | null>(null);
  const [legalHoldNote, setLegalHoldNote] = useState<string | null>(null);

  const strings = I18N_STRINGS[locale] || I18N_STRINGS.en;

  const handleToggle = (purposeId: string, currentGranted: boolean) => {
    if (currentGranted) {
      withdrawConsent(purposeId);
    } else {
      grantConsent(purposeId);
    }
  };

  const handleRequestErasure = async () => {
    try {
      setIsDeleting(true);
      const res = await client.requestErasure();
      setDsarId(res.dsar_id);
      if (res.verification_token) {
        setOtpToken(res.verification_token);
      }
      if (res.legal_hold_applied) {
        setLegalHoldNote(
          'Notice: Statutory legal hold active (e.g., GST / PMLA mandate). Core tax/KYC invoices retained for compliance; non-exempt telemetry queued for erasure.'
        );
      }
    } catch (err: any) {
      alert(err.message || 'Failed to initiate data erasure.');
      setIsDeleting(false);
    }
  };

  const handleVerifyErasure = async () => {
    if (!dsarId || !otpToken) return;
    try {
      await client.verifyErasure(dsarId, otpToken);
      setErasureStatus('SUCCESS');
    } catch (err: any) {
      alert(err.message || 'Verification failed.');
    }
  };

  return (
    <div
      style={{
        maxWidth: '720px',
        margin: '24px auto',
        padding: '24px',
        backgroundColor: '#0f172a',
        color: '#f8fafc',
        borderRadius: '16px',
        border: '1px solid #1e293b',
        fontFamily: 'system-ui, -apple-system, sans-serif'
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
          borderBottom: '1px solid #1e293b',
          paddingBottom: '16px'
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 700 }}>
            🛡️ {strings.modalTitle}
          </h1>
          <p style={{ margin: '6px 0 0 0', fontSize: '13px', color: '#94a3b8' }}>
            {strings.modalSubtitle}
          </p>
        </div>

        {/* Language selector */}
        <select
          value={locale}
          onChange={e => setLocale(e.target.value as any)}
          style={{
            backgroundColor: '#1e293b',
            color: '#38bdf8',
            border: '1px solid #334155',
            borderRadius: '6px',
            padding: '6px 10px',
            fontSize: '13px',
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

      {/* Purpose list */}
      <div style={{ marginBottom: '28px' }}>
        <h3 style={{ fontSize: '15px', color: '#38bdf8', marginBottom: '12px' }}>
          Itemized Consent Preferences (DPDP Section 6)
        </h3>
        <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '16px' }}>
          {strings.withdrawalEasyNotice}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {notice?.purposes.map(purpose => {
            const isGranted = !!consents[purpose.id];
            const desc = purpose.description[locale] || purpose.description.en || '';

            return (
              <div
                key={purpose.id}
                style={{
                  backgroundColor: '#1e293b',
                  borderRadius: '10px',
                  padding: '14px 18px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  border: isGranted ? '1px solid #0284c7' : '1px solid #334155'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <strong style={{ fontSize: '14px' }}>{purpose.name}</strong>
                    <span
                      style={{
                        fontSize: '11px',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        backgroundColor: '#334155',
                        color: '#94a3b8'
                      }}
                    >
                      {purpose.retention_days} days retention
                    </span>
                  </div>
                  <p style={{ margin: '6px 0 0 0', fontSize: '12px', color: '#94a3b8' }}>
                    {desc}
                  </p>
                </div>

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
      </div>

      {/* Right to be Forgotten (RTBF) Section */}
      <div
        style={{
          backgroundColor: '#1e1b4b',
          border: '1px solid #4338ca',
          borderRadius: '12px',
          padding: '20px'
        }}
      >
        <h3 style={{ margin: '0 0 8px 0', fontSize: '15px', color: '#a5b4fc' }}>
          Data Principal Rights (DPDP Section 12)
        </h3>
        <p style={{ margin: '0 0 16px 0', fontSize: '12px', color: '#c7d2fe', lineHeight: '1.4' }}>
          You have the statutory Right to be Forgotten. Requesting erasure will dispatch signed
          erasure webhooks to all processing endpoints.
        </p>

        {legalHoldNote && (
          <div
            style={{
              backgroundColor: '#312e81',
              padding: '10px 14px',
              borderRadius: '6px',
              fontSize: '12px',
              color: '#fef08a',
              marginBottom: '14px'
            }}
          >
            ⚖️ {legalHoldNote}
          </div>
        )}

        {erasureStatus === 'SUCCESS' ? (
          <div
            style={{
              backgroundColor: '#064e3b',
              border: '1px solid #059669',
              padding: '12px 16px',
              borderRadius: '8px',
              color: '#6ee7b7',
              fontSize: '13px'
            }}
          >
            ✅ Data erasure verified. All active consent records withdrawn and cryptographic proof
            dispatched to your registered contact.
          </div>
        ) : !isDeleting ? (
          <button
            onClick={handleRequestErasure}
            style={{
              backgroundColor: '#dc2626',
              color: '#ffffff',
              border: 'none',
              padding: '10px 18px',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            {strings.deleteMyData}
          </button>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <p style={{ margin: 0, fontSize: '12px', color: '#c7d2fe' }}>{strings.otpPrompt}</p>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                placeholder="Enter verification code"
                value={otpToken}
                onChange={e => setOtpToken(e.target.value)}
                style={{
                  backgroundColor: '#0f172a',
                  border: '1px solid #6366f1',
                  color: '#ffffff',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  fontSize: '13px',
                  flex: 1
                }}
              />
              <button
                onClick={handleVerifyErasure}
                style={{
                  backgroundColor: '#4f46e5',
                  color: '#ffffff',
                  border: 'none',
                  padding: '8px 16px',
                  borderRadius: '6px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {strings.verify}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Residency footer */}
      <div style={{ marginTop: '20px', fontSize: '11px', color: '#64748b', textAlign: 'center' }}>
        🔒 {strings.dataResidencyNotice} | May 13, 2027 Enforcement Ready
      </div>
    </div>
  );
};
