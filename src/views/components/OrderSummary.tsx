import type { ReactNode } from 'react';
import type { CartTotals } from '../../models/Cart';
import { formatMoney } from '../converters';

interface OrderSummaryProps {
  totals: CartTotals;
  title?: string;
  children?: ReactNode;
  lines?: ReactNode;
}

export function OrderSummary({ totals, title = 'Order summary', children, lines }: OrderSummaryProps) {
  return (
    <aside className="summary section--apricot" aria-label={title}>
      <h2 className="summary__title">{title}</h2>
      {lines}
      <dl className="summary__rows">
        <div><dt>Subtotal ({totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'})</dt><dd>{formatMoney(totals.subtotalCents)}</dd></div>
        <div><dt>Shipping</dt><dd>{totals.shippingCents === 0 ? 'Free' : formatMoney(totals.shippingCents)}</dd></div>
        <div><dt>Estimated tax</dt><dd>{formatMoney(totals.taxCents)}</dd></div>
        <div className="summary__total"><dt>Total</dt><dd>{formatMoney(totals.totalCents)}</dd></div>
      </dl>
      {children && <div className="summary__actions">{children}</div>}
    </aside>
  );
}
