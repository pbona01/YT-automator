import crypto from 'node:crypto';
import { SITE_CONFIG, type CheckoutPlanId } from '../config/siteConfig';

export const EXPECTED_INITIAL_AMOUNT_KOBO = SITE_CONFIG.pricing.initialPriceKobo; // 3,000,000 kobo = ₦30,000
export const EXPECTED_INITIAL_AMOUNT_NGN = SITE_CONFIG.pricing.initialPriceNgn;
export const EXPECTED_CURRENCY = 'NGN';

export const PLAN_PRICING: Record<
  CheckoutPlanId,
  { amountNgn: number; amountKobo: number; label: string; sheetPlanLabel: string }
> = {
  pc: {
    amountNgn: SITE_CONFIG.pricing.plans.pc.priceNgn,
    amountKobo: SITE_CONFIG.pricing.plans.pc.priceKobo,
    label: SITE_CONFIG.pricing.plans.pc.label,
    sheetPlanLabel: SITE_CONFIG.pricing.plans.pc.sheetPlanLabel,
  },
  mobile: {
    amountNgn: SITE_CONFIG.pricing.plans.mobile.priceNgn,
    amountKobo: SITE_CONFIG.pricing.plans.mobile.priceKobo,
    label: SITE_CONFIG.pricing.plans.mobile.label,
    sheetPlanLabel: SITE_CONFIG.pricing.plans.mobile.sheetPlanLabel,
  },
};

export function normalizeCheckoutPlan(value: unknown): CheckoutPlanId {
  return typeof value === 'string' && value.trim().toLowerCase() === 'mobile' ? 'mobile' : 'pc';
}

export interface UtmAttribution {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  ttclid?: string;
}

export interface CheckoutInput {
  plan?: CheckoutPlanId;
  fullName: string;
  email: string;
  whatsapp: string;
  githubUsername?: string;
  confirmComputer: boolean;
  confirmAgent?: boolean;
  confirmApiSeparate: boolean;
  utm?: UtmAttribution;
}

export interface SanitizedCheckoutData {
  plan: CheckoutPlanId;
  fullName: string;
  firstName: string;
  email: string;
  whatsapp: string;
  githubUsername: string;
  utm: UtmAttribution;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
  data?: SanitizedCheckoutData;
}

export interface CustomerOrderRecord {
  dateRegistered: string;
  plan: CheckoutPlanId;
  fullName: string;
  email: string;
  whatsapp: string;
  githubUsername: string;
  paymentReference: string;
  amountExpected: number;
  amountPaid: number;
  paymentStatus: 'Pending' | 'Paid' | 'Failed';
  paymentDate: string;
  welcomeEmailStatus: 'Not Sent' | 'Sent' | 'Failed' | 'Skipped (Unconfigured)';
  githubInvitationStatus: 'Pending Manual Invite';
  communityAccessStatus: 'Pending Bene Mentorship Approval';
  paymentType: string;
  notes: string;
  sheetSyncStatus?: 'Synced' | 'Pending Retry' | 'Unconfigured';
  testMode?: boolean;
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
    plan?: CheckoutPlanId;
    planLabel?: string;
    fullName?: string;
    whatsapp?: string;
    githubUsername?: string;
  };
}

