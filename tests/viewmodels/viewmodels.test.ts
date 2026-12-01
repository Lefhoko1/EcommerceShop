import { afterEach, describe, expect, it, vi } from 'vitest';
import { StorageOrderRepository } from '../../src/models/repositories/OrderRepository';
import { OrderService } from '../../src/models/services/OrderService';
import { CartViewModel } from '../../src/viewmodels/CartViewModel';
import { CatalogViewModel } from '../../src/viewmodels/CatalogViewModel';
import { CheckoutViewModel } from '../../src/viewmodels/CheckoutViewModel';
import { HeaderViewModel } from '../../src/viewmodels/HeaderViewModel';
import { ProductDetailViewModel } from '../../src/viewmodels/ProductDetailViewModel';
import { flush, setup, testProducts } from '../helpers';

afterEach(() => vi.useRealTimers());

describe('CatalogViewModel', () => {
  it('loads products on activation and applies initial filters', async () => {
    const { repository } = setup();
    const vm = new CatalogViewModel(repository, { categoryId: 'leather' });
    expect(vm.state.status).toBe('idle'); // constructor has no side effects
    vm.activate();
    await flush();
    expect(vm.state.status).toBe('ready');
    expect(vm.state.products.map((p) => p.id)).toEqual(['tote', 'belt']);
    expect(vm.heading).toBe('Leather Goods');
    expect(vm.hasActiveFilters).toBe(true);
  });

  it('reloads when filters change and resets them', async () => {
    const { repository } = setup();
    const vm = new CatalogViewModel(repository);
    vm.activate();
    await flush();
    vm.setInStockOnly(true);
    vm.setSort('price-desc');
    await flush();
    expect(vm.state.products.map((p) => p.id)).toEqual(['tote', 'bowl', 'mug']);
    vm.resetFilters();
    await flush();
    expect(vm.state.products).toHaveLength(4);
    expect(vm.state.filters.sort).toBe('price-desc'); // sort is preserved
  });

  it('debounces search input', async () => {
    vi.useFakeTimers();
    const { repository } = setup();
    const spy = vi.spyOn(repository, 'list');
    const vm = new CatalogViewModel(repository, {}, { searchDebounceMs: 200 });
    vm.activate();
    spy.mockClear();
    vm.setSearch('m');
    vm.setSearch('mu');
    vm.setSearch('mug');
    expect(spy).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(200);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(vm.state.products.map((p) => p.id)).toEqual(['mug']);
  });

  it('notifies subscribers on state change', async () => {
    const { repository } = setup();
    const vm = new CatalogViewModel(repository);
    const listener = vi.fn();
    vm.subscribe(listener);
    vm.activate();
    await flush();
    expect(listener).toHaveBeenCalled();
  });
});

describe('ProductDetailViewModel', () => {
  it('respects stock when adding to cart', async () => {
    vi.useFakeTimers();
    const { repository, cart } = setup();
    const vm = new ProductDetailViewModel(repository, cart, 'tote');
    vm.activate();
    await vi.runOnlyPendingTimersAsync();

    expect(vm.stockLabel).toBe('Only 2 left');
    vm.increment();
    vm.increment(); // capped at 2
    expect(vm.state.quantity).toBe(2);
    vm.addToCart();
    expect(cart.quantityOf('tote')).toBe(2);
    expect(vm.state.inCart).toBe(2);
    expect(vm.canAddToCart).toBe(false);
    expect(vm.addButtonLabel).toBe('Limit reached');
    expect(vm.state.feedback?.kind).toBe('success');

    await vi.advanceTimersByTimeAsync(5_000);
    expect(vm.state.feedback).toBeNull();
  });

  it('reports not-found for unknown products', async () => {
    const { repository, cart } = setup();
    const vm = new ProductDetailViewModel(repository, cart, 'missing');
    vm.activate();
    await flush();
    expect(vm.state.status).toBe('not-found');
  });

  it('disables purchase for sold-out products', async () => {
    const { repository, cart } = setup();
    const vm = new ProductDetailViewModel(repository, cart, 'belt');
    vm.activate();
    await flush();
    expect(vm.canAddToCart).toBe(false);
    expect(vm.addButtonLabel).toBe('Sold out');
  });
});

describe('CartViewModel', () => {
  it('reacts to cart changes and computes totals', async () => {
    const { repository, cart } = setup();
    const vm = new CartViewModel(repository, cart);
    vm.activate();
    await flush();
    expect(vm.isEmpty).toBe(true);

    cart.add(testProducts[0]!, 1);
    await flush();
    expect(vm.state.lines).toHaveLength(1);
    expect(vm.state.totals.subtotalCents).toBe(2_800);

    vm.increment(vm.state.lines[0]!);
    await flush();
    expect(vm.state.totals.itemCount).toBe(2);
    expect(vm.freeShippingRemainingCents).toBe(7_500 - 5_600);

    vm.remove(vm.state.lines[0]!);
    await flush();
    expect(vm.isEmpty).toBe(true);
  });

  it('stops listening after deactivation', async () => {
    const { repository, cart } = setup();
    const vm = new CartViewModel(repository, cart);
    const deactivate = vm.activate();
    await flush();
    deactivate();
    cart.add(testProducts[0]!, 1);
    await flush();
    expect(vm.state.lines).toHaveLength(0);
  });
});

describe('CheckoutViewModel', () => {
  const create = async () => {
    const { repository, cart, storage } = setup();
    cart.add(testProducts[0]!, 1);
    const orders = new OrderService(new StorageOrderRepository(storage), cart, { generateId: () => 'EO-TEST' });
    const vm = new CheckoutViewModel(repository, cart, orders);
    vm.activate();
    await flush();
    return { vm, cart };
  };

  it('only shows errors for touched fields', async () => {
    const { vm } = await create();
    vm.updateField('email', 'bad');
    expect(vm.errorFor('email')).toBeUndefined();
    vm.touchField('email');
    expect(vm.errorFor('email')).toMatch(/valid email/);
  });

  it('returns the first invalid field on submit', async () => {
    const { vm } = await create();
    expect(await vm.submit()).toBe('fullName');
    expect(vm.state.submitError).toBeTruthy();
    expect(vm.state.placedOrderId).toBeNull();
  });

  it('places the order when valid', async () => {
    const { vm, cart } = await create();
    vm.updateField('fullName', 'Ada Lovelace');
    vm.updateField('email', 'ada@example.com');
    vm.updateField('address', '1 Main St');
    vm.updateField('city', 'Gaborone');
    vm.updateField('postalCode', '0000');
    vm.updateField('country', 'Botswana');
    expect(await vm.submit()).toBeNull();
    expect(vm.state.placedOrderId).toBe('EO-TEST');
    expect(cart.itemCount).toBe(0);
  });
});

describe('HeaderViewModel', () => {
  it('tracks the cart count and normalises search', () => {
    const { cart } = setup();
    const vm = new HeaderViewModel(cart);
    vm.activate();
    cart.add(testProducts[0]!, 3);
    expect(vm.state.cartCount).toBe(3);
    expect(vm.cartLabel).toBe('Shopping bag, 3 items');
    vm.setSearchQuery('   ');
    expect(vm.submitSearch()).toBeNull();
    vm.setSearchQuery('  mug ');
    expect(vm.submitSearch()).toBe('mug');
  });
});
