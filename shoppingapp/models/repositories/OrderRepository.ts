/**
 * MODEL — Orders (orders/<userId>) and fulfilment status (fulfilment/<ref>),
 * using the same document layout as the original shop.
 */
import type { DocumentStore } from '../data/DocumentStore';
import { ORDER_STATUSES, type Order, type OrderStatus } from '../types';

const MAX_ORDERS_PER_USER = 200;

interface UserOrdersDoc {
  uid: string;
  updatedAt: string;
  orders: Order[];
}

const newestFirst = (a: Order, b: Order) => String(b.createdAt).localeCompare(String(a.createdAt));

const asStatus = (v: unknown): OrderStatus | null =>
  (ORDER_STATUSES as readonly string[]).includes(String(v)) ? (v as OrderStatus) : null;

export class OrderRepository {
  constructor(private readonly store: DocumentStore) {}

  async listFor(uid: string): Promise<Order[]> {
    const [doc, statuses] = await Promise.all([
      this.store.get<UserOrdersDoc>(`orders/${uid}`),
      this.statuses(),
    ]);
    return (Array.isArray(doc?.orders) ? doc.orders : [])
      .map((o) => ({ ...o, status: statuses.get(o.ref) ?? o.status ?? 'new' }))
      .sort(newestFirst);
  }

  async add(uid: string, order: Order, now: string): Promise<void> {
    const doc = await this.store.get<UserOrdersDoc>(`orders/${uid}`);
    const orders = [order, ...(Array.isArray(doc?.orders) ? doc.orders : [])].slice(0, MAX_ORDERS_PER_USER);
    await this.store.set(`orders/${uid}`, { uid, updatedAt: now, orders });
  }

  /** Every customer's orders, with the studio's fulfilment status applied. */
  async listAll(): Promise<Order[]> {
    const [docs, statuses] = await Promise.all([this.store.list<UserOrdersDoc>('orders'), this.statuses()]);
    return docs
      .flatMap((d) => (Array.isArray(d.data?.orders) ? d.data.orders : []))
      .filter((o) => o && o.ref)
      .map((o) => ({ ...o, status: statuses.get(o.ref) ?? o.status ?? 'new' }))
      .sort(newestFirst);
  }

  async setStatus(ref: string, status: OrderStatus, now: string): Promise<void> {
    await this.store.set(`fulfilment/${ref}`, { ref, status, updatedAt: now });
  }

  private async statuses(): Promise<Map<string, OrderStatus>> {
    const docs = await this.store.list<{ status?: unknown }>('fulfilment');
    const map = new Map<string, OrderStatus>();
    docs.forEach((d) => {
      const status = asStatus(d.data?.status);
      if (status) map.set(d.id, status);
    });
    return map;
  }
}
