import { BrowserRouter, Routes, Route } from "react-router-dom";
import { StoreProvider } from "./context/StoreContext";
import { CompareProvider } from "./context/CompareContext";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import SmartCompareModal from "./components/product/SmartCompareModal";
import Home from "./pages/customer/Home";
import ProductList from "./pages/customer/ProductList";
import ProductDetail from "./pages/customer/ProductDetail";
import Cart from "./pages/customer/Cart";
import Wishlist from "./pages/customer/Wishlist";
import Checkout from "./pages/customer/Checkout";
import { OrdersPage, ProfilePage } from "./pages/customer/OrdersAndProfile";
import HelpCenter from "./pages/customer/HelpCenter";
import AuthPage from "./pages/auth/AuthPage";
import SellerDashboard from "./pages/seller/SellerDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import DeliveryDashboard from "./pages/delivery/DeliveryDashboard";

export default function App() {
  return (
    <StoreProvider>
      <CompareProvider>
        <BrowserRouter>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/products" element={<ProductList />} />
                <Route path="/product/:slug" element={<ProductDetail />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/wishlist" element={<Wishlist />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/login" element={<AuthPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/orders" element={<OrdersPage />} />
                <Route path="/seller/dashboard" element={<SellerDashboard />} />
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/delivery/dashboard" element={<DeliveryDashboard />} />
                <Route path="/help" element={<HelpCenter />} />
              </Routes>
            </main>
            <SmartCompareModal />
            <Footer />
          </div>
        </BrowserRouter>
      </CompareProvider>
    </StoreProvider>
  );
}