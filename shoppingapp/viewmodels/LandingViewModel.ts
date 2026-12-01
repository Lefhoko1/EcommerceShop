/**
 * VIEWMODEL — Landing page: favourites with working "Add to bag", and newsletter sign-up.
 */
import { categoriesOf, filterProducts, isLowStock, isSoldOut } from '../models/product';
import { isValidEmail, type NewsletterRepository } from '../models/repositories/NewsletterRepository';
import type { Product } from '../models/types';
import { errorMessage } from './core/ViewModel';
import { ShopViewModel, type ShopBaseState, type ShopDeps } from './core/ShopViewModel';

type NewsletterStatus = 'idle' | 'saving' | 'done' | 'error';

interface LandingState extends ShopBaseState {
  filter: string;
  /** Product id most recently added, for a short confirmation on its button. */
  justAdded: string | null;
  email: string;
  newsletter: { status: NewsletterStatus; message: string | null };
}

const FAVOURITES = 6;
const ADDED_FLASH_MS = 1800;

export class LandingViewModel extends ShopViewModel<LandingState> {
  private flashTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(
    deps: ShopDeps,
    private readonly newsletter: NewsletterRepository,
    private readonly now: () => Date = () => new Date(),
  ) {
    super(deps, { filter: 'all', justAdded: null, email: '', newsletter: { status: 'idle', message: null } });
  }

  protected onShopActivate() {
    return () => clearTimeout(this.flashTimer);
  }

  get categories(): string[] {
    return categoriesOf(this.state.products);
  }

  get favourites(): Product[] {
    return filterProducts(this.state.products, this.state.filter, '').slice(0, FAVOURITES);
  }

  /** "Complimentary delivery on orders over $150.00" — or null when there is no threshold. */
  get freeDeliveryThreshold(): string | null {
    const over = this.state.settings.freeOverMinor;
    return over > 0 ? this.money(over) : null;
  }

  badgeFor(p: Product): { label: string; kind: 'new' | 'low' | 'out' } | null {
    if (isSoldOut(p)) return { label: 'Sold out', kind: 'out' };
    if (isLowStock(p)) return { label: 'Low stock', kind: 'low' };
    return p.badge ? { label: p.badge, kind: 'new' } : null;
  }

  isSoldOut = (p: Product): boolean => isSoldOut(p);

  setFilter = (filter: string) => this.setState({ filter });

  addToBag = (id: string) => {
    const product = this.productById(id);
    if (!product || isSoldOut(product)) return;
    this.deps.cart.add(product, 1);
    clearTimeout(this.flashTimer);
    this.setState({ justAdded: id });
    this.flashTimer = setTimeout(() => this.setState({ justAdded: null }), ADDED_FLASH_MS);
  };

  setEmail = (email: string) =>
    this.setState({ email, newsletter: { status: 'idle', message: null } });

  submitNewsletter = async (): Promise<void> => {
    const { email, newsletter } = this.state;
    if (newsletter.status === 'saving') return;
    if (!isValidEmail(email)) {
      this.setState({ newsletter: { status: 'error', message: 'Please enter a valid email address.' } });
      return;
    }
    this.setState({ newsletter: { status: 'saving', message: null } });
    try {
      await this.newsletter.subscribe(email, this.now().toISOString());
      this.setState({ email: '', newsletter: { status: 'done', message: 'Thank you — you’re on the list.' } });
    } catch (error) {
      this.setState({ newsletter: { status: 'error', message: errorMessage(error) } });
    }
  };
}
