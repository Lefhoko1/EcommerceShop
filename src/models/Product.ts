/**
 * MODEL — Product domain types and pure business rules.
 * No framework imports are allowed in the model layer.
 */

export type CategoryId = 'leather' | 'ceramics' | 'coffee' | 'textiles' | 'candles';

/** Palette tone used to art-direct product imagery. */
export type PaletteTone = 'espresso' | 'cinnamon' | 'caramel' | 'apricot' | 'cream';

export interface Category {
  readonly id: CategoryId;
  readonly name: string;
  readonly description: string;
  readonly tone: PaletteTone;
}

export interface Product {
  readonly id: string;
  readonly name: string;
  readonly categoryId: CategoryId;
  /** Prices are stored as integer cents to avoid floating point rounding errors. */
  readonly priceCents: number;
  readonly compareAtPriceCents?: number;
  readonly description: string;
  readonly highlights: readonly string[];
  readonly rating: number;
  readonly reviewCount: number;
  readonly stock: number;
  readonly tone: PaletteTone;
  readonly featured: boolean;
  /** ISO date string. */
  readonly createdAt: string;
}

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest';

export interface ProductQuery {
  readonly search?: string;
  readonly categoryId?: CategoryId | 'all';
  readonly maxPriceCents?: number | null;
  readonly inStockOnly?: boolean;
  readonly sort?: SortOption;
}

export const LOW_STOCK_THRESHOLD = 5;

export const isInStock = (product: Product): boolean => product.stock > 0;

export const isLowStock = (product: Product): boolean =>
  product.stock > 0 && product.stock <= LOW_STOCK_THRESHOLD;

export const isOnSale = (product: Product): boolean =>
  product.compareAtPriceCents !== undefined && product.compareAtPriceCents > product.priceCents;

export const discountPercent = (product: Product): number =>
  isOnSale(product)
    ? Math.round((1 - product.priceCents / (product.compareAtPriceCents as number)) * 100)
    : 0;

/** Applies a query to a product list. Pure, so it is trivially testable and reusable by any repository. */
export function applyProductQuery(products: readonly Product[], query: ProductQuery = {}): Product[] {
  const search = query.search?.trim().toLowerCase() ?? '';

  const filtered = products.filter((p) => {
    if (query.categoryId && query.categoryId !== 'all' && p.categoryId !== query.categoryId) return false;
    if (query.maxPriceCents != null && p.priceCents > query.maxPriceCents) return false;
    if (query.inStockOnly && !isInStock(p)) return false;
    if (search) {
      const haystack = `${p.name} ${p.description} ${p.categoryId}`.toLowerCase();
      if (!search.split(/\s+/).every((term) => haystack.includes(term))) return false;
    }
    return true;
  });

  const sorters: Record<SortOption, (a: Product, b: Product) => number> = {
    featured: (a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating,
    'price-asc': (a, b) => a.priceCents - b.priceCents,
    'price-desc': (a, b) => b.priceCents - a.priceCents,
    rating: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
    newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  };

  return filtered.sort(sorters[query.sort ?? 'featured']);
}
