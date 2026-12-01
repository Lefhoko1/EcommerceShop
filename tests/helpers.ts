import type { Category, Product } from '../src/models/Product';
import { InMemoryProductRepository } from '../src/models/repositories/ProductRepository';
import { CartService } from '../src/models/services/CartService';
import { MemoryStorage } from '../src/models/storage/KeyValueStorage';

export const makeProduct = (overrides: Partial<Product> = {}): Product => ({
  id: 'p1',
  name: 'Test Mug',
  categoryId: 'ceramics',
  priceCents: 2_000,
  description: 'Handmade item',
  highlights: [],
  rating: 4.5,
  reviewCount: 10,
  stock: 10,
  tone: 'caramel',
  featured: false,
  createdAt: '2026-01-01',
  ...overrides,
});

export const testCategories: Category[] = [
  { id: 'ceramics', name: 'Ceramics', description: '', tone: 'caramel' },
  { id: 'leather', name: 'Leather Goods', description: '', tone: 'cinnamon' },
];

export const testProducts: Product[] = [
  makeProduct({ id: 'mug', name: 'Stoneware Mug', priceCents: 2_800, rating: 4.7, featured: true, createdAt: '2026-05-01' }),
  makeProduct({ id: 'bowl', name: 'Serving Bowl', priceCents: 6_400, rating: 4.2, createdAt: '2026-07-01' }),
  makeProduct({ id: 'tote', name: 'Leather Tote', categoryId: 'leather', priceCents: 18_900, rating: 4.9, featured: true, stock: 2, createdAt: '2026-03-01' }),
  makeProduct({ id: 'belt', name: 'Brown Belt', categoryId: 'leather', priceCents: 5_400, stock: 0, createdAt: '2026-09-01' }),
];

export function setup() {
  const storage = new MemoryStorage();
  const repository = new InMemoryProductRepository(testProducts, testCategories);
  const cart = new CartService(storage);
  return { storage, repository, cart };
}

/** Waits for pending promise callbacks (in-memory repository resolves on the microtask queue). */
export const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));
