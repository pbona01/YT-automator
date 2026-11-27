import type { ServerResponse } from 'node:http';
import {
  DEFAULT_SUPPORT_EMAIL,
  DEFAULT_SUPPORT_WHATSAPP,
  sendJson,
  type VercelLikeRequest,
} from '../_lib/paystack';

export default function handler(req: VercelLikeRequest, res: ServerResponse): void {
  if (req.method !== 'GET') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
    return;
  }

  sendJson(res, 200, {
    paystackConfigured: Boolean((process.env.PAYSTACK_SECRET_KEY || '').trim()),
    supportEmail: (process.env.SUPPORT_EMAIL || DEFAULT_SUPPORT_EMAIL).trim(),
    supportWhatsapp: (process.env.SUPPORT_WHATSAPP || DEFAULT_SUPPORT_WHATSAPP).trim(),
  });
}
