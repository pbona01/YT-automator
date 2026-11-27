import type { IncomingMessage, ServerResponse } from 'node:http';

const DEFAULT_SUPPORT_EMAIL = 'benedictpeter2008@gmail.com';
const DEFAULT_SUPPORT_WHATSAPP = 'https://wa.me/2349042149436';

export default function handler(req: IncomingMessage, res: ServerResponse): void {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ ok: false, error: 'Method not allowed.' }));
    return;
  }

  res.statusCode = 200;
  res.end(
    JSON.stringify({
      paystackConfigured: Boolean((process.env.PAYSTACK_SECRET_KEY || '').trim()),
      supportEmail: (process.env.SUPPORT_EMAIL || DEFAULT_SUPPORT_EMAIL).trim(),
      supportWhatsapp: (process.env.SUPPORT_WHATSAPP || DEFAULT_SUPPORT_WHATSAPP).trim(),
    })
  );
}
