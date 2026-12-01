/**
 * MODEL — Shop settings defaults and resolution (empty values fall back to defaults).
 */
import seed from '../data/seed.json';
import type { ShopSettings } from './types';

export const DEFAULT_SETTINGS: ShopSettings = {
  name: 'Lumen & Clay',
  kicker: 'Studio homeware',
  topline: 'A small-batch studio shop',
  eyebrow: 'New season',
  headline: 'Objects made to be used every day.',
  lede: 'Hand-finished homeware in warm clay and deep teal glazes. Small batches, honest materials, pieces built to outlast a trend cycle.',
  currency: '$',
  shippingMinor: 0,
  freeOverMinor: 0,
  contact: '',
  blurb: 'Hand-finished homeware.',
};

/** Merges stored settings over the defaults, ignoring empty values and coercing types. */
export function resolveSettings(raw: unknown): ShopSettings {
  const src = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const out = { ...DEFAULT_SETTINGS };
  (Object.keys(DEFAULT_SETTINGS) as (keyof ShopSettings)[]).forEach((key) => {
    const value = src[key];
    if (value === undefined || value === null || value === '') return;
    if (typeof DEFAULT_SETTINGS[key] === 'number') {
      const n = Number(value);
      if (Number.isFinite(n)) (out[key] as number) = Math.max(0, Math.round(n));
    } else {
      (out[key] as string) = String(value);
    }
  });
  return out;
}

/** Settings as shipped in data/seed.json — deterministic, safe to render on the server. */
export const SEED_SETTINGS: ShopSettings = resolveSettings(seed['settings/shop']);
