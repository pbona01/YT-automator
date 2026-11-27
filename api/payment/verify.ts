import type { ServerResponse } from 'node:http';
import {
  DEFAULT_SUPPORT_EMAIL,
  DEFAULT_SUPPORT_WHATSAPP,
  EXPECTED_AMOUNT_KOBO,
  EXPECTED_AMOUNT_NGN,
  getQueryParam,
  isValidPaymentReference,
  sendJson,
  syncOrderToGoogleSheets,
  validatePaystackTransaction,
  type PaystackTransactionPayload,
  type VercelLikeRequest,
} from '../_lib/paystack';

export default async function handler(
  req: VercelLikeRequest,
  res: ServerResponse
): Promise<void> {
  if (req.method !== 'GET') {
    sendJson(res, 405, { ok: false, verified: false, error: 'Method not allowed.' });
    return;
  }

  const reference = getQueryParam(req, 'reference') || getQueryParam(req, 'trxref');
  if (!isValidPaymentReference(reference)) {
    sendJson(res, 400, {
      ok: false,
      verified: false,
      error: 'Invalid or missing payment reference.',
    });
    return;
  }

  const paystackSecretKey = (process.env.PAYSTACK_SECRET_KEY || '').trim();
  if (!paystackSecretKey) {
    sendJson(res, 503, {
      ok: false,
      verified: false,
      reference,
      error: 'Paystack verification is not configured on this server.',
    });
    return;
  }

  try {
    const verifyRes = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${paystackSecretKey}`,
        },
      }
    );

    const verifyJson = (await verifyRes.json()) as {
      status?: boolean;
      message?: string;
      data?: PaystackTransactionPayload;
    };

    if (!verifyRes.ok || !verifyJson.status || !verifyJson.data) {
      sendJson(res, 400, {
        ok: false,
        verified: false,
        reference,
        error: verifyJson.message || 'Unable to verify transaction with Paystack.',
      });
      return;
    }

    const tx = verifyJson.data;
    const check = validatePaystackTransaction(tx, reference);
    if (!check.valid) {
      sendJson(res, 200, {
        ok: true,
        verified: false,
        paymentStatus: 'Failed',
        reference,
        error: check.reason || 'Payment verification failed.',
      });
      return;
    }

    const paidDate = tx.paid_at || new Date().toISOString();
    const amountPaidNgn = Math.round((tx.amount || EXPECTED_AMOUNT_KOBO) / 100);

    await syncOrderToGoogleSheets('mark_paid', {
      dateRegistered: paidDate,
      fullName: tx.metadata?.fullName || '',
      email: tx.customer?.email || '',
      whatsapp: tx.metadata?.whatsapp || '',
      githubUsername: tx.metadata?.githubUsername || '',
      paymentReference: reference,
      amountExpected: EXPECTED_AMOUNT_NGN,
      amountPaid: amountPaidNgn,
      paymentStatus: 'Paid',
      paymentDate: paidDate,
      githubInvitationStatus: 'Pending Manual Invite',
      communityAccessStatus: 'Pending Bene Mentorship Onboarding (1 Month Free)',
      paymentType: 'One-Time Payment (Optional ₦5,000/mo after month 1)',
      notes: '',
    });

    sendJson(res, 200, {
      ok: true,
      verified: true,
      testMode: paystackSecretKey.startsWith('sk_test_'),
      reference,
      fullName: tx.metadata?.fullName || '',
      email: tx.customer?.email || '',
      githubUsername: tx.metadata?.githubUsername || '',
      amountPaidNgn,
      paymentDate: paidDate,
      welcomeEmailStatus: 'Skipped (Unconfigured)',
      supportEmail: (process.env.SUPPORT_EMAIL || DEFAULT_SUPPORT_EMAIL).trim(),
      supportWhatsapp: (process.env.SUPPORT_WHATSAPP || DEFAULT_SUPPORT_WHATSAPP).trim(),
    });
  } catch {
    sendJson(res, 502, {
      ok: false,
      verified: false,
      reference,
      error:
        'Could not verify your payment right now. Please refresh or contact support with your reference.',
    });
  }
}
