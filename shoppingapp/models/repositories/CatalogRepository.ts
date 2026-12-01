/**
 * MODEL — Products.
 */
import type { DocumentStore } from '../data/DocumentStore';
import { catalogueOrder, normalizeProduct, SEED_PRODUCTS } from '../product';
import type { Product, ProductDraft } from '../types';

export class CatalogRepository {
  constructor(private readonly store: DocumentStore) {}

  /** Synchronous first paint data (identical on server and client, so no hydration mismatch). */
  initial(): Product[] {
    return SEED_PRODUCTS;
  }

  /** Active products in catalogue order. */
  async list(): Promise<Product[]> {
    const docs = await this.store.list('products');
    return catalogueOrder(docs.map((d) => normalizeProduct(d.id, d.data)));
  }

  async save(id: string, draft: ProductDraft): Promise<void> {
    await this.store.set(`products/${id}`, draft);
  }

  async remove(id: string): Promise<void> {
    await this.store.delete(`products/${id}`);
  }

  onChange(listener: () => void): () => void {
    return this.store.subscribe(listener);
  }
}
