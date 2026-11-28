import React, { useState } from 'react';

export const ConsentNoticesView: React.FC = () => {
  const [purposes, setPurposes] = useState([
    { id: 'marketing_sms', name: 'Marketing & Promotional SMS', retention: 365, basis: 'CONSENT', active: true },
    { id: 'account_auth', name: 'Account Authentication & Security', retention: 730, basis: 'CONSENT', active: true },
    { id: 'order_delivery', name: 'Order Fulfillment & Logistics', retention: 180, basis: 'CONSENT', active: true },
    { id: 'tax_gst_invoicing', name: 'Statutory GST Tax Invoicing', retention: 2920, basis: 'LEGAL_OBLIGATION', active: true }
  ]);

  const [newPurposeName, setNewPurposeName] = useState('');
  const [newRetention, setNewRetention] = useState(365);

  const handleAddPurpose = () => {
    if (!newPurposeName) return;
    const id = newPurposeName.toLowerCase().replace(/[^a-z0-9]/g, '_');
    setPurposes(prev => [...prev, { id, name: newPurposeName, retention: newRetention, basis: 'CONSENT', active: true }]);
    setNewPurposeName('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Notice Overview Header */}
      <div
        style={{
          backgroundColor: 'rgba(30, 41, 59, 0.6)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '14px',
          padding: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: '18px', color: '#f8fafc', fontWeight: 700 }}>
            Active Consent Notice Version: 2026.11.01
          </h2>
          <p style={{ margin: '6px 0 0', fontSize: '13px', color: '#94a3b8' }}>
            Compiled JSON notice served from Edge CDN (Mumbai) in English + 11 Eighth Schedule Indian languages.
          </p>
        </div>

        <button
          onClick={() => alert('New notice version published to Edge CDN and synced with ConsentGate SDK.')}
          style={{
            backgroundColor: '#0284c7',
            color: '#ffffff',
            border: 'none',
            padding: '10px 18px',
            borderRadius: '8px',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          Publish New Version (v2026.12)
        </button>
      </div>

      {/* Itemized Purposes Table */}
      <div
        style={{
          backgroundColor: 'rgba(30, 41, 59, 0.6)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '14px',
          padding: '24px'
        }}
      >
        <h3 style={{ margin: '0 0 16px', fontSize: '15px', color: '#f8fafc', fontWeight: 600 }}>
          Itemized Processing Purposes (DPDP Act Section 6)
        </h3>

        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)', textAlign: 'left', color: '#94a3b8' }}>
              <th style={{ padding: '10px 12px' }}>Purpose ID</th>
              <th style={{ padding: '10px 12px' }}>Description</th>
              <th style={{ padding: '10px 12px' }}>Legal Basis</th>
              <th style={{ padding: '10px 12px' }}>Retention</th>
              <th style={{ padding: '10px 12px' }}>1-Click Withdrawal</th>
            </tr>
          </thead>
          <tbody>
            {purposes.map(p => (
              <tr key={p.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                <td style={{ padding: '12px', fontFamily: 'monospace', color: '#38bdf8' }}>{p.id}</td>
                <td style={{ padding: '12px', color: '#f8fafc', fontWeight: 500 }}>{p.name}</td>
                <td style={{ padding: '12px' }}>
                  <span
                    style={{
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      backgroundColor: p.basis === 'CONSENT' ? 'rgba(56, 189, 248, 0.15)' : 'rgba(234, 179, 8, 0.15)',
                      color: p.basis === 'CONSENT' ? '#38bdf8' : '#facc15'
                    }}
                  >
                    {p.basis}
                  </span>
                </td>
                <td style={{ padding: '12px', color: '#94a3b8' }}>{p.retention} days</td>
                <td style={{ padding: '12px', color: '#4ade80' }}>Enabled (Sec 6(4))</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Add Purpose Form */}
        <div style={{ marginTop: '20px', display: 'flex', gap: '12px' }}>
          <input
            type="text"
            placeholder="New Purpose Name (e.g. WhatsApp Invoicing)"
            value={newPurposeName}
            onChange={e => setNewPurposeName(e.target.value)}
            style={{
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              color: '#f8fafc',
              padding: '8px 12px',
              borderRadius: '6px',
              fontSize: '12px',
              flex: 1
            }}
          />
          <input
            type="number"
            placeholder="Retention Days"
            value={newRetention}
            onChange={e => setNewRetention(parseInt(e.target.value, 10))}
            style={{
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              color: '#f8fafc',
              padding: '8px 12px',
              borderRadius: '6px',
              fontSize: '12px',
              width: '120px'
            }}
          />
          <button
            onClick={handleAddPurpose}
            style={{
              backgroundColor: '#1e293b',
              color: '#38bdf8',
              border: '1px solid #38bdf8',
              padding: '8px 16px',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            + Add Purpose
          </button>
        </div>
      </div>
    </div>
  );
};
