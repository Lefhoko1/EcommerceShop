/**
 * MODEL — Orchestrates placing an order: validates, snapshots prices, persists, and clears the cart.
 */
import { calculateTotals, type CartLineDetail } from '../Cart';
import { validateCustomer, type CustomerDetails, type Order } from '../Order';
import type { OrderRepository } from '../repositories/OrderRepository';
import type { CartService } from './CartService';

export class OrderError extends Error {}

export interface OrderServiceOptions {
  readonly now?: () => Date;
  readonly generateId?: () => string;
}

const defaultId = () =>
  `EO-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

export class OrderService {
  private readonly now: () => Date;
  private readonly generateId: () => string;

  constructor(
    private readonly orders: OrderRepository,
    private readonly cart: CartService,
    options: OrderServiceOptions = {},
  ) {
    this.now = options.now ?? (() => new Date());
    this.generateId = options.generateId ?? defaultId;
  }

  async placeOrder(customer: CustomerDetails, lines: readonly CartLineDetail[]): Promise<Order> {
    if (lines.length === 0) throw new OrderError('Your bag is empty.');
    if (Object.keys(validateCustomer(customer)).length > 0) {
      throw new OrderError('Please correct the highlighted fields.');
    }
    const outOfStock = lines.find((l) => l.quantity > l.product.stock);
    if (outOfStock) throw new OrderError(`Sorry, "${outOfStock.product.name}" no longer has enough stock.`);

    const order: Order = {
      id: this.generateId(),
      createdAt: this.now().toISOString(),
      customer: trimAll(customer),
      lines: lines.map((l) => ({
        productId: l.product.id,
        name: l.product.name,
        unitPriceCents: l.product.priceCents,
        quantity: l.quantity,
      })),
      totals: calculateTotals(lines),
    };

    await this.orders.save(order);
    this.cart.clear();
    return order;
  }
}

function trimAll(customer: CustomerDetails): CustomerDetails {
  return Object.fromEntries(
    Object.entries(customer).map(([k, v]) => [k, v.trim()]),
  ) as unknown as CustomerDetails;
}