export interface WelcomeEmailLinks {
  installationTutorialUrl: string;
  setupInstructionsUrl: string;
  communityAccessInstructions: string;
  supportEmail: string;
  supportWhatsapp: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const GITHUB_USERNAME_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;
const REFERENCE_REGEX = /^[A-Za-z0-9_-]{8,64}$/;

export function validateCheckoutInput(raw: Partial<CheckoutInput>): ValidationResult {
  const errors: Record<string, string> = {};

  const plan = normalizeCheckoutPlan(raw.plan);
  const fullName = typeof raw.fullName === 'string' ? raw.fullName.trim().replace(/\s+/g, ' ') : '';
  const email = typeof raw.email === 'string' ? raw.email.trim().toLowerCase() : '';
  const whatsapp = typeof raw.whatsapp === 'string' ? raw.whatsapp.trim() : '';
  const githubUsername =
    typeof raw.githubUsername === 'string'
      ? raw.githubUsername.trim().replace(/^@+/, '')
      : '';

  if (fullName.length < 2 || fullName.length > 100) {
    errors.fullName = 'Please enter your full name (2–100 characters).';
  }

  if (!EMAIL_REGEX.test(email) || email.length > 254) {
    errors.email = 'Please enter a valid email address.';
  }

  const digitsOnly = whatsapp.replace(/[^\d]/g, '');
  if (digitsOnly.length < 7 || digitsOnly.length > 16) {
    errors.whatsapp = 'Please enter a valid WhatsApp phone number with country code.';
  }

  if (!GITHUB_USERNAME_REGEX.test(githubUsername)) {
    errors.githubUsername =
      'Enter a valid GitHub username (letters, numbers, and single hyphens, no @ symbol).';
  }

  if (plan === 'pc') {
    if (raw.confirmComputer !== true) {
      errors.confirmComputer =
        'Please confirm you have a Windows 10/11 or macOS computer to run YT Automator locally.';
    }

    if (raw.confirmAgent !== true) {
      errors.confirmAgent =
        'Please confirm you understand a capable coding agent (e.g. Codex, Claude Code, or Cursor) is needed for setup.';
    }
  } else {
    if (raw.confirmComputer !== true) {
      errors.confirmComputer =
        'Please confirm you are purchasing the Mobile Edition for phone creation inside Antigravity.';
    }
  }

  if (raw.confirmApiSeparate !== true) {
    errors.confirmApiSeparate =
      'Please confirm you understand optional API costs (such as Gemini) are separate and use your own accounts.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  const firstName = fullName.split(' ')[0] || 'Creator';

  const utm: UtmAttribution = {};
  if (raw.utm && typeof raw.utm === 'object') {
    const keys: (keyof UtmAttribution)[] = [
      'utm_source',
      'utm_medium',
      'utm_campaign',
      'utm_content',
      'utm_term',
      'ttclid',
    ];
    for (const key of keys) {
      const val = raw.utm[key];
      if (typeof val === 'string' && val.trim().length > 0) {
        utm[key] = val.trim().slice(0, 120);
      }
    }
  }

  return {
    valid: true,
    errors: {},
    data: {
      plan,
      fullName,
      firstName,
      email,
      whatsapp,
      githubUsername,
      utm,
    },
  };
}

export function generatePaymentReference(prefix = 'YTA'): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const randomPart = crypto.randomBytes(6).toString('hex').toUpperCase();
  return `${prefix}_${timestamp}_${randomPart}`;
}

export function isValidPaymentReference(reference: unknown): reference is string {
  return typeof reference === 'string' && REFERENCE_REGEX.test(reference);
}

/**
 * Verifies Paystack webhook HMAC SHA-512 signature against the raw request body buffer.
 */
export function verifyPaystackSignature(
  rawBody: Buffer | string,
  signatureHeader: string | undefined,
  secretKey: string
): boolean {
  if (!signatureHeader || !secretKey) {
    return false;
  }

  const normalizedSig = signatureHeader.trim().toLowerCase();
  if (!/^[0-9a-f]{128}$/.test(normalizedSig)) {
    return false;
  }

  const expectedHash = crypto
    .createHmac('sha512', secretKey)
    .update(rawBody)
    .digest('hex');

  const sigBuffer = Buffer.from(normalizedSig, 'hex');
  const expectedBuffer = Buffer.from(expectedHash, 'hex');

  if (sigBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(sigBuffer, expectedBuffer);
}

export interface TransactionValidationResult {
  valid: boolean;
  reason?: string;
}

/**
 * Validates Paystack transaction response/webhook data strictly against server-controlled pricing.
 */
export function validatePaystackTransaction(
  tx: PaystackTransactionPayload,
  expectedReference?: string,
  expectedPlan?: CheckoutPlanId
): TransactionValidationResult {
  if (!tx || typeof tx !== 'object') {
    return { valid: false, reason: 'Missing transaction payload.' };
  }

  if (!isValidPaymentReference(tx.reference)) {
    return { valid: false, reason: 'Invalid payment reference.' };
  }

  if (expectedReference && tx.reference !== expectedReference) {
    return { valid: false, reason: 'Payment reference mismatch.' };
  }

  if (tx.status !== 'success') {
    return { valid: false, reason: `Transaction not successful (status: ${tx.status || 'unknown'}).` };
  }

  const resolvedPlan = expectedPlan || normalizeCheckoutPlan(tx.metadata?.plan);
  const expectedKobo = PLAN_PRICING[resolvedPlan].amountKobo;

  if (typeof tx.amount !== 'number' || tx.amount !== expectedKobo) {
    return {
      valid: false,
      reason: `Amount mismatch for ${PLAN_PRICING[resolvedPlan].label}: expected ${expectedKobo} kobo, received ${String(tx.amount)}.`,
    };
  }

  if ((tx.currency || '').toUpperCase() !== EXPECTED_CURRENCY) {
    return {
      valid: false,
      reason: `Currency mismatch: expected ${EXPECTED_CURRENCY}, received ${String(tx.currency)}.`,
    };
  }

  return { valid: true };
}

/**
 * Neutralizes spreadsheet formula injection (CSV / Google Sheets) for user-supplied strings.
 */
export function sanitizeSheetCell(value: unknown): string {
  if (value === null || value === undefined) {
    return '';
  }
  const str = String(value).replace(/\r\n|\r|\n/g, ' ').trim();
  if (str.length === 0) {
    return '';
  }
  const firstChar = str[0];
  if (firstChar === '=' || firstChar === '+' || firstChar === '-' || firstChar === '@' || firstChar === '\t') {
    return `'${str}`;
  }
  return str;
}

export function escapeHtml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeHttpUrl(url: string | undefined, fallback = ''): string {
  if (!url) return fallback;
  const trimmed = url.trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function buildWelcomeEmail(params: {
  firstName: string;
  paymentReference: string;
  githubUsername: string;
  links: WelcomeEmailLinks;
}): { subject: string; html: string; text: string; idempotencyKey: string } {
  const safeFirstName = escapeHtml(params.firstName || 'Creator');
  const safeRef = escapeHtml(params.paymentReference);
  const safeGithub = escapeHtml(params.githubUsername);
  const safeTutorialUrl = sanitizeHttpUrl(params.links.installationTutorialUrl);
  const safeSetupUrl = sanitizeHttpUrl(params.links.setupInstructionsUrl);
  const safeCommunityText = escapeHtml(
    params.links.communityAccessInstructions ||
      'Your Bene Mentorship access and private GitHub repository invite will be approved using your checkout details.'
  );
  const safeSupportEmail = escapeHtml(params.links.supportEmail || SITE_CONFIG.support.email);
  const safeSupportWhatsapp = sanitizeHttpUrl(params.links.supportWhatsapp);

  const subject = 'Welcome to YT Automator — Next Steps via Bene Mentorship';
  const idempotencyKey = `yt-automator-welcome-${params.paymentReference}`;

  const text = [
    `Hi ${params.firstName || 'Creator'},`,
    '',
    'Your ₦30,000 one-time payment has been confirmed. Welcome to YT Automator through Bene Mentorship!',
    '',
    `Order Reference: ${params.paymentReference}`,
    `GitHub Username Submitted: ${params.githubUsername}`,
    '',
    'Getting started:',
    '1. Watch for your private YT Automator GitHub repository invitation.',
    '2. Ensure Windows 10/11 or macOS has Python 3.12+, Node.js 20+, and FFmpeg ready.',
    '3. Open your coding agent (Codex, Claude Code, Cursor, or another capable agent) and follow the installation instructions.',
    '4. Launch YT Automator locally on localhost and explore the in-app guides.',
    '',
    `Installation guide: ${safeTutorialUrl || 'Included with your private repository access'}`,
    `Setup instructions: ${safeSetupUrl || 'Included with your private repository access'}`,
    `Bene Mentorship access: ${params.links.communityAccessInstructions}`,
    '',
    `Need help? Reach out at ${params.links.supportEmail || SITE_CONFIG.support.email}.`,
    '',
    '— YT Automator · Bene Mentorship',
  ].join('\n');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#090706;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#fbf4eb;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#090706;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#16100c;border:1px solid #2e2118;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="padding:28px 32px;border-bottom:1px solid #2e2118;background:linear-gradient(135deg,#1a120d 0%,#26170e 100%);">
              <div style="font-size:18px;font-weight:700;letter-spacing:-0.02em;color:#fbf4eb;">YT Automator</div>
              <div style="margin-top:6px;font-size:13px;color:#fb923c;">Bene Mentorship · Local Creator Software</div>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#fbf4eb;">Hi ${safeFirstName},</p>
              <p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#d8c7b7;">Your ₦30,000 one-time payment has been confirmed. Welcome to YT Automator through Bene Mentorship.</p>

              <div style="background-color:#0d0907;border:1px solid #2e2118;border-radius:10px;padding:16px 18px;margin-bottom:24px;">
                <div style="font-size:12px;color:#b8a392;margin-bottom:6px;">Verified Order Details</div>
                <div style="font-size:14px;color:#fbf4eb;margin-bottom:4px;">Reference: <strong style="font-family:monospace;color:#fb923c;">${safeRef}</strong></div>
                <div style="font-size:14px;color:#fbf4eb;">GitHub Username: <strong>${safeGithub}</strong></div>
              </div>

              <div style="font-size:15px;font-weight:600;color:#fbf4eb;margin-bottom:12px;">Getting started:</div>
              <ol style="margin:0 0 24px;padding-left:20px;color:#d8c7b7;font-size:14px;line-height:1.8;">
                <li>Watch for your private YT Automator GitHub repository invitation.</li>
                <li>Prepare Windows 10/11 or macOS with Python 3.12+, Node.js 20+, and FFmpeg.</li>
                <li>Use your coding agent (Codex, Claude Code, Cursor, or another suitable agent) with the included installation instructions.</li>
                <li>Launch YT Automator locally on localhost and check the in-app tab guides.</li>
              </ol>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:24px;border-top:1px solid #2e2118;padding-top:20px;">
                <tr>
                  <td style="padding:6px 0;font-size:14px;color:#d8c7b7;">
                    <strong style="color:#fbf4eb;">Installation guide:</strong>
                    ${
                      safeTutorialUrl
                        ? `<a href="${escapeHtml(safeTutorialUrl)}" style="color:#fb923c;text-decoration:underline;margin-left:6px;">Open Guide</a>`
                        : `<span style="color:#b8a392;margin-left:6px;">Included in the private repository</span>`
                    }
                  </td>
                </tr>
                <tr>
                  <td style="padding:6px 0;font-size:14px;color:#d8c7b7;">
                    <strong style="color:#fbf4eb;">Setup instructions:</strong>
                    ${
                      safeSetupUrl
                        ? `<a href="${escapeHtml(safeSetupUrl)}" style="color:#fb923c;text-decoration:underline;margin-left:6px;">Read Setup Notes</a>`
                        : `<span style="color:#b8a392;margin-left:6px;">Included in the private repository</span>`
                    }
                  </td>
                </tr>
                <tr>
                  <td style="padding:6px 0;font-size:14px;color:#d8c7b7;">
                    <strong style="color:#fbf4eb;">Bene Mentorship access:</strong>
                    <span style="color:#d8c7b7;margin-left:6px;">${safeCommunityText}</span>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#b8a392;">
                If you need assistance during setup, contact
                <a href="mailto:${safeSupportEmail}" style="color:#fb923c;text-decoration:none;">${safeSupportEmail}</a>${
                  safeSupportWhatsapp
                    ? ` or via <a href="${escapeHtml(safeSupportWhatsapp)}" style="color:#fb923c;text-decoration:none;">Bene Mentorship Support</a>`
                    : ''
                }.
              </p>

              <p style="margin:0;font-size:14px;color:#b8a392;">— YT Automator · Bene Mentorship</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, html, text, idempotencyKey };
}

/**
 * In-memory idempotency coordinator for local/server runtime deduplication
 * (backed by Google Sheets reference lookup in production).
 */
export class FulfillmentCoordinator {
  private orders = new Map<string, CustomerOrderRecord>();
  private welcomeEmailInFlight = new Set<string>();
  private pcClaimed: number;
  private pcTotal: number;
  private mobileClaimed: number;
  private mobileTotal: number;

  constructor(initialSlots?: {
    pcClaimed?: number;
    pcTotal?: number;
    mobileClaimed?: number;
    mobileTotal?: number;
  }) {
    this.pcTotal = initialSlots?.pcTotal ?? SITE_CONFIG.pricing.totalLaunchSlots;
    this.pcClaimed = Math.min(
      this.pcTotal,
      Math.max(0, initialSlots?.pcClaimed ?? SITE_CONFIG.pricing.claimedLaunchSlots)
    );
    this.mobileTotal = initialSlots?.mobileTotal ?? SITE_CONFIG.pricing.mobileTotalLaunchSlots;
    this.mobileClaimed = Math.min(
      this.mobileTotal,
      Math.max(0, initialSlots?.mobileClaimed ?? SITE_CONFIG.pricing.mobileClaimedLaunchSlots)
    );
  }

  getSlotCounts(): {
    pcClaimed: number;
    pcTotal: number;
    mobileClaimed: number;
    mobileTotal: number;
  } {
    return {
      pcClaimed: this.pcClaimed,
      pcTotal: this.pcTotal,
      mobileClaimed: this.mobileClaimed,
      mobileTotal: this.mobileTotal,
    };
  }

  private incrementSlotForConfirmedPlan(plan: CheckoutPlanId, paymentReference: string): void {
    // Exclude synthetic self-test references so Apps Script / unit test probes never skew real slots
    if (paymentReference.startsWith('YTA_TEST_')) {
      return;
    }
    if (plan === 'mobile') {
      this.mobileClaimed = Math.min(this.mobileTotal, this.mobileClaimed + 1);
    } else {
      this.pcClaimed = Math.min(this.pcTotal, this.pcClaimed + 1);
    }
  }

  createPendingOrder(
    data: SanitizedCheckoutData,
    paymentReference: string,
    testMode = false
  ): CustomerOrderRecord {
    const existing = this.orders.get(paymentReference);
    if (existing) {
      return existing;
    }

    const utmSummary = Object.entries(data.utm)
      .map(([k, v]) => `${k}=${v}`)
      .join(', ');
    const planPricing = PLAN_PRICING[data.plan];

    const record: CustomerOrderRecord = {
      dateRegistered: new Date().toISOString(),
      plan: data.plan,
      fullName: data.fullName,
      email: data.email,
      whatsapp: data.whatsapp,
      githubUsername: data.githubUsername,
      paymentReference,
      amountExpected: planPricing.amountNgn,
      amountPaid: 0,
      paymentStatus: 'Pending',
      paymentDate: '',
      welcomeEmailStatus: 'Not Sent',
      githubInvitationStatus: 'Pending Manual Invite',
      communityAccessStatus: 'Pending Bene Mentorship Approval',
      paymentType: planPricing.sheetPlanLabel,
      notes: utmSummary ? `UTM: ${utmSummary}` : '',
      sheetSyncStatus: 'Unconfigured',
      testMode,
    };

    this.orders.set(paymentReference, record);
    return record;
  }

  getOrder(paymentReference: string): CustomerOrderRecord | undefined {
    return this.orders.get(paymentReference);
  }

  markOrderPaid(
    paymentReference: string,
    params: {
      amountPaidNgn: number;
      paymentDate: string;
      plan?: CheckoutPlanId;
      fallbackCustomer?: {
        fullName?: string;
        email?: string;
        whatsapp?: string;
        githubUsername?: string;
      };
    }
  ): { record: CustomerOrderRecord; alreadyPaid: boolean } {
    const existing = this.orders.get(paymentReference);
    if (existing && existing.paymentStatus === 'Paid') {
      return { record: existing, alreadyPaid: true };
    }

    const paidDate = params.paymentDate || new Date().toISOString();
    const resolvedPlan =
      existing?.plan ||
      params.plan ||
      (params.amountPaidNgn === PLAN_PRICING.mobile.amountNgn ? 'mobile' : 'pc');
    const planPricing = PLAN_PRICING[resolvedPlan];

    const record: CustomerOrderRecord = existing
      ? {
          ...existing,
          amountPaid: params.amountPaidNgn,
          paymentStatus: 'Paid',
          paymentDate: paidDate,
        }
      : {
          dateRegistered: paidDate,
          plan: resolvedPlan,
          fullName: params.fallbackCustomer?.fullName || 'Creator',
          email: params.fallbackCustomer?.email || '',
          whatsapp: params.fallbackCustomer?.whatsapp || '',
          githubUsername: params.fallbackCustomer?.githubUsername || '',
          paymentReference,
          amountExpected: planPricing.amountNgn,
          amountPaid: params.amountPaidNgn,
          paymentStatus: 'Paid',
          paymentDate: paidDate,
          welcomeEmailStatus: 'Not Sent',
          githubInvitationStatus: 'Pending Manual Invite',
          communityAccessStatus: 'Pending Bene Mentorship Approval',
          paymentType: planPricing.sheetPlanLabel,
          notes: 'Recovered from Paystack metadata',
        };

    this.orders.set(paymentReference, record);
    this.incrementSlotForConfirmedPlan(resolvedPlan, paymentReference);
    return { record, alreadyPaid: false };
  }

  markOrderFailed(paymentReference: string, reason?: string): CustomerOrderRecord | undefined {
    const existing = this.orders.get(paymentReference);
    if (!existing || existing.paymentStatus === 'Paid') {
      return existing;
    }
    const updated: CustomerOrderRecord = {
      ...existing,
      paymentStatus: 'Failed',
      notes: reason ? `${existing.notes ? existing.notes + ' | ' : ''}${reason}` : existing.notes,
    };
    this.orders.set(paymentReference, updated);
    return updated;
  }

  acquireWelcomeEmailLock(paymentReference: string): boolean {
    const order = this.orders.get(paymentReference);
    if (order?.welcomeEmailStatus === 'Sent') {
      return false;
    }
    if (this.welcomeEmailInFlight.has(paymentReference)) {
      return false;
    }
    this.welcomeEmailInFlight.add(paymentReference);
    return true;
  }

  releaseWelcomeEmailLock(
    paymentReference: string,
    status: CustomerOrderRecord['welcomeEmailStatus']
  ): void {
    this.welcomeEmailInFlight.delete(paymentReference);
    const order = this.orders.get(paymentReference);
    if (order) {
      order.welcomeEmailStatus = status;
      this.orders.set(paymentReference, order);
    }
  }
}
