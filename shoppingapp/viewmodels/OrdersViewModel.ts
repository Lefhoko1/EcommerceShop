/**
 * VIEWMODEL — The customer's own order history.
 */
import { formatMoney } from '../models/money';
import type { OrderRepository } from '../models/repositories/OrderRepository';
import type { SettingsRepository } from '../models/repositories/SettingsRepository';
import type { Session } from '../models/services/Session';
import type { Order, ShopSettings } from '../models/types';
import { errorMessage, ViewModel } from './core/ViewModel';

interface OrdersState {
  status: 'loading' | 'ready' | 'error';
  orders: Order[];
  settings: ShopSettings;
  error: string | null;
}

export class OrdersViewModel extends ViewModel<OrdersState> {
  constructor(
    private readonly orders: OrderRepository,
    private readonly settings: SettingsRepository,
    private readonly session: Session,
  ) {
    super({ status: 'loading', orders: [], settings: settings.initial(), error: null });
  }

  protected onActivate() {
    void this.load();
    return this.settings.onChange(() => void this.load());
  }

  get signedIn(): boolean {
    return this.session.userId !== null;
  }

  get countLabel(): string {
    const n = this.state.orders.length;
    return `${n} order${n === 1 ? '' : 's'}`;
  }

  itemCount = (o: Order): number => o.items.reduce((sum, i) => sum + i.qty, 0);

  money = (o: Order, minor: number): string => formatMoney(minor, o.currency || this.state.settings.currency);

  private async load() {
    const uid = this.session.userId;
    if (!uid) {
      this.setState({ status: 'ready' });
      return;
    }
    try {
      const [orders, settings] = await Promise.all([this.orders.listFor(uid), this.settings.get()]);
      if (this.isActive) this.setState({ status: 'ready', orders, settings, error: null });
    } catch (error) {
      if (this.isActive) this.setState({ status: 'error', error: errorMessage(error) });
    }
  }
}
