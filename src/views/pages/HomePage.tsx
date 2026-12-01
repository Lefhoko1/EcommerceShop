import { Link } from 'react-router-dom';
import { useServices } from '../../di/ServicesContext';
import { HomeViewModel } from '../../viewmodels/HomeViewModel';
import { ProductArt } from '../components/ProductArt';
import { ProductGrid, ProductGridSkeleton } from '../components/ProductCard';
import { ErrorState } from '../components/StatusMessage';
import { useViewModel } from '../hooks/useViewModel';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const VALUE_PROPS = [
  { title: 'Made by hand', body: 'Every piece is crafted in small batches by independent makers.' },
  { title: 'Free shipping over $75', body: 'Flat $6.95 otherwise, delivered in 3–5 business days.' },
  { title: '60-day returns', body: 'Not quite right? Send it back, no questions asked.' },
];

export function HomePage() {
  const { productRepository } = useServices();
  const vm = useViewModel(() => new HomeViewModel(productRepository), [productRepository]);
  const { status, featured, newArrivals, categories, error } = vm.state;
  useDocumentTitle('Handcrafted goods for slow living');

  return (
    <>
      <section className="hero section--espresso">
        <div className="container hero__inner">
          <div className="hero__copy">
            <p className="eyebrow">The Autumn Edit</p>
            <h1>Warm things, made slowly.</h1>
            <p className="hero__lead">
              Saddle leather, speckled stoneware, small-batch roasts and amber-lit evenings. Thoughtful goods in the colours of the season.
            </p>
            <div className="hero__actions">
              <Link to="/shop" className="btn btn--light">Shop the collection</Link>
              <Link to="/shop?sort=newest" className="btn btn--ghost-light">New arrivals</Link>
            </div>
          </div>
          <div className="hero__art" aria-hidden="true">
            <div className="hero__tile hero__tile--a"><ProductArt categoryId="leather" tone="cinnamon" label="" /></div>
            <div className="hero__tile hero__tile--b"><ProductArt categoryId="coffee" tone="caramel" label="" /></div>
            <div className="hero__tile hero__tile--c"><ProductArt categoryId="candles" tone="apricot" label="" /></div>
          </div>
        </div>
      </section>

      <section className="section section--apricot" aria-labelledby="cat-heading">
        <div className="container">
          <h2 id="cat-heading" className="section__title">Shop by category</h2>
          {status === 'error' && error ? (
            <ErrorState message={error} onRetry={vm.load} />
          ) : (
            <ul className="category-grid" role="list">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link to={`/shop?category=${c.id}`} className="category-card">
                    <ProductArt categoryId={c.id} tone={c.tone} label="" className="category-card__art" />
                    <span className="category-card__name">{c.name}</span>
                    <span className="category-card__desc">{c.description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="section section--cream" aria-labelledby="featured-heading">
        <div className="container">
          <div className="section__head">
            <h2 id="featured-heading" className="section__title">Customer favourites</h2>
            <Link to="/shop" className="text-link">View all →</Link>
          </div>
          {status === 'ready' ? <ProductGrid products={featured} /> : status !== 'error' && <ProductGridSkeleton />}
        </div>
      </section>

      <section className="promo section--cinnamon">
        <div className="container promo__inner">
          <div>
            <p className="eyebrow eyebrow--light">Roasted every Monday</p>
            <h2>Our house roast, delivered fresh.</h2>
            <p>Cocoa, toffee and dried cherry. The bag we reach for every single morning.</p>
          </div>
          <Link to="/product/house-roast" className="btn btn--light">Shop the roast</Link>
        </div>
      </section>

      <section className="section section--cream" aria-labelledby="new-heading">
        <div className="container">
          <div className="section__head">
            <h2 id="new-heading" className="section__title">Just arrived</h2>
            <Link to="/shop?sort=newest" className="text-link">See what's new →</Link>
          </div>
          {status === 'ready' ? <ProductGrid products={newArrivals} /> : status !== 'error' && <ProductGridSkeleton />}
        </div>
      </section>

      <section className="section section--caramel" aria-label="Why shop with us">
        <div className="container">
          <ul className="value-props" role="list">
            {VALUE_PROPS.map((v) => (
              <li key={v.title}>
                <h3>{v.title}</h3>
                <p>{v.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
