import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

const EXPECTED_CURRENCY = 'NGN';

type PlanId = 'pc' | 'mobile';

const PLAN_CONFIG: Record<
  PlanId,
  {
    amountNgn: number;
    amountKobo: number;
    label: string;
    sheetPlanLabel: string;
    productName: string;
  }
> = {
  pc: {
    amountNgn: 30000,
    amountKobo: 3000000,
    label: 'PC Edition',
    sheetPlanLabel: 'PC Edition — ₦30,000 (1-Time)',
    productName: 'YT Automator (PC Edition) — ₦30,000 One-Time Payment',
  },
  mobile: {
    amountNgn: 15000,
    amountKobo: 1500000,
    label: 'Mobile Edition',
    sheetPlanLabel: 'Mobile Edition — ₦15,000 (1-Time)',
    productName: 'YT Automator (Mobile Edition) — ₦15,000 One-Time Payment',
  },
};

function normalizePlan(value: unknown): PlanId {
  return typeof value === 'string' && value.trim().toLowerCase() === 'mobile' ? 'mobile' : 'pc';
}

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req: VercelRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    try {
      const parsed = JSON.parse(req.body);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  if (Buffer.isBuffer(req.body)) {
    try {
      const parsed = JSON.parse(req.body.toString('utf8'));
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  if (chunks.length === 0) return {};
  try {
    const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function getSiteUrl(req: VercelRequest): string {
  const configured = (process.env.NEXT_PUBLIC_SITE_URL || process.env.APP_URL || '').trim();
  if (configured) {
    const cleaned = configured.replace(/\/+$/, '');
    if (/^https?:\/\//i.test(cleaned)) {
      return cleaned;
    }
    return `https://${cleaned}`;
  }
  const protoHeader = req.headers['x-forwarded-proto'];
  const proto = Array.isArray(protoHeader) ? protoHeader[0] : protoHeader || 'https';
  const hostHeader = req.headers['x-forwarded-host'] || req.headers.host;
  const host = Array.isArray(hostHeader) ? hostHeader[0] : hostHeader || 'localhost:3000';
  return `${proto}://${host}`;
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

function generatePaymentReference(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = crypto.randomBytes(6).toString('hex').toUpperCase();
  return `YTA_${ts}_${rand}`;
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

    const raw = await readJsonBody(req);
    const errors: Record<string, string> = {};

    const plan = normalizePlan(raw.plan);
    const planConfig = PLAN_CONFIG[plan];

    const fullName =
      typeof raw.fullName === 'string' ? raw.fullName.trim().replace(/\s+/g, ' ') : '';
    const email = typeof raw.email === 'string' ? raw.email.trim().toLowerCase() : '';
    const whatsappRaw = typeof raw.whatsapp === 'string' ? raw.whatsapp.trim() : '';
    const githubRaw =
      typeof raw.githubUsername === 'string' ? raw.githubUsername.trim().replace(/^@+/, '') : '';

    const confirmComputer = raw.confirmComputer === true;
    const confirmAgent = raw.confirmAgent === true;
    const confirmApiSeparate = raw.confirmApiSeparate === true;

    if (fullName.length < 2 || fullName.length > 120) {
      errors.fullName = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 160) {
      errors.email = 'Please enter a valid email address.';
    }
    const digitsOnly = whatsappRaw.replace(/[^\d]/g, '');
    if (digitsOnly.length < 7 || digitsOnly.length > 16) {
      errors.whatsapp = 'Please enter a valid WhatsApp number (include country code).';
    }

    if (plan === 'pc') {
      if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/.test(githubRaw)) {
        errors.githubUsername = 'Enter a valid GitHub username (letters, numbers, hyphens only).';
      }
      if (!confirmComputer) {
        errors.confirmComputer = 'Please confirm you have a Windows 10/11 or macOS computer.';
      }
      if (!confirmAgent) {
        errors.confirmAgent =
          'Please confirm you understand a capable coding agent is needed for installation/help.';
      }
    } else {
      if (githubRaw && !/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/.test(githubRaw)) {
        errors.githubUsername = 'Enter a valid GitHub username or leave blank for Mobile Edition.';
      }
      if (!confirmComputer) {
        errors.confirmComputer = 'Please confirm you are purchasing the Mobile Edition for phone use.';
      }
    }

    if (!confirmApiSeparate) {
      errors.confirmApiSeparate =
        'Please confirm you understand optional AI API costs (such as Gemini) are separate.';
    }

    if (Object.keys(errors).length > 0) {
      sendJson(res, 400, {
        ok: false,
        error: 'Please check your checkout details and try again.',
        fieldErrors: errors,
      });
      return;
    }

    const paystackSecretKey = (process.env.PAYSTACK_SECRET_KEY || '').trim();
    if (!paystackSecretKey) {
      sendJson(res, 503, {
        ok: false,
        error:
          'Paystack is not configured on this server yet. Add PAYSTACK_SECRET_KEY in your Vercel Environment Variables and redeploy.',
      });
      return;
    }

    const whatsapp = whatsappRaw.startsWith('+') ? `+${digitsOnly}` : digitsOnly;
    const reference = generatePaymentReference();
    const callbackUrl = `${getSiteUrl(req)}/success`;

    const utmInput =
      raw.utm && typeof raw.utm === 'object' ? (raw.utm as Record<string, unknown>) : {};
    const utm: Record<string, string> = {};
    for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'ttclid']) {
      const val = utmInput[key];
      if (typeof val === 'string' && val.trim()) {
        utm[key] = val.trim().slice(0, 120);
      }
    }
    const utmSummary = Object.entries(utm)
      .map(([k, v]) => `${k}=${v}`)
      .join('; ');

    const cleanEnv = (val: string | undefined) => (val || '').trim().replace(/^["']|["']$/g, '');
    const webhookUrl = cleanEnv(process.env.GOOGLE_SHEETS_WEBHOOK_URL);
    const webhookSecret = cleanEnv(
      process.env.GOOGLE_SHEETS_WEBHOOK_SECRET || process.env.WEBHOOK_SECRET
    );

    const syncPendingToSheets = async (): Promise<'synced' | 'unconfigured' | 'failed'> => {
      if (!webhookUrl || !webhookSecret) {
        console.warn(
          '[Sheets] Skipped upsert_pending: GOOGLE_SHEETS_WEBHOOK_URL or GOOGLE_SHEETS_WEBHOOK_SECRET is missing in Vercel env vars.'
        );
        return 'unconfigured';
      }
      if (!webhookUrl.startsWith('https://')) {
        console.error('[Sheets] Invalid GOOGLE_SHEETS_WEBHOOK_URL: must start with https://');
        return 'failed';
      }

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
            action: 'upsert_pending',
            record: {
              dateRegistered: sanitizeSheetCell(new Date().toISOString()),
              fullName: sanitizeSheetCell(fullName),
              email: sanitizeSheetCell(email),
              whatsapp: sanitizeSheetCell(whatsapp),
              githubUsername: sanitizeSheetCell(plan === 'mobile' ? githubRaw || 'N/A (Mobile)' : githubRaw),
              paymentReference: sanitizeSheetCell(reference),
              amountExpected: planConfig.amountNgn,
              amountPaid: 0,
              paymentStatus: 'Pending (Not Paid)',
              paymentDate: '',
              githubInvitationStatus:
                plan === 'mobile' ? 'N/A (Mobile)' : 'Not Sent Yet',
              communityAccessStatus: 'Not Added Yet',
              paymentType: planConfig.sheetPlanLabel,
              notes: sanitizeSheetCell(utmSummary),
            },
          }),
        });

        const sheetText = await sheetRes.text();
        if (!sheetRes.ok) {
          console.error(`[Sheets] HTTP ${sheetRes.status} on upsert_pending:`, sheetText.slice(0, 300));
          return 'failed';
        }
        if (sheetText.trim().startsWith('<')) {
          console.error(
            '[Sheets] Apps Script returned an HTML page instead of JSON. In Apps Script -> Deploy -> Manage deployments -> Edit, set "Who has access" to "Anyone" and deploy a new version.'
          );
          return 'failed';
        }
        try {
          const parsed = JSON.parse(sheetText) as { ok?: boolean; error?: string; operation?: string; row?: number };
          if (parsed.ok === false) {
            console.error('[Sheets] Apps Script rejected upsert_pending:', parsed.error || sheetText);
            return 'failed';
          }
          console.log(`[Sheets] upsert_pending succeeded (${parsed.operation || 'ok'}, row ${parsed.row ?? '?'}):`, reference);
          return 'synced';
        } catch {
          console.warn('[Sheets] Unexpected non-JSON Apps Script response:', sheetText.slice(0, 200));
          return 'failed';
        }
      } catch (err) {
        console.error(
          '[Sheets] Network/timeout error on upsert_pending:',
          err instanceof Error ? err.message : String(err)
        );
        return 'failed';
      }
    };

    const callPaystackInit = async () =>
      fetch('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${paystackSecretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          amount: planConfig.amountKobo,
          currency: EXPECTED_CURRENCY,
          reference,
          callback_url: callbackUrl,
          metadata: {
            plan,
            planLabel: planConfig.label,
            fullName,
            whatsapp,
            githubUsername: plan === 'mobile' ? githubRaw || 'N/A (Mobile)' : githubRaw,
            utm,
            product: planConfig.productName,
          },
        }),
      });

    // Run Google Sheets pending-row write and Paystack initialization concurrently so Apps Script cold starts complete before redirect
    const [sheetSyncStatus, paystackRes] = await Promise.all([syncPendingToSheets(), callPaystackInit()]);

    const paystackText = await paystackRes.text();
    let data: {
      status?: boolean;
      message?: string;
      data?: { authorization_url?: string; reference?: string };
    } = {};
    try {
      data = paystackText ? (JSON.parse(paystackText) as typeof data) : {};
    } catch {
      sendJson(res, 502, {
        ok: false,
        error: `Paystack returned an unexpected response (HTTP ${paystackRes.status}). Please try again.`,
      });
      return;
    }

    if (!paystackRes.ok || !data.status || !data.data?.authorization_url) {
      sendJson(res, 502, {
        ok: false,
        error: data.message || `Paystack rejected checkout initialization (HTTP ${paystackRes.status}).`,
      });
      return;
    }

    sendJson(res, 200, {
      ok: true,
      mode: 'paystack',
      plan,
      planLabel: planConfig.label,
      reference: data.data.reference || reference,
      authorizationUrl: data.data.authorization_url,
      amountNgn: planConfig.amountNgn,
      sheetSync: sheetSyncStatus,
    });
  } catch (err) {
    sendJson(res, 500, {
      ok: false,
      error:
        err instanceof Error
          ? `Checkout initialization failed: ${err.message}`
          : 'Unexpected error starting Paystack checkout.',
    });
  }
}
