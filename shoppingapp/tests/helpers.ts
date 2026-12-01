import { createContainer } from '../di/container';
import { LocalDocumentStore, MemoryStorage } from '../models/data/DocumentStore';

/** A fresh, isolated app container backed by in-memory storage and the real seed data. */
export function setup() {
  const storage = new MemoryStorage();
  const store = new LocalDocumentStore(storage);
  const services = createContainer(storage, store);
  return { storage, store, services, ...services };
}

/** Let pending promise callbacks run. */
export const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

export const validCustomer = {
  name: 'Thabo Molefe',
  email: 'thabo@example.com',
  phone: '',
  address1: '12 Main Mall',
  city: 'Gaborone',
  postcode: '0000',
  country: 'Botswana',
  notes: '',
};
