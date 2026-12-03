import type { IncomingMessage, ServerResponse } from 'node:http';

const EXPECTED_CURRENCY = 'NGN';
const DEFAULT_SUPPORT_EMAIL = 'benedictpeter2008@gmail.com';
const DEFAULT_SUPPORT_WHATSAPP = 'https://wa.me/2349042149436';

type PlanId = 'pc' | 'mobile';

const PLAN_CONFIG: Record<
  PlanId,
  { amountNgn: number; amountKobo: number; label: string; sheetPlanLabel: string }
> = {
  pc: {
    amountNgn: 30000,
    amountKobo: 3000000,
    label: 'PC Edition',
    sheetPlanLabel: 'PC Edition — ₦30,000 (1-Time)',
  },
  mobile: {
    amountNgn: 15000,
    amountKobo: 1500000,
    label: 'Mobile Edition',
    sheetPlanLabel: 'Mobile Edition — ₦15,000 (1-Time)',
  },
};

function normalizePlan(value: unknown): PlanId {
  return typeof value === 'string' && value.trim().toLowerCase() === 'mobile' ? 'mobile' : 'pc';
}

interface VercelRequest extends IncomingMessage {
  query?: Record<string, string | string[] | undefined>;
}

interface PaystackTransactionPayload {
  reference?: string;
  status?: string;
  amount?: number;
  currency?: string;
  paid_at?: string;
  customer?: { email?: string };
  metadata?: {
    plan?: string;
    planLabel?: string;
    fullName?: string;
    whatsapp?: string;
    githubUsername?: string;
  };
}

function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function getQueryParam(req: VercelRequest, key: string): string | undefined {
  if (req.query && key in req.query) {
    const val = req.query[key];
    return Array.isArray(val) ? val[0] : val;
  }
  if (!req.url) return undefined;
  try {
    const parsed = new URL(req.url, 'http://localhost');
    return parsed.searchParams.get(key) || undefined;
  } catch {
    return undefined;
  }
}

function sanitizeSheetCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  const str = String(value).replace(/\r\n|\r|\n/g, ' ').trim();
  if (!str) return '';
  const first = str.charAt(0);
  if (first === '=' || first === '+' || first === '-' || first === '@' || first === '\t') {
    return `'${str}`;
  }
  return str;
}

