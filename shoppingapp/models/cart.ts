/**
 * MODEL — Cart pricing rules (pure).
 */
import { maxQuantity } from './product';
import type { CartItems, CartTotals, Product, ShopSettings } from './types';

/** Resolves cart items against the catalogue and applies the shipping rules. */
export function computeTotals(
  items: CartItems,
  products: readonly Product[],
  settings: Pick<ShopSettings, 'shippingMinor' | 'freeOverMinor'>,
): CartTotals {
  const byId = new Map(products.map((p) => [p.id, p]));
  const lines = Object.entries(items).flatMap(([id, rawQty]) => {
    const product = byId.get(id);
    const qty = Math.min(Math.floor(Number(rawQty) || 0), product ? maxQuantity(product) : 0);
    return product && qty > 0 ? [{ product, qty, lineMinor: qty * product.priceMinor }] : [];
  });

  const subtotalMinor = lines.reduce((sum, l) => sum + l.lineMinor, 0);
  const freeOverMinor = settings.freeOverMinor;
  const qualifiesForFree = freeOverMinor > 0 && subtotalMinor >= freeOverMinor;
  const shippingMinor = subtotalMinor === 0 || qualifiesForFree ? 0 : settings.shippingMinor;

  return {
    lines,
    count: lines.reduce((sum, l) => sum + l.qty, 0),
    subtotalMinor,
    shippingMinor,
    totalMinor: subtotalMinor + shippingMinor,
    freeOverMinor,
    toFreeShippingMinor: freeOverMinor > 0 && subtotalMinor > 0 ? Math.max(0, freeOverMinor - subtotalMinor) : 0,
  };
}
