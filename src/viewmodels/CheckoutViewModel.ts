import { calculateTotals, EMPTY_TOTALS, type CartLineDetail, type CartTotals } from '../models/Cart';
import {
  EMPTY_CUSTOMER,
  validateCustomer,
  validateCustomerField,
  type CustomerDetails,
  type CustomerField,
  type ValidationErrors,
} from '../models/Order';
import type { ProductRepository } from '../models/repositories/ProductRepository';
import type { CartService } from '../models/services/CartService';
import type { OrderService } from '../models/services/OrderService';
import { toErrorMessage, ViewModel } from './core/ViewModel';

type CheckoutStatus = 'idle' | 'loading' | 'ready' | 'submitting' | 'error';

interface CheckoutState {
  status: CheckoutStatus;
  lines: CartLineDetail[];
  totals: CartTotals;
  form: CustomerDetails;
  errors: ValidationErrors<CustomerDetails>;
  touched: Partial<Record<CustomerField, boolean>>;
  submitError: string | null;
  /** Set once an order is placed; the View reacts by navigating to the confirmation screen. */
  placedOrderId: string | null;
}

export const COUNTRIES = [
  'Botswana',
  'South Africa',
  'Namibia',
  'Zimbabwe',
  'Kenya',
  'Nigeria',
  'United Kingdom',
  'United States',
  'Canada',
  'Australia',
] as const;

export class CheckoutViewModel extends ViewModel<CheckoutState> {
  constructor(
    private readonly repository: ProductRepository,
    private readonly cart: CartService,
    private readonly orders: OrderService,
  ) {
    super({
      status: 'idle',
      lines: [],
      totals: EMPTY_TOTALS,
      form: { ...EMPTY_CUSTOMER },
      errors: {},
      touched: {},
      submitError: null,
      placedOrderId: null,
    });
  }

  protected onActivate() {
    void this.loadCart();
  }

  // ----- Computed properties -----

  get isEmpty(): boolean {
    return this.state.status !== 'loading' && this.state.status !== 'idle' && this.state.lines.length === 0;
  }

  get isSubmitting(): boolean {
    return this.state.status === 'submitting';
  }

  /** Error to display for a field — only after the user has interacted with it. */
  errorFor(field: CustomerField): string | undefined {
    return this.state.touched[field] ? this.state.errors[field] : undefined;
  }

  // ----- Commands -----

  updateField = (field: CustomerField, value: string) => {
    this.setState((s) => ({
      form: { ...s.form, [field]: value },
      errors: { ...s.errors, [field]: validateCustomerField(field, value) },
      submitError: null,
    }));
  };

  touchField = (field: CustomerField) => {
    this.setState((s) => ({
      touched: { ...s.touched, [field]: true },
      errors: { ...s.errors, [field]: validateCustomerField(field, s.form[field]) },
    }));
  };

  /** Returns the first invalid field (so the View can focus it), or null on success / no-op. */
  submit = async (): Promise<CustomerField | null> => {
    if (this.isSubmitting) return null;

    const errors = validateCustomer(this.state.form);
    const allTouched = Object.fromEntries(
      Object.keys(this.state.form).map((k) => [k, true]),
    ) as Record<CustomerField, boolean>;
    const firstInvalid = (Object.keys(errors) as CustomerField[])[0] ?? null;

    if (firstInvalid) {
      this.setState({ errors, touched: allTouched, submitError: 'Please correct the highlighted fields.' });
      return firstInvalid;
    }

    this.setState({ status: 'submitting', errors: {}, touched: allTouched, submitError: null });
    try {
      const order = await this.orders.placeOrder(this.state.form, this.state.lines);
      this.setState({ status: 'ready', placedOrderId: order.id });
    } catch (error) {
      this.setState({ status: 'ready', submitError: toErrorMessage(error) });
    }
    return null;
  };

  // ----- Internals -----

  private async loadCart(): Promise<void> {
    this.setState({ status: 'loading' });
    try {
      const lines = await this.cart.resolveLines(this.repository);
      if (!this.isActive) return;
      this.setState({ status: 'ready', lines, totals: calculateTotals(lines) });
    } catch (error) {
      if (this.isActive) this.setState({ status: 'error', submitError: toErrorMessage(error) });
    }
  }
}
