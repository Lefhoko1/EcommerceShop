/**
 * MODEL — Document store abstraction (paths like "products/clay-mug-300").
 *
 * This is a typed port of the localStorage shim from the original
 * shop-standalone.html. Repositories depend only on the `DocumentStore`
 * interface, so a real backend (an API, Firestore, Postgres…) can replace
 * `LocalDocumentStore` in di/container.ts without touching anything else.
 */
import seed from '../../data/seed.json';

export interface StoredDoc<T = unknown> {
  readonly id: string;
  readonly data: T;
}

export interface DocumentStore {
  get<T = unknown>(path: string): Promise<T | undefined>;
  set(path: string, data: unknown): Promise<void>;
  delete(path: string): Promise<void>;
  /** Direct children of a collection, sorted by id. */
  list<T = unknown>(collection: string): Promise<StoredDoc<T>[]>;
  /** Called after any write. Returns an unsubscribe function. */
  subscribe(listener: () => void): () => void;
}

/** Minimal synchronous key/value storage (window.localStorage satisfies it). */
export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export class MemoryStorage implements KeyValueStorage {
  private readonly data = new Map<string, string>();
  getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.data.set(key, value);
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
}

/** Browser localStorage when usable (not on the server, not when blocked); memory otherwise. */
export function createBrowserStorage(): KeyValueStorage {
  try {
    if (typeof window === 'undefined') return new MemoryStorage();
    const probe = '__lc_probe__';
    window.localStorage.setItem(probe, probe);
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    return new MemoryStorage();
  }
}

const clone = <T>(v: T): T => (v === undefined ? v : (JSON.parse(JSON.stringify(v)) as T));

type Docs = Record<string, unknown>;

export class LocalDocumentStore implements DocumentStore {
  private docs: Docs | null = null;
  private readonly listeners = new Set<() => void>();

  constructor(
    private readonly storage: KeyValueStorage,
    private readonly seedDocs: Docs = seed,
    private readonly key = 'lumen-clay-local-db',
  ) {}

  async get<T>(path: string): Promise<T | undefined> {
    return clone(this.load()[path]) as T | undefined;
  }

  async set(path: string, data: unknown): Promise<void> {
    this.load()[path] = clone(data);
    this.commit();
  }

  async delete(path: string): Promise<void> {
    delete this.load()[path];
    this.commit();
  }

  async list<T>(collection: string): Promise<StoredDoc<T>[]> {
    const prefix = `${collection}/`;
    const docs = this.load();
    return Object.keys(docs)
      .filter((p) => p.startsWith(prefix) && !p.slice(prefix.length).includes('/'))
      .sort()
      .map((p) => ({ id: p.slice(prefix.length), data: clone(docs[p]) as T }));
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /** Lazy: storage is only read on first use, never during server rendering. */
  private load(): Docs {
    if (this.docs) return this.docs;
    let stored: unknown = null;
    try {
      stored = JSON.parse(this.storage.getItem(this.key) ?? 'null');
    } catch {
      stored = null;
    }
    this.docs = stored && typeof stored === 'object' ? (stored as Docs) : clone(this.seedDocs);
    this.persist();
    return this.docs;
  }

  private commit() {
    this.persist();
    this.listeners.forEach((l) => {
      try {
        l();
      } catch {
        /* one bad listener must not break the others */
      }
    });
  }

  private persist() {
    try {
      this.storage.setItem(this.key, JSON.stringify(this.docs));
    } catch {
      /* private mode or quota: data stays in memory for this visit */
    }
  }
}
