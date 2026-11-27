# YT Automator — Setup & Deployment Guide

## 1. Environment Variables

Add these variables in your Secrets panel / hosting dashboard (never commit real secrets to Git):

| Variable | Visibility | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public | Your live website URL (e.g. `https://yourdomain.com` or your deployed app URL) used for Paystack callback redirects |
| `PAYSTACK_SECRET_KEY` | Server-only | Paystack secret key (`sk_test_...` for testing, `sk_live_...` for live payments) |
| `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` | Public | Optional Paystack public key |
| `GOOGLE_SHEETS_WEBHOOK_URL` | Server-only | Deployed Google Apps Script Web App URL |
| `GOOGLE_SHEETS_WEBHOOK_SECRET` | Server-only | Strong random string matching `WEBHOOK_SECRET` in Apps Script Properties |
| `SUPPORT_EMAIL` | Public/Server | Support email shown on confirmation and footer (`benedictpeter2008@gmail.com`) |
| `SUPPORT_WHATSAPP` | Public/Server | Support WhatsApp URL (`https://wa.me/...`) |

---

## 2. Google Sheets via Google Apps Script

1. Create a **private** Google Sheet (keep sharing restricted to yourself).
2. Rename the first tab at the bottom to `Customers`.
3. Click **Extensions → Apps Script** in the top menu.
4. Delete any starter code, paste the full contents of `/integrations/google-apps-script/Code.gs`, and click **Save**.
5. Open **Project Settings** (gear icon on the left) → scroll to **Script Properties** → **Add script property**:
   - Property: `WEBHOOK_SECRET`
   - Value: create your own long random string (32+ characters), then paste the **exact same value** into `GOOGLE_SHEETS_WEBHOOK_SECRET` in your app secrets.
6. Click **Deploy → New deployment** → click the gear icon next to *Select type* → choose **Web app**:
   - **Execute as**: `Me`
   - **Who has access**: `Anyone` *(requests without your exact `WEBHOOK_SECRET` are rejected)*
   - Click **Deploy** and authorize your Google account when prompted.
7. Copy the generated **Web app URL** (`https://script.google.com/macros/s/.../exec`) and paste it into `GOOGLE_SHEETS_WEBHOOK_URL`.

---

## 3. Paystack Webhook & Callback Setup

1. Open your **Paystack Dashboard → Settings → API Keys & Webhooks**.
2. Set **Callback URL** to: `https://YOUR-SITE-URL/success`
3. Set **Webhook URL** to: `https://YOUR-SITE-URL/api/webhooks/paystack`
4. Test with Paystack Test Mode keys first (`sk_test_...`). The server strictly enforces `₦30,000` (`3,000,000` kobo) and `NGN`.

---

## 4. Production Deployment

1. Build the frontend bundle: `npm run build`
2. Start the server: `npm start` (runs `server.ts` serving both `/api/*` endpoints and the compiled SPA).
