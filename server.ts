import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { SITE_CONFIG } from './src/config/siteConfig.ts';
import {
  EXPECTED_CURRENCY,
  FulfillmentCoordinator,
  PLAN_PRICING,
  buildWelcomeEmail,
  generatePaymentReference,
  isValidPaymentReference,
  normalizeCheckoutPlan,
  sanitizeSheetCell,
  validateCheckoutInput,
  validatePaystackTransaction,
  verifyPaystackSignature,
  type CustomerOrderRecord,
  type PaystackTransactionPayload,
} from './src/lib/paymentLogic.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const coordinator = new FulfillmentCoordinator();

function getSiteUrl(req: Request): string {
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.APP_URL ||
    '';
  if (configured.trim()) {
    return configured.trim().replace(/\/+$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'http';
  const host = (req.headers['x-forwarded-host'] as string) || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

async function syncOrderToGoogleSheets(
  action: 'upsert_pending' | 'mark_paid' | 'update_email_status',
  record: CustomerOrderRecord
): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const cleanEnv = (val: string | undefined) => (val || '').trim().replace(/^["']|["']$/g, '');
  const webhookUrl = cleanEnv(process.env.GOOGLE_SHEETS_WEBHOOK_URL);
  const webhookSecret = cleanEnv(
    process.env.GOOGLE_SHEETS_WEBHOOK_SECRET || process.env.WEBHOOK_SECRET
  );

  if (!webhookUrl || !webhookSecret) {
    record.sheetSyncStatus = 'Unconfigured';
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
      paymentStatus: sanitizeSheetCell(
        record.paymentStatus === 'Pending' ? 'Pending (Not Paid)' : record.paymentStatus
      ),
      paymentDate: sanitizeSheetCell(record.paymentDate),
      welcomeEmailStatus: sanitizeSheetCell(record.welcomeEmailStatus),
      githubInvitationStatus: sanitizeSheetCell(record.githubInvitationStatus),
      communityAccessStatus: sanitizeSheetCell(record.communityAccessStatus),
      paymentType: sanitizeSheetCell(record.paymentType),
      notes: sanitizeSheetCell(record.notes),
    },
  };

  try {
    const response = await fetch(parsedUrl.toString(), {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify(payload),
    });

    const resultText = await response.text();
    if (!response.ok || resultText.trim().startsWith('<')) {
      record.sheetSyncStatus = 'Pending Retry';
      console.error(`[Sheets] ${action} failed (HTTP ${response.status}):`, resultText.slice(0, 250));
      return { ok: false, error: `Sheets webhook returned HTTP ${response.status}` };
    }

    try {
      const parsed = JSON.parse(resultText) as { ok?: boolean; error?: string };
      if (parsed.ok === false) {
        record.sheetSyncStatus = 'Pending Retry';
        console.error(`[Sheets] Apps Script rejected ${action}:`, parsed.error || resultText);
        return { ok: false, error: parsed.error || 'Apps Script rejected write.' };
      }
    } catch {
      // Apps Script redirects sometimes return plain text OK
    }

    record.sheetSyncStatus = 'Synced';
    return { ok: true };
  } catch (err) {
    record.sheetSyncStatus = 'Pending Retry';
    console.error(`[Sheets] ${action} error:`, err instanceof Error ? err.message : String(err));
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network failure contacting Google Sheets.',
    };
  }
}

async function sendOnboardingEmailOnce(
  record: CustomerOrderRecord
): Promise<CustomerOrderRecord['welcomeEmailStatus']> {
  if (record.welcomeEmailStatus === 'Sent') {
    return 'Sent';
  }

  if (!coordinator.acquireWelcomeEmailLock(record.paymentReference)) {
    return record.welcomeEmailStatus;
  }

  const resendApiKey = (process.env.RESEND_API_KEY || '').trim();
  const emailFrom = (process.env.EMAIL_FROM || 'YT Automator <onboarding@ytautomator.com>').trim();

  if (!resendApiKey || !record.email) {
    const status: CustomerOrderRecord['welcomeEmailStatus'] = 'Skipped (Unconfigured)';
    coordinator.releaseWelcomeEmailLock(record.paymentReference, status);
    await syncOrderToGoogleSheets('update_email_status', record);
    return status;
  }

  const communityAccessInstructions =
    'Your Bene Mentorship access and private GitHub repository invitation will be approved during onboarding using your checkout details.';

  const emailContent = buildWelcomeEmail({
    firstName: record.fullName.split(' ')[0] || 'Creator',
    paymentReference: record.paymentReference,
    githubUsername: record.githubUsername,
    links: {
      installationTutorialUrl: process.env.INSTALLATION_TUTORIAL_URL || '',
      setupInstructionsUrl: process.env.SETUP_INSTRUCTIONS_URL || '',
      communityAccessInstructions,
      supportEmail: process.env.SUPPORT_EMAIL || SITE_CONFIG.support.email,
      supportWhatsapp: process.env.SUPPORT_WHATSAPP || SITE_CONFIG.support.whatsappUrl,
    },
  });

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': emailContent.idempotencyKey,
      },
      body: JSON.stringify({
        from: emailFrom,
        to: [record.email],
        subject: emailContent.subject,
        html: emailContent.html,
        text: emailContent.text,
      }),
    });

    if (!response.ok) {
      coordinator.releaseWelcomeEmailLock(record.paymentReference, 'Failed');
      await syncOrderToGoogleSheets('update_email_status', record);
      return 'Failed';
    }

    coordinator.releaseWelcomeEmailLock(record.paymentReference, 'Sent');
    await syncOrderToGoogleSheets('update_email_status', record);
    return 'Sent';
  } catch {
    coordinator.releaseWelcomeEmailLock(record.paymentReference, 'Failed');
    await syncOrderToGoogleSheets('update_email_status', record);
    return 'Failed';
  }
}

