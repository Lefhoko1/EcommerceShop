import { Link, useParams } from 'react-router-dom';
import { useServices } from '../../di/ServicesContext';
import { OrderConfirmationViewModel } from '../../viewmodels/OrderConfirmationViewModel';
import { formatDate, formatMoney } from '../converters';
import { OrderSummary } from '../components/OrderSummary';
import { EmptyState, ErrorState, Spinner } from '../components/StatusMessage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useViewModel } from '../hooks/useViewModel';

export function OrderConfirmationPage() {
  const { orderId = '' } = useParams();
  const { orderRepository } = useServices();
  const vm = useViewModel(() => new OrderConfirmationViewModel(orderRepository, orderId), [orderRepository, orderId]);
  const { status, order, error } = vm.state;
  useDocumentTitle('Order confirmed');

  return (
    <div className="section section--cream">
      <div className="container">
        {status === 'error' && error ? (
          <ErrorState message={error} />
        ) : status === 'not-found' ? (
          <EmptyState title="Order not found" action={<Link to="/shop" className="btn btn--primary">Back to the shop</Link>}>
            We couldn't find that order in this browser.
          </EmptyState>
        ) : !order ? (
          <Spinner label="Loading your order" />
        ) : (
          <div className="confirmation">
            <div className="confirmation__hero section--espresso">
              <p className="eyebrow eyebrow--light">Order {order.id}</p>
              <h1>Thank you, {vm.firstName}!</h1>
              <p>
                Your order was placed on {formatDate(order.createdAt)}. A confirmation will be sent to <strong>{order.customer.email}</strong>.
              </p>
            </div>

            <div className="confirmation__grid">
              <section className="state-card state-card--left" aria-labelledby="ship-heading">
                <h2 id="ship-heading">Shipping to</h2>
                <address>
                  {order.customer.fullName}<br />
                  {order.customer.address}<br />
                  {order.customer.city}, {order.customer.postalCode}<br />
                  {order.customer.country}
                </address>
                <Link to="/shop" className="btn btn--primary">Continue shopping</Link>
              </section>

              <OrderSummary
                totals={order.totals}
                lines={
                  <ul className="summary__lines" role="list">
                    {order.lines.map((l) => (
                      <li key={l.productId}>
                        <span>{l.name} <span className="muted">× {l.quantity}</span></span>
                        <span>{formatMoney(l.unitPriceCents * l.quantity)}</span>
                      </li>
                    ))}
                  </ul>
                }
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
