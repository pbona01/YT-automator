import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

const EXPECTED_CURRENCY = 'NGN';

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
  body?: unknown;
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

export const config = {
  api: {
    bodyParser: false,
  },
};

function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

async function readRawBody(req: VercelRequest): Promise<Buffer> {
  if (Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === 'string') return Buffer.from(req.body, 'utf8');
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  if (chunks.length > 0) return Buffer.concat(chunks);
  if (req.body && typeof req.body === 'object') {
    return Buffer.from(JSON.stringify(req.body), 'utf8');
  }
  return Buffer.alloc(0);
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

function verifyPaystackSignature(
  rawBody: Buffer,
  signatureHeader: string | undefined,
  secretKey: string
): boolean {
  if (!signatureHeader || !secretKey || rawBody.length === 0) return false;
  const expectedHex = crypto.createHmac('sha512', secretKey).update(rawBody).digest('hex');
  const providedBuf = Buffer.from(signatureHeader.trim().toLowerCase(), 'utf8');
  const expectedBuf = Buffer.from(expectedHex.toLowerCase(), 'utf8');
  if (providedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}

export default async function handler(
  req: VercelRequest,
  res: ServerResponse
): Promise<void> {
  try {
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
    const reference = (tx.reference || '').trim();
    const plan = normalizePlan(tx.metadata?.plan);
    const planConfig = PLAN_CONFIG[plan];

    if (
      !/^[A-Za-z0-9_-]{8,80}$/.test(reference) ||
      tx.status !== 'success' ||
      Number(tx.amount) !== planConfig.amountKobo ||
      (tx.currency || '').toUpperCase() !== EXPECTED_CURRENCY
    ) {
      sendJson(res, 400, { ok: false, error: 'Invalid Paystack charge payload.' });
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
      let sheetRejected = !sheetRes.ok || sheetText.trim().startsWith('<');
      if (!sheetRejected) {
        try {
          const parsed = JSON.parse(sheetText) as { ok?: boolean; error?: string };
          if (parsed.ok === false) {
            sheetRejected = true;
            console.error('[Sheets] Webhook rejected mark_paid:', parsed.error || sheetText);
          }
        } catch {
          // Accept non-JSON 200 echo
        }
      }

      if (sheetRejected) {
        console.error('[Sheets] Webhook sync failed:', sheetRes.status, sheetText.slice(0, 250));
        sendJson(res, 500, {
          ok: false,
          error: 'Failed to persist paid record to Google Sheets; retry requested.',
        });
        return;
      }
    }

    sendJson(res, 200, {
      ok: true,
      reference,
      paymentStatus: 'Paid',
    });
  } catch (err) {
    sendJson(res, 500, {
      ok: false,
      error: err instanceof Error ? err.message : 'Unexpected webhook error.',
    });
  }
}
