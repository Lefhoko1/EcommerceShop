/**
 * MODEL — Shop settings (settings/shop).
 */
import type { DocumentStore } from '../data/DocumentStore';
import { resolveSettings, SEED_SETTINGS } from '../settings';
import type { ShopSettings } from '../types';

const PATH = 'settings/shop';

export class SettingsRepository {
  constructor(private readonly store: DocumentStore) {}

  initial(): ShopSettings {
    return SEED_SETTINGS;
  }

  async get(): Promise<ShopSettings> {
    return resolveSettings(await this.store.get(PATH));
  }

  async save(settings: ShopSettings): Promise<void> {
    await this.store.set(PATH, settings);
  }

  onChange(listener: () => void): () => void {
    return this.store.subscribe(listener);
  }
}
