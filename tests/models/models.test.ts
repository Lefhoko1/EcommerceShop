import { describe, expect, it } from 'vitest';
import { calculateTotals, FLAT_SHIPPING_CENTS, toLineDetail } from '../../src/models/Cart';
import { validateCustomer } from '../../src/models/Order';
import { applyProductQuery } from '../../src/models/Product';
import { StorageOrderRepository } from '../../src/models/repositories/OrderRepository';
import { CartService } from '../../src/models/services/CartService';
import { OrderError, OrderService } from '../../src/models/services/OrderService';
import { MemoryStorage } from '../../src/models/storage/KeyValueStorage';
import { makeProduct, setup, testProducts } from '../helpers';

const validCustomer = {
  fullName: 'Ada Lovelace',
  email: 'ada@example.com',
  address: '12 Analytical Way',
  city: 'Gaborone',
  postalCode: '0000',
  country: 'Botswana',
};

describe('applyProductQuery', () => {
  it('filters by category, price and stock, and sorts', () => {
    expect(applyProductQuery(testProducts, { categoryId: 'leather' }).map((p) => p.id)).toEqual(['tote', 'belt']);
    expect(applyProductQuery(testProducts, { maxPriceCents: 5_000 }).map((p) => p.id)).toEqual(['mug']);
    expect(applyProductQuery(testProducts, { inStockOnly: true }).some((p) => p.id === 'belt')).toBe(false);
    expect(applyProductQuery(testProducts, { sort: 'price-asc' }).map((p) => p.id)).toEqual(['mug', 'belt', 'bowl', 'tote']);
  });

  it('matches every search term, case-insensitively', () => {
    expect(applyProductQuery(testProducts, { search: 'LEATHER tote' }).map((p) => p.id)).toEqual(['tote']);
  });
});

describe('calculateTotals', () => {
  it('charges flat shipping under the threshold and adds tax', () => {
    const totals = calculateTotals([toLineDetail(makeProduct({ priceCents: 2_000 }), 2)]);
    expect(totals).toEqual({
      itemCount: 2,
      subtotalCents: 4_000,
      shippingCents: FLAT_SHIPPING_CENTS,
      taxCents: 320,
      totalCents: 4_000 + FLAT_SHIPPING_CENTS + 320,
    });
  });

  it('gives free shipping at or above $75', () => {
    expect(calculateTotals([toLineDetail(makeProduct({ priceCents: 7_500 }), 1)]).shippingCents).toBe(0);
  });
});

describe('validateCustomer', () => {
  it('reports every invalid field', () => {
    const errors = validateCustomer({ ...validCustomer, email: 'nope', city: '' });
    expect(Object.keys(errors).sort()).toEqual(['city', 'email']);
  });

  it('accepts valid details', () => {
    expect(validateCustomer(validCustomer)).toEqual({});
  });
});

describe('CartService', () => {
  it('caps quantity at available stock and persists', () => {
    const { cart, storage } = setup();
    const tote = testProducts.find((p) => p.id === 'tote')!;
    expect(cart.add(tote, 5)).toBe(2);
    expect(cart.quantityOf('tote')).toBe(2);
    expect(new CartService(storage).quantityOf('tote')).toBe(2);
  });

  it('notifies subscribers and removes lines at zero', () => {
    const { cart } = setup();
    let calls = 0;
    cart.subscribe(() => calls++);
    cart.add(testProducts[0]!);
    cart.setQuantity(testProducts[0]!.id, 0);
    expect(cart.getLines()).toEqual([]);
    expect(calls).toBe(2);
  });

  it('ignores corrupted storage', () => {
    const storage = new MemoryStorage();
    storage.setItem('ember-oak:cart:v1', '{not json');
    expect(new CartService(storage).getLines()).toEqual([]);
  });
});

describe('OrderService', () => {
  it('saves the order and clears the cart', async () => {
    const { cart, repository, storage } = setup();
    const orders = new StorageOrderRepository(storage);
    const service = new OrderService(orders, cart, { generateId: () => 'EO-1', now: () => new Date('2026-12-01T10:00:00Z') });
    cart.add(testProducts[0]!, 2);

    const order = await service.placeOrder(validCustomer, await cart.resolveLines(repository));

    expect(order.id).toBe('EO-1');
    expect(order.totals.subtotalCents).toBe(5_600);
    expect(await orders.getById('EO-1')).toEqual(order);
    expect(cart.itemCount).toBe(0);
  });

  it('rejects an empty cart', async () => {
    const { cart, storage } = setup();
    const service = new OrderService(new StorageOrderRepository(storage), cart);
    await expect(service.placeOrder(validCustomer, [])).rejects.toBeInstanceOf(OrderError);
  });
});
