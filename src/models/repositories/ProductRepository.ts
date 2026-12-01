/**
 * MODEL — Product data access. ViewModels depend on the `ProductRepository`
 * interface; swapping the in-memory implementation for an HTTP one requires
 * no changes outside the composition root.
 */
import { applyProductQuery, type Category, type Product, type ProductQuery } from '../Product';

export interface ProductRepository {
  list(query?: ProductQuery): Promise<Product[]>;
  getById(id: string): Promise<Product | undefined>;
  getByIds(ids: readonly string[]): Promise<Product[]>;
  listCategories(): Promise<Category[]>;
}

export interface InMemoryRepositoryOptions {
  /** Simulated network latency, useful for exercising loading states in development. */
  readonly latencyMs?: number;
}

const delay = (ms: number) =>
  ms > 0 ? new Promise<void>((resolve) => setTimeout(resolve, ms)) : Promise.resolve();

export class InMemoryProductRepository implements ProductRepository {
  constructor(
    private readonly products: readonly Product[],
    private readonly categories: readonly Category[],
    private readonly options: InMemoryRepositoryOptions = {},
  ) {}

  async list(query: ProductQuery = {}): Promise<Product[]> {
    await delay(this.options.latencyMs ?? 0);
    return applyProductQuery(this.products, query);
  }

  async getById(id: string): Promise<Product | undefined> {
    await delay(this.options.latencyMs ?? 0);
    return this.products.find((p) => p.id === id);
  }

  async getByIds(ids: readonly string[]): Promise<Product[]> {
    await delay(this.options.latencyMs ?? 0);
    const wanted = new Set(ids);
    return this.products.filter((p) => wanted.has(p.id));
  }

  async listCategories(): Promise<Category[]> {
    await delay(this.options.latencyMs ?? 0);
    return [...this.categories];
  }
}
