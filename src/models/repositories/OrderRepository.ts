/**
 * MODEL — Order persistence.
 */
import type { Order } from '../Order';
import { readJson, writeJson, type KeyValueStorage } from '../storage/KeyValueStorage';

export interface OrderRepository {
  save(order: Order): Promise<void>;
  getById(id: string): Promise<Order | undefined>;
}

export class StorageOrderRepository implements OrderRepository {
  constructor(
    private readonly storage: KeyValueStorage,
    private readonly key = 'ember-oak:orders:v1',
  ) {}

  async save(order: Order): Promise<void> {
    const orders = readJson<Order[]>(this.storage, this.key, []);
    writeJson(this.storage, this.key, [order, ...orders.filter((o) => o.id !== order.id)]);
  }

  async getById(id: string): Promise<Order | undefined> {
    return readJson<Order[]>(this.storage, this.key, []).find((o) => o.id === id);
  }
}
