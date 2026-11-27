import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

export const EXPECTED_AMOUNT_NGN = 30000;
export const EXPECTED_AMOUNT_KOBO = 3000000;
export const EXPECTED_CURRENCY = 'NGN';
export const DEFAULT_SUPPORT_EMAIL = 'benedictpeter2008@gmail.com';
export const DEFAULT_SUPPORT_WHATSAPP = 'https://wa.me/2349042149436';

export interface VercelLikeRequest extends IncomingMessage {
  body?: unknown;
  query?: Record<string, string | string[] | undefined>;
}

export interface UtmAttribution {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  ttclid?: string;
}

export interface ValidatedCheckoutInput {
  fullName: string;
  email: string;
  whatsapp: string;
  githubUsername: string;
  confirmComputer: boolean;
  confirmAgent: boolean;
  confirmApiSeparate: boolean;
  utm: UtmAttribution;
}

export interface SheetOrderRecord {
  dateRegistered: string;
  fullName: string;
  email: string;
  whatsapp: string;
  githubUsername: string;
  paymentReference: string;
  amountExpected: number;
  amountPaid: number;
  paymentStatus: 'Pending' | 'Paid' | 'Failed';
  paymentDate: string;
  githubInvitationStatus: string;
  communityAccessStatus: string;
  paymentType: string;
  notes: string;
}

export interface PaystackTransactionPayload {
  reference?: string;
  status?: string;
  amount?: number;
  currency?: string;
  paid_at?: string;
  customer?: {
    email?: string;
  };
  metadata?: {
    fullName?: string;
    whatsapp?: string;
    githubUsername?: string;
    utm?: UtmAttribution;
  };
}

export function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

