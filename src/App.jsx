import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { StoreProvider } from "@/lib/store";
import { Toaster } from "sonner";
import ScrollToTop from "@/components/common/ScrollToTop";
import WhatsAppFloat from "@/components/common/WhatsAppFloat";

// Layout & Storefront Pages
import Layout from "@/pages/Layout";
import HomePage from "@/pages/HomePage";
import ShopPage from "@/pages/ShopPage";
import ProductDetailPage from "@/pages/ProductDetailPage";
import CartPage from "@/pages/CartPage";
import CheckoutPage from "@/pages/CheckoutPage";
import WishlistPage from "@/pages/WishlistPage";
import OrderSuccessPage from "@/pages/OrderSuccessPage";
import NotFoundPage from "@/pages/NotFoundPage";
import OfferPage from "@/pages/OfferPage";
import ProfilePage from "@/pages/ProfilePage";
import TrackOrderPage from "@/pages/TrackOrderPage";
import ExchangePage from "@/pages/ExchangePage";
import ContactPage from "@/pages/ContactPage";
import {
  PrivacyPolicyPage,
  TermsConditionsPage,
  ReplacementPolicyPage,
  ShippingPolicyPage,
} from "@/pages/PolicyPage";

// Direct section components for individual routes
import Category from "@/components/home/Category";
import Arrivals from "@/components/home/Arrivals";
import Inspiration from "@/components/home/Inspiration";
import Touch from "@/components/home/Touch";

export function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          {/* Public E-Commerce Storefront Routes */}
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />

            {/* Individual section paths */}
            <Route path="categories" element={<Category />} />
            <Route path="arrivals" element={<Arrivals />} />
            <Route path="inspiration" element={<Inspiration />} />
            <Route path="touch" element={<Touch />} />

            {/* Main store pages */}
            <Route path="shop" element={<ShopPage />} />
            <Route path="offers" element={<OfferPage />} />
            <Route path="product/:id" element={<ProductDetailPage />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="wishlist" element={<WishlistPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="account" element={<ProfilePage />} />
            <Route path="track-order" element={<TrackOrderPage />} />
            <Route path="exchange" element={<ExchangePage />} />
            <Route path="exchange/:exchangeId" element={<ExchangePage />} />
            <Route path="order-success" element={<OrderSuccessPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="terms-and-conditions" element={<TermsConditionsPage />} />
            <Route path="replacement-policy" element={<ReplacementPolicyPage />} />
            <Route path="shipping-policy" element={<ShippingPolicyPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
        <ScrollToTop />
        <WhatsAppFloat />
      </BrowserRouter>
      <Toaster position="top-right" richColors />
    </StoreProvider>
  );
}

export default App;
