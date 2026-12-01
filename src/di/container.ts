/**
 * COMPOSITION ROOT — the single place where concrete implementations are chosen
 * and wired together. To move to a real backend, swap `InMemoryProductRepository`
 * for an HTTP implementation of `ProductRepository` here.
 */
import { categories, products } from '../data/catalog';
import { StorageOrderRepository, type OrderRepository } from '../models/repositories/OrderRepository';
import { InMemoryProductRepository, type ProductRepository } from '../models/repositories/ProductRepository';
import { CartService } from '../models/services/CartService';
import { OrderService } from '../models/services/OrderService';
import type { KeyValueStorage } from '../models/storage/KeyValueStorage';

export interface AppServices {
  readonly productRepository: ProductRepository;
  readonly orderRepository: OrderRepository;
  readonly cartService: CartService;
  readonly orderService: OrderService;
}

export interface ContainerOptions {
  readonly storage: KeyValueStorage;
  readonly latencyMs?: number;
}

export function createContainer({ storage, latencyMs = 0 }: ContainerOptions): AppServices {
  const productRepository = new InMemoryProductRepository(products, categories, { latencyMs });
  const orderRepository = new StorageOrderRepository(storage);
  const cartService = new CartService(storage);
  const orderService = new OrderService(orderRepository, cartService);
  return { productRepository, orderRepository, cartService, orderService };
}
