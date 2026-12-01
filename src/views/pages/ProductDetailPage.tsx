import { Link, useParams } from 'react-router-dom';
import { useServices } from '../../di/ServicesContext';
import { ProductDetailViewModel } from '../../viewmodels/ProductDetailViewModel';
import { Price } from '../components/Price';
import { ProductArt } from '../components/ProductArt';
import { ProductGrid } from '../components/ProductCard';
import { QuantityStepper } from '../components/QuantityStepper';
import { Rating } from '../components/Rating';
import { EmptyState, ErrorState, Spinner } from '../components/StatusMessage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useViewModel } from '../hooks/useViewModel';

export function ProductDetailPage() {
  const { productId = '' } = useParams();
  const { productRepository, cartService } = useServices();
  const vm = useViewModel(
    () => new ProductDetailViewModel(productRepository, cartService, productId),
    [productRepository, cartService, productId],
  );
  const { status, product, category, related, quantity, inCart, feedback, error } = vm.state;
  useDocumentTitle(product?.name);

  if (status === 'not-found') {
    return (
      <div className="section section--cream">
        <div className="container">
          <EmptyState title="Product not found" action={<Link to="/shop" className="btn btn--primary">Browse the shop</Link>}>
            It may have sold out for good or moved.
          </EmptyState>
        </div>
      </div>
    );
  }

  if (status === 'error' && error) {
    return (
      <div className="section section--cream">
        <div className="container"><ErrorState message={error} onRetry={vm.retry} /></div>
      </div>
    );
  }

  if (!product) {
    return <div className="section section--cream"><Spinner label="Loading product" /></div>;
  }

  return (
    <>
      <div className="section section--cream">
        <div className="container">
          <nav aria-label="Breadcrumb" className="breadcrumb">
            <ol>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/shop">Shop</Link></li>
              {category && <li><Link to={`/shop?category=${category.id}`}>{category.name}</Link></li>}
              <li aria-current="page">{product.name}</li>
            </ol>
          </nav>

          <div className="pdp">
            <div className="pdp__media">
              <ProductArt categoryId={product.categoryId} tone={product.tone} label={product.name} />
            </div>

            <div className="pdp__info">
              {category && <p className="eyebrow">{category.name}</p>}
              <h1 className="pdp__title">{product.name}</h1>
              <Rating value={product.rating} count={product.reviewCount} />
              <Price cents={product.priceCents} compareAtCents={product.compareAtPriceCents} size="lg" />
              <p className="pdp__desc">{product.description}</p>

              <ul className="pdp__highlights">
                {product.highlights.map((h) => <li key={h}>{h}</li>)}
              </ul>

              <p className={`stock stock--${vm.stockLevel}`}>{vm.stockLabel}</p>

              <div className="pdp__buy">
                <QuantityStepper
                  label="Quantity"
                  value={quantity}
                  canDecrement={vm.canDecrement}
                  canIncrement={vm.canIncrement}
                  onDecrement={vm.decrement}
                  onIncrement={vm.increment}
                />
                <button type="button" className="btn btn--primary btn--grow" disabled={!vm.canAddToCart} onClick={vm.addToCart}>
                  {vm.addButtonLabel}
                </button>
              </div>

              {inCart > 0 && (
                <p className="pdp__incart">
                  {inCart} in your bag · <Link to="/cart" className="text-link">View bag</Link>
                </p>
              )}

              <div className="toast-region" aria-live="polite">
                {feedback && (
                  <div className={`toast toast--${feedback.kind}`}>
                    <span>{feedback.message}</span>
                    <button type="button" className="toast__close" onClick={vm.dismissFeedback} aria-label="Dismiss">×</button>
                  </div>
                )}
              </div>

              <div className="pdp__perks section--apricot">
                <p><strong>Free shipping</strong> on orders over $75</p>
                <p><strong>60-day returns</strong> on everything</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="section section--apricot" aria-labelledby="related-heading">
          <div className="container">
            <h2 id="related-heading" className="section__title">You may also like</h2>
            <ProductGrid products={related} />
          </div>
        </section>
      )}
    </>
  );
}
