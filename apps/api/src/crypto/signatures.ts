import * as crypto from 'node:crypto';

export function signWebhookPayload(
  secret: string,
  payload: Record<string, unknown>,
  timestamp: number = Math.floor(Date.now() / 1000)
): { signatureHeader: string; rawBody: string } {
  const rawBody = JSON.stringify(payload);
  const signaturePayload = `${timestamp}.${rawBody}`;
  const hmac = crypto
    .createHmac('sha256', secret)
    .update(signaturePayload)
    .digest('hex');

  const signatureHeader = `t=${timestamp},v1=${hmac}`;
  return { signatureHeader, rawBody };
}

export function verifyWebhookSignature(
  secret: string,
  rawBody: string,
  signatureHeader: string,
  toleranceSeconds: number = 300 // 5 minutes max clock skew
): boolean {
  if (!signatureHeader) return false;

  const parts = signatureHeader.split(',');
  let timestampStr: string | null = null;
  let signature: string | null = null;

  for (const part of parts) {
    const [k, v] = part.split('=');
    if (k === 't') timestampStr = v;
    if (k === 'v1') signature = v;
  }

  if (!timestampStr || !signature) return false;

  const timestamp = parseInt(timestampStr, 10);
  const now = Math.floor(Date.now() / 1000);

  if (Math.abs(now - timestamp) > toleranceSeconds) {
    return false; // Timestamp outside tolerance window
  }

  const expectedPayload = `${timestampStr}.${rawBody}`;
  const expectedHmac = crypto
    .createHmac('sha256', secret)
    .update(expectedPayload)
    .digest('hex');

  return crypto.timingSafeEqual(
    Buffer.from(signature, 'hex'),
    Buffer.from(expectedHmac, 'hex')
  );
}
