import { useEffect } from 'react';
import { BrowserRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import type { AppServices } from './di/container';
import { ServicesProvider } from './di/ServicesContext';
import { Footer } from './views/components/Footer';
import { Header } from './views/components/Header';
import { CartPage } from './views/pages/CartPage';
import { CatalogPage } from './views/pages/CatalogPage';
import { CheckoutPage } from './views/pages/CheckoutPage';
import { HomePage } from './views/pages/HomePage';
import { NotFoundPage } from './views/pages/NotFoundPage';
import { OrderConfirmationPage } from './views/pages/OrderConfirmationPage';
import { ProductDetailPage } from './views/pages/ProductDetailPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => window.scrollTo(0, 0), [pathname]);
  return null;
}

function Layout() {
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <ScrollToTop />
      <Header />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

export function App({ services }: { services: AppServices }) {
  return (
    <ServicesProvider services={services}>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="shop" element={<CatalogPage />} />
            <Route path="product/:productId" element={<ProductDetailPage />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="order/:orderId" element={<OrderConfirmationPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ServicesProvider>
  );
}
