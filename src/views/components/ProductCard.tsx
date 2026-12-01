import { Link } from 'react-router-dom';
import { discountPercent, isInStock, isOnSale, type Product } from '../../models/Product';
import { Price } from './Price';
import { ProductArt } from './ProductArt';
import { Rating } from './Rating';

export function ProductCard({ product }: { product: Product }) {
  const soldOut = !isInStock(product);
  return (
    <article className="product-card">
      <Link to={`/product/${product.id}`} className="product-card__link">
        <div className="product-card__media">
          <ProductArt categoryId={product.categoryId} tone={product.tone} label={product.name} className="product-card__art" />
          {soldOut ? (
            <span className="badge badge--muted">Sold out</span>
          ) : isOnSale(product) ? (
            <span className="badge badge--sale">−{discountPercent(product)}%</span>
          ) : null}
        </div>
        <div className="product-card__body">
          <h3 className="product-card__title">{product.name}</h3>
          <Rating value={product.rating} count={product.reviewCount} compact />
          <Price cents={product.priceCents} compareAtCents={product.compareAtPriceCents} />
        </div>
      </Link>
    </article>
  );
}

export function ProductGrid({ products }: { products: readonly Product[] }) {
  return (
    <ul className="product-grid" role="list">
      {products.map((p) => (
        <li key={p.id}>
          <ProductCard product={p} />
        </li>
      ))}
    </ul>
  );
}

export function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <ul className="product-grid" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <li key={i}>
          <div className="product-card product-card--skeleton">
            <div className="product-card__media skeleton" />
            <div className="product-card__body">
              <div className="skeleton skeleton--line" />
              <div className="skeleton skeleton--line skeleton--short" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
