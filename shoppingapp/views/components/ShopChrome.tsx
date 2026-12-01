'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useServices } from '../../di/ServicesProvider';
import { ChromeViewModel } from '../../viewmodels/ChromeViewModel';
import { useViewModel } from '../hooks/useViewModel';

const ROUTES = [
  { href: '/shop', label: 'Shop' },
  { href: '/cart', label: 'Cart' },
  { href: '/orders', label: 'Your orders' },
];

/** Announcement bar, sticky header and footer shared by every shop page. */
export function ShopChrome({ children }: { children: ReactNode }) {
  const { shop } = useServices();
  const vm = useViewModel(() => new ChromeViewModel(shop));
  const { settings } = vm.state;
  const pathname = usePathname();
  const count = vm.cartCount;
  const contact = vm.contact;

  const isCurrent = (href: string) => pathname === href || (href === '/cart' && pathname === '/checkout');

  return (
    <div className="shop-root flex min-h-full flex-1 flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
        Skip to content
      </a>
      <div className="topline">{settings.topline}</div>

      <header className="bar">
        <div className="wrap bar-in">
          <Link href="/" className="mark">
            {settings.name}
            <small>{settings.kicker}</small>
          </Link>
          <nav className="flex grow flex-wrap gap-1.5" aria-label="Main">
            {ROUTES.map((r) => (
              <Link key={r.href} href={r.href} className="navlink" aria-current={isCurrent(r.href) ? 'page' : undefined}>
                {r.label}
                {r.href === '/cart' && count > 0 && <span className="pill">{count}</span>}
              </Link>
            ))}
          </nav>
          <div className="flex flex-wrap items-center gap-2.5">
            {vm.canEdit && (
              <Link href="/admin" className="btn btn-ghost btn-sm" aria-current={pathname === '/admin' ? 'page' : undefined}>
                Studio admin
              </Link>
            )}
            <Link href="/cart" className="btn btn-accent btn-sm">
              Cart{count > 0 ? ` (${count})` : ''}
            </Link>
          </div>
        </div>
      </header>

      <main id="main" className="wrap flex-1" aria-live="polite">
        {vm.state.loadError && (
          <div className="banner banner-warn mt-5" role="alert">
            <span>The catalogue could not be loaded ({vm.state.loadError}).</span>
          </div>
        )}
        {children}
      </main>

      <footer className="foot">
        <div className="wrap">
          <div className="foot-in">
            <div>
              <h4>The studio</h4>
              <p>{settings.blurb}</p>
            </div>
            <div>
              <h4>Shop</h4>
              <p><Link href="/shop">All products</Link></p>
              <p><Link href="/cart">Your cart</Link></p>
              <p><Link href="/orders">Your orders</Link></p>
            </div>
            <div>
              <h4>Contact</h4>
              <p>
                {contact ? (
                  contact.isEmail ? <a href={`mailto:${contact.text}`}>{contact.text}</a> : contact.text
                ) : (
                  <span className="note text-[#B7C6CC]">Add a contact address in Studio admin.</span>
                )}
              </p>
            </div>
          </div>
          <div className="foot-bot">
            <span>{vm.copyright}</span>
            <span>Prices shown include any applicable taxes.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
