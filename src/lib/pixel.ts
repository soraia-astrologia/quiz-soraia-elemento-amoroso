/**
 * Meta Pixel opcional. Só carrega se VITE_META_PIXEL_ID existir E a pessoa
 * tiver clicado em "Aceitar" no banner de cookies.
 */
type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...a: unknown[]) => void; queue: unknown[]; loaded: boolean; version: string; push: unknown };

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

export const PIXEL_ID = (import.meta.env.VITE_META_PIXEL_ID || '').trim();
export const pixelEnabled = PIXEL_ID.length > 0;

const CONSENT_KEY = 'cookie-consent-v1';
export type Consent = 'accepted' | 'rejected' | null;

export function getConsent(): Consent {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === 'accepted' || v === 'rejected' ? v : null;
  } catch {
    return null;
  }
}

export function setConsent(v: Exclude<Consent, null>) {
  try {
    localStorage.setItem(CONSENT_KEY, v);
  } catch {
    /* ignore */
  }
  if (v === 'accepted') loadPixel();
}

let loaded = false;

export function loadPixel() {
  if (!pixelEnabled || loaded || getConsent() !== 'accepted') return;
  loaded = true;
  const f = function (...args: unknown[]) {
    if (f.callMethod) f.callMethod(...args);
    else f.queue.push(args);
  } as Fbq;
  f.push = f;
  f.loaded = true;
  f.version = '2.0';
  f.queue = [];
  window.fbq = f;
  window._fbq = f;
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(s);
  f('init', PIXEL_ID);
  f('track', 'PageView');
}

export type PixelEvent = 'ViewContent' | 'Lead' | 'Contact';

export function track(event: PixelEvent, params?: Record<string, unknown>) {
  if (!loaded || !window.fbq) return;
  window.fbq('track', event, params);
}
