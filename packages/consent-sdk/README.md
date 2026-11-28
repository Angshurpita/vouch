# @vouchops/consent-react

> Edge-first multilingual DPDP consent SDK for React and Vanilla JS (<15KB gzipped) compliant with India's DPDP Rules, 2025.

## Installation

```bash
npm install @vouchops/consent-react
```

## Quickstart (React)

```tsx
import React from 'react';
import { ConsentGate, ConsentModal, PrivacyCenter } from '@vouchops/consent-react';

export function App() {
  return (
    <ConsentGate
      publishableKey="pk_live_your_key"
      purposeId="marketing_sms"
      language="hi"
      fallback={<div>Consent required under Section 6 of DPDP Act</div>}
    >
      <MarketingWidget />
    </ConsentGate>
  );
}
```

## Eighth Schedule Indian Languages

Includes built-in notice templates in English, Hindi (हिन्दी), Tamil (தமிழ்), Telugu (తెలుగు), Bengali (বাংলা), Marathi (मराठी), Gujarati (ગુજરાતી), and Kannada (ಕನ್ನಡ).

## Zero-PII Invariant

User identifiers are hashed using `HMAC-SHA256` with tenant-specific salt before network ingestion. Plaintext PII is never stored.

## License

MIT
