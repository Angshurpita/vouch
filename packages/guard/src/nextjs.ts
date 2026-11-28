import { VouchGuardOptions, ConsentCheckResult } from './types.js';
import { VouchGuardClient } from './client.js';

export async function verifyNextConsent(
  req: Request,
  purposeId: string,
  options: VouchGuardOptions
): Promise<ConsentCheckResult> {
  const client = new VouchGuardClient(options);

  // Extract user identifier from headers or cookies
  const headerId = req.headers.get('x-user-id') || req.headers.get('x-user-phone');
  const userId = headerId || 'anonymous';

  return client.checkConsent(userId, purposeId);
}
