import type { IncomingMessage, ServerResponse } from 'node:http';

const DEFAULT_SUPPORT_EMAIL = 'benedictpeter2008@gmail.com';
const DEFAULT_SUPPORT_WHATSAPP = 'https://wa.me/2349042149436';

interface LaunchSlotCounts {
  pcClaimed: number;
  pcTotal: number;
  mobileClaimed: number;
  mobileTotal: number;
}

const DEFAULT_SLOTS: LaunchSlotCounts = {
  pcClaimed: 15,
  pcTotal: 30,
  mobileClaimed: 5,
  mobileTotal: 20,
};

const SLOT_CACHE_TTL_MS = 10_000;
let cachedSlots: { value: LaunchSlotCounts; expiresAt: number } | null = null;

function cleanEnv(val: string | undefined): string {
  return (val || '').trim().replace(/^["']|["']$/g, '');
}

function clampSlot(value: unknown, fallback: number, max: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(max, Math.floor(n)));
}

function isFreshRequested(req: IncomingMessage): boolean {
  if (!req.url) return false;
  try {
    const parsed = new URL(req.url, 'http://localhost');
    return parsed.searchParams.get('fresh') === '1';
  } catch {
    return false;
  }
}

async function fetchLiveSlotCounts(forceFresh: boolean): Promise<LaunchSlotCounts> {
  if (!forceFresh && cachedSlots && Date.now() < cachedSlots.expiresAt) {
    return cachedSlots.value;
  }

  const webhookUrl = cleanEnv(process.env.GOOGLE_SHEETS_WEBHOOK_URL);
  const webhookSecret = cleanEnv(
    process.env.GOOGLE_SHEETS_WEBHOOK_SECRET || process.env.WEBHOOK_SECRET
  );

  if (!webhookUrl || !webhookSecret || !webhookUrl.startsWith('https://')) {
    return DEFAULT_SLOTS;
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      signal: AbortSignal.timeout(4000),
      body: JSON.stringify({
        secret: webhookSecret,
        action: 'get_slot_counts',
      }),
    });

    const text = await response.text();
    if (!response.ok || text.trim().startsWith('<')) {
      return cachedSlots?.value || DEFAULT_SLOTS;
    }

    const parsed = JSON.parse(text) as {
      ok?: boolean;
      slots?: Partial<LaunchSlotCounts>;
    };

    if (parsed.ok && parsed.slots && typeof parsed.slots === 'object') {
      const pcTotal = clampSlot(parsed.slots.pcTotal, DEFAULT_SLOTS.pcTotal, 500);
      const mobileTotal = clampSlot(parsed.slots.mobileTotal, DEFAULT_SLOTS.mobileTotal, 500);
      const normalized: LaunchSlotCounts = {
        pcClaimed: clampSlot(parsed.slots.pcClaimed, DEFAULT_SLOTS.pcClaimed, pcTotal),
        pcTotal,
        mobileClaimed: clampSlot(
          parsed.slots.mobileClaimed,
          DEFAULT_SLOTS.mobileClaimed,
          mobileTotal
        ),
        mobileTotal,
      };
      cachedSlots = {
        value: normalized,
        expiresAt: Date.now() + SLOT_CACHE_TTL_MS,
      };
      return normalized;
    }
  } catch {
    // Gracefully fall back to cached or default counts if Apps Script times out
  }

  return cachedSlots?.value || DEFAULT_SLOTS;
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ ok: false, error: 'Method not allowed.' }));
    return;
  }

  const slots = await fetchLiveSlotCounts(isFreshRequested(req));

  res.statusCode = 200;
  res.end(
    JSON.stringify({
      paystackConfigured: Boolean((process.env.PAYSTACK_SECRET_KEY || '').trim()),
      supportEmail: (process.env.SUPPORT_EMAIL || DEFAULT_SUPPORT_EMAIL).trim(),
      supportWhatsapp: (process.env.SUPPORT_WHATSAPP || DEFAULT_SUPPORT_WHATSAPP).trim(),
      slots,
    })
  );
}