async function fulfillConfirmedPayment(
  tx: PaystackTransactionPayload,
  requireSheetWriteSuccess = false
): Promise<{
  record: CustomerOrderRecord;
  sheetSynced: boolean;
  sheetError?: string;
}> {
  const reference = tx.reference!;
  const paidDate = tx.paid_at || new Date().toISOString();
  const plan = normalizeCheckoutPlan(tx.metadata?.plan);
  const planPricing = PLAN_PRICING[plan];
  const amountPaidNgn = Math.round((tx.amount || planPricing.amountKobo) / 100);

  const { record } = coordinator.markOrderPaid(reference, {
    amountPaidNgn,
    paymentDate: paidDate,
    plan,
    fallbackCustomer: {
      fullName: tx.metadata?.fullName,
      email: tx.customer?.email,
      whatsapp: tx.metadata?.whatsapp,
      githubUsername: tx.metadata?.githubUsername,
    },
  });

  const sheetRes = await syncOrderToGoogleSheets('mark_paid', record);
  if (requireSheetWriteSuccess && !sheetRes.ok) {
    return { record, sheetSynced: false, sheetError: sheetRes.error };
  }

  await sendOnboardingEmailOnce(record);

  return { record, sheetSynced: sheetRes.ok, sheetError: sheetRes.error };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Paystack webhook MUST read raw body buffer for HMAC SHA-512 verification
  app.post(
    '/api/webhooks/paystack',
    express.raw({ type: 'application/json', limit: '256kb' }),
    async (req: Request, res: Response) => {
      const secretKey = (process.env.PAYSTACK_SECRET_KEY || '').trim();
      if (!secretKey) {
        return res.status(503).json({
          ok: false,
          error: 'Paystack webhook verification is not configured on this server.',
        });
      }

      const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from('');
      const signature = req.headers['x-paystack-signature'] as string | undefined;

      if (!verifyPaystackSignature(rawBody, signature, secretKey)) {
        return res.status(401).json({ ok: false, error: 'Invalid Paystack signature.' });
      }

      let eventBody: { event?: string; data?: PaystackTransactionPayload };
      try {
        eventBody = JSON.parse(rawBody.toString('utf8'));
      } catch {
        return res.status(400).json({ ok: false, error: 'Malformed webhook JSON payload.' });
      }

      if (eventBody.event !== 'charge.success' || !eventBody.data) {
        return res.status(200).json({ ok: true, ignored: true });
      }

      const validation = validatePaystackTransaction(eventBody.data);
      if (!validation.valid) {
        return res.status(400).json({ ok: false, error: validation.reason });
      }

      const fulfillment = await fulfillConfirmedPayment(eventBody.data, true);
      if (!fulfillment.sheetSynced) {
        // Return 500 so Paystack safely retries the webhook if Google Sheets write failed transiently
        return res.status(500).json({
          ok: false,
          error: 'Failed to persist paid record to Google Sheets; retry requested.',
        });
      }

      return res.status(200).json({
        ok: true,
        reference: fulfillment.record.paymentReference,
        paymentStatus: fulfillment.record.paymentStatus,
        welcomeEmailStatus: fulfillment.record.welcomeEmailStatus,
      });
    }
  );

  // Standard JSON parser for all remaining routes
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/config/public', async (_req: Request, res: Response) => {
    const cleanEnv = (val: string | undefined) => (val || '').trim().replace(/^["']|["']$/g, '');
    const webhookUrl = cleanEnv(process.env.GOOGLE_SHEETS_WEBHOOK_URL);
    const webhookSecret = cleanEnv(
      process.env.GOOGLE_SHEETS_WEBHOOK_SECRET || process.env.WEBHOOK_SECRET
    );

    let slots = coordinator.getSlotCounts();

    if (webhookUrl && webhookSecret && webhookUrl.startsWith('https://')) {
      try {
        const sheetRes = await fetch(webhookUrl, {
          method: 'POST',
          redirect: 'follow',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          signal: AbortSignal.timeout(4000),
          body: JSON.stringify({
            secret: webhookSecret,
            action: 'get_slot_counts',
          }),
        });
        const text = await sheetRes.text();
        if (sheetRes.ok && !text.trim().startsWith('<')) {
          const parsed = JSON.parse(text) as {
            ok?: boolean;
            slots?: {
              pcClaimed?: number;
              pcTotal?: number;
              mobileClaimed?: number;
              mobileTotal?: number;
            };
          };
          if (parsed.ok && parsed.slots) {
            const pcTotal = Number.isFinite(Number(parsed.slots.pcTotal))
              ? Number(parsed.slots.pcTotal)
              : slots.pcTotal;
            const mobileTotal = Number.isFinite(Number(parsed.slots.mobileTotal))
              ? Number(parsed.slots.mobileTotal)
              : slots.mobileTotal;
            slots = {
              pcClaimed: Number.isFinite(Number(parsed.slots.pcClaimed))
                ? Math.max(0, Math.min(pcTotal, Math.floor(Number(parsed.slots.pcClaimed))))
                : slots.pcClaimed,
              pcTotal,
              mobileClaimed: Number.isFinite(Number(parsed.slots.mobileClaimed))
                ? Math.max(0, Math.min(mobileTotal, Math.floor(Number(parsed.slots.mobileClaimed))))
                : slots.mobileClaimed,
              mobileTotal,
            };
          }
        }
      } catch {
        // Keep local coordinator slot counts on timeout/offline
      }
    }

    res.setHeader('Cache-Control', 'no-store');
    res.json({
      paystackConfigured: Boolean((process.env.PAYSTACK_SECRET_KEY || '').trim()),
      tiktokPixelId: (
        process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID ||
        process.env.VITE_TIKTOK_PIXEL_ID ||
        ''
      ).trim(),
      supportEmail: (process.env.SUPPORT_EMAIL || SITE_CONFIG.support.email).trim(),
      supportWhatsapp: (process.env.SUPPORT_WHATSAPP || SITE_CONFIG.support.whatsappUrl).trim(),
      slots,
    });
  });

  app.get('/api/sheets/status', async (req: Request, res: Response) => {
    const { default: statusHandler } = await import('./api/sheets/status.ts');
    await statusHandler(req, res);
  });

  app.post('/api/payment/initialize', async (req: Request, res: Response) => {
    const validation = validateCheckoutInput(req.body || {});
    if (!validation.valid || !validation.data) {
      return res.status(400).json({
        ok: false,
        error: 'Please check your checkout details and try again.',
        fieldErrors: validation.errors,
      });
    }

    const customer = validation.data;
    const planPricing = PLAN_PRICING[customer.plan];
    const reference = generatePaymentReference('YTA');
    const paystackSecretKey = (process.env.PAYSTACK_SECRET_KEY || '').trim();
    const isLivePaystack = Boolean(paystackSecretKey);

    const record = coordinator.createPendingOrder(customer, reference, !isLivePaystack);
    await syncOrderToGoogleSheets('upsert_pending', record);

    const callbackUrl = `${getSiteUrl(req)}/success`;

    if (!isLivePaystack) {
      // Transparent local preview / test mode when PAYSTACK_SECRET_KEY has not yet been added
      return res.status(200).json({
        ok: true,
        mode: 'sandbox_preview',
        plan: customer.plan,
        planLabel: planPricing.label,
        reference,
        amountNgn: planPricing.amountNgn,
        amountKobo: planPricing.amountKobo,
        currency: EXPECTED_CURRENCY,
        customerEmail: customer.email,
        callbackUrl,
      });
    }

    try {
      const paystackRes = await fetch('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${paystackSecretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: customer.email,
          amount: planPricing.amountKobo, // Strictly server-controlled per edition
          currency: EXPECTED_CURRENCY,
          reference,
          callback_url: callbackUrl,
          metadata: {
            plan: customer.plan,
            planLabel: planPricing.label,
            fullName: customer.fullName,
            whatsapp: customer.whatsapp,
            githubUsername: customer.githubUsername,
            utm: customer.utm,
            product: `YT Automator (${planPricing.label}) — Bene Mentorship (One-Time Payment)`,
          },
        }),
      });

      const data = (await paystackRes.json()) as {
        status?: boolean;
        message?: string;
        data?: { authorization_url?: string; access_code?: string; reference?: string };
      };

      if (!paystackRes.ok || !data.status || !data.data?.authorization_url) {
        return res.status(502).json({
          ok: false,
          error: data.message || 'Unable to initialize Paystack checkout. Please try again.',
        });
      }

      return res.status(200).json({
        ok: true,
        mode: 'paystack',
        plan: customer.plan,
        planLabel: planPricing.label,
        reference: data.data.reference || reference,
        authorizationUrl: data.data.authorization_url,
        amountNgn: planPricing.amountNgn,
      });
    } catch {
      return res.status(502).json({
        ok: false,
        error: 'Could not reach Paystack right now. Please try again shortly.',
      });
    }
  });

  // Preview-only endpoint when PAYSTACK_SECRET_KEY is not configured yet, enabling end-to-end test-mode verification
  app.post('/api/payment/sandbox-complete', async (req: Request, res: Response) => {
    if ((process.env.PAYSTACK_SECRET_KEY || '').trim()) {
      return res.status(403).json({ ok: false, error: 'Sandbox simulation is disabled when Paystack is configured.' });
    }

    const { reference, outcome } = (req.body || {}) as { reference?: string; outcome?: 'success' | 'failed' };
    if (!isValidPaymentReference(reference)) {
      return res.status(400).json({ ok: false, error: 'Invalid payment reference.' });
    }

    const order = coordinator.getOrder(reference);
    if (!order || !order.testMode) {
      return res.status(404).json({ ok: false, error: 'Pending test transaction not found.' });
    }

    if (outcome === 'failed') {
      coordinator.markOrderFailed(reference, 'Customer cancelled or card declined in Paystack test preview');
      return res.status(200).json({ ok: true, reference, status: 'failed' });
    }

    const orderPlanPricing = PLAN_PRICING[order.plan];
    const tx: PaystackTransactionPayload = {
      reference,
      status: 'success',
      amount: orderPlanPricing.amountKobo,
      currency: EXPECTED_CURRENCY,
      paid_at: new Date().toISOString(),
      customer: { email: order.email },
      metadata: {
        plan: order.plan,
        planLabel: orderPlanPricing.label,
        fullName: order.fullName,
        whatsapp: order.whatsapp,
        githubUsername: order.githubUsername,
      },
    };

    const validation = validatePaystackTransaction(tx, reference, order.plan);
    if (!validation.valid) {
      return res.status(400).json({ ok: false, error: validation.reason });
    }

    const { record } = await fulfillConfirmedPayment(tx, false);
    return res.status(200).json({
      ok: true,
      reference: record.paymentReference,
      status: 'success',
    });
  });

  app.get('/api/payment/verify', async (req: Request, res: Response) => {
    const reference = (req.query.reference || req.query.trxref) as string | undefined;
    if (!isValidPaymentReference(reference)) {
      return res.status(400).json({
        ok: false,
        verified: false,
        error: 'Invalid or missing payment reference.',
      });
    }

    const paystackSecretKey = (process.env.PAYSTACK_SECRET_KEY || '').trim();

    if (!paystackSecretKey) {
      const order = coordinator.getOrder(reference);
      if (!order) {
        return res.status(404).json({
          ok: false,
          verified: false,
          error: 'No payment record found for this reference.',
        });
      }

      if (order.paymentStatus !== 'Paid') {
        return res.status(200).json({
          ok: true,
          verified: false,
          paymentStatus: order.paymentStatus,
          reference: order.paymentReference,
          error:
            order.paymentStatus === 'Failed'
              ? 'This payment was not completed. No charge was confirmed.'
              : 'Payment has not been confirmed yet.',
        });
      }

      return res.status(200).json({
        ok: true,
        verified: true,
        testMode: true,
        plan: order.plan,
        planLabel: PLAN_PRICING[order.plan].label,
        reference: order.paymentReference,
        fullName: order.fullName,
        email: order.email,
        githubUsername: order.githubUsername,
        amountPaidNgn: order.amountPaid,
        paymentDate: order.paymentDate,
        welcomeEmailStatus: order.welcomeEmailStatus,
        supportEmail: (process.env.SUPPORT_EMAIL || SITE_CONFIG.support.email).trim(),
        supportWhatsapp: (process.env.SUPPORT_WHATSAPP || SITE_CONFIG.support.whatsappUrl).trim(),
      });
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
        return res.status(400).json({
          ok: false,
          verified: false,
          reference,
          error: verifyJson.message || 'Unable to verify transaction with Paystack.',
        });
      }

      const check = validatePaystackTransaction(verifyJson.data, reference);
      if (!check.valid) {
        coordinator.markOrderFailed(reference, check.reason);
        return res.status(200).json({
          ok: true,
          verified: false,
          paymentStatus: 'Failed',
          reference,
          error: check.reason || 'Payment verification failed.',
        });
      }

      const { record } = await fulfillConfirmedPayment(verifyJson.data, false);

      return res.status(200).json({
        ok: true,
        verified: true,
        testMode: false,
        plan: record.plan,
        planLabel: PLAN_PRICING[record.plan].label,
        reference: record.paymentReference,
        fullName: record.fullName,
        email: record.email,
        githubUsername: record.githubUsername,
        amountPaidNgn: record.amountPaid,
        paymentDate: record.paymentDate,
        welcomeEmailStatus: record.welcomeEmailStatus,
        supportEmail: (process.env.SUPPORT_EMAIL || SITE_CONFIG.support.email).trim(),
        supportWhatsapp: (process.env.SUPPORT_WHATSAPP || SITE_CONFIG.support.whatsappUrl).trim(),
      });
    } catch {
      return res.status(502).json({
        ok: false,
        verified: false,
        reference,
        error: 'Could not verify your payment right now. Please refresh or contact support with your reference.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`YT Automator server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start YT Automator server:', err);
  process.exit(1);
});
