import type { ServerResponse } from 'node:http';
import {
  EXPECTED_AMOUNT_KOBO,
  EXPECTED_AMOUNT_NGN,
  readRawBody,
  sendJson,
  syncOrderToGoogleSheets,
  validatePaystackTransaction,
  verifyPaystackSignature,
  type PaystackTransactionPayload,
  type VercelLikeRequest,
} from '../_lib/paystack';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(
  req: VercelLikeRequest,
  res: ServerResponse
): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
    return;
  }

  const secretKey = (process.env.PAYSTACK_SECRET_KEY || '').trim();
  if (!secretKey) {
    sendJson(res, 503, {
      ok: false,
      error: 'Paystack webhook verification is not configured on this server.',
    });
    return;
  }

  const rawBody = await readRawBody(req);
  const sigHeader = req.headers['x-paystack-signature'];
  const signature = Array.isArray(sigHeader) ? sigHeader[0] : sigHeader;

  if (!verifyPaystackSignature(rawBody, signature, secretKey)) {
    sendJson(res, 401, { ok: false, error: 'Invalid Paystack signature.' });
    return;
  }

  let eventBody: { event?: string; data?: PaystackTransactionPayload };
  try {
    eventBody = JSON.parse(rawBody.toString('utf8'));
  } catch {
    sendJson(res, 400, { ok: false, error: 'Malformed webhook JSON payload.' });
    return;
  }

  if (eventBody.event !== 'charge.success' || !eventBody.data) {
    sendJson(res, 200, { ok: true, ignored: true });
    return;
  }

  const tx = eventBody.data;
  const validation = validatePaystackTransaction(tx);
  if (!validation.valid || !tx.reference) {
    sendJson(res, 400, { ok: false, error: validation.reason || 'Invalid transaction.' });
    return;
  }

  const paidDate = tx.paid_at || new Date().toISOString();
  const amountPaidNgn = Math.round((tx.amount || EXPECTED_AMOUNT_KOBO) / 100);

  const sheetRes = await syncOrderToGoogleSheets('mark_paid', {
    dateRegistered: paidDate,
    fullName: tx.metadata?.fullName || '',
    email: tx.customer?.email || '',
    whatsapp: tx.metadata?.whatsapp || '',
    githubUsername: tx.metadata?.githubUsername || '',
    paymentReference: tx.reference,
    amountExpected: EXPECTED_AMOUNT_NGN,
    amountPaid: amountPaidNgn,
    paymentStatus: 'Paid',
    paymentDate: paidDate,
    githubInvitationStatus: 'Pending Manual Invite',
    communityAccessStatus: 'Pending Bene Mentorship Onboarding (1 Month Free)',
    paymentType: 'One-Time Payment (Optional ₦5,000/mo after month 1)',
    notes: '',
  });

  if (!sheetRes.ok) {
    // Return 500 so Paystack safely retries if Google Sheets had a transient outage
    sendJson(res, 500, {
      ok: false,
      error: 'Failed to persist paid record to Google Sheets; retry requested.',
    });
    return;
  }

  sendJson(res, 200, {
    ok: true,
    reference: tx.reference,
    paymentStatus: 'Paid',
  });
}
