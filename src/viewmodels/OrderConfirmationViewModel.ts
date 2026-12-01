import type { Order } from '../models/Order';
import type { OrderRepository } from '../models/repositories/OrderRepository';
import { toErrorMessage, ViewModel } from './core/ViewModel';

interface OrderConfirmationState {
  status: 'idle' | 'loading' | 'ready' | 'not-found' | 'error';
  order: Order | null;
  error: string | null;
}

export class OrderConfirmationViewModel extends ViewModel<OrderConfirmationState> {
  constructor(
    private readonly orders: OrderRepository,
    private readonly orderId: string,
  ) {
    super({ status: 'idle', order: null, error: null });
  }

  protected onActivate() {
    void this.load();
  }

  get firstName(): string {
    return this.state.order?.customer.fullName.split(/\s+/)[0] ?? '';
  }

  private async load(): Promise<void> {
    this.setState({ status: 'loading' });
    try {
      const order = await this.orders.getById(this.orderId);
      if (!this.isActive) return;
      this.setState(order ? { status: 'ready', order } : { status: 'not-found' });
    } catch (error) {
      if (this.isActive) this.setState({ status: 'error', error: toErrorMessage(error) });
    }
  }
}
