import React, { useEffect } from 'react';
import { HashRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { LanguageProvider } from './contexts/LanguageContext';
import { StoreProvider } from './contexts/StoreContext';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { CartDrawer } from './components/layout/CartDrawer';
import { LocationModal } from './components/layout/LocationModal';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { ToastContainer } from './components/ui/ToastContainer';

import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { LoginPage } from './pages/LoginPage';
import { AccountPage } from './pages/AccountPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboard } from './pages/AdminDashboard';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
};

const StorefrontLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex min-h-screen flex-col bg-cream-100">
    <Header />
    <main className="flex-1">{children}</main>
    <Footer />
    <CartDrawer />
    <LocationModal />
    <MobileBottomNav />
  </div>
);

export const App: React.FC = () => {
  return (
    <LanguageProvider>
      <StoreProvider>
        <AuthProvider>
          <CartProvider>
            <HashRouter>
              <ScrollToTop />
              <Routes>
                {/* Admin Portal (standalone full-screen layout) */}
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/admin/*" element={<AdminDashboard />} />

                {/* Customer Storefront */}
                <Route
                  path="/"
                  element={
                    <StorefrontLayout>
                      <HomePage />
                    </StorefrontLayout>
                  }
                />
                <Route
                  path="/shop"
                  element={
                    <StorefrontLayout>
                      <ShopPage />
                    </StorefrontLayout>
                  }
                />
                <Route
                  path="/category/:slug"
                  element={
                    <StorefrontLayout>
                      <ShopPage />
                    </StorefrontLayout>
                  }
                />
                <Route
                  path="/product/:id"
                  element={
                    <StorefrontLayout>
                      <ProductDetailPage />
                    </StorefrontLayout>
                  }
                />
                <Route
                  path="/cart"
                  element={
                    <StorefrontLayout>
                      <CartPage />
                    </StorefrontLayout>
                  }
                />
                <Route
                  path="/checkout"
                  element={
                    <StorefrontLayout>
                      <CheckoutPage />
                    </StorefrontLayout>
                  }
                />
                <Route
                  path="/order-confirmation/:orderId"
                  element={
                    <StorefrontLayout>
                      <OrderConfirmationPage />
                    </StorefrontLayout>
                  }
                />
                <Route
                  path="/track"
                  element={
                    <StorefrontLayout>
                      <OrderTrackingPage />
                    </StorefrontLayout>
                  }
                />
                <Route
                  path="/orders/:orderId"
                  element={
                    <StorefrontLayout>
                      <OrderTrackingPage />
                    </StorefrontLayout>
                  }
                />
                <Route
                  path="/login"
                  element={
                    <StorefrontLayout>
                      <LoginPage initialMode="login" />
                    </StorefrontLayout>
                  }
                />
                <Route
                  path="/register"
                  element={
                    <StorefrontLayout>
                      <LoginPage initialMode="register" />
                    </StorefrontLayout>
                  }
                />
                <Route
                  path="/account"
                  element={
                    <StorefrontLayout>
                      <AccountPage />
                    </StorefrontLayout>
                  }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              <ToastContainer />
            </HashRouter>
          </CartProvider>
        </AuthProvider>
      </StoreProvider>
    </LanguageProvider>
  );
};

export default App;
