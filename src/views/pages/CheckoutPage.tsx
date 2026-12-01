import { useEffect, useRef, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useServices } from '../../di/ServicesContext';
import type { CustomerField } from '../../models/Order';
import { CheckoutViewModel, COUNTRIES } from '../../viewmodels/CheckoutViewModel';
import { formatMoney } from '../converters';
import { OrderSummary } from '../components/OrderSummary';
import { EmptyState, ErrorState, Spinner } from '../components/StatusMessage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useViewModel } from '../hooks/useViewModel';

interface FieldConfig {
  name: CustomerField;
  label: string;
  type?: string;
  autoComplete: string;
  wide?: boolean;
}

const FIELDS: FieldConfig[] = [
  { name: 'fullName', label: 'Full name', autoComplete: 'name', wide: true },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', wide: true },
  { name: 'address', label: 'Street address', autoComplete: 'street-address', wide: true },
  { name: 'city', label: 'City', autoComplete: 'address-level2' },
  { name: 'postalCode', label: 'Postal code', autoComplete: 'postal-code' },
];

export function CheckoutPage() {
  const { productRepository, cartService, orderService } = useServices();
  const vm = useViewModel(
    () => new CheckoutViewModel(productRepository, cartService, orderService),
    [productRepository, cartService, orderService],
  );
  const { status, lines, totals, form, submitError, placedOrderId } = vm.state;
  const navigate = useNavigate();
  const formRef = useRef<HTMLFormElement>(null);
  useDocumentTitle('Checkout');

  // Navigation is a View concern: react to the ViewModel's state change.
  useEffect(() => {
    if (placedOrderId) navigate(`/order/${placedOrderId}`, { replace: true });
  }, [placedOrderId, navigate]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const invalid = await vm.submit();
    if (invalid) formRef.current?.querySelector<HTMLElement>(`[name="${invalid}"]`)?.focus();
  };

  if (status === 'idle' || status === 'loading') return <div className="section section--cream"><Spinner label="Loading checkout" /></div>;

  if (status === 'error') {
    return <div className="section section--cream"><div className="container"><ErrorState message={submitError ?? 'Could not load your bag.'} /></div></div>;
  }

  if (vm.isEmpty && !placedOrderId) {
    return (
      <div className="section section--cream">
        <div className="container">
          <EmptyState title="Nothing to check out" action={<Link to="/shop" className="btn btn--primary">Browse the shop</Link>}>
            Your bag is empty.
          </EmptyState>
        </div>
      </div>
    );
  }

  const fieldProps = (name: CustomerField) => {
    const error = vm.errorFor(name);
    return {
      id: `checkout-${name}`,
      name,
      value: form[name],
      onChange: (e: { target: { value: string } }) => vm.updateField(name, e.target.value),
      onBlur: () => vm.touchField(name),
      'aria-invalid': error ? true : undefined,
      'aria-describedby': error ? `checkout-${name}-error` : undefined,
      required: true,
    };
  };

  return (
    <div className="section section--cream">
      <div className="container">
        <header className="page-head">
          <h1>Checkout</h1>
        </header>

        <div className="checkout">
          <form ref={formRef} className="checkout__form" noValidate onSubmit={onSubmit}>
            <fieldset disabled={vm.isSubmitting}>
              <legend className="checkout__legend">Shipping details</legend>
              <div className="form-grid">
                {FIELDS.map((f) => (
                  <div key={f.name} className={`field ${f.wide ? 'field--wide' : ''}`}>
                    <label htmlFor={`checkout-${f.name}`}>{f.label}</label>
                    <input type={f.type ?? 'text'} autoComplete={f.autoComplete} {...fieldProps(f.name)} />
                    {vm.errorFor(f.name) && <p id={`checkout-${f.name}-error`} className="field__error">{vm.errorFor(f.name)}</p>}
                  </div>
                ))}
                <div className="field field--wide">
                  <label htmlFor="checkout-country">Country</label>
                  <select autoComplete="country-name" {...fieldProps('country')}>
                    <option value="">Select a country…</option>
                    {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  {vm.errorFor('country') && <p id="checkout-country-error" className="field__error">{vm.errorFor('country')}</p>}
                </div>
              </div>

              <div className="notice section--apricot">
                <strong>Demo store:</strong> no payment is taken. Placing an order saves it in this browser only.
              </div>

              {submitError && <p className="form-error" role="alert">{submitError}</p>}

              <button type="submit" className="btn btn--primary btn--block btn--lg">
                {vm.isSubmitting ? 'Placing order…' : `Place order · ${formatMoney(totals.totalCents)}`}
              </button>
            </fieldset>
          </form>

          <OrderSummary
            totals={totals}
            lines={
              <ul className="summary__lines" role="list">
                {lines.map((l) => (
                  <li key={l.product.id}>
                    <span>{l.product.name} <span className="muted">× {l.quantity}</span></span>
                    <span>{formatMoney(l.lineTotalCents)}</span>
                  </li>
                ))}
              </ul>
            }
          >
            <Link to="/cart" className="text-link">Edit bag</Link>
          </OrderSummary>
        </div>
      </div>
    </div>
  );
}
