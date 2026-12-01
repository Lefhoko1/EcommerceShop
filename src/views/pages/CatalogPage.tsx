import { useSearchParams } from 'react-router-dom';
import { useServices } from '../../di/ServicesContext';
import type { CategoryId, SortOption } from '../../models/Product';
import { CatalogViewModel, PRICE_OPTIONS, SORT_OPTIONS, type CatalogFilters } from '../../viewmodels/CatalogViewModel';
import { ProductGrid, ProductGridSkeleton } from '../components/ProductCard';
import { EmptyState, ErrorState } from '../components/StatusMessage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useViewModel } from '../hooks/useViewModel';

const CATEGORY_IDS: readonly string[] = ['leather', 'ceramics', 'coffee', 'textiles', 'candles'];
const SORT_IDS: readonly string[] = SORT_OPTIONS.map((o) => o.value);

/** Reads initial filters from the URL so category/search links are shareable. */
function filtersFromParams(params: URLSearchParams): Partial<CatalogFilters> {
  const category = params.get('category');
  const sort = params.get('sort');
  return {
    search: params.get('q') ?? '',
    categoryId: category && CATEGORY_IDS.includes(category) ? (category as CategoryId) : 'all',
    ...(sort && SORT_IDS.includes(sort) ? { sort: sort as SortOption } : {}),
  };
}

export function CatalogPage() {
  const { productRepository } = useServices();
  const [params] = useSearchParams();
  const paramsKey = params.toString();
  const vm = useViewModel(
    () => new CatalogViewModel(productRepository, filtersFromParams(new URLSearchParams(paramsKey))),
    [productRepository, paramsKey],
  );
  const { status, products, categories, filters, error } = vm.state;
  useDocumentTitle(vm.heading);

  return (
    <div className="section section--cream">
      <div className="container">
        <header className="page-head">
          <h1>{vm.heading}</h1>
          <p className="page-head__meta" aria-live="polite">{vm.resultSummary}</p>
        </header>

        <div className="catalog">
          <aside className="filters" aria-label="Filters">
            <div className="field">
              <label htmlFor="catalog-search">Search</label>
              <input
                id="catalog-search"
                type="search"
                value={filters.search}
                placeholder="Mug, leather, chai…"
                onChange={(e) => vm.setSearch(e.target.value)}
              />
            </div>

            <fieldset className="field">
              <legend>Category</legend>
              <div className="chip-group">
                <button
                  type="button"
                  className="chip"
                  aria-pressed={filters.categoryId === 'all'}
                  onClick={() => vm.setCategory('all')}
                >
                  All
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className="chip"
                    aria-pressed={filters.categoryId === c.id}
                    onClick={() => vm.setCategory(c.id)}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="field">
              <label htmlFor="catalog-price">Price</label>
              <select
                id="catalog-price"
                value={filters.maxPriceCents ?? ''}
                onChange={(e) => vm.setMaxPrice(e.target.value === '' ? null : Number(e.target.value))}
              >
                {PRICE_OPTIONS.map((o) => (
                  <option key={o.label} value={o.value ?? ''}>{o.label}</option>
                ))}
              </select>
            </div>

            <label className="checkbox">
              <input type="checkbox" checked={filters.inStockOnly} onChange={(e) => vm.setInStockOnly(e.target.checked)} />
              In stock only
            </label>

            {vm.hasActiveFilters && (
              <button type="button" className="btn btn--outline btn--block" onClick={vm.resetFilters}>
                Clear filters
              </button>
            )}
          </aside>

          <section className="catalog__results" aria-label="Products">
            <div className="catalog__toolbar">
              <label htmlFor="catalog-sort">Sort by</label>
              <select id="catalog-sort" value={filters.sort} onChange={(e) => vm.setSort(e.target.value as SortOption)}>
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>

            {status === 'error' && error ? (
              <ErrorState message={error} onRetry={vm.retry} />
            ) : status === 'ready' && products.length === 0 ? (
              <EmptyState
                title="No products match"
                action={<button type="button" className="btn btn--primary" onClick={vm.resetFilters}>Clear filters</button>}
              >
                Try a different search term or loosen your filters.
              </EmptyState>
            ) : products.length === 0 ? (
              <ProductGridSkeleton count={6} />
            ) : (
              <div className={status === 'loading' ? 'is-refreshing' : undefined} aria-busy={status === 'loading'}>
                <ProductGrid products={products} />
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
