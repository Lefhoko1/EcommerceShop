'use client';

/**
 * The marketing landing page (ported from landing-page.html). Favourites and
 * the newsletter form are live: prices come from the catalogue and "Add to bag"
 * uses the same bag as the shop.
 */
import Link from 'next/link';
import type { FormEvent } from 'react';
import { useServices } from '../../di/ServicesProvider';
import type { Tone } from '../../models/types';
import { LandingViewModel } from '../../viewmodels/LandingViewModel';
import { cn } from '../cn';
import { ProductArt } from '../components/ProductArt';
import { useViewModel } from '../hooks/useViewModel';

/** Flat card backgrounds used by the landing page design, per shelf tone. */
const LANDING_SHELF: Record<Tone, string> = { teal: '#F0F4F2', grey: '#ECEFF1', clay: '#F2EAE4', ink: '#ECEFF1' };

const sectionPad = 'px-5 sm:px-10';
const inner = 'mx-auto max-w-[1200px]';
const h2 = 'font-franklin text-[32px] tracking-[-0.5px] font-bold';
const pill = 'inline-flex min-h-11 items-center rounded-full font-bold transition-colors';

export function LandingScreen() {
  const { shop, newsletter } = useServices();
  const vm = useViewModel(() => new LandingViewModel(shop, newsletter));
  const { settings, filter, justAdded, email, newsletter: nl } = vm.state;
  const count = vm.totals.count;
  const threshold = vm.freeDeliveryThreshold;

  const onNewsletter = (e: FormEvent) => {
    e.preventDefault();
    void vm.submitNewsletter();
  };

  return (
    <div id="top" className="w-full overflow-x-hidden bg-off font-sans text-body leading-[1.55] [&_a:hover]:text-teal-deep">
      <a href="#collections" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
        Skip to content
      </a>

      {/* announcement */}
      <div className="bg-teal-deep px-6 py-2.5 text-center text-[12.5px] tracking-[.4px] text-[#D5EAE5]">
        {threshold ? `Complimentary delivery on orders over ${threshold}` : 'Small-batch homeware'} — 30-day returns, no questions asked
      </div>

      {/* nav */}
      <header className="border-b border-line bg-white">
        <div className={cn(inner, 'flex flex-wrap items-center gap-7 px-5 py-[18px] sm:px-10')}>
          <Link href="/" className="font-franklin text-[19px] font-bold uppercase tracking-[1.4px] text-teal-deep">
            {settings.name}
          </Link>
          <nav aria-label="Main" className="flex grow flex-wrap gap-[26px] text-sm">
            <Link href="/shop" className="text-charcoal">Shop all</Link>
            <a href="#collections" className="text-charcoal">Collections</a>
            <a href="#craft" className="text-charcoal">Our craft</a>
            <a href="#care" className="text-charcoal">Care guide</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/shop#catalogue" className="text-sm text-slate">Search</Link>
            <Link href="/cart" className={cn(pill, 'gap-2 bg-teal px-5 py-[11px] text-sm text-white hover:!text-white hover:bg-teal-deep')}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M6 8h12l-1.2 11H7.2L6 8z" />
                <path d="M9.5 8V6.5a2.5 2.5 0 0 1 5 0V8" />
              </svg>
              Bag{count > 0 && <span className="rounded-full bg-teal-bright px-1.5 text-[11.5px] text-on-bright">{count}</span>}
              <span className="sr-only">{count > 0 ? `, ${count} item${count === 1 ? '' : 's'}` : ', empty'}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* hero */}
      <section className={cn('bg-teal-deep pt-[84px] pb-[92px] text-white', sectionPad)}>
        <div className={cn(inner, 'flex flex-wrap items-center gap-14')}>
          <div className="min-w-0 flex-[999_1_460px]">
            <p className="mb-5 text-[11.5px] font-bold uppercase tracking-[2.4px] text-[#A8D8CC]">New season — stoneware &amp; linen</p>
            <h1 className="mb-[22px] max-w-[580px] font-franklin text-[clamp(40px,6vw,58px)] font-bold leading-[1.04] tracking-[-1.6px]">
              {settings.headline}
            </h1>
            <p className="mb-[34px] max-w-[520px] text-[17px] text-[#E0EFEB]">{settings.lede}</p>
            <div className="mb-[38px] flex flex-wrap gap-3">
              <Link href="/shop" className={cn(pill, 'bg-teal-bright px-[30px] py-[15px] text-[15px] text-on-bright hover:!text-on-bright hover:brightness-105')}>
                Shop the collection
              </Link>
              <a href="#craft" className={cn(pill, 'border border-white/35 px-[30px] py-[15px] text-[15px] text-white hover:!text-white hover:bg-white/10')}>
                How it&apos;s made
              </a>
            </div>
            <ul className="flex flex-wrap gap-2.5">
              {['Kiln-fired stoneware', 'Plastic-free packing', 'Made in small batches'].map((t) => (
                <li key={t} className="rounded-full border border-white/25 px-3.5 py-2 text-[12.5px] text-[#F4FAF8]">{t}</li>
              ))}
            </ul>
          </div>

          <div className="flex min-w-0 flex-[1_1_380px] justify-center">
            <div className="flex w-full max-w-[420px] flex-col gap-[18px] rounded-[22px] bg-teal-soft p-[34px]">
              <div className="flex h-[300px] items-center justify-center rounded-2xl bg-off">
                <svg width="190" height="230" viewBox="0 0 190 230" fill="none" stroke="#004B49" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="Line drawing of a tall glazed vase beside a stacked bowl">
                  <path d="M62 26h40c-3 16-9 24-9 36 0 16 24 26 24 62 0 46-16 76-35 76s-35-30-35-76c0-36 24-46 24-62 0-12-6-20-9-36z" />
                  <path d="M58 118c22 10 52 10 74 0" stroke="#20B2AA" />
                  <path d="M24 176h50c0 24-11 38-25 38s-25-14-25-38z" stroke="#795548" />
                  <path d="M118 188h52c0 20-10 30-26 30s-26-10-26-30z" stroke="#795548" />
                  <path d="M18 224h154" stroke="#546E7A" />
                </svg>
              </div>
              <div className="rounded-[14px] bg-teal-deep px-5 py-[18px]">
                <p className="mb-[3px] text-sm font-bold text-white">The Everyday Set</p>
                <p className="text-[13px] text-[#D5EAE5]">Four tumblers, two bowls, one jug</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* collections */}
      <section id="collections" className={cn('scroll-mt-4 pt-[78px] pb-[82px]', sectionPad)}>
        <div className={inner}>
          <div className="mb-[26px] flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 className={cn(h2, 'mb-[7px]')}>Shop by collection</h2>
              <p className="text-[15px] text-slate">Three ranges, one palette — mix them freely.</p>
            </div>
            <Link href="/shop" className="text-sm font-bold text-teal">View everything</Link>
          </div>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {COLLECTIONS.map((c) => (
              <li key={c.title}>
                <Link href="/shop" className="block overflow-hidden rounded-[18px] border border-line bg-white transition-shadow hover:shadow-[0_12px_32px_rgba(0,45,43,.10)]">
                  <div className="flex h-[180px] items-center justify-center" style={{ background: c.bg }}>{c.icon}</div>
                  <div className="px-[22px] pt-5 pb-6">
                    <h3 className="mb-[5px] text-[17px] font-bold text-body">{c.title}</h3>
                    <p className="text-sm text-slate">{c.text}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* favourites */}
      <section id="shop" className={cn('border-y border-line bg-white pt-[76px] pb-[86px]', sectionPad)}>
        <div className={inner}>
          <div className="mb-[26px] flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 className={cn(h2, 'mb-[7px]')}>Favourites this month</h2>
              <p className="text-[15px] text-slate">From the current studio collection.</p>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter favourites">
              {['all', ...vm.categories].map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={filter === c}
                  onClick={() => vm.setFilter(c)}
                  className={cn(
                    'min-h-11 rounded-full border px-[18px] py-[11px] text-[13.5px]',
                    filter === c ? 'border-teal-deep bg-teal-deep font-bold text-white' : 'border-line bg-white text-charcoal hover:border-teal',
                  )}
                >
                  {c === 'all' ? 'All' : c}
                </button>
              ))}
            </div>
          </div>

          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {vm.favourites.map((p) => {
              const badge = vm.badgeFor(p);
              const soldOut = vm.isSoldOut(p);
              const added = justAdded === p.id;
              return (
                <li key={p.id}>
                  <article className="flex h-full flex-col overflow-hidden rounded-[18px] border border-line bg-white">
                    <div className="relative flex h-[210px] items-center justify-center" style={{ background: LANDING_SHELF[p.tone] }}>
                      {badge && (
                        <span
                          className={cn(
                            'absolute top-3.5 left-3.5 rounded-full px-[11px] py-1.5 text-[11px] font-bold uppercase tracking-[.6px]',
                            badge.kind === 'new' && 'bg-teal-bright text-on-bright',
                            badge.kind === 'low' && 'bg-brown text-white',
                            badge.kind === 'out' && 'bg-[#CFD8DC] text-charcoal',
                          )}
                        >
                          {badge.label}
                        </span>
                      )}
                      <ProductArt art={p.art} tone={p.tone} size={110} />
                    </div>
                    <div className="flex grow flex-col gap-3.5 px-[22px] pt-5 pb-6">
                      <div>
                        <h3 className="mb-1 text-[16.5px] font-bold">{p.name}</h3>
                        <p className="text-sm text-slate">{p.blurb}</p>
                      </div>
                      <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                        <span className="font-franklin text-[19px] font-bold text-teal-deep">{vm.money(p.priceMinor)}</span>
                        <button
                          type="button"
                          disabled={soldOut}
                          onClick={() => vm.addToBag(p.id)}
                          aria-live="polite"
                          className={cn(
                            'min-h-11 rounded-full border px-5 py-3 text-[13.5px] font-bold transition-colors',
                            soldOut
                              ? 'cursor-not-allowed border-line text-slate'
                              : added
                                ? 'border-teal bg-teal text-white'
                                : 'border-teal bg-white text-teal hover:bg-teal hover:text-white',
                          )}
                        >
                          {soldOut ? 'Sold out' : added ? 'Added ✓' : 'Add to bag'}
                          <span className="sr-only">: {p.name}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* craft */}
      <section id="craft" className={cn('scroll-mt-4 bg-[#EFE7E3] pt-20 pb-[86px]', sectionPad)}>
        <div className={inner}>
          <div className="flex flex-wrap items-center gap-11 rounded-[22px] border border-line bg-white p-7 shadow-[0_12px_32px_rgba(0,45,43,.07)] sm:p-11">
            <div className="flex min-w-0 flex-[1_1_300px] items-center justify-center rounded-[18px] bg-[#F0F4F2] p-8">
              <svg width="220" height="190" viewBox="0 0 220 190" fill="none" stroke="#004B49" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="Line drawing of hands shaping a pot on a wheel" className="max-w-full">
                <path d="M72 96c0-20 16-32 38-32s38 12 38 32c0 18-14 30-38 30s-38-12-38-30z" />
                <path d="M60 146h100" stroke="#546E7A" />
                <path d="M84 126c0 12 10 20 26 20s26-8 26-20" stroke="#795548" />
                <path d="M40 84c10-14 24-18 32-10" stroke="#20B2AA" />
                <path d="M180 84c-10-14-24-18-32-10" stroke="#20B2AA" />
                <path d="M96 48c6-10 22-10 28 0" stroke="#82CBB2" />
              </svg>
            </div>
            <div className="min-w-0 flex-[999_1_420px]">
              <p className="mb-3.5 text-[11.5px] font-bold uppercase tracking-[2.2px] text-teal">Our craft</p>
              <h2 className={cn(h2, 'mb-4')}>Thrown, glazed and packed by the same small team.</h2>
              <p className="mb-[26px] text-[15.5px] text-slate">
                Every piece is shaped in our studio, left to dry slowly, then glazed by hand. Because of that, no two items match exactly — a mark of the process rather than a flaw.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="border-l-[3px] border-teal-bright pl-3.5">
                  <h3 className="mb-[3px] text-[15px] font-bold">Honest materials</h3>
                  <p className="text-sm text-slate">Stoneware clay, mineral glazes, European flax linen.</p>
                </div>
                <div className="border-l-[3px] border-brown pl-3.5">
                  <h3 className="mb-[3px] text-[15px] font-bold">Repair, don&apos;t replace</h3>
                  <p className="text-sm text-slate">Chipped a lid? We sell parts separately for every range.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* service promises */}
      <section id="care" className={cn('scroll-mt-4 bg-mist pt-[78px] pb-[84px]', sectionPad)}>
        <ul className={cn(inner, 'grid gap-5 md:grid-cols-3')}>
          {PROMISES.map((p) => (
            <li key={p.title} className="rounded-[18px] border border-line bg-white p-7">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl" style={{ background: p.bg }}>{p.icon}</div>
              <h3 className="mb-1.5 text-[17px] font-bold">{p.title}</h3>
              <p className="text-[14.5px] text-slate">{p.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* newsletter */}
      <section className={cn('bg-[#E3EEEA] pt-20 pb-[88px]', sectionPad)}>
        <div className={inner}>
          <div className="flex flex-wrap items-center gap-10 rounded-[22px] bg-teal-deep px-7 py-11 sm:px-11 sm:py-[52px]">
            <div className="min-w-0 flex-[999_1_380px]">
              <h2 className="mb-2.5 font-franklin text-[30px] font-bold tracking-[-0.5px] text-white">Hear about new batches first.</h2>
              <p className="max-w-[460px] text-[15px] text-[#D5EAE5]">
                One short email when a glaze returns or a range sells out. Nothing else, and one click to leave.
              </p>
            </div>
            <form className="flex min-w-0 flex-[1_1_340px] flex-wrap items-end gap-2.5" onSubmit={onNewsletter} noValidate>
              <div className="min-w-0 flex-[999_1_200px]">
                <label htmlFor="nl-email" className="mb-2 block text-xs font-bold uppercase tracking-[1.4px] text-[#A8D8CC]">Email address</label>
                <input
                  id="nl-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => vm.setEmail(e.target.value)}
                  aria-invalid={nl.status === 'error' ? true : undefined}
                  aria-describedby="nl-status"
                  className="min-h-12 w-full rounded-full border border-[#2E6B68] bg-white px-4 py-[13px] text-[15px] text-body"
                />
              </div>
              <button type="submit" disabled={nl.status === 'saving'} className="min-h-12 rounded-full bg-teal-bright px-7 py-3.5 text-[15px] font-bold text-on-bright hover:brightness-105 disabled:opacity-60">
                {nl.status === 'saving' ? 'Signing up…' : 'Sign up'}
              </button>
              <p id="nl-status" role="status" className={cn('basis-full text-sm', nl.status === 'error' ? 'text-[#FFD9C7]' : 'text-[#A8D8CC]')}>
                {nl.message}
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* footer */}
      <footer className="border-t border-[#2C3A41] bg-charcoal">
        <div className={cn(inner, 'grid gap-7 px-5 pt-[52px] pb-7 sm:grid-cols-2 sm:px-10 lg:grid-cols-4')}>
          <div>
            <p className="mb-3 font-franklin text-[17px] font-bold uppercase tracking-[1.4px] text-white">{settings.name}</p>
            <p className="text-sm text-[#B7C6CC]">{settings.blurb}</p>
          </div>
          {FOOTER.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="mb-3 text-[13px] uppercase tracking-[1.4px] text-teal-soft">{col.title}</h3>
              <ul className="space-y-2">
                {col.links.map(([label, href]) => (
                  <li key={label}>
                    <Link href={href} className="text-sm text-[#CFD8DC] hover:!text-white">{label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className={cn(inner, 'flex flex-wrap justify-between gap-3.5 border-t border-[#4C5B63] px-5 pt-[18px] pb-[34px] sm:px-10')}>
          <p className="text-[13px] text-[#B7C6CC]">{settings.name}. All rights reserved.</p>
          <div className="flex flex-wrap gap-5">
            {['Privacy', 'Terms', 'Accessibility'].map((l) => (
              <a key={l} href="#top" className="text-[13px] text-[#B7C6CC] hover:!text-white">{l}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

const COLLECTIONS = [
  {
    title: 'Table & kitchen',
    text: 'Mugs, plates, jugs and serving bowls for daily use.',
    bg: '#006B68',
    icon: (
      <svg width="96" height="96" viewBox="0 0 96 96" fill="none" stroke="#82CBB2" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
        <path d="M22 34h44l-5 42H27l-5-42z" /><path d="M66 42h10a8 8 0 0 1 0 20h-8" /><path d="M30 24c4-6 10-6 14 0M48 24c4-6 10-6 14 0" stroke="#D5EAE5" />
      </svg>
    ),
  },
  {
    title: 'Linen & textiles',
    text: 'Washed linen napkins, runners and tea towels.',
    bg: '#795548',
    icon: (
      <svg width="96" height="96" viewBox="0 0 96 96" fill="none" stroke="#ECEFF1" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M26 22h44v52H26z" /><path d="M26 40h44M36 22v52" stroke="#A1887F" /><path d="M20 74h56" />
      </svg>
    ),
  },
  {
    title: 'Light & scent',
    text: 'Candles, holders and refills in three house scents.',
    bg: '#37474F',
    icon: (
      <svg width="96" height="96" viewBox="0 0 96 96" fill="none" stroke="#B2DFDB" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
        <path d="M40 70h16l4-30H36l4 30z" /><path d="M44 40V26a4 4 0 0 1 8 0v14" /><path d="M28 76h40" stroke="#ECEFF1" /><path d="M62 30c6 2 9 7 9 13" stroke="#ECEFF1" />
      </svg>
    ),
  },
];

const PROMISES = [
  {
    title: 'Packed to arrive intact',
    text: 'Moulded pulp trays and paper tape — no foam, no plastic fill.',
    bg: '#E5F3EF',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#004B49" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 7h11v9H3z" /><path d="M14 10h4l3 3v3h-7" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" />
      </svg>
    ),
  },
  {
    title: 'Two-year guarantee',
    text: 'Covers glaze faults and handles. Email a photo and we’ll replace it.',
    bg: '#EFE7E3',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#795548" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 7l8-4 8 4v6c0 5-4 7-8 8-4-1-8-3-8-8V7z" /><path d="M9 12l2.5 2.5L16 10" />
      </svg>
    ),
  },
  {
    title: 'Help from the studio',
    text: 'Questions on care, sizing or a gift? A maker answers, not a bot.',
    bg: '#E8EDEF',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#37474F" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 11a8 8 0 1 0-3 6.2V21l3-2" /><path d="M9 11h6M9 8h6" />
      </svg>
    ),
  },
];

const FOOTER: Array<{ title: string; links: Array<[string, string]> }> = [
  { title: 'Shop', links: [['Table & kitchen', '/shop'], ['Linen & textiles', '/shop'], ['Light & scent', '/shop'], ['Your bag', '/cart']] },
  { title: 'Help', links: [['Delivery & returns', '/#care'], ['Care guide', '/#care'], ['Track an order', '/orders'], ['Contact the studio', '/#care']] },
  { title: 'Studio', links: [['Our craft', '/#craft'], ['Shop the collection', '/shop'], ['Studio admin', '/admin'], ['Back to top', '/#top']] },
];
