# @vouchops/guard

> High-speed (<10ms) DPDP runtime consent enforcement middleware for Node.js and Express.

## Installation

```bash
npm install @vouchops/guard
```

## Quickstart (Express)

```typescript
import express from 'express';
import { requireConsent } from '@vouchops/guard';

const app = express();

app.post(
  '/api/send-promotional-sms',
  requireConsent({
    purposeId: 'marketing_sms',
    secretKey: process.env.VOUCH_SECRET_KEY!,
    mode: 'fail-closed' // 'fail-closed' for FinTech/HealthTech, 'fail-open' for high-volume D2C
  }),
  (req, res) => {
    res.json({ success: true, message: 'SMS dispatched' });
  }
);
```

## Performance & Invariants

- Sub-10ms evaluation using local micro-caching.
- Zero-PII: Evaluates user identifiers solely via HMAC-SHA256 hashes.

## License

MIT
