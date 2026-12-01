import { describe, expect, it } from 'vitest';
import { computeTotals } from '../models/cart';
import { formatMoney, parseMoney } from '../models/money';
import { orderRef, orderText, validateCustomer, EMPTY_CUSTOMER, buildOrder } from '../models/order';
import { filterProducts, normalizeProduct, SEED_PRODUCTS } from '../models/product';
import { LocalDocumentStore, MemoryStorage } from '../models/data/DocumentStore';
import { resolveSettings, SEED_SETTINGS } from '../models/settings';
import { setup, validCustomer } from './helpers';

const byId = (id: string) => SEED_PRODUCTS.find((p) => p.id === id)!;

describe('seed data', () => {
  it('loads all six products in rank order with the seed settings', () => {
    expect(SEED_PRODUCTS.map((p) => p.id)).toEqual([
      'clay-mug-300', 'wide-serving-bowl', 'linen-napkins-4', 'tall-stem-vase', 'cedar-fig-candle', 'water-jug-12',
    ]);
    expect(SEED_SETTINGS.shippingMinor).toBe(900);
    expect(SEED_SETTINGS.freeOverMinor).toBe(15_000);
  });
});

describe('money', () => {
  it('formats and parses minor units', () => {
    expect(formatMoney(2800, '$')).toBe('$28.00');
    expect(formatMoney(1_234_567, '£')).toBe('£12,345.67');
    expect(parseMoney('$1,250.50')).toBe(125_050);
    expect(parseMoney('nonsense')).toBe(0);
  });
});

describe('products', () => {
  it('normalises untrusted documents', () => {
    const p = normalizeProduct('x', { name: '  ', priceMinor: '12.7', stock: '', art: 'rocket', tone: 'neon' });
    expect(p).toMatchObject({ name: 'Untitled', priceMinor: 13, stock: null, art: 'box', tone: 'teal', active: true });
  });

  it('filters by category and searches name, blurb and description', () => {
    expect(filterProducts(SEED_PRODUCTS, 'Light & scent', '').map((p) => p.id)).toEqual(['tall-stem-vase', 'cedar-fig-candle']);
    expect(filterProducts(SEED_PRODUCTS, 'all', 'FLAX').map((p) => p.id)).toEqual(['linen-napkins-4']);
  });
});

describe('computeTotals', () => {
  it('adds flat shipping under the free threshold', () => {
    const t = computeTotals({ 'clay-mug-300': 2 }, SEED_PRODUCTS, SEED_SETTINGS);
    expect(t).toMatchObject({ count: 2, subtotalMinor: 5600, shippingMinor: 900, totalMinor: 6500, toFreeShippingMinor: 9400 });
  });

  it('ships free at the threshold and charges nothing for an empty bag', () => {
    expect(computeTotals({ 'water-jug-12': 3 }, SEED_PRODUCTS, SEED_SETTINGS).shippingMinor).toBe(0);
    expect(computeTotals({}, SEED_PRODUCTS, SEED_SETTINGS).totalMinor).toBe(0);
  });

  it('caps quantities at stock and ignores unknown products', () => {
    const t = computeTotals({ 'cedar-fig-candle': 10, ghost: 4 }, SEED_PRODUCTS, SEED_SETTINGS);
    expect(t.lines).toHaveLength(1);
    expect(t.count).toBe(3);
  });
});

describe('checkout rules', () => {
  it('requires delivery details, then a valid email', () => {
    expect(validateCustomer(EMPTY_CUSTOMER)?.field).toBe('name');
    expect(validateCustomer({ ...validCustomer, email: 'nope' })?.field).toBe('email');
    expect(validateCustomer(validCustomer)).toBeNull();
  });

  it('builds a YYMMDD-XXXX reference and a copyable summary', () => {
    const ref = orderRef(new Date(2026, 11, 1), () => 0.123456);
    expect(ref).toMatch(/^261201-[A-Z0-9]{4}$/);
    const order = buildOrder({
      ref, createdAt: '2026-12-01T10:00:00Z', customer: validCustomer,
      totals: computeTotals({ 'clay-mug-300': 1 }, SEED_PRODUCTS, SEED_SETTINGS), currency: '$', placedBy: 'u1',
    });
    const text = orderText(order, () => 'DATE');
    expect(text).toContain(`Order ${ref}`);
    expect(text).toContain('1 x Clay Mug, 300ml  $28.00');
    expect(text).toContain('Total $37.00');
  });
});

describe('settings', () => {
  it('falls back to defaults for empty values', () => {
    expect(resolveSettings({ name: '', currency: 'P', shippingMinor: '500' })).toMatchObject({
      name: 'Lumen & Clay', currency: 'P', shippingMinor: 500,
    });
  });
});

describe('LocalDocumentStore', () => {
  it('seeds on first use, persists writes and notifies listeners', async () => {
    const storage = new MemoryStorage();
    const store = new LocalDocumentStore(storage);
    let calls = 0;
    store.subscribe(() => calls++);
    expect(await store.list('products')).toHaveLength(6);
    await store.set('products/new-one', { name: 'New' });
    expect(calls).toBe(1);
    expect(await new LocalDocumentStore(storage).get('products/new-one')).toEqual({ name: 'New' });
  });

  it('recovers from corrupted storage', async () => {
    const storage = new MemoryStorage();
    storage.setItem('lumen-clay-local-db', '{broken');
    expect(await new LocalDocumentStore(storage).list('products')).toHaveLength(6);
  });
});

describe('CartService', () => {
  it('respects stock and persists between sessions', () => {
    const { shop, storage } = setup();
    expect(shop.cart.add(byId('cedar-fig-candle'), 5)).toBe(3);
    expect(setup().shop.cart.getItems()).toEqual({});
    expect(JSON.parse(storage.getItem('lc-cart')!)).toEqual({ 'cedar-fig-candle': 3 });
  });
});

describe('OrderService', () => {
  it('saves the order, clears the bag and lists it for the customer', async () => {
    const { shop, orderService, orders } = setup();
    shop.cart.add(byId('clay-mug-300'), 2);
    const totals = computeTotals(shop.cart.getItems(), SEED_PRODUCTS, SEED_SETTINGS);
    const result = await orderService.placeOrder(validCustomer, totals, SEED_SETTINGS);
    expect(result.kind).toBe('placed');
    expect(shop.cart.getItems()).toEqual({});
    const mine = await orders.listFor('local-owner');
    expect(mine).toHaveLength(1);
    expect(mine[0]).toMatchObject({ totalMinor: 6500, status: 'new' });
  });

  it('applies fulfilment status to order listings', async () => {
    const { shop, orderService, orders } = setup();
    shop.cart.add(byId('clay-mug-300'));
    const totals = computeTotals(shop.cart.getItems(), SEED_PRODUCTS, SEED_SETTINGS);
    const result = await orderService.placeOrder(validCustomer, totals, SEED_SETTINGS);
    if (result.kind !== 'placed') throw new Error('expected placed');
    await orders.setStatus(result.order.ref, 'shipped', '2026-12-02T00:00:00Z');
    expect((await orders.listAll())[0]?.status).toBe('shipped');
  });
});
