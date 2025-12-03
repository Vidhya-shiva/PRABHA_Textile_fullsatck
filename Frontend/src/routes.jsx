import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Products from "./components/products/Products";
import ProductDetails from "./components/products/ProductDetails";
import NotPageFound from "./components/minions/NotPageFound";
import AdminPage from "./admin/AdminPage";
import Collections from "./pages/Collection";
import PrabhaHotCol from "./pages/PrabhaHotCol";
import Below499 from "./pages/Below499";
import Offers from "./pages/Offers";
import NewArrivalsPage from "./pages/NewArrivals";
import Login from "./Auth/Login";
import SignUp from "./Auth/SignUp";
import ForgotPassword from "./Auth/ForgotPassword";
import Account from "./Auth/Account";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/Checkoutpage.jsx";
import PrivacyPolicy from "./components/policies/Privacypolicy";
import ShipppingReturnPolicy from "./components/policies/ShippingReturnPolicy"
import TermsOfService from "./components/policies/termsofservice";
import PriceRangePage from "./components/others/PriceRangePage";

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const isLoggedIn = localStorage.getItem("user") !== null;
  return isLoggedIn ? children : <Navigate to="/login" />;
};

const RoutesList = () => (
  <Routes>
    <Route path="*" element={<NotPageFound />} />

    {/* Public Routes */}
    <Route path="/" element={<Home />} />
    <Route path="/collection" element={<Collections />} />
    <Route path="/collection/:collection" element={<Products />} />
    <Route path="/prabhaHotCollection" element={<PrabhaHotCol />} />
    <Route path="/newarrivals" element={<NewArrivalsPage />} />
    
    {/* ✅ PRICE RANGE ROUTES */}
    <Route path="/below499" element={<Below499 />} />
    <Route path="/price-range/:range" element={<PriceRangePage />} />  // ✅ CORRECT!
    
    <Route path="/offers" element={<Offers />} />
    <Route path="/cart" element={<CartPage />} />
    <Route path="/checkout" element={<CheckoutPage />} />

    {/* Auth Routes */}
    <Route 
      path="/login" 
      element={
        localStorage.getItem("currentUser") ? 
        <Navigate to="/account" /> : 
        <Login />
      } 
    />
    <Route 
      path="/signup" 
      element={
        localStorage.getItem("currentUser") ? 
        <Navigate to="/account" /> : 
        <SignUp />
      } 
    />
    <Route path="/forgot-password" element={<ForgotPassword />} />

    {/* Protected Routes */}
    <Route 
      path="/account" 
      element={
        <ProtectedRoute>
          <Account />
        </ProtectedRoute>
      } 
    />

    {/* Product Details */}
    <Route path="/product/:id" element={<ProductDetails />} />

    {/* Admin Dashboard (Single Entry Point) */}
    <Route path="/adminpage" element={<AdminPage />} />

    {/* Policy */}
    <Route path="/privacypolicy" element={<PrivacyPolicy />} />
    <Route path="/termsofservice" element={<TermsOfService />} />
    <Route path="/shippingreturnpolicy" element={<ShipppingReturnPolicy />} />

  </Routes>
);

export default RoutesList;