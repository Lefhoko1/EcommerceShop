'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useServices } from '../../di/ServicesProvider';
import type { CustomerField } from '../../models/types';
import { CheckoutViewModel } from '../../viewmodels/CheckoutViewModel';
import { ProductArt } from '../components/ProductArt';
import { useViewModel } from '../hooks/useViewModel';
import { Loading } from './Loading';

interface FieldSpec {
  name: CustomerField;
  label: string;
  type?: string;
  autoComplete: string;
  textarea?: boolean;
}

const F = {
  name: { name: 'name', label: 'Full name', autoComplete: 'name' },
  email: { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  phone: { name: 'phone', label: 'Phone (optional)', type: 'tel', autoComplete: 'tel' },
  postcode: { name: 'postcode', label: 'Postcode', autoComplete: 'postal-code' },
  address1: { name: 'address1', label: 'Address', autoComplete: 'street-address' },
  city: { name: 'city', label: 'City', autoComplete: 'address-level2' },
  country: { name: 'country', label: 'Country', autoComplete: 'country-name' },
  notes: { name: 'notes', label: 'Notes for the studio (optional)', autoComplete: 'off', textarea: true },
} satisfies Record<string, FieldSpec>;

const formatDateTime = (iso: string) => new Date(iso).toLocaleString();

export function CheckoutScreen() {
  const { shop, orderService } = useServices();
  const vm = useViewModel(() => new CheckoutViewModel(shop, orderService));
  const { draft, placing, notice, placed, invalidField, ready } = vm.state;
  const formRef = useRef<HTMLFormElement>(null);
  const [copyLabel, setCopyLabel] = useState('Copy order details');

  useEffect(() => {
    if (placed) window.scrollTo(0, 0);
  }, [placed]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const field = await vm.submit();
    if (field) formRef.current?.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
  };

  const copyOrder = () => {
    const text = vm.copyText(formatDateTime);
    if (!navigator.clipboard?.writeText) {
      setCopyLabel('Copy not available');
      return;
    }
    navigator.clipboard.writeText(text).then(
      () => setCopyLabel('Copied'),
      () => setCopyLabel('Press ⌘/Ctrl+C'),
    );
  };

  if (!ready) return <Loading />;

  // ----- confirmation -----
  if (placed) {
    return (
      <section className="sec">
        {notice ? (
          <div className="banner banner-warn" role="alert"><span>{notice}</span></div>
        ) : (
          <div className="banner banner-info"><span>Saved to the studio’s order book. You’ll hear from them by email.</span></div>
        )}
        <div className="hero !mt-0">
          <div className="hero-in !px-10 !py-[46px]">
            <div className="min-w-0 flex-[999_1_340px]">
              <p className="eyebrow">Order received</p>
              <h1 className="!text-[clamp(30px,4vw,46px)]">Thank you, {vm.firstName}.</h1>
              <p className="lede">
                Your reference is <strong>{placed.ref}</strong> — keep it for any questions. Total{' '}
                {vm.money(placed.totalMinor)}.
              </p>
              <div className="hero-cta">
                <button type="button" className="btn btn-accent" onClick={copyOrder} aria-live="polite">{copyLabel}</button>
                <Link className="btn btn-line" href="/shop">Back to the shop</Link>
              </div>
            </div>
            <div className="gloss-plinth">
              <div className="plinth"><ProductArt art="box" tone="ink" size={170} className="relative z-[1]" /></div>
            </div>
          </div>
        </div>
        <div className="panel mt-5 p-6">
          <h2 className="serif mb-3 text-[21px]">What you ordered</h2>
          <div className="totals">
            {placed.items.map((i) => (
              <div key={i.id} className="r">
                <span>{i.qty} × {i.name}</span>
                <span>{vm.money(i.priceMinor * i.qty)}</span>
              </div>
            ))}
            <div className="r">
              <span>Shipping</span>
              <span>{placed.shippingMinor === 0 ? 'Included' : vm.money(placed.shippingMinor)}</span>
            </div>
            <div className="r grand"><span>Total</span><span>{vm.money(placed.totalMinor)}</span></div>
          </div>
        </div>
      </section>
    );
  }

  // ----- empty bag -----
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

  const field = (spec: FieldSpec, wide = false) => {
    const common = {
      className: 'input',
      name: spec.name,
      id: `co-${spec.name}`,
      value: draft[spec.name],
      autoComplete: spec.autoComplete,
      'aria-invalid': invalidField === spec.name ? true : undefined,
      'aria-describedby': invalidField === spec.name ? 'checkout-notice' : undefined,
      onChange: (e: { target: { value: string } }) => vm.updateField(spec.name, e.target.value),
    };
    return (
      <label className="field" htmlFor={common.id} style={wide ? { gridColumn: '1 / -1' } : undefined}>
        <span>{spec.label}</span>
        {spec.textarea ? <textarea rows={3} {...common} /> : <input type={spec.type ?? 'text'} {...common} />}
      </label>
    );
  };

  const t = vm.totals;

  return (
    <section className="sec">
      <div className="steps"><b>Bag</b> → <b>Details</b> → Confirmation</div>
      <div className="sec-head">
        <div>
          <h1 className="serif text-[34px]">Checkout</h1>
          <p className="note">Your details stay with the studio and are used only to fulfil this order.</p>
        </div>
        <Link className="linkish" href="/cart">Back to bag</Link>
      </div>

      {notice && <div id="checkout-notice" className="banner banner-warn" role="alert"><span>{notice}</span></div>}

      <div className="two-col">
        <form ref={formRef} className="panel p-[26px]" noValidate onSubmit={onSubmit}>
          <h2 className="serif mb-4 text-[22px]">Delivery details</h2>
          <div className="row2">{field(F.name)}{field(F.email)}</div>
          <div className="row2">{field(F.phone)}{field(F.postcode)}</div>
          {field(F.address1, true)}
          <div className="row2">{field(F.city)}{field(F.country)}</div>
          {field(F.notes, true)}
          <button className="btn btn-accent btn-wide" type="submit" disabled={placing}>{vm.submitLabel}</button>
          <p className="note mt-3">No card is charged. The studio confirms payment and delivery with you by email.</p>
        </form>

        <aside className="card p-6" aria-labelledby="co-summary">
          <h2 id="co-summary" className="serif mb-3.5 text-[22px]">Order summary</h2>
          <div className="totals mb-3">
            {t.lines.map((l) => (
              <div key={l.product.id} className="r">
                <span>{l.qty} × {l.product.name}</span>
                <span>{vm.money(l.lineMinor)}</span>
              </div>
            ))}
            <div className="r"><span>Shipping</span><span>{vm.shippingLabel}</span></div>
            <div className="r grand"><span>Total</span><span>{vm.money(t.totalMinor)}</span></div>
          </div>
        </aside>
      </div>
    </section>
  );
}
