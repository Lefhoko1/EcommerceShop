/**
 * MODEL — Checkout validation, order construction and the plain-text order summary.
 */
import { formatMoney } from './money';
import type { CartTotals, Customer, CustomerField, Order } from './types';

export const EMPTY_CUSTOMER: Customer = {
  name: '',
  email: '',
  phone: '',
  address1: '',
  city: '',
  postcode: '',
  country: '',
  notes: '',
};

export const REQUIRED_FIELDS: readonly CustomerField[] = ['name', 'email', 'address1', 'city', 'postcode'];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface CustomerValidation {
  /** First field needing attention, for focusing. */
  readonly field: CustomerField;
  readonly message: string;
}

/** Same rules as the original shop: required delivery details, then a sane email. */
export function validateCustomer(c: Customer): CustomerValidation | null {
  const missing = REQUIRED_FIELDS.find((f) => !c[f].trim());
  if (missing) return { field: missing, message: 'Please fill in your name, email and delivery address.' };
  if (!EMAIL.test(c.email.trim())) return { field: 'email', message: 'That email address does not look right.' };
  return null;
}

/** Order reference: YYMMDD-XXXX. Clock and randomness are injected for testability. */
export function orderRef(now: Date, random: () => number): string {
  const yy = String(now.getFullYear()).slice(2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const suffix = random().toString(36).slice(2, 6).toUpperCase().padEnd(4, '0');
  return `${yy}${mm}${dd}-${suffix}`;
}

export function buildOrder(args: {
  ref: string;
  createdAt: string;
  customer: Customer;
  totals: CartTotals;
  currency: string;
  placedBy: string | null;
}): Order {
  const { ref, createdAt, customer, totals, currency, placedBy } = args;
  const trimmed = Object.fromEntries(
    Object.entries(customer).map(([k, v]) => [k, String(v).trim()]),
  ) as unknown as Customer;
  return {
    ref,
    createdAt,
    status: 'new',
    items: totals.lines.map((l) => ({
      id: l.product.id,
      name: l.product.name,
      priceMinor: l.product.priceMinor,
      qty: l.qty,
    })),
    subtotalMinor: totals.subtotalMinor,
    shippingMinor: totals.shippingMinor,
    totalMinor: totals.totalMinor,
    currency,
    customer: trimmed,
    placedBy,
  };
}

/** The copy-to-clipboard summary from the original shop. */
export function orderText(o: Order, formatDate: (iso: string) => string): string {
  const money = (minor: number) => formatMoney(minor, o.currency);
  const lines = o.items.map((i) => `  ${i.qty} x ${i.name}  ${money(i.priceMinor * i.qty)}`).join('\n');
  const c = o.customer;
  const who = [c.name, c.email, c.phone, c.address1, c.city, c.postcode, c.country].filter(Boolean).join('\n');
  return (
    `Order ${o.ref}\n${formatDate(o.createdAt)}\n\n${lines}` +
    `\n\nSubtotal ${money(o.subtotalMinor)}\nShipping ${money(o.shippingMinor)}\nTotal ${money(o.totalMinor)}` +
    `\n\n${who}` +
    (c.notes ? `\n\nNotes: ${c.notes}` : '')
  );
}
