import { afterEach, describe, expect, it, vi } from 'vitest';
import { AdminViewModel } from '../viewmodels/AdminViewModel';
import { CartViewModel } from '../viewmodels/CartViewModel';
import { CatalogueViewModel } from '../viewmodels/CatalogueViewModel';
import { CheckoutViewModel } from '../viewmodels/CheckoutViewModel';
import { ChromeViewModel } from '../viewmodels/ChromeViewModel';
import { LandingViewModel } from '../viewmodels/LandingViewModel';
import { OrdersViewModel } from '../viewmodels/OrdersViewModel';
import { flush, setup, validCustomer } from './helpers';

afterEach(() => vi.useRealTimers());

describe('ViewModel lifecycle', () => {
  it('renders seed data before activation without touching storage', () => {
    const { shop, storage } = setup();
    const spy = vi.spyOn(storage, 'getItem');
    const vm = new CatalogueViewModel(shop);
    expect(vm.state.products).toHaveLength(6);
    expect(vm.state.ready).toBe(false);
    expect(spy).not.toHaveBeenCalled();
  });

  it('stops reacting after deactivation', async () => {
    const { shop } = setup();
    const vm = new CartViewModel(shop);
    const stop = vm.activate();
    await flush();
    stop();
    shop.cart.add(vm.state.products[0]!);
    expect(vm.state.cart).toEqual({});
  });
});

describe('CatalogueViewModel', () => {
  it('filters, searches and summarises', async () => {
    const { shop } = setup();
    const vm = new CatalogueViewModel(shop);
    vm.activate();
    await flush();
    vm.setFilter('Table & kitchen');
    expect(vm.summary).toBe('3 of 6 pieces in Table & kitchen');
    vm.setQuery('jug');
    expect(vm.visible.map((p) => p.id)).toEqual(['water-jug-12']);
  });

  it('opens the detail sheet and adds the chosen quantity, capped at stock', async () => {
    const { shop } = setup();
    const vm = new CatalogueViewModel(shop);
    vm.activate();
    await flush();
    vm.open('cedar-fig-candle');
    expect(vm.openStockLabel).toBe('3 in stock');
    for (let i = 0; i < 5; i++) vm.incrementOpen();
    expect(vm.state.openQty).toBe(3);
    expect(vm.canIncrementOpen).toBe(false);
    vm.addOpenToBag();
    expect(vm.state.openId).toBeNull();
    expect(shop.cart.quantityOf('cedar-fig-candle')).toBe(3);
  });
});

describe('ChromeViewModel', () => {
  it('shows the live bag count and the year only on the client', async () => {
    const { shop } = setup();
    const vm = new ChromeViewModel(shop, () => new Date('2026-12-01'));
    expect(vm.copyright).toBe('Lumen & Clay');
    vm.activate();
    await flush();
    shop.cart.add(vm.state.products[0]!, 2);
    expect(vm.cartCount).toBe(2);
    expect(vm.copyright).toBe('© 2026 Lumen & Clay');
  });
});

describe('CartViewModel', () => {
  it('computes totals and the free-shipping hint', async () => {
    const { shop } = setup();
    const vm = new CartViewModel(shop);
    vm.activate();
    await flush();
    expect(vm.isEmpty).toBe(true);
    shop.cart.add(vm.state.products[0]!, 1);
    expect(vm.totals.totalMinor).toBe(2800 + 900);
    expect(vm.freeShippingHint).toBe('$122.00 more for free shipping.');
    vm.remove(vm.totals.lines[0]!);
    expect(vm.isEmpty).toBe(true);
  });
});