export async function readRawBody(req: VercelLikeRequest): Promise<Buffer> {
  if (Buffer.isBuffer(req.body)) {
    return req.body;
  }
  if (typeof req.body === 'string') {
    return Buffer.from(req.body, 'utf8');
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  if (chunks.length > 0) {
    return Buffer.concat(chunks);
  }
  if (req.body && typeof req.body === 'object') {
    return Buffer.from(JSON.stringify(req.body), 'utf8');
  }
  return Buffer.alloc(0);
}

export async function readJsonBody(req: VercelLikeRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as Record<string, unknown>;
  }
  const raw = await readRawBody(req);
  if (raw.length === 0) return {};
  try {
    const parsed = JSON.parse(raw.toString('utf8'));
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export function getQueryParam(req: VercelLikeRequest, key: string): string | undefined {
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

export function getSiteUrl(req: VercelLikeRequest): string {
  const configured = (process.env.NEXT_PUBLIC_SITE_URL || process.env.APP_URL || '').trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  const protoHeader = req.headers['x-forwarded-proto'];
  const proto = Array.isArray(protoHeader) ? protoHeader[0] : protoHeader || 'https';
  const hostHeader = req.headers['x-forwarded-host'] || req.headers.host;
  const host = Array.isArray(hostHeader) ? hostHeader[0] : hostHeader || 'localhost:3000';
  return `${proto}://${host}`;
}

export function sanitizeSheetCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  const str = String(value).replace(/\r\n|\r|\n/g, ' ').trim();
  if (!str) return '';
  const first = str.charAt(0);
  if (first === '=' || first === '+' || first === '-' || first === '@' || first === '\t') {
    return `'${str}`;
  }
  return str;
}

export function generatePaymentReference(prefix = 'YTA'): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = crypto.randomBytes(6).toString('hex').toUpperCase();
  return `${prefix}_${ts}_${rand}`;
}

export function isValidPaymentReference(ref: unknown): ref is string {
  return typeof ref === 'string' && /^[A-Za-z0-9_-]{8,80}$/.test(ref.trim());
}

export function validateCheckoutInput(raw: Record<string, unknown>): {
  valid: boolean;
  data?: ValidatedCheckoutInput;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  const fullName = typeof raw.fullName === 'string' ? raw.fullName.trim().replace(/\s+/g, ' ') : '';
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
  if (!confirmApiSeparate) {
    errors.confirmApiSeparate =
      'Please confirm you understand optional AI API costs (such as Gemini) are separate.';
  }

  const utmInput =
    raw.utm && typeof raw.utm === 'object' ? (raw.utm as Record<string, unknown>) : {};
  const utm: UtmAttribution = {};
  const utmKeys: (keyof UtmAttribution)[] = [
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_content',
    'utm_term',
    'ttclid',
  ];
  for (const key of utmKeys) {
    const val = utmInput[key];
    if (typeof val === 'string' && val.trim()) {
      utm[key] = val.trim().slice(0, 120);
    }
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  const formattedWhatsapp = whatsappRaw.startsWith('+') ? `+${digitsOnly}` : digitsOnly;

  return {
    valid: true,
    errors: {},
    data: {
      fullName,
      email,
      whatsapp: formattedWhatsapp,
      githubUsername: githubRaw,
      confirmComputer,
      confirmAgent,
      confirmApiSeparate,
      utm,
    },
  };
}

export function verifyPaystackSignature(
  rawBody: Buffer,
  signatureHeader: string | undefined,
  secretKey: string
): boolean {
  if (!signatureHeader || !secretKey || rawBody.length === 0) {
    return false;
  }
  const expectedHex = crypto.createHmac('sha512', secretKey).update(rawBody).digest('hex');
  const providedBuf = Buffer.from(signatureHeader.trim().toLowerCase(), 'utf8');
  const expectedBuf = Buffer.from(expectedHex.toLowerCase(), 'utf8');
  if (providedBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}

export function validatePaystackTransaction(
  tx: PaystackTransactionPayload,
  expectedReference?: string
): { valid: boolean; reason?: string } {
  if (!tx || typeof tx !== 'object') {
    return { valid: false, reason: 'Missing transaction payload.' };
  }
  if (!isValidPaymentReference(tx.reference)) {
    return { valid: false, reason: 'Invalid transaction reference.' };
  }
  if (expectedReference && tx.reference !== expectedReference) {
    return { valid: false, reason: 'Transaction reference mismatch.' };
  }
  if (tx.status !== 'success') {
    return { valid: false, reason: `Payment status is "${tx.status || 'unknown'}", not success.` };
  }
  if (Number(tx.amount) !== EXPECTED_AMOUNT_KOBO) {
    return {
      valid: false,
      reason: `Paid amount (${tx.amount}) does not match expected ₦${EXPECTED_AMOUNT_NGN.toLocaleString('en-NG')}.`,
    };
  }
  if ((tx.currency || '').toUpperCase() !== EXPECTED_CURRENCY) {
    return {
      valid: false,
      reason: `Currency "${tx.currency || 'unknown'}" does not match ${EXPECTED_CURRENCY}.`,
    };
  }
  return { valid: true };
}

export async function syncOrderToGoogleSheets(
  action: 'upsert_pending' | 'mark_paid',
  record: SheetOrderRecord
): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const webhookUrl = (process.env.GOOGLE_SHEETS_WEBHOOK_URL || '').trim();
  const webhookSecret = (process.env.GOOGLE_SHEETS_WEBHOOK_SECRET || '').trim();

  if (!webhookUrl || !webhookSecret) {
    return { ok: true, skipped: true };
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(webhookUrl);
    if (parsedUrl.protocol !== 'https:') {
      return { ok: false, error: 'Google Sheets webhook URL must use HTTPS.' };
    }
  } catch {
    return { ok: false, error: 'Invalid Google Sheets webhook URL.' };
  }

  const payload = {
    secret: webhookSecret,
    action,
    record: {
      dateRegistered: sanitizeSheetCell(record.dateRegistered),
      fullName: sanitizeSheetCell(record.fullName),
      email: sanitizeSheetCell(record.email),
      whatsapp: sanitizeSheetCell(record.whatsapp),
      githubUsername: sanitizeSheetCell(record.githubUsername),
      paymentReference: sanitizeSheetCell(record.paymentReference),
      amountExpected: record.amountExpected,
      amountPaid: record.amountPaid,
      paymentStatus: sanitizeSheetCell(record.paymentStatus),
      paymentDate: sanitizeSheetCell(record.paymentDate),
      githubInvitationStatus: sanitizeSheetCell(record.githubInvitationStatus),
      communityAccessStatus: sanitizeSheetCell(record.communityAccessStatus),
      paymentType: sanitizeSheetCell(record.paymentType),
      notes: sanitizeSheetCell(record.notes),
    },
  };

  try {
    const response = await fetch(parsedUrl.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Webhook-Secret': webhookSecret,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      return { ok: false, error: `Sheets webhook returned HTTP ${response.status}` };
    }

    const resultText = await response.text();
    try {
      const parsed = JSON.parse(resultText) as { ok?: boolean; error?: string };
      if (parsed.ok === false) {
        return { ok: false, error: parsed.error || 'Apps Script rejected write.' };
      }
    } catch {
      // Apps Script redirects sometimes return plain text OK
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network failure contacting Google Sheets.',
    };
  }
}
