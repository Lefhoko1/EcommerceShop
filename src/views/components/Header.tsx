import { useEffect, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useServices } from '../../di/ServicesContext';
import { HeaderViewModel } from '../../viewmodels/HeaderViewModel';
import { useViewModel } from '../hooks/useViewModel';

const NAV = [
  { to: '/shop', label: 'Shop all' },
  { to: '/shop?category=leather', label: 'Leather' },
  { to: '/shop?category=ceramics', label: 'Ceramics' },
  { to: '/shop?category=coffee', label: 'Coffee & Tea' },
  { to: '/shop?category=candles', label: 'Candles' },
];

export function Header() {
  const { cartService } = useServices();
  const vm = useViewModel(() => new HeaderViewModel(cartService), [cartService]);
  const { cartCount, searchQuery, menuOpen } = vm.state;
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => vm.closeMenu(), [location, vm]);

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    const query = vm.submitSearch();
    if (query) navigate(`/shop?q=${encodeURIComponent(query)}`);
  };

  return (
    <header className="site-header">
      <div className="announcement">Free shipping on orders over $75 · Handmade in small batches</div>
      <div className="container site-header__bar">
        <button
          type="button"
          className="icon-btn site-header__menu"
          aria-expanded={menuOpen}
          aria-controls="primary-nav"
          onClick={vm.toggleMenu}
        >
          <span className="visually-hidden">Menu</span>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>

        <Link to="/" className="logo" aria-label="Ember & Oak home">
          <svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true">
            <path d="M32 6c7 12 17 18 17 31a17 17 0 0 1-34 0c0-9 5-13 8-18 1 6 4 10 7 11-2-8-1-16 2-24z" fill="#FAC196" />
            <circle cx="32" cy="42" r="7" fill="#FFE2CC" />
          </svg>
          <span>Ember &amp; Oak</span>
        </Link>

        <nav id="primary-nav" className={`primary-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Primary">
          <ul role="list">
            {NAV.map((item) => (
              <li key={item.to}>
                <Link to={item.to} aria-current={location.pathname + location.search === item.to ? 'page' : undefined}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <form className="search" role="search" onSubmit={onSearch}>
          <label htmlFor="site-search" className="visually-hidden">
            Search products
          </label>
          <input
            id="site-search"
            type="search"
            placeholder="Search products…"
            value={searchQuery}
            onChange={(e) => vm.setSearchQuery(e.target.value)}
          />
          <button type="submit" className="search__btn" aria-label="Submit search">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" fill="none" />
              <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </form>

        <Link to="/cart" className="cart-link" aria-label={vm.cartLabel}>
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M6 8h12l-1 12H7L6 8z" stroke="currentColor" strokeWidth="2" fill="none" strokeLinejoin="round" />
            <path d="M9 8V6a3 3 0 0 1 6 0v2" stroke="currentColor" strokeWidth="2" fill="none" />
          </svg>
          {cartCount > 0 && (
            <span className="cart-link__count" aria-hidden="true">
              {cartCount}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
