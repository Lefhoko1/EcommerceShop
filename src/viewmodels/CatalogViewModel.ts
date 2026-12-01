import type { Category, CategoryId, Product, SortOption } from '../models/Product';
import type { ProductRepository } from '../models/repositories/ProductRepository';
import { toErrorMessage, ViewModel, type LoadStatus } from './core/ViewModel';

export interface CatalogFilters {
  search: string;
  categoryId: CategoryId | 'all';
  maxPriceCents: number | null;
  inStockOnly: boolean;
  sort: SortOption;
}

interface CatalogState {
  status: LoadStatus;
  products: Product[];
  categories: Category[];
  filters: CatalogFilters;
  error: string | null;
}

export const DEFAULT_FILTERS: CatalogFilters = {
  search: '',
  categoryId: 'all',
  maxPriceCents: null,
  inStockOnly: false,
  sort: 'featured',
};

export const SORT_OPTIONS: ReadonlyArray<{ value: SortOption; label: string }> = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
];

export const PRICE_OPTIONS: ReadonlyArray<{ value: number | null; label: string }> = [
  { value: null, label: 'Any price' },
  { value: 2_500, label: 'Under $25' },
  { value: 5_000, label: 'Under $50' },
  { value: 10_000, label: 'Under $100' },
  { value: 20_000, label: 'Under $200' },
];

export interface CatalogViewModelOptions {
  readonly searchDebounceMs?: number;
}

export class CatalogViewModel extends ViewModel<CatalogState> {
  private requestId = 0;
  private searchTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly searchDebounceMs: number;

  constructor(
    private readonly repository: ProductRepository,
    initialFilters: Partial<CatalogFilters> = {},
    options: CatalogViewModelOptions = {},
  ) {
    super({
      status: 'idle',
      products: [],
      categories: [],
      filters: { ...DEFAULT_FILTERS, ...initialFilters },
      error: null,
    });
    this.searchDebounceMs = options.searchDebounceMs ?? 250;
  }

  protected onActivate() {
    void this.loadCategories();
    void this.loadProducts();
    return () => clearTimeout(this.searchTimer);
  }

  // ----- Computed properties -----

  get resultSummary(): string {
    const { status, products } = this.state;
    if (status === 'loading' && products.length === 0) return 'Loading products…';
    const n = products.length;
    return `${n} ${n === 1 ? 'product' : 'products'}`;
  }

  get hasActiveFilters(): boolean {
    const f = this.state.filters;
    return (
      f.search.trim() !== '' || f.categoryId !== 'all' || f.maxPriceCents !== null || f.inStockOnly
    );
  }

  get heading(): string {
    const { filters, categories } = this.state;
    if (filters.search.trim()) return `Results for “${filters.search.trim()}”`;
    return categories.find((c) => c.id === filters.categoryId)?.name ?? 'Shop all';
  }

  // ----- Commands -----

  setSearch = (search: string) => {
    this.setState((s) => ({ filters: { ...s.filters, search } }));
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => void this.loadProducts(), this.searchDebounceMs);
  };

  setCategory = (categoryId: CategoryId | 'all') => this.updateFilters({ categoryId });
  setSort = (sort: SortOption) => this.updateFilters({ sort });
  setMaxPrice = (maxPriceCents: number | null) => this.updateFilters({ maxPriceCents });
  setInStockOnly = (inStockOnly: boolean) => this.updateFilters({ inStockOnly });
  resetFilters = () => this.updateFilters({ ...DEFAULT_FILTERS, sort: this.state.filters.sort });
  retry = () => void this.loadProducts();

  // ----- Internals -----

  private updateFilters(patch: Partial<CatalogFilters>): void {
    clearTimeout(this.searchTimer);
    this.setState((s) => ({ filters: { ...s.filters, ...patch } }));
    void this.loadProducts();
  }

  private async loadCategories(): Promise<void> {
    try {
      const categories = await this.repository.listCategories();
      if (this.isActive) this.setState({ categories });
    } catch {
      // Categories are non-critical; the filter list simply stays empty.
    }
  }

  /** Loads products for the current filters; stale responses are discarded. */
  async loadProducts(): Promise<void> {
    const id = ++this.requestId;
    this.setState({ status: 'loading', error: null });
    try {
      const products = await this.repository.list(this.state.filters);
      if (id !== this.requestId || !this.isActive) return;
      this.setState({ status: 'ready', products });
    } catch (error) {
      if (id !== this.requestId || !this.isActive) return;
      this.setState({ status: 'error', error: toErrorMessage(error) });
    }
  }
}
