'use client';

import Link from 'next/link';
import { useServices } from '../../di/ServicesProvider';
import { CartViewModel } from '../../viewmodels/CartViewModel';
import { ProductArt, SHELF_BACKGROUND } from '../components/ProductArt';
import { Stepper } from '../components/Stepper';
import { useViewModel } from '../hooks/useViewModel';
import { Loading } from './Loading';

export function CartScreen() {
  const { shop } = useServices();
  const vm = useViewModel(() => new CartViewModel(shop));
  const t = vm.totals;

  if (!vm.state.ready) return <Loading />;

  if (vm.isEmpty) {
    return (
      <section className="sec">
        <div className="card empty">
          <p className="serif mb-2 text-[26px] text-teal-deep">Your bag is empty</p>
          <p className="note mb-[18px]">Nothing added yet.</p>
          <Link className="btn btn-primary" href="/shop">Browse the collection</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="sec">
      <div className="sec-head">
        <div>
          <h1 className="serif text-[34px]">Your bag</h1>
          <p className="note">{vm.itemLabel}</p>
        </div>
        <Link className="linkish" href="/shop">Keep browsing</Link>
      </div>

      <div className="two-col">
        <ul className="lines" aria-label="Items in your bag">
          {t.lines.map((l) => (
            <li key={l.product.id} className="line">
              <div className="line-art" style={{ background: SHELF_BACKGROUND[l.product.tone] }}>
                <ProductArt art={l.product.art} tone={l.product.tone} size={54} className="relative" />
              </div>
              <div className="line-main">
                <h2 className="text-[15.5px] font-semibold">{l.product.name}</h2>
                <p className="note">
                  {vm.money(l.product.priceMinor)} each{l.product.category ? ` · ${l.product.category}` : ''}
                </p>
              </div>
              <Stepper
                label={`Quantity for ${l.product.name}`}
                value={l.qty}
                onDecrement={() => vm.decrement(l)}
                onIncrement={() => vm.increment(l)}
                canIncrement={vm.canIncrement(l)}
              />
              <div className="min-w-[92px] text-right">
                <span className="price !text-[19px]">{vm.money(l.lineMinor)}</span>
                <br />
                <button type="button" className="linkish" onClick={() => vm.remove(l)}>
                  Remove<span className="sr-only"> {l.product.name}</span>
                </button>
              </div>
            </li>
          ))}
        </ul>

        <aside className="card p-6" aria-labelledby="summary-heading">
          <h2 id="summary-heading" className="serif mb-3.5 text-[22px]">Summary</h2>
          <div className="totals">
            <div className="r"><span>Subtotal</span><span>{vm.money(t.subtotalMinor)}</span></div>
            <div className="r"><span>Shipping</span><span>{vm.shippingLabel}</span></div>
            {vm.freeShippingHint && <p className="note">{vm.freeShippingHint}</p>}
            <div className="r grand"><span>Total</span><span>{vm.money(t.totalMinor)}</span></div>
          </div>
          <div className="mt-5">
            <Link className="btn btn-accent btn-wide" href="/checkout">Checkout</Link>
          </div>
          <p className="note mt-3">
            Card payment isn’t connected yet — your order is sent to the studio and they confirm payment with you.
          </p>
        </aside>
      </div>
    </section>
  );
}
