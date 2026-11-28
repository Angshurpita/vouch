// Sample Express Auth Route leaking PII to logs and containing test Indian PII fixtures
import { Request, Response } from 'express';

export function handleLogin(req: Request, res: Response) {
  const { phone, password } = req.body;

  // VIOLATION 1: Unmasked log leaking mobile number and password
  console.log('Incoming login attempt:', req.body.phone, req.body.password);

  // VIOLATION 2: Hardcoded test PAN number
  const testPan = 'ABCDE1234F';

  // VIOLATION 3: Hardcoded Indian phone number
  const supportPhone = '+919876543210';

  // VIOLATION 4: Hardcoded Indian Aadhaar number (valid Verhoeff checksum)
  const testAadhaar = '2345 6789 0124';

  // VIOLATION 5: Minor processing without guardian consent
  const is_minor = true;

  res.json({ success: true, testPan, supportPhone, testAadhaar, is_minor });
}
