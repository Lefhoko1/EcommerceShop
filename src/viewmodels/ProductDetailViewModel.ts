import { maxQuantityFor } from '../models/Cart';
import { isInStock, isLowStock, type Category, type Product } from '../models/Product';
import type { ProductRepository } from '../models/repositories/ProductRepository';
import type { CartService } from '../models/services/CartService';
import { toErrorMessage, ViewModel } from './core/ViewModel';

type DetailStatus = 'idle' | 'loading' | 'ready' | 'not-found' | 'error';

interface ProductDetailState {
  status: DetailStatus;
  product: Product | null;
  category: Category | null;
  related: Product[];
  quantity: number;
  inCart: number;
  feedback: { kind: 'success' | 'info'; message: string } | null;
  error: string | null;
}

export class ProductDetailViewModel extends ViewModel<ProductDetailState> {
  private feedbackTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private readonly repository: ProductRepository,
    private readonly cart: CartService,
    private readonly productId: string,
    private readonly feedbackDurationMs = 3_500,
  ) {
    super({
      status: 'idle',
      product: null,
      category: null,
      related: [],
      quantity: 1,
      inCart: cart.quantityOf(productId),
      feedback: null,
      error: null,
    });
  }

  protected onActivate() {
    void this.load();
    const unsubscribe = this.cart.subscribe(() =>
      this.setState({ inCart: this.cart.quantityOf(this.productId) }),
    );
    return () => {
      unsubscribe();
      clearTimeout(this.feedbackTimer);
    };
  }

  // ----- Computed properties -----

  /** How many more units the customer may add, given stock and what's already in the bag. */
  get remainingAllowance(): number {
    const { product, inCart } = this.state;
    return product ? Math.max(0, maxQuantityFor(product) - inCart) : 0;
  }

  get canAddToCart(): boolean {
    return this.state.status === 'ready' && this.remainingAllowance > 0;
  }

  get canIncrement(): boolean {
    return this.state.quantity < this.remainingAllowance;
  }

  get canDecrement(): boolean {
    return this.state.quantity > 1;
  }

  get stockLabel(): string {
    const p = this.state.product;
    if (!p) return '';
    if (!isInStock(p)) return 'Out of stock';
    if (isLowStock(p)) return `Only ${p.stock} left`;
    return 'In stock';
  }

  get stockLevel(): 'out' | 'low' | 'ok' {
    const p = this.state.product;
    if (!p || !isInStock(p)) return 'out';
    return isLowStock(p) ? 'low' : 'ok';
  }

  get addButtonLabel(): string {
    const p = this.state.product;
    if (p && !isInStock(p)) return 'Sold out';
    if (this.remainingAllowance === 0) return 'Limit reached';
    return 'Add to bag';
  }

  // ----- Commands -----

  increment = () => {
    if (this.canIncrement) this.setState((s) => ({ quantity: s.quantity + 1 }));
  };

  decrement = () => {
    if (this.canDecrement) this.setState((s) => ({ quantity: s.quantity - 1 }));
  };

  setQuantity = (value: number) => {
    if (!Number.isFinite(value)) return;
    const max = Math.max(1, this.remainingAllowance);
    this.setState({ quantity: Math.min(max, Math.max(1, Math.floor(value))) });
  };

  addToCart = () => {
    const { product, quantity } = this.state;
    if (!product || !this.canAddToCart) return;
    const added = this.cart.add(product, quantity);
    const message =
      added === quantity
        ? `Added ${added} × ${product.name} to your bag.`
        : `Added ${added} — that's the most we can offer for this item.`;
    this.showFeedback(added > 0 ? 'success' : 'info', message);
    this.setState({ quantity: 1 });
  };

  dismissFeedback = () => this.setState({ feedback: null });

  retry = () => void this.load();

  // ----- Internals -----

  private showFeedback(kind: 'success' | 'info', message: string) {
    clearTimeout(this.feedbackTimer);
    this.setState({ feedback: { kind, message } });
    this.feedbackTimer = setTimeout(() => this.setState({ feedback: null }), this.feedbackDurationMs);
  }

  private async load(): Promise<void> {
    this.setState({ status: 'loading', error: null });
    try {
      const product = await this.repository.getById(this.productId);
      if (!this.isActive) return;
      if (!product) {
        this.setState({ status: 'not-found' });
        return;
      }
      const [sameCategory, categories] = await Promise.all([
        this.repository.list({ categoryId: product.categoryId, sort: 'rating' }),
        this.repository.listCategories(),
      ]);
      if (!this.isActive) return;
      this.setState({
        status: 'ready',
        product,
        category: categories.find((c) => c.id === product.categoryId) ?? null,
        related: sameCategory.filter((p) => p.id !== product.id).slice(0, 4),
        inCart: this.cart.quantityOf(product.id),
        quantity: 1,
      });
    } catch (error) {
      if (this.isActive) this.setState({ status: 'error', error: toErrorMessage(error) });
    }
  }
}
