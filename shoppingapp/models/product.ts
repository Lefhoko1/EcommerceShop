/**
 * MODEL — Product rules: normalising stored data, stock, filtering and ordering.
 */
import seed from '../data/seed.json';
import { ART_KINDS, TONES, type ArtKind, type Product, type Tone } from './types';

export const LOW_STOCK_AT = 3;

const num = (v: unknown, fallback = 0): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

/** Turns an untrusted stored document into a valid Product. */
export function normalizeProduct(id: string, raw: unknown): Product {
  const d = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const stockRaw = d.stock;
  const art = String(d.art ?? 'box');
  const tone = String(d.tone ?? 'teal');
  return {
    id,
    name: String(d.name ?? '').trim() || 'Untitled',
    priceMinor: Math.max(0, Math.round(num(d.priceMinor))),
    stock: stockRaw === '' || stockRaw === null || stockRaw === undefined ? null : Math.max(0, Math.round(num(stockRaw))),
    category: String(d.category ?? '').trim(),
    badge: String(d.badge ?? '').trim(),
    blurb: String(d.blurb ?? '').trim(),
    description: String(d.description ?? '').trim(),
    art: (ART_KINDS as readonly string[]).includes(art) ? (art as ArtKind) : 'box',
    tone: (TONES as readonly string[]).includes(tone) ? (tone as Tone) : 'teal',
    active: d.active !== false,
    rank: num(d.rank, 100),
  };
}

/** Active products ordered by rank, then name — the catalogue order. */
export function catalogueOrder(products: readonly Product[]): Product[] {
  return products
    .filter((p) => p.active)
    .sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name));
}

export const isSoldOut = (p: Product): boolean => p.stock !== null && p.stock <= 0;

export const isLowStock = (p: Product): boolean =>
  p.stock !== null && p.stock > 0 && p.stock <= LOW_STOCK_AT;

/** The most a customer can hold of a product (untracked stock → 999). */
export const maxQuantity = (p: Product): number => (p.stock === null ? 999 : Math.max(0, p.stock));

/** Distinct, sorted category names. */
export function categoriesOf(products: readonly Product[]): string[] {
  return [...new Set(products.map((p) => p.category).filter(Boolean))].sort();
}

/** Category filter ("all" for everything) plus free-text search over name, blurb and description. */
export function filterProducts(products: readonly Product[], category: string, query: string): Product[] {
  const q = query.trim().toLowerCase();
  return products.filter((p) => {
    const okCategory = category === 'all' || p.category === category;
    const okQuery = !q || `${p.name} ${p.blurb} ${p.description}`.toLowerCase().includes(q);
    return okCategory && okQuery;
  });
}

/** URL-safe id for a new product. `suffix` is injected so the function stays pure. */
export function productSlug(name: string, suffix: string): string {
  const base =
    name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'item';
  return `${base}-${suffix}`;
}

/** Products as shipped in data/seed.json — deterministic, safe to render on the server. */
export const SEED_PRODUCTS: Product[] = catalogueOrder(
  Object.entries(seed)
    .filter(([path]) => path.startsWith('products/'))
    .map(([path, doc]) => normalizeProduct(path.slice('products/'.length), doc)),
);
