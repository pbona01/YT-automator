import type { UtmAttribution } from './paymentLogic';

declare global {
  interface Window {
    ttq?: {
      page?: () => void;
      track?: (eventName: string, payload?: Record<string, unknown>) => void;
      load?: (pixelId: string) => void;
      instance?: (pixelId: string) => unknown;
    };
  }
}

const UTM_STORAGE_KEY = 'yta_utm_attribution_v1';
const PURCHASE_TRACKED_PREFIX = 'yta_purchase_tracked_';

let pixelInitialized = false;

export function captureUtmParams(): UtmAttribution {
  if (typeof window === 'undefined') return {};

  const params = new URLSearchParams(window.location.search);
  const keys: (keyof UtmAttribution)[] = [
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_content',
    'utm_term',
    'ttclid',
  ];

  const found: UtmAttribution = {};
  let hasNew = false;

  for (const key of keys) {
    const value = params.get(key);
    if (value && value.trim()) {
      found[key] = value.trim().slice(0, 120);
      hasNew = true;
    }
  }

  try {
    if (hasNew) {
      window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(found));
      return found;
    }
    const existing = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    if (existing) {
      return JSON.parse(existing) as UtmAttribution;
    }
  } catch {
    // Ignore storage errors inside restricted in-app browsers (e.g. TikTok WebView private mode)
  }

  return found;
}

export function initTikTokPixel(pixelId?: string): void {
  if (typeof window === 'undefined' || pixelInitialized) return;
  const trimmed = (pixelId || '').trim();
  if (!trimmed || !/^[A-Za-z0-9_-]{6,40}$/.test(trimmed)) return;

  pixelInitialized = true;

  // Lightweight optional TikTok Pixel loader; respects standard browser privacy controls
  if (navigator.doNotTrack === '1') {
    return;
  }

  const w = window as unknown as Record<string, unknown>;
  const ttq = (w.ttq = w.ttq || []) as unknown[] & {
    methods?: string[];
    setAndDefer?: (t: Record<string, unknown>, e: string) => void;
    load?: (id: string) => void;
    page?: () => void;
    track?: (eventName: string, payload?: Record<string, unknown>) => void;
  };

  ttq.methods = [
    'page',
    'track',
    'identify',
    'instances',
    'debug',
    'on',
    'off',
    'once',
    'ready',
    'alias',
    'group',
    'enableCookie',
    'disableCookie',
  ];

  ttq.setAndDefer = (target: Record<string, unknown>, method: string) => {
    target[method] = (...args: unknown[]) => {
      (target as unknown as unknown[]).push([method, ...args]);
    };
  };

  for (const method of ttq.methods) {
    ttq.setAndDefer(ttq as unknown as Record<string, unknown>, method);
  }

  ttq.load = (id: string) => {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=${encodeURIComponent(id)}&lib=ttq`;
    const firstScript = document.getElementsByTagName('script')[0];
    firstScript?.parentNode?.insertBefore(script, firstScript);
  };

  ttq.load(trimmed);
  ttq.page?.();
}

export function trackInitiateCheckout(valueNgn: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.ttq?.track?.('InitiateCheckout', {
      content_id: 'yt-automator-access',
      content_name: 'YT Automator — Bene Mentorship Access',
      currency: 'NGN',
      value: valueNgn,
    });
  } catch {
    // Non-blocking analytics
  }
}

export function trackVerifiedPurchase(reference: string, valueNgn: number): void {
  if (typeof window === 'undefined' || !reference) return;
  const dedupeKey = `${PURCHASE_TRACKED_PREFIX}${reference}`;

  try {
    if (window.sessionStorage.getItem(dedupeKey) === '1') {
      return;
    }
    window.sessionStorage.setItem(dedupeKey, '1');
  } catch {
    // Continue even if sessionStorage is unavailable
  }

  try {
    window.ttq?.track?.('CompletePayment', {
      content_id: 'yt-automator-access',
      content_name: 'YT Automator — Bene Mentorship Access',
      currency: 'NGN',
      value: valueNgn,
      event_id: reference,
    });
  } catch {
    // Non-blocking analytics
  }
}
