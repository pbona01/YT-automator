import type { ServerResponse } from 'node:http';
import {
  EXPECTED_AMOUNT_KOBO,
  EXPECTED_AMOUNT_NGN,
  EXPECTED_CURRENCY,
  generatePaymentReference,
  getSiteUrl,
  readJsonBody,
  sendJson,
  syncOrderToGoogleSheets,
  validateCheckoutInput,
  type VercelLikeRequest,
} from '../_lib/paystack';

export default async function handler(
  req: VercelLikeRequest,
  res: ServerResponse
): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
    return;
  }

  const body = await readJsonBody(req);
  const validation = validateCheckoutInput(body);
  if (!validation.valid || !validation.data) {
    sendJson(res, 400, {
      ok: false,
      error: 'Please check your checkout details and try again.',
      fieldErrors: validation.errors,
    });
    return;
  }

  const customer = validation.data;
  const paystackSecretKey = (process.env.PAYSTACK_SECRET_KEY || '').trim();
  if (!paystackSecretKey) {
    sendJson(res, 503, {
      ok: false,
      error:
        'Paystack is not configured on this server yet. Add PAYSTACK_SECRET_KEY in your Vercel Environment Variables and redeploy.',
    });
    return;
  }

  const reference = generatePaymentReference('YTA');
  const callbackUrl = `${getSiteUrl(req)}/success`;

  const utmSummary = Object.entries(customer.utm)
    .map(([k, v]) => `${k}=${v}`)
    .join('; ');

  // Record pending customer row in Google Sheets (non-blocking if Sheets isn't configured yet)
  await syncOrderToGoogleSheets('upsert_pending', {
    dateRegistered: new Date().toISOString(),
    fullName: customer.fullName,
    email: customer.email,
    whatsapp: customer.whatsapp,
    githubUsername: customer.githubUsername,
    paymentReference: reference,
    amountExpected: EXPECTED_AMOUNT_NGN,
    amountPaid: 0,
    paymentStatus: 'Pending',
    paymentDate: '',
    githubInvitationStatus: 'Pending Manual Invite',
    communityAccessStatus: 'Pending Bene Mentorship Onboarding (1 Month Free)',
    paymentType: 'One-Time Payment (Optional ₦5,000/mo after month 1)',
    notes: utmSummary,
  });

  try {
    const paystackRes = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${paystackSecretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: customer.email,
        amount: EXPECTED_AMOUNT_KOBO, // Strictly server-controlled: ₦30,000 = 3,000,000 kobo
        currency: EXPECTED_CURRENCY,
        reference,
        callback_url: callbackUrl,
        metadata: {
          fullName: customer.fullName,
          whatsapp: customer.whatsapp,
          githubUsername: customer.githubUsername,
          utm: customer.utm,
          product: 'YT Automator — ₦30,000 One-Time Payment (+ 1 Month Free Updates & Community)',
        },
      }),
    });

    const data = (await paystackRes.json()) as {
      status?: boolean;
      message?: string;
      data?: { authorization_url?: string; reference?: string };
    };

    if (!paystackRes.ok || !data.status || !data.data?.authorization_url) {
      sendJson(res, 502, {
        ok: false,
        error: data.message || 'Unable to initialize Paystack checkout. Please try again.',
      });
      return;
    }

    sendJson(res, 200, {
      ok: true,
      mode: 'paystack',
      reference: data.data.reference || reference,
      authorizationUrl: data.data.authorization_url,
      amountNgn: EXPECTED_AMOUNT_NGN,
    });
  } catch {
    sendJson(res, 502, {
      ok: false,
      error: 'Could not reach Paystack right now. Please try again shortly.',
    });
  }
}