export default async function handler(
  req: VercelRequest,
  res: ServerResponse
): Promise<void> {
  try {
    if (req.method !== 'GET') {
      sendJson(res, 405, { ok: false, verified: false, error: 'Method not allowed.' });
      return;
    }

    const reference = (getQueryParam(req, 'reference') || getQueryParam(req, 'trxref') || '').trim();
    if (!/^[A-Za-z0-9_-]{8,80}$/.test(reference)) {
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

    const verifyRes = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${paystackSecretKey}`,
        },
      }
    );

    const verifyText = await verifyRes.text();
    let verifyJson: {
      status?: boolean;
      message?: string;
      data?: PaystackTransactionPayload;
    } = {};
    try {
      verifyJson = verifyText ? (JSON.parse(verifyText) as typeof verifyJson) : {};
    } catch {
      sendJson(res, 502, {
        ok: false,
        verified: false,
        reference,
        error: `Paystack verification returned an unexpected response (HTTP ${verifyRes.status}).`,
      });
      return;
    }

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
    if (tx.reference !== reference) {
      sendJson(res, 200, {
        ok: true,
        verified: false,
        paymentStatus: 'Failed',
        reference,
        error: 'Transaction reference mismatch.',
      });
      return;
    }
    if (tx.status !== 'success') {
      sendJson(res, 200, {
        ok: true,
        verified: false,
        paymentStatus: 'Failed',
        reference,
        error: `Payment status is "${tx.status || 'unknown'}", not success.`,
      });
      return;
    }
    const plan = normalizePlan(tx.metadata?.plan);
    const planConfig = PLAN_CONFIG[plan];

    if (Number(tx.amount) !== planConfig.amountKobo) {
      sendJson(res, 200, {
        ok: true,
        verified: false,
        paymentStatus: 'Failed',
        reference,
        error: `Paid amount (${tx.amount}) does not match expected ₦${planConfig.amountNgn.toLocaleString('en-NG')} for ${planConfig.label}.`,
      });
      return;
    }
    if ((tx.currency || '').toUpperCase() !== EXPECTED_CURRENCY) {
      sendJson(res, 200, {
        ok: true,
        verified: false,
        paymentStatus: 'Failed',
        reference,
        error: `Currency "${tx.currency || 'unknown'}" does not match ${EXPECTED_CURRENCY}.`,
      });
      return;
    }

    const paidDate = tx.paid_at || new Date().toISOString();
    const amountPaidNgn = Math.round((tx.amount || planConfig.amountKobo) / 100);

    const cleanEnv = (val: string | undefined) => (val || '').trim().replace(/^["']|["']$/g, '');
    const webhookUrl = cleanEnv(process.env.GOOGLE_SHEETS_WEBHOOK_URL);
    const webhookSecret = cleanEnv(
      process.env.GOOGLE_SHEETS_WEBHOOK_SECRET || process.env.WEBHOOK_SECRET
    );
    if (webhookUrl && webhookSecret && webhookUrl.startsWith('https://')) {
      try {
        const sheetRes = await fetch(webhookUrl, {
          method: 'POST',
          redirect: 'follow',
          headers: {
            'Content-Type': 'text/plain;charset=utf-8',
          },
          signal: AbortSignal.timeout(8000),
          body: JSON.stringify({
            secret: webhookSecret,
            action: 'mark_paid',
            record: {
              dateRegistered: sanitizeSheetCell(paidDate),
              fullName: sanitizeSheetCell(tx.metadata?.fullName || ''),
              email: sanitizeSheetCell(tx.customer?.email || ''),
              whatsapp: sanitizeSheetCell(tx.metadata?.whatsapp || ''),
              githubUsername: sanitizeSheetCell(
                plan === 'mobile'
                  ? tx.metadata?.githubUsername || 'N/A (Mobile)'
                  : tx.metadata?.githubUsername || ''
              ),
              paymentReference: sanitizeSheetCell(reference),
              amountExpected: planConfig.amountNgn,
              amountPaid: amountPaidNgn,
              paymentStatus: 'Paid',
              paymentDate: sanitizeSheetCell(paidDate),
              githubInvitationStatus:
                plan === 'mobile' ? 'N/A (Mobile)' : 'Not Sent Yet',
              communityAccessStatus: 'Not Added Yet',
              paymentType: planConfig.sheetPlanLabel,
              notes: '',
            },
          }),
        });
        const sheetText = await sheetRes.text();
        if (!sheetRes.ok || sheetText.trim().startsWith('<')) {
          console.error('[Sheets] mark_paid failed:', sheetRes.status, sheetText.slice(0, 250));
        } else {
          try {
            const parsed = JSON.parse(sheetText) as { ok?: boolean; error?: string };
            if (parsed.ok === false) {
              console.error('[Sheets] Apps Script rejected mark_paid:', parsed.error || sheetText);
            }
          } catch {
            // Non-JSON plain response
          }
        }
      } catch (err) {
        console.error(
          '[Sheets] mark_paid network/timeout error:',
          err instanceof Error ? err.message : String(err)
        );
      }
    }

    sendJson(res, 200, {
      ok: true,
      verified: true,
      testMode: paystackSecretKey.startsWith('sk_test_'),
      plan,
      planLabel: planConfig.label,
      reference,
      fullName: tx.metadata?.fullName || '',
      email: tx.customer?.email || '',
      githubUsername:
        plan === 'mobile'
          ? tx.metadata?.githubUsername || 'N/A (Mobile)'
          : tx.metadata?.githubUsername || '',
      amountPaidNgn,
      paymentDate: paidDate,
      welcomeEmailStatus: 'Skipped (Unconfigured)',
      supportEmail: (process.env.SUPPORT_EMAIL || DEFAULT_SUPPORT_EMAIL).trim(),
      supportWhatsapp: (process.env.SUPPORT_WHATSAPP || DEFAULT_SUPPORT_WHATSAPP).trim(),
    });
  } catch (err) {
    sendJson(res, 502, {
      ok: false,
      verified: false,
      error:
        err instanceof Error
          ? `Could not verify payment right now: ${err.message}`
          : 'Could not verify your payment right now. Please refresh or contact support with your reference.',
    });
  }
}
