/**
 * MODEL — Cart domain types and pricing rules.
 */
import type { Product } from './Product';

export interface CartLine {
  readonly productId: string;
  readonly quantity: number;
}

export interface CartLineDetail {
  readonly product: Product;
  readonly quantity: number;
  readonly lineTotalCents: number;
}

export interface CartTotals {
  readonly itemCount: number;
  readonly subtotalCents: number;
  readonly shippingCents: number;
  readonly taxCents: number;
  readonly totalCents: number;
}

export const FREE_SHIPPING_THRESHOLD_CENTS = 7_500;
export const FLAT_SHIPPING_CENTS = 695;
export const TAX_RATE = 0.08;
export const MAX_QUANTITY_PER_LINE = 10;

export const EMPTY_TOTALS: CartTotals = {
  itemCount: 0,
  subtotalCents: 0,
  shippingCents: 0,
  taxCents: 0,
  totalCents: 0,
};

/** Maximum quantity a customer may hold for a product (bounded by stock and per-line cap). */
export const maxQuantityFor = (product: Product): number =>
  Math.max(0, Math.min(product.stock, MAX_QUANTITY_PER_LINE));

export function toLineDetail(product: Product, quantity: number): CartLineDetail {
  return { product, quantity, lineTotalCents: product.priceCents * quantity };
}

export function calculateTotals(lines: readonly CartLineDetail[]): CartTotals {
  if (lines.length === 0) return EMPTY_TOTALS;

  const itemCount = lines.reduce((sum, l) => sum + l.quantity, 0);
  const subtotalCents = lines.reduce((sum, l) => sum + l.lineTotalCents, 0);
  const shippingCents = subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : FLAT_SHIPPING_CENTS;
  const taxCents = Math.round(subtotalCents * TAX_RATE);

  return {
    itemCount,
    subtotalCents,
    shippingCents,
    taxCents,
    totalCents: subtotalCents + shippingCents + taxCents,
  };
}

export const amountUntilFreeShipping = (subtotalCents: number): number =>
  Math.max(0, FREE_SHIPPING_THRESHOLD_CENTS - subtotalCents);
