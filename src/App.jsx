import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { DemoNotice, Footer, Header, Toast } from "./components/Storefront.jsx";
import {
  AccountPage, AdminPage, AuthPage, CartPage, CheckoutPage, ForgotPasswordPage, HomePage, InfoPage,
  NotFound, ProductPage, ResetPasswordPage, ShopPage, WishlistPage
} from "./pages.jsx";

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, behavior: "smooth" });
    else window.requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" }));
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return <>
    <ScrollToTop />
    <Header />
    <DemoNotice />
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/shop" element={<ShopPage />} />
      <Route path="/product/:id" element={<ProductPage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="/wishlist" element={<WishlistPage />} />
      <Route path="/account" element={<AccountPage />} />
      <Route path="/login" element={<AuthPage />} />
      <Route path="/register" element={<AuthPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="/shipping" element={<InfoPage title="Shipping & delivery." text="A little something lovely, on its way to you." />} />
      <Route path="/returns" element={<InfoPage title="Returns & exchanges." text="We want you to feel wonderful about every Mahirash fragrance." />} />
      <Route path="/privacy" element={<InfoPage title="Privacy, thoughtfully." text="Your trust matters as much as your favorite scent." />} />
      <Route path="/terms" element={<InfoPage title="The fine print." text="A few details that make shopping with Mahirash simple." />} />
      <Route path="/faq" element={<InfoPage title="A few helpful answers." text="Need a hand choosing your next signature fragrance?" />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
    <Footer />
    <Toast />
  </>;
}
