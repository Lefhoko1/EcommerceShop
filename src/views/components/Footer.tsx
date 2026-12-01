import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__grid">
        <div>
          <p className="logo logo--footer">Ember &amp; Oak</p>
          <p className="site-footer__tagline">Warm, handcrafted goods for slow living. Made in small batches by independent makers.</p>
        </div>
        <nav aria-label="Shop">
          <h2 className="site-footer__heading">Shop</h2>
          <ul role="list">
            <li><Link to="/shop?category=leather">Leather goods</Link></li>
            <li><Link to="/shop?category=ceramics">Ceramics</Link></li>
            <li><Link to="/shop?category=coffee">Coffee &amp; tea</Link></li>
            <li><Link to="/shop?category=textiles">Home textiles</Link></li>
            <li><Link to="/shop?category=candles">Candles &amp; scent</Link></li>
          </ul>
        </nav>
        <nav aria-label="Help">
          <h2 className="site-footer__heading">Help</h2>
          <ul role="list">
            <li><Link to="/cart">Your bag</Link></li>
            <li><Link to="/shop">Shipping &amp; returns</Link></li>
            <li><Link to="/shop">Care guides</Link></li>
          </ul>
        </nav>
      </div>
      <div className="container site-footer__legal">
        <p>© {new Date().getFullYear()} Ember &amp; Oak. Demo storefront — no real payments are taken.</p>
      </div>
    </footer>
  );
}
