'use client';

import Link from 'next/link';
import { useServices } from '../../di/ServicesProvider';
import { CatalogueViewModel } from '../../viewmodels/CatalogueViewModel';
import { ProductArt, SHELF_BACKGROUND } from '../components/ProductArt';
import { ProductSheet } from '../components/ProductSheet';
import { useViewModel } from '../hooks/useViewModel';

export function CatalogueScreen() {
  const { shop } = useServices();
  const vm = useViewModel(() => new CatalogueViewModel(shop));
  const { settings, products, filter, query, ready } = vm.state;
  const visible = vm.visible;

  return (
    <>
      <section className="hero">
        <div className="hero-in">
          <div className="min-w-0 flex-[999_1_420px]">
            <p className="eyebrow">{settings.eyebrow}</p>
            <h1>{settings.headline}</h1>
            <p className="lede">{settings.lede}</p>
            <div className="hero-cta">
              <a className="btn btn-accent" href="#catalogue">Browse the collection</a>
              <Link className="btn btn-line" href="/cart">View cart</Link>
            </div>
          </div>
          <div className="gloss-plinth">
            <div className="plinth">
              <ProductArt art="vase" tone="ink" size={190} className="relative z-[1]" />
            </div>
          </div>
        </div>
      </section>

      <section className="sec scroll-mt-28" id="catalogue" aria-labelledby="collection-heading">
        <div className="sec-head">
          <div>
            <h2 id="collection-heading">The collection</h2>
            <p className="note" aria-live="polite">{vm.summary}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="sr-only" htmlFor="q">Search products</label>
            <input
              className="input w-[200px] min-h-[42px]"
              id="q"
              type="search"
              placeholder="Search"
              value={query}
              onChange={(e) => vm.setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="chips mb-5">
          <button type="button" className="chip" aria-pressed={filter === 'all'} onClick={() => vm.setFilter('all')}>
            Everything
          </button>
          {vm.categories.map((c) => (
            <button key={c} type="button" className="chip" aria-pressed={filter === c} onClick={() => vm.setFilter(c)}>
              {c}
            </button>
          ))}
        </div>

        {ready && products.length === 0 ? (
          <div className="card empty">
            <p className="serif mb-2 text-[22px] text-teal-deep">No products yet</p>
            <p className="note">
              {vm.canEdit ? (
                <>Open <Link href="/admin">Studio admin</Link> to add your first product.</>
              ) : (
                'The studio hasn’t listed anything yet. Please check back.'
              )}
            </p>
          </div>
        ) : visible.length === 0 ? (
          <div className="card empty"><p>Nothing matches that search.</p></div>
        ) : (
          <div className="prod-grid">
            {visible.map((p) => {
              const ribbon = vm.ribbonFor(p);
              const soldOut = vm.isSoldOut(p);
              return (
                <article key={p.id} className="prod">
                  {p.badge && <div className="badge-slot"><span className="tag tag-new">{p.badge}</span></div>}
                  {ribbon && <div className="ribbon"><span className={`tag tag-${ribbon.kind}`}>{ribbon.label}</span></div>}
                  <div className="shelf" style={{ background: SHELF_BACKGROUND[p.tone] }}>
                    <ProductArt art={p.art} tone={p.tone} className="shelf-art" />
                  </div>
                  <div className="prod-body">
                    <div>
                      <h3>{p.name}</h3>
                      {p.blurb && <p className="blurb">{p.blurb}</p>}
                    </div>
                    <div className="prod-foot">
                      <span className="price">{vm.money(p.priceMinor)}</span>
                      {soldOut ? (
                        <button type="button" className="btn btn-ghost btn-sm" disabled>Sold out</button>
                      ) : (
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => vm.quickAdd(p.id)}>
                          Add to bag<span className="sr-only">: {p.name}</span>
                        </button>
                      )}
                    </div>
                    <button type="button" className="linkish self-start" onClick={() => vm.open(p.id)}>
                      Details<span className="sr-only"> for {p.name}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <ProductSheet
        product={vm.openProduct}
        quantity={vm.state.openQty}
        price={vm.openProduct ? vm.money(vm.openProduct.priceMinor) : ''}
        stockLabel={vm.openStockLabel}
        soldOut={vm.openProduct ? vm.isSoldOut(vm.openProduct) : false}
        canIncrement={vm.canIncrementOpen}
        onClose={vm.close}
        onIncrement={vm.incrementOpen}
        onDecrement={vm.decrementOpen}
        onAdd={vm.addOpenToBag}
      />
    </>
  );
}
