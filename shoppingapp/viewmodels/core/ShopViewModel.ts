/**
 * VIEWMODEL CORE — base for screens that show the live catalogue, settings and bag.
 * Handles loading, change subscriptions and the derived bag totals in one place.
 */
import { computeTotals } from '../../models/cart';
import { formatMoney } from '../../models/money';
import type { CatalogRepository } from '../../models/repositories/CatalogRepository';
import type { SettingsRepository } from '../../models/repositories/SettingsRepository';
import type { CartService } from '../../models/services/CartService';
import type { Session } from '../../models/services/Session';
import type { CartItems, CartTotals, Product, ShopSettings } from '../../models/types';
import { errorMessage, ViewModel } from './ViewModel';

export interface ShopDeps {
  readonly catalog: CatalogRepository;
  readonly settings: SettingsRepository;
  readonly cart: CartService;
  readonly session: Session;
}

export interface ShopBaseState {
  products: Product[];
  settings: ShopSettings;
  cart: CartItems;
  /** False until stored data has been read on the client. */
  ready: boolean;
  loadError: string | null;
}

export abstract class ShopViewModel<S extends ShopBaseState> extends ViewModel<S> {
  private totalsCache: { key: unknown[]; value: CartTotals } | null = null;

  protected constructor(
    protected readonly deps: ShopDeps,
    extra: Omit<S, keyof ShopBaseState>,
  ) {
    super({
      products: deps.catalog.initial(),
      settings: deps.settings.initial(),
      cart: {},
      ready: false,
      loadError: null,
      ...extra,
    } as S);
  }

  protected onActivate() {
    void this.refresh();
    const offStore = this.deps.catalog.onChange(() => void this.refresh());
    const offCart = this.deps.cart.subscribe(() => this.setState({ cart: this.deps.cart.getItems() } as Partial<S>));
    const extra = this.onShopActivate();
    return () => {
      offStore();
      offCart();
      extra?.();
    };
  }

  /** Subclasses add their own activation work here. */
  protected onShopActivate(): void | (() => void) {}

  /** Called after each successful data load. */
  protected onShopData(): void {}

  get canEdit(): boolean {
    return this.deps.session.canEdit;
  }

  get totals(): CartTotals {
    const { cart, products, settings } = this.state;
    const key = [cart, products, settings];
    if (this.totalsCache && this.totalsCache.key.every((k, i) => k === key[i])) return this.totalsCache.value;
    const value = computeTotals(cart, products, settings);
    this.totalsCache = { key, value };
    return value;
  }

  /** Formats minor units in the shop's currency. */
  readonly money = (minor: number): string => formatMoney(minor, this.state.settings.currency);

  protected productById(id: string): Product | undefined {
    return this.state.products.find((p) => p.id === id);
  }

  protected async refresh(): Promise<void> {
    try {
      const [products, settings] = await Promise.all([this.deps.catalog.list(), this.deps.settings.get()]);
      if (!this.isActive) return;
      this.setState({ products, settings, cart: this.deps.cart.getItems(), ready: true, loadError: null } as Partial<S>);
      this.onShopData();
    } catch (error) {
      if (this.isActive) {
        this.setState({ ready: true, loadError: errorMessage(error, 'The catalogue could not be loaded.') } as Partial<S>);
      }
    }
  }
}
