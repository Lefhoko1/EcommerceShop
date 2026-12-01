import { Link } from 'react-router-dom';
import { useServices } from '../../di/ServicesContext';
import { CartViewModel } from '../../viewmodels/CartViewModel';
import { formatMoney } from '../converters';
import { OrderSummary } from '../components/OrderSummary';
import { ProductArt } from '../components/ProductArt';
import { QuantityStepper } from '../components/QuantityStepper';
import { EmptyState, ErrorState, Spinner } from '../components/StatusMessage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useViewModel } from '../hooks/useViewModel';

export function CartPage() {
  const { productRepository, cartService } = useServices();
  const vm = useViewModel(() => new CartViewModel(productRepository, cartService), [productRepository, cartService]);
  const { status, lines, totals, error } = vm.state;
  useDocumentTitle('Your bag');

  return (
    <div className="section section--cream">
      <div className="container">
        <header className="page-head">
          <h1>Your bag</h1>
        </header>

        {status === 'error' && error ? (
          <ErrorState message={error} onRetry={vm.retry} />
        ) : status !== 'ready' ? (
          <Spinner label="Loading your bag" />
        ) : vm.isEmpty ? (
          <EmptyState title="Your bag is empty" action={<Link to="/shop" className="btn btn--primary">Start shopping</Link>}>
            Find something warm to bring home.
          </EmptyState>
        ) : (
          <div className="cart">
            <section aria-label="Items in your bag">
              <div className="shipping-progress section--apricot">
                <p>
                  {vm.freeShippingRemainingCents > 0 ? (
                    <>You're <strong>{formatMoney(vm.freeShippingRemainingCents)}</strong> away from free shipping.</>
                  ) : (
                    <>You've unlocked <strong>free shipping</strong>.</>
                  )}
                </p>
                <div
                  className="progress"
                  role="progressbar"
                  aria-label="Progress toward free shipping"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={vm.freeShippingProgress}
                >
                  <span style={{ width: `${vm.freeShippingProgress}%` }} />
                </div>
              </div>

              <ul className="cart-lines" role="list">
                {lines.map((line) => (
                  <li key={line.product.id} className="cart-line">
                    <Link to={`/product/${line.product.id}`} className="cart-line__media">
                      <ProductArt categoryId={line.product.categoryId} tone={line.product.tone} label={line.product.name} />
                    </Link>
                    <div className="cart-line__info">
                      <Link to={`/product/${line.product.id}`} className="cart-line__name">{line.product.name}</Link>
                      <p className="cart-line__unit">{formatMoney(line.product.priceCents)} each</p>
                      <div className="cart-line__actions">
                        <QuantityStepper
                          label={`Quantity for ${line.product.name}`}
                          value={line.quantity}
                          canDecrement={line.quantity > 1}
                          canIncrement={vm.canIncrement(line)}
                          onDecrement={() => vm.decrement(line)}
                          onIncrement={() => vm.increment(line)}
                        />
                        <button type="button" className="link-btn" onClick={() => vm.remove(line)}>
                          Remove<span className="visually-hidden"> {line.product.name}</span>
                        </button>
                      </div>
                    </div>
                    <p className="cart-line__total">{formatMoney(line.lineTotalCents)}</p>
                  </li>
                ))}
              </ul>
              <button type="button" className="link-btn" onClick={vm.clear}>Empty bag</button>
            </section>

            <OrderSummary totals={totals}>
              <Link to="/checkout" className="btn btn--primary btn--block">Checkout</Link>
              <Link to="/shop" className="btn btn--outline btn--block">Continue shopping</Link>
            </OrderSummary>
          </div>
        )}
      </div>
    </div>
  );
}
