import {
  amountUntilFreeShipping,
  calculateTotals,
  EMPTY_TOTALS,
  FREE_SHIPPING_THRESHOLD_CENTS,
  maxQuantityFor,
  type CartLineDetail,
  type CartTotals,
} from '../models/Cart';
import type { ProductRepository } from '../models/repositories/ProductRepository';
import type { CartService } from '../models/services/CartService';
import { toErrorMessage, ViewModel, type LoadStatus } from './core/ViewModel';

interface CartState {
  status: LoadStatus;
  lines: CartLineDetail[];
  totals: CartTotals;
  error: string | null;
}

export class CartViewModel extends ViewModel<CartState> {
  private requestId = 0;

  constructor(
    private readonly repository: ProductRepository,
    private readonly cart: CartService,
  ) {
    super({ status: 'idle', lines: [], totals: EMPTY_TOTALS, error: null });
  }

  protected onActivate() {
    void this.refresh();
    return this.cart.subscribe(() => void this.refresh());
  }

  // ----- Computed properties -----

  get isEmpty(): boolean {
    return this.state.status === 'ready' && this.state.lines.length === 0;
  }

  get freeShippingRemainingCents(): number {
    return amountUntilFreeShipping(this.state.totals.subtotalCents);
  }

  /** 0–100 progress toward free shipping, for a progress bar. */
  get freeShippingProgress(): number {
    return Math.min(100, Math.round((this.state.totals.subtotalCents / FREE_SHIPPING_THRESHOLD_CENTS) * 100));
  }

  canIncrement(line: CartLineDetail): boolean {
    return line.quantity < maxQuantityFor(line.product);
  }

  // ----- Commands -----

  increment = (line: CartLineDetail) =>
    this.cart.setQuantity(line.product.id, line.quantity + 1, maxQuantityFor(line.product));

  decrement = (line: CartLineDetail) =>
    this.cart.setQuantity(line.product.id, line.quantity - 1, maxQuantityFor(line.product));

  remove = (line: CartLineDetail) => this.cart.remove(line.product.id);

  clear = () => this.cart.clear();

  retry = () => void this.refresh();

  // ----- Internals -----

  private async refresh(): Promise<void> {
    const id = ++this.requestId;
    if (this.state.status !== 'ready') this.setState({ status: 'loading', error: null });
    try {
      const lines = await this.cart.resolveLines(this.repository);
      if (id !== this.requestId || !this.isActive) return;
      this.setState({ status: 'ready', lines, totals: calculateTotals(lines), error: null });
    } catch (error) {
      if (id !== this.requestId || !this.isActive) return;
      this.setState({ status: 'error', error: toErrorMessage(error) });
    }
  }
}
