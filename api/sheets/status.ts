import type { IncomingMessage, ServerResponse } from 'node:http';

function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload, null, 2));
}

function cleanEnv(val: string | undefined): string {
  return (val || '').trim().replace(/^["']|["']$/g, '');
}

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  if (req.method !== 'GET') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed. Open this URL in your browser (GET).' });
    return;
  }

  const webhookUrl = cleanEnv(process.env.GOOGLE_SHEETS_WEBHOOK_URL);
  const webhookSecret = cleanEnv(
    process.env.GOOGLE_SHEETS_WEBHOOK_SECRET || process.env.WEBHOOK_SECRET
  );

  const checks = {
    webhookUrlSet: Boolean(webhookUrl),
    webhookUrlValidExec: false,
    webhookSecretSet: Boolean(webhookSecret),
    appsScriptReachable: false,
    secretMatched: false,
    spreadsheetAccessible: false,
  };

  if (!webhookUrl) {
    sendJson(res, 200, {
      connected: false,
      checks,
      diagnosis:
        'GOOGLE_SHEETS_WEBHOOK_URL is not set on this server. Add it in Vercel -> Settings -> Environment Variables (Production) and redeploy.',
    });
    return;
  }

  if (webhookUrl.includes('docs.google.com/spreadsheets')) {
    sendJson(res, 200, {
      connected: false,
      checks,
      diagnosis:
        'GOOGLE_SHEETS_WEBHOOK_URL is set to your Google Sheet link instead of the Apps Script Web App URL. Deploy Apps Script as a Web App and paste the URL ending in /exec.',
    });
    return;
  }

  if (!webhookUrl.startsWith('https://')) {
    sendJson(res, 200, {
      connected: false,
      checks,
      diagnosis: 'GOOGLE_SHEETS_WEBHOOK_URL must start with https://',
    });
    return;
  }

  if (webhookUrl.endsWith('/dev')) {
    sendJson(res, 200, {
      connected: false,
      checks,
      diagnosis:
        'GOOGLE_SHEETS_WEBHOOK_URL ends with /dev (test deployment). Deploy a Web App and use the live URL ending in /exec.',
    });
    return;
  }

  checks.webhookUrlValidExec = webhookUrl.includes('script.google.com') && webhookUrl.includes('/exec');

  if (!webhookSecret) {
    sendJson(res, 200, {
      connected: false,
      checks,
      diagnosis:
        'GOOGLE_SHEETS_WEBHOOK_SECRET is missing in Vercel Environment Variables. Add it (matching WEBHOOK_SECRET in Apps Script Script Properties) and redeploy.',
    });
    return;
  }

  try {
    const pingRes = await fetch(webhookUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        secret: webhookSecret,
        action: 'ping',
        record: {},
      }),
    });

    const text = await pingRes.text();
    const trimmed = text.trim();

    if (trimmed.startsWith('<')) {
      sendJson(res, 200, {
        connected: false,
        checks,
        httpStatus: pingRes.status,
        diagnosis:
          'Google Apps Script returned a Google login/HTML page instead of JSON. In Apps Script -> Deploy -> Manage deployments -> Edit -> set "Who has access" to "Anyone", choose "New version", and click Deploy.',
      });
      return;
    }

    checks.appsScriptReachable = pingRes.ok;

    let parsed: {
      ok?: boolean;
      error?: string;
      action?: string;
      sheetName?: string;
      rows?: number;
    } = {};
    try {
      parsed = JSON.parse(trimmed) as typeof parsed;
    } catch {
      sendJson(res, 200, {
        connected: false,
        checks,
        httpStatus: pingRes.status,
        diagnosis:
          'Apps Script returned a non-JSON response. Make sure you deployed the latest Code.gs as a New version.',
      });
      return;
    }

    if (parsed.ok === false) {
      const errMsg = String(parsed.error || 'Unknown Apps Script error');
      const isSecretErr =
        errMsg.toLowerCase().includes('secret') || errMsg.toLowerCase().includes('unauthorized');
      sendJson(res, 200, {
        connected: false,
        checks,
        appsScriptError: errMsg,
        diagnosis: isSecretErr
          ? 'Secret mismatch between Vercel and Apps Script. Make sure GOOGLE_SHEETS_WEBHOOK_SECRET in Vercel matches WEBHOOK_SECRET in Apps Script -> Project Settings -> Script Properties (exact same text, no extra spaces), then redeploy.'
          : errMsg.toLowerCase().includes('paymentreference')
            ? 'Your live Apps Script Web App is running an OLD deployment version! Open Apps Script -> Deploy -> Manage deployments -> Edit -> Version: New version -> Deploy.'
            : `Apps Script returned an error: ${errMsg}`,
      });
      return;
    }

    checks.secretMatched = true;
    checks.spreadsheetAccessible = true;

    sendJson(res, 200, {
      connected: true,
      checks,
      sheetName: parsed.sheetName || 'Customers',
      rows: parsed.rows ?? null,
      diagnosis:
        'Connected! Vercel can successfully reach your Google Sheet. New checkout attempts will save immediately as Pending (Not Paid) and update to Paid when Paystack confirms.',
    });
  } catch (err) {
    sendJson(res, 200, {
      connected: false,
      checks,
      diagnosis: `Network/timeout error reaching Google Apps Script: ${
        err instanceof Error ? err.message : String(err)
      }`,
    });
  }
}
