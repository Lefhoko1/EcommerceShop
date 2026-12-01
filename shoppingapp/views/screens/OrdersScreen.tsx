'use client';

import Link from 'next/link';
import { useServices } from '../../di/ServicesProvider';
import { OrdersViewModel } from '../../viewmodels/OrdersViewModel';
import { useViewModel } from '../hooks/useViewModel';
import { Loading } from './Loading';

const formatDate = (iso: string) => new Date(iso).toLocaleDateString();

export function OrdersScreen() {
  const { orders, shop, session } = useServices();
  const vm = useViewModel(() => new OrdersViewModel(orders, shop.settings, session));
  const { status, orders: list, error } = vm.state;

  if (!vm.signedIn) {
    return (
      <section className="sec">
        <div className="card empty">
          <p className="serif mb-2 text-[22px]">Order history isn’t available here</p>
          <p className="note">Orders are kept against a signed-in account. Your confirmation email is your record.</p>
        </div>
      </section>
    );
  }

  if (status === 'loading') return <Loading label="Finding your orders" />;

  if (status === 'error') {
    return (
      <section className="sec">
        <div className="banner banner-warn" role="alert"><span>Your orders could not be loaded ({error}).</span></div>
      </section>
    );
  }

  if (list.length === 0) {
    return (
      <section className="sec">
        <div className="card empty">
          <p className="serif mb-2 text-[22px]">No orders yet</p>
          <p className="note mb-[18px]">Anything you order will be listed here.</p>
          <Link className="btn btn-primary" href="/shop">Browse the collection</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="sec">
      <div className="sec-head">
        <div>
          <h1 className="serif text-[34px]">Your orders</h1>
          <p className="note">{vm.countLabel}</p>
        </div>
      </div>
      <ul className="lines">
        {list.map((o) => (
          <li key={o.ref} className="line">
            <div className="line-main">
              <h2 className="text-[15.5px] font-semibold">{o.ref}</h2>
              <p className="note">
                {formatDate(o.createdAt)} · {vm.itemCount(o)} items · {o.status}
              </p>
            </div>
            <div className="text-right">
              <span className="price !text-[19px]">{vm.money(o, o.totalMinor)}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
