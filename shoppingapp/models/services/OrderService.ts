/**
 * MODEL — Placing an order. No card is charged: the order is recorded and the
 * studio confirms payment separately (see README for adding Stripe).
 */
import { buildOrder, orderRef, validateCustomer, type CustomerValidation } from '../order';
import type { OrderRepository } from '../repositories/OrderRepository';
import type { CartTotals, Customer, Order, ShopSettings } from '../types';
import type { CartService } from './CartService';
import type { Session } from './Session';

export type PlaceOrderResult =
  | { readonly kind: 'invalid'; readonly problem: CustomerValidation }
  | { readonly kind: 'empty' }
  | { readonly kind: 'placed'; readonly order: Order; readonly warning: string | null };

export interface OrderServiceOptions {
  readonly now?: () => Date;
  readonly random?: () => number;
}

export class OrderService {
  private readonly now: () => Date;
  private readonly random: () => number;

  constructor(
    private readonly orders: OrderRepository,
    private readonly cart: CartService,
    private readonly session: Session,
    options: OrderServiceOptions = {},
  ) {
    this.now = options.now ?? (() => new Date());
    this.random = options.random ?? Math.random;
  }

  async placeOrder(customer: Customer, totals: CartTotals, settings: ShopSettings): Promise<PlaceOrderResult> {
    if (totals.lines.length === 0) return { kind: 'empty' };
    const problem = validateCustomer(customer);
    if (problem) return { kind: 'invalid', problem };

    const now = this.now();
    const order = buildOrder({
      ref: orderRef(now, this.random),
      createdAt: now.toISOString(),
      customer,
      totals,
      currency: settings.currency,
      placedBy: this.session.userId,
    });

    let warning: string | null = null;
    if (!this.session.userId) {
      warning =
        'This order wasn’t written to the studio’s order book — that needs a signed-in account. Copy the order below and send it to the studio; nothing is lost.';
    } else {
      try {
        await this.orders.add(this.session.userId, order, now.toISOString());
      } catch (error) {
        const reason = error instanceof Error && error.message ? error.message : 'unknown';
        warning = `Your order could not be saved just now (${reason}). Copy it below and send it to the studio.`;
      }
    }

    this.cart.clear();
    return { kind: 'placed', order, warning };
  }
}
