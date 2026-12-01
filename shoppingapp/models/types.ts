/**
 * MODEL — Lumen & Clay domain types.
 * Shapes follow the data model in the original shop (see data/seed.json).
 * Nothing in models/ may import React, Next.js or browser globals directly.
 */

export const ART_KINDS = ['mug', 'bowl', 'vase', 'linen', 'candle', 'jug', 'plate', 'box'] as const;
export type ArtKind = (typeof ART_KINDS)[number];

export const TONES = ['teal', 'grey', 'clay', 'ink'] as const;
export type Tone = (typeof TONES)[number];

export interface Product {
  readonly id: string;
  readonly name: string;
  /** Price in minor units (cents) — never floating point. */
  readonly priceMinor: number;
  /** `null` means stock is not tracked. */
  readonly stock: number | null;
  readonly category: string;
  readonly badge: string;
  readonly blurb: string;
  readonly description: string;
  readonly art: ArtKind;
  readonly tone: Tone;
  readonly active: boolean;
  readonly rank: number;
}

export type ProductDraft = Omit<Product, 'id'>;

export interface ShopSettings {
  name: string;
  kicker: string;
  topline: string;
  eyebrow: string;
  headline: string;
  lede: string;
  currency: string;
  shippingMinor: number;
  freeOverMinor: number;
  contact: string;
  blurb: string;
}

export interface Customer {
  name: string;
  email: string;
  phone: string;
  address1: string;
  city: string;
  postcode: string;
  country: string;
  notes: string;
}

export type CustomerField = keyof Customer;

export interface OrderItem {
  readonly id: string;
  readonly name: string;
  readonly priceMinor: number;
  readonly qty: number;
}

export const ORDER_STATUSES = ['new', 'packed', 'shipped', 'cancelled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface Order {
  readonly ref: string;
  readonly createdAt: string;
  readonly status: OrderStatus;
  readonly items: readonly OrderItem[];
  readonly subtotalMinor: number;
  readonly shippingMinor: number;
  readonly totalMinor: number;
  readonly currency: string;
  readonly customer: Customer;
  readonly placedBy: string | null;
}

/** Cart contents: product id → quantity. */
export type CartItems = Readonly<Record<string, number>>;

export interface CartLine {
  readonly product: Product;
  readonly qty: number;
  readonly lineMinor: number;
}

export interface CartTotals {
  readonly lines: readonly CartLine[];
  readonly count: number;
  readonly subtotalMinor: number;
  readonly shippingMinor: number;
  readonly totalMinor: number;
  readonly freeOverMinor: number;
  /** How much more the customer must spend for free shipping (0 when not applicable). */
  readonly toFreeShippingMinor: number;
}
