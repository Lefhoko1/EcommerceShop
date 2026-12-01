/**
 * VIEWMODEL — Checkout and the order confirmation that follows it.
 */
import { EMPTY_CUSTOMER, orderText } from '../models/order';
import type { OrderService } from '../models/services/OrderService';
import type { Customer, CustomerField, Order } from '../models/types';
import { errorMessage } from './core/ViewModel';
import { ShopViewModel, type ShopBaseState, type ShopDeps } from './core/ShopViewModel';

interface CheckoutState extends ShopBaseState {
  draft: Customer;
  placing: boolean;
  invalidField: CustomerField | null;
  notice: string | null;
  placed: Order | null;
}

export class CheckoutViewModel extends ShopViewModel<CheckoutState> {
  constructor(
    deps: ShopDeps,
    private readonly orders: OrderService,
  ) {
    super(deps, { draft: { ...EMPTY_CUSTOMER }, placing: false, invalidField: null, notice: null, placed: null });
  }

  get isEmpty(): boolean {
    return this.state.ready && !this.state.placed && this.totals.lines.length === 0;
  }

  get shippingLabel(): string {
    return this.totals.shippingMinor === 0 ? 'Included' : this.money(this.totals.shippingMinor);
  }

  get submitLabel(): string {
    return this.state.placing ? 'Placing…' : `Place order · ${this.money(this.totals.totalMinor)}`;
  }

  get firstName(): string {
    return this.state.placed?.customer.name.split(/\s+/)[0] || 'friend';
  }

  /** Plain-text summary for the "Copy order details" button. */
  copyText(formatDate: (iso: string) => string): string {
    return this.state.placed ? orderText(this.state.placed, formatDate) : '';
  }

  updateField = (field: CustomerField, value: string) =>
    this.setState((s) => ({
      draft: { ...s.draft, [field]: value },
      invalidField: s.invalidField === field ? null : s.invalidField,
    }));

  /** Places the order. Returns the field to focus when validation fails. */
  submit = async (): Promise<CustomerField | null> => {
    if (this.state.placing) return null;
    this.setState({ placing: true, notice: null });
    try {
      const result = await this.orders.placeOrder(this.state.draft, this.totals, this.state.settings);
      if (result.kind === 'invalid') {
        this.setState({ placing: false, notice: result.problem.message, invalidField: result.problem.field });
        return result.problem.field;
      }
      if (result.kind === 'empty') {
        this.setState({ placing: false });
        return null;
      }
      this.setState({ placing: false, placed: result.order, notice: result.warning, invalidField: null });
    } catch (error) {
      this.setState({ placing: false, notice: errorMessage(error, 'Your order could not be placed.') });
    }
    return null;
  };
}