describe('CheckoutViewModel', () => {
  it('reports the first invalid field, then places the order', async () => {
    const { shop, orderService } = setup();
    shop.cart.add(shop.catalog.initial()[0]!, 1);
    const vm = new CheckoutViewModel(shop, orderService);
    vm.activate();
    await flush();

    expect(await vm.submit()).toBe('name');
    expect(vm.state.notice).toMatch(/fill in your name/);
    expect(vm.state.invalidField).toBe('name');

    (Object.keys(validCustomer) as Array<keyof typeof validCustomer>).forEach((k) => vm.updateField(k, validCustomer[k]));
    expect(await vm.submit()).toBeNull();
    expect(vm.state.placed?.totalMinor).toBe(3700);
    expect(vm.firstName).toBe('Thabo');
    expect(vm.copyText(() => 'today')).toContain(vm.state.placed!.ref);
    expect(shop.cart.getItems()).toEqual({});
  });
});

describe('OrdersViewModel', () => {
  it('lists the customer’s orders', async () => {
    const { shop, orderService, orders, session } = setup();
    shop.cart.add(shop.catalog.initial()[0]!, 1);
    const checkout = new CheckoutViewModel(shop, orderService);
    checkout.activate();
    await flush();
    (Object.keys(validCustomer) as Array<keyof typeof validCustomer>).forEach((k) => checkout.updateField(k, validCustomer[k]));
    await checkout.submit();

    const vm = new OrdersViewModel(orders, shop.settings, session);
    vm.activate();
    await flush();
    expect(vm.countLabel).toBe('1 order');
  });
});

describe('LandingViewModel', () => {
  it('adds favourites to the bag and validates the newsletter email', async () => {
    vi.useFakeTimers();
    const { shop, newsletter } = setup();
    const vm = new LandingViewModel(shop, newsletter);
    vm.activate();
    await vi.runOnlyPendingTimersAsync();

    expect(vm.freeDeliveryThreshold).toBe('$150.00');
    vm.addToBag('clay-mug-300');
    expect(vm.state.justAdded).toBe('clay-mug-300');
    expect(shop.cart.quantityOf('clay-mug-300')).toBe(1);
    await vi.advanceTimersByTimeAsync(2000);
    expect(vm.state.justAdded).toBeNull();

    vm.setEmail('bad');
    await vm.submitNewsletter();
    expect(vm.state.newsletter.status).toBe('error');
    vm.setEmail('hi@example.com');
    await vm.submitNewsletter();
    expect(vm.state.newsletter.status).toBe('done');
    expect(vm.state.email).toBe('');
  });
});

describe('AdminViewModel', () => {
  it('adds, edits and deletes products with a confirmation step', async () => {
    const { shop, orders } = setup();
    const vm = new AdminViewModel(shop, orders, { random: () => 0.5 });
    vm.activate();
    await flush();

    vm.updateProductField('name', 'Oat Plate');
    vm.updateProductField('price', '24.50');
    vm.updateProductField('stock', '');
    vm.updateProductField('art', 'plate');
    await vm.saveProduct();
    await flush();
    const added = vm.state.products.find((p) => p.name === 'Oat Plate')!;
    expect(added).toMatchObject({ priceMinor: 2450, stock: null, art: 'plate', rank: 7 });
    expect(vm.state.message).toBe('Saved “Oat Plate”.');

    vm.editProduct(added.id);
    expect(vm.productFormTitle).toBe('Edit Oat Plate');
    vm.updateProductField('price', '30');
    await vm.saveProduct();
    await flush();
    expect(vm.state.products.find((p) => p.id === added.id)?.priceMinor).toBe(3000);

    await vm.deleteProduct(added.id);
    expect(vm.state.confirmDeleteId).toBe(added.id);
    await vm.deleteProduct(added.id);
    await flush();
    expect(vm.state.products.some((p) => p.id === added.id)).toBe(false);
  });

  it('rejects a nameless product and saves settings', async () => {
    const { shop, orders } = setup();
    const vm = new AdminViewModel(shop, orders);
    vm.activate();
    await flush();
    await vm.saveProduct();
    expect(vm.state.message).toBe('A product needs a name.');

    vm.updateSettingsField('currency', 'P');
    vm.updateSettingsField('shipping', '50');
    await vm.saveSettings();
    await flush();
    expect(vm.state.settings).toMatchObject({ currency: 'P', shippingMinor: 5000 });
    expect(vm.money(2800)).toBe('P28.00');
  });
});
