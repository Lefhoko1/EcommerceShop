/**
 * VIEWMODEL — The bag.
 */
import { maxQuantity } from '../models/product';
import type { CartLine } from '../models/types';
import { ShopViewModel, type ShopBaseState, type ShopDeps } from './core/ShopViewModel';

export class CartViewModel extends ShopViewModel<ShopBaseState> {
  constructor(deps: ShopDeps) {
    super(deps, {});
  }

  get isEmpty(): boolean {
    return this.state.ready && this.totals.lines.length === 0;
  }

  get itemLabel(): string {
    const n = this.totals.count;
    return `${n} item${n === 1 ? '' : 's'}`;
  }

  get shippingLabel(): string {
    return this.totals.shippingMinor === 0 ? 'Included' : this.money(this.totals.shippingMinor);
  }

  get freeShippingHint(): string | null {
    const more = this.totals.toFreeShippingMinor;
    return more > 0 ? `${this.money(more)} more for free shipping.` : null;
  }

  canIncrement = (line: CartLine): boolean => line.qty < maxQuantity(line.product);

  increment = (line: CartLine) => this.deps.cart.setQuantity(line.product, line.qty + 1);
  decrement = (line: CartLine) => this.deps.cart.setQuantity(line.product, line.qty - 1);
  remove = (line: CartLine) => this.deps.cart.remove(line.product.id);
}
