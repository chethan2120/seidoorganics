import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { AdminLogin } from "./admin/AdminLogin";
import { AdminReset } from "./admin/AdminReset";
import { AdminShell } from "./admin/AdminShell";
import { Collections } from "./admin/Collections";
import { Analytics, Invoices, Notifications, Payments, Refunds, Returns, Sales } from "./admin/DeskPages";
import { Dashboard } from "./admin/Dashboard";
import { Enquiries } from "./admin/Enquiries";
import { Inventory } from "./admin/Inventory";
import { OrderDetail, Orders } from "./admin/Orders";
import { ProductForm, Products } from "./admin/Products";
import { Settings } from "./admin/Settings";
import { AccountProvider } from "./context/AccountContext";
import { CatalogueProvider } from "./context/CatalogueContext";
import { CartProvider } from "./context/CartContext";
import { SettingsProvider } from "./context/SettingsContext";
import { WishlistProvider } from "./context/WishlistContext";
import { CartDrawer } from "./components/CartDrawer";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { WhatsAppButton } from "./components/WhatsAppButton";
import { About } from "./pages/About";
import { BulkOrder } from "./pages/BulkOrder";
import { Account } from "./pages/Account";
import { Article } from "./pages/Article";
import { Cart } from "./pages/Cart";
import { Checkout } from "./pages/Checkout";
import { Contact } from "./pages/Contact";
import { Credits } from "./pages/Credits";
import { Home } from "./pages/Home";
import { Journal } from "./pages/Journal";
import { Legal } from "./pages/Legal";
import { NotFound } from "./pages/NotFound";
import { Philosophy } from "./pages/Philosophy";
import { Product } from "./pages/Product";
import { Search } from "./pages/Search";
import { Shop } from "./pages/Shop";
import { Wishlist } from "./pages/Wishlist";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function Shell() {
  const { pathname } = useLocation();
  const desk = pathname.startsWith("/admin") && pathname !== "/admin/login" && pathname !== "/admin/reset";
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      {desk ? null : <Header />}
      {desk ? null : <CartDrawer />}
      {desk ? null : <WhatsAppButton />}
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/shop/:category" element={<Shop />} />
          <Route path="/product/:slug" element={<Product />} />
          <Route path="/about" element={<About />} />
          <Route path="/philosophy" element={<Philosophy />} />
          <Route path="/journal" element={<Journal />} />
          <Route path="/journal/:slug" element={<Article />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/bulk" element={<BulkOrder />} />
          <Route path="/account" element={<Account />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/reset" element={<AdminReset />} />
          <Route path="/admin" element={<AdminShell />}>
            <Route index element={<Dashboard />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="sales" element={<Sales />} />
            <Route path="payments" element={<Payments />} />
            <Route path="refunds" element={<Refunds />} />
            <Route path="invoices" element={<Invoices />} />
            <Route path="returns" element={<Returns />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="products" element={<Products />} />
            <Route path="collections" element={<Collections />} />
            <Route path="products/new" element={<ProductForm />} />
            <Route path="products/:id" element={<ProductForm />} />
            <Route path="inventory" element={<Inventory />} />
            <Route path="orders" element={<Orders />} />
            <Route path="orders/:id" element={<OrderDetail />} />
            <Route path="enquiries" element={<Enquiries kind="contact" />} />
            <Route path="bulk" element={<Enquiries kind="bulk" />} />
            <Route path="settings" element={<Settings />} />
          </Route>
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/search" element={<Search />} />
          <Route path="/privacy" element={<Legal page="privacy" />} />
          <Route path="/terms" element={<Legal page="terms" />} />
          <Route path="/shipping" element={<Legal page="shipping" />} />
          <Route path="/credits" element={<Credits />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {desk ? null : <Footer />}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "") || "/"}>
      <SettingsProvider>
      <CatalogueProvider>
      <CartProvider>
        <WishlistProvider>
          <AccountProvider>
            <ScrollToTop />
            <Shell />
          </AccountProvider>
        </WishlistProvider>
      </CartProvider>
      </CatalogueProvider>
      </SettingsProvider>
    </BrowserRouter>
  );
}
