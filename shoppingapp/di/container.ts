/**
 * COMPOSITION ROOT — the only place concrete implementations are chosen.
 *
 * To move off localStorage, implement `DocumentStore` against a real backend
 * and pass it here instead of `LocalDocumentStore`. Nothing else changes.
 */
import { LocalDocumentStore, type DocumentStore, type KeyValueStorage } from '../models/data/DocumentStore';
import { CatalogRepository } from '../models/repositories/CatalogRepository';
import { NewsletterRepository } from '../models/repositories/NewsletterRepository';
import { OrderRepository } from '../models/repositories/OrderRepository';
import { SettingsRepository } from '../models/repositories/SettingsRepository';
import { CartService } from '../models/services/CartService';
import { OrderService } from '../models/services/OrderService';
import { LOCAL_OWNER_SESSION, type Session } from '../models/services/Session';
import type { ShopDeps } from '../viewmodels/core/ShopViewModel';

export interface AppServices {
  readonly shop: ShopDeps;
  readonly orders: OrderRepository;
  readonly orderService: OrderService;
  readonly newsletter: NewsletterRepository;
  readonly session: Session;
}

export function createContainer(storage: KeyValueStorage, store?: DocumentStore): AppServices {
  const documents = store ?? new LocalDocumentStore(storage);
  const session = LOCAL_OWNER_SESSION;
  const cart = new CartService(storage);
  const orders = new OrderRepository(documents);
  return {
    shop: {
      catalog: new CatalogRepository(documents),
      settings: new SettingsRepository(documents),
      cart,
      session,
    },
    orders,
    orderService: new OrderService(orders, cart, session),
    newsletter: new NewsletterRepository(documents),
    session,
  };
}
