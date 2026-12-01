/**
 * MODEL — The bag. Shared by several ViewModels (header badge, landing page,
 * catalogue, bag, checkout), so it lives in the model layer as an observable store.
 * Persisted under "lc-cart", the same key the original shop used.
 */
import type { KeyValueStorage } from '../data/DocumentStore';
import { maxQuantity } from '../product';
import type { CartItems, Product } from '../types';

export class CartService {
  private items: CartItems | null = null;
  private readonly listeners = new Set<() => void>();

  constructor(
    private readonly storage: KeyValueStorage,
    private readonly key = 'lc-cart',
  ) {}

  /** Lazy: reads storage on first use (never during server rendering). */
  getItems(): CartItems {
    if (this.items) return this.items;
    let raw: unknown = null;
    try {
      raw = JSON.parse(this.storage.getItem(this.key) ?? 'null');
    } catch {
      raw = null;
    }
    const clean: Record<string, number> = {};
    if (raw && typeof raw === 'object') {
      Object.entries(raw as Record<string, unknown>).forEach(([id, qty]) => {
        const n = Math.floor(Number(qty));
        if (n > 0) clean[id] = n;
      });
    }
    this.items = clean;
    return clean;
  }

  quantityOf(id: string): number {
    return this.getItems()[id] ?? 0;
  }

  /** Adds up to the available stock. Returns how many were actually added. */
  add(product: Product, qty = 1): number {
    const current = this.quantityOf(product.id);
    const next = Math.min(current + qty, maxQuantity(product));
    this.write(product.id, next);
    return Math.max(0, next - current);
  }

  setQuantity(product: Product, qty: number): void {
    this.write(product.id, Math.max(0, Math.min(Math.floor(qty), maxQuantity(product))));
  }

  remove(id: string): void {
    this.write(id, 0);
  }

  clear(): void {
    this.items = {};
    this.commit();
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private write(id: string, qty: number) {
    const next = { ...this.getItems() };
    if (qty > 0) next[id] = qty;
    else delete next[id];
    this.items = next;
    this.commit();
  }

  private commit() {
    try {
      this.storage.setItem(this.key, JSON.stringify(this.items));
    } catch {
      /* best effort */
    }
    this.listeners.forEach((l) => l());
  }
}
