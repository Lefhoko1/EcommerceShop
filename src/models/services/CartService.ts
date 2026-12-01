/**
 * MODEL — The cart is application state shared by several ViewModels
 * (header badge, cart page, checkout, product page). It lives in the model
 * layer as an observable store; ViewModels subscribe to it.
 */
import { MAX_QUANTITY_PER_LINE, toLineDetail, type CartLine, type CartLineDetail } from '../Cart';
import type { Product } from '../Product';
import type { ProductRepository } from '../repositories/ProductRepository';
import { readJson, writeJson, type KeyValueStorage } from '../storage/KeyValueStorage';

type Listener = () => void;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export class CartService {
  private lines: readonly CartLine[];
  private readonly listeners = new Set<Listener>();

  constructor(
    private readonly storage: KeyValueStorage,
    private readonly key = 'ember-oak:cart:v1',
  ) {
    this.lines = this.sanitize(readJson<CartLine[]>(storage, key, []));
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  getLines(): readonly CartLine[] {
    return this.lines;
  }

  get itemCount(): number {
    return this.lines.reduce((sum, l) => sum + l.quantity, 0);
  }

  quantityOf(productId: string): number {
    return this.lines.find((l) => l.productId === productId)?.quantity ?? 0;
  }

  /** Adds to the cart, respecting stock. Returns the quantity actually added. */
  add(product: Product, quantity = 1): number {
    const current = this.quantityOf(product.id);
    const max = Math.min(product.stock, MAX_QUANTITY_PER_LINE);
    const next = clamp(current + quantity, 0, max);
    const added = next - current;
    if (added > 0) this.write(product.id, next);
    return added;
  }

  setQuantity(productId: string, quantity: number, max = MAX_QUANTITY_PER_LINE): void {
    const next = clamp(Math.floor(quantity), 0, max);
    if (next === this.quantityOf(productId)) return;
    this.write(productId, next);
  }

  remove(productId: string): void {
    this.setQuantity(productId, 0);
  }

  clear(): void {
    if (this.lines.length === 0) return;
    this.commit([]);
  }

  /** Resolves stored lines into full product details, dropping products that no longer exist. */
  async resolveLines(repository: ProductRepository): Promise<CartLineDetail[]> {
    const lines = this.lines;
    if (lines.length === 0) return [];
    const products = await repository.getByIds(lines.map((l) => l.productId));
    const byId = new Map(products.map((p) => [p.id, p]));
    return lines.flatMap((line) => {
      const product = byId.get(line.productId);
      return product ? [toLineDetail(product, Math.min(line.quantity, product.stock))] : [];
    });
  }

  private write(productId: string, quantity: number): void {
    const exists = this.lines.some((l) => l.productId === productId);
    const next =
      quantity <= 0
        ? this.lines.filter((l) => l.productId !== productId)
        : exists
          ? this.lines.map((l) => (l.productId === productId ? { productId, quantity } : l))
          : [...this.lines, { productId, quantity }];
    this.commit(next);
  }

  private commit(lines: readonly CartLine[]): void {
    this.lines = lines;
    writeJson(this.storage, this.key, lines);
    this.listeners.forEach((listener) => listener());
  }

  private sanitize(raw: unknown): CartLine[] {
    if (!Array.isArray(raw)) return [];
    return raw.filter(
      (l): l is CartLine =>
        typeof l?.productId === 'string' && Number.isInteger(l?.quantity) && l.quantity > 0,
    );
  }
}
