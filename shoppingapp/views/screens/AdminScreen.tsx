'use client';

import type { FormEvent } from 'react';
import { useServices } from '../../di/ServicesProvider';
import { ORDER_STATUSES, type ArtKind, type OrderStatus, type Tone } from '../../models/types';
import {
  ADMIN_ART_KINDS,
  ADMIN_TONES,
  AdminViewModel,
  type AdminTab,
  type SettingsForm,
} from '../../viewmodels/AdminViewModel';
import { ProductArt, SHELF_BACKGROUND } from '../components/ProductArt';
import { useViewModel } from '../hooks/useViewModel';

const TABS: Array<[AdminTab, string]> = [
  ['products', 'Products'],
  ['orders', 'Orders'],
  ['settings', 'Shop settings'],
];

const formatDateTime = (iso: string) => new Date(iso).toLocaleString();

export function AdminScreen() {
  const { shop, orders } = useServices();
  const vm = useViewModel(() => new AdminViewModel(shop, orders));
  const { tab, message } = vm.state;

  if (!vm.canEdit) {
    return (
      <section className="sec">
        <div className="card empty">
          <h1 className="serif mb-2 text-[22px]">Studio admin</h1>
          <p className="note">This area is for the shop owner. Ask them for Editor access if you need it.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="sec">
      <div className="sec-head">
        <div>
          <h1 className="serif text-[34px]">Studio admin</h1>
          <p className="note">Only you and anyone you make an Editor can see this.</p>
        </div>
      </div>
      <div className="admin-tabs" role="group" aria-label="Admin sections">
        {TABS.map(([id, label]) => (
          <button key={id} type="button" className="chip" aria-pressed={tab === id} onClick={() => vm.setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      {message && <div className="banner banner-info" role="status"><span>{message}</span></div>}
      {tab === 'orders' ? <OrdersTab vm={vm} /> : tab === 'settings' ? <SettingsTab vm={vm} /> : <ProductsTab vm={vm} />}
    </section>
  );
}

function ProductsTab({ vm }: { vm: AdminViewModel }) {
  const { products, productForm: f, confirmDeleteId, settings } = vm.state;
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void vm.saveProduct();
  };

  return (
    <div className="two-col">
      <div className="panel px-3.5 pt-2.5 pb-1">
        <div className="scrollx">
          <table className="data">
            <thead>
              <tr><th>Product</th><th>Price</th><th>Stock</th><th><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr><td colSpan={4} className="note !p-[22px]">No products yet.</td></tr>
              ) : (
                products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <div className="line-art !h-11 !w-11" style={{ background: SHELF_BACKGROUND[p.tone] }}>
                          <ProductArt art={p.art} tone={p.tone} size={30} className="relative" />
                        </div>
                        <div>
                          <strong>{p.name}</strong>
                          <br />
                          <span className="note">{p.category || '—'}</span>
                        </div>
                      </div>
                    </td>
                    <td>{vm.money(p.priceMinor)}</td>
                    <td>{vm.stockLabel(p)}</td>
                    <td className="whitespace-nowrap text-right">
                      <button type="button" className="linkish" onClick={() => vm.editProduct(p.id)}>
                        Edit<span className="sr-only"> {p.name}</span>
                      </button>
                      {' · '}
                      <button type="button" className="linkish" onClick={() => void vm.deleteProduct(p.id)}>
                        {confirmDeleteId === p.id ? 'Really delete?' : 'Delete'}
                        <span className="sr-only"> {p.name}</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <form className="panel p-6" onSubmit={onSubmit}>
        <h2 className="serif mb-3.5 text-[21px]">{vm.productFormTitle}</h2>
        <label className="field">
          <span>Name</span>
          <input className="input" value={f.name} onChange={(e) => vm.updateProductField('name', e.target.value)} />
        </label>
        <div className="row2">
          <label className="field">
            <span>Price ({settings.currency})</span>
            <input className="input" inputMode="decimal" value={f.price} onChange={(e) => vm.updateProductField('price', e.target.value)} />
          </label>
          <label className="field">
            <span>Stock (blank = untracked)</span>
            <input className="input" inputMode="numeric" value={f.stock} onChange={(e) => vm.updateProductField('stock', e.target.value)} />
          </label>
        </div>
        <div className="row2">
          <label className="field">
            <span>Category</span>
            <input className="input" placeholder="Table & kitchen" value={f.category} onChange={(e) => vm.updateProductField('category', e.target.value)} />
          </label>
          <label className="field">
            <span>Badge (optional)</span>
            <input className="input" placeholder="New" value={f.badge} onChange={(e) => vm.updateProductField('badge', e.target.value)} />
          </label>
        </div>
        <label className="field">
          <span>Short line</span>
          <input className="input" value={f.blurb} onChange={(e) => vm.updateProductField('blurb', e.target.value)} />
        </label>
        <label className="field">
          <span>Description</span>
          <textarea className="input" rows={3} value={f.description} onChange={(e) => vm.updateProductField('description', e.target.value)} />
        </label>
        <div className="row2">
          <label className="field">
            <span>Illustration</span>
            <select className="input" value={f.art} onChange={(e) => vm.updateProductField('art', e.target.value as ArtKind)}>
              {ADMIN_ART_KINDS.map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Shelf tone</span>
            <select className="input" value={f.tone} onChange={(e) => vm.updateProductField('tone', e.target.value as Tone)}>
              {ADMIN_TONES.map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
          </label>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button className="btn btn-primary" type="submit">{vm.isEditing ? 'Save changes' : 'Add product'}</button>
          {vm.isEditing && (
            <button className="btn btn-ghost" type="button" onClick={vm.cancelEdit}>Cancel</button>
          )}
        </div>
      </form>
    </div>
  );
}

function OrdersTab({ vm }: { vm: AdminViewModel }) {
  const { orders, ordersStatus } = vm.state;

  if (ordersStatus === 'loading' || ordersStatus === 'idle') {
    return <div className="card empty" role="status"><p className="note">Loading orders…</p></div>;
  }
  if (ordersStatus === 'error') {
    return <div className="banner banner-warn" role="alert"><span>Orders could not be loaded.</span></div>;
  }
  if (orders.length === 0) {
    return (
      <div className="card empty">
        <p className="serif mb-1.5 text-[21px]">No orders yet</p>
        <p className="note">Orders placed in the shop appear here.</p>
      </div>
    );
  }

  return (
    <div className="panel px-3.5 pt-2.5 pb-1">
      <div className="scrollx">
        <table className="data">
          <thead>
            <tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th></tr>
          </thead>
          <tbody>
            {orders.map((o) => {
              const c = o.customer;
              return (
                <tr key={o.ref}>
                  <td><strong>{o.ref}</strong><br /><span className="note">{formatDateTime(o.createdAt)}</span></td>
                  <td>
                    {c.name}
                    <br /><span className="note">{c.email}</span>
                    <br /><span className="note">{[c.address1, c.city, c.postcode, c.country].filter(Boolean).join(', ')}</span>
                    {c.notes && <><br /><span className="note">“{c.notes}”</span></>}
                  </td>
                  <td>{o.items.map((i) => <div key={i.id}>{i.qty} × {i.name}</div>)}</td>
                  <td><strong>{vm.orderMoney(o)}</strong></td>
                  <td>
                    <label className="sr-only" htmlFor={`status-${o.ref}`}>Status for order {o.ref}</label>
                    <select
                      id={`status-${o.ref}`}
                      className="input !min-h-[38px] !px-[9px] !py-[7px]"
                      value={o.status}
                      onChange={(e) => void vm.setOrderStatus(o.ref, e.target.value as OrderStatus)}
                    >
                      {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SettingsTab({ vm }: { vm: AdminViewModel }) {
  const f = vm.state.settingsForm;
  if (!f) return <div className="card empty" role="status"><p className="note">Loading settings…</p></div>;

  const input = (name: keyof SettingsForm, label: string, extra: { placeholder?: string; inputMode?: 'decimal'; className?: string } = {}) => (
    <label className="field">
      <span>{label}</span>
      <input
        className={`input ${extra.className ?? ''}`}
        value={f[name]}
        placeholder={extra.placeholder}
        inputMode={extra.inputMode}
        onChange={(e) => vm.updateSettingsField(name, e.target.value)}
      />
    </label>
  );

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void vm.saveSettings();
  };

  return (
    <form className="panel max-w-[720px] p-[26px]" onSubmit={onSubmit}>
      <h2 className="serif mb-3.5 text-[21px]">Shop settings</h2>
      <div className="row2">{input('name', 'Shop name')}{input('kicker', 'Strapline under the name')}</div>
      {input('topline', 'Top announcement bar')}
      <div className="row2">{input('eyebrow', 'Hero eyebrow')}{input('currency', 'Currency symbol', { className: 'max-w-[120px]' })}</div>
      {input('headline', 'Hero headline')}
      <label className="field">
        <span>Hero paragraph</span>
        <textarea className="input" rows={3} value={f.lede} onChange={(e) => vm.updateSettingsField('lede', e.target.value)} />
      </label>
      <div className="row2">
        {input('shipping', `Flat shipping (${vm.state.settings.currency})`, { inputMode: 'decimal' })}
        {input('freeover', 'Free shipping over (0 = never)', { inputMode: 'decimal' })}
      </div>
      <div className="row2">
        {input('contact', 'Contact for customers', { placeholder: 'hello@yourshop.com' })}
        {input('blurb', 'Footer line')}
      </div>
      <button className="btn btn-primary" type="submit">Save settings</button>
    </form>
  );
}
