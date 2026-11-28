import { Request, Response, NextFunction } from 'express';
import { VouchGuardOptions } from './types.js';
import { VouchGuardClient } from './client.js';

let globalClient: VouchGuardClient | null = null;

export function configureVouchGuard(options: VouchGuardOptions): VouchGuardClient {
  globalClient = new VouchGuardClient(options);
  return globalClient;
}

export function defaultUserIdExtractor(req: Request): string | undefined {
  // 1. Check req.user (Passport, JWT auth middlewares)
  const reqUser = (req as any).user;
  if (reqUser) {
    if (typeof reqUser === 'string') return reqUser;
    if (reqUser.id) return String(reqUser.id);
    if (reqUser.userId) return String(reqUser.userId);
    if (reqUser.phone) return String(reqUser.phone);
    if (reqUser.email) return String(reqUser.email);
  }

  // 2. Check HTTP headers
  const headerId = req.headers['x-user-id'] || req.headers['x-user-phone'] || req.headers['x-user-email'];
  if (headerId && typeof headerId === 'string') {
    return headerId;
  }

  // 3. Check request body
  if (req.body && typeof req.body === 'object') {
    if (req.body.userId) return String(req.body.userId);
    if (req.body.user_id) return String(req.body.user_id);
    if (req.body.phone) return String(req.body.phone);
    if (req.body.email) return String(req.body.email);
  }

  // 4. Check query params
  if (req.query) {
    if (req.query.userId) return String(req.query.userId);
    if (req.query.phone) return String(req.query.phone);
  }

  return undefined;
}

export function requireConsent(
  purposeId: string,
  options?: Partial<VouchGuardOptions>
) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    let client = globalClient;
    if (options && options.secretKey) {
      client = new VouchGuardClient(options as VouchGuardOptions);
    }

    if (!client) {
      return next(
        new Error(
          'Vouch Guard is not configured. Call configureVouchGuard({ secretKey: "sk_live_..." }) before using requireConsent().'
        )
      );
    }

    const extractor = options?.extractUserId || defaultUserIdExtractor;
    const userId = extractor(req);

    if (!userId) {
      // FinTech fail-closed: if identity cannot be determined, block processing
      res.status(401).json({
        error: 'IDENTITY_REQUIRED',
        message: 'Unable to verify DPDP consent: User identity could not be resolved from request.',
        purpose_id: purposeId
      });
      return;
    }

    try {
      const check = await client.checkConsent(userId, purposeId);

      if (check.granted) {
        // Tag request with consent verification metadata
        (req as any).vouchConsent = {
          verified: true,
          purpose_id: purposeId,
          cached: check.cached,
          durationMs: check.durationMs
        };
        return next();
      }

      // Consent Denied
      if (options?.onConsentDenied) {
        return options.onConsentDenied(req, res, purposeId);
      }

      res.status(403).json({
        error: 'DPDP_CONSENT_REQUIRED',
        message: `Processing prohibited: Active consent required under Section 6 of India's Digital Personal Data Protection Act, 2023 for purpose "${purposeId}".`,
        purpose_id: purposeId,
        statute: 'DPDP_SEC_6',
        compliance_guidance: 'Direct user to Vouch Consent Gate or Privacy Center to grant itemized consent.'
      });
    } catch (err: any) {
      next(err);
    }
  };
}
