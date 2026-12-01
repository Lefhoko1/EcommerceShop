/**
 * VIEWMODEL — The collection: category chips, search, quick add and the product detail sheet.
 */
import { categoriesOf, filterProducts, isLowStock, isSoldOut, maxQuantity } from '../models/product';
import type { Product } from '../models/types';
import { ShopViewModel, type ShopBaseState, type ShopDeps } from './core/ShopViewModel';

interface CatalogueState extends ShopBaseState {
  filter: string;
  query: string;
  openId: string | null;
  openQty: number;
}

export class CatalogueViewModel extends ShopViewModel<CatalogueState> {
  constructor(deps: ShopDeps) {
    super(deps, { filter: 'all', query: '', openId: null, openQty: 1 });
  }

  /** Closing the sheet when the route is hidden avoids a stale dialog on return. */
  protected onShopActivate() {
    return () => this.setState({ openId: null });
  }

  protected onShopData() {
    if (this.state.openId && !this.openProduct) this.setState({ openId: null });
  }

  // ----- computed -----

  get categories(): string[] {
    return categoriesOf(this.state.products);
  }

  get visible(): Product[] {
    return filterProducts(this.state.products, this.state.filter, this.state.query);
  }

  get summary(): string {
    const { filter, products } = this.state;
    return `${this.visible.length} of ${products.length} pieces${filter !== 'all' ? ` in ${filter}` : ''}`;
  }

  get openProduct(): Product | null {
    const id = this.state.openId;
    return id ? (this.productById(id) ?? null) : null;
  }

  get openStockLabel(): string | null {
    const p = this.openProduct;
    if (!p || p.stock === null) return null;
    return isSoldOut(p) ? 'Sold out' : `${p.stock} in stock`;
  }

  /** The most the sheet's stepper may reach: stock (capped at 99), never below 1. */
  get openMaxQty(): number {
    const p = this.openProduct;
    return p ? Math.max(1, Math.min(99, maxQuantity(p))) : 1;
  }

  get canIncrementOpen(): boolean {
    const p = this.openProduct;
    return !!p && !isSoldOut(p) && this.state.openQty < this.openMaxQty;
  }

  ribbonFor(p: Product): { label: string; kind: 'low' | 'out' } | null {
    if (isSoldOut(p)) return { label: 'Sold out', kind: 'out' };
    if (isLowStock(p)) return { label: 'Low stock', kind: 'low' };
    return null;
  }

  isSoldOut = (p: Product): boolean => isSoldOut(p);

  // ----- commands -----

  setFilter = (filter: string) => this.setState({ filter });
  setQuery = (query: string) => this.setState({ query });

  quickAdd = (id: string) => {
    const p = this.productById(id);
    if (p && !isSoldOut(p)) this.deps.cart.add(p, 1);
  };

  open = (id: string) => this.setState({ openId: id, openQty: 1 });
  close = () => this.setState({ openId: null, openQty: 1 });

  incrementOpen = () => {
    const max = this.openMaxQty;
    this.setState((s) => ({ openQty: Math.min(max, s.openQty + 1) }));
  };

  decrementOpen = () => this.setState((s) => ({ openQty: Math.max(1, s.openQty - 1) }));

  addOpenToBag = () => {
    const p = this.openProduct;
    if (!p || isSoldOut(p)) return;
    this.deps.cart.add(p, this.state.openQty);
    this.close();
  };
}
