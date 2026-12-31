import { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";

import { api } from "./api/client"; // chỉnh lại đường dẫn nếu file api nằm ở chỗ khác
import ServerWakeBanner from "./components/ServerWakeBanner/ServerWakeBanner";

import MainLayout from "./layouts/MainLayout";
import FashionLayout from "./layouts/FashionLayout";
import AuthLayout from "./layouts/AuthLayout";
import ProfileLayout from "./layouts/ProfileLayout";
import CheckoutLayout from "./layouts/CheckoutLayout";

import Home from "./pages/Home";
import Fashion from "./pages/Fashion/Fashion";
import SignIn from "./pages/Sign/SignIn";
import SignUp from "./pages/Sign/SignUp";
import Profile from "./pages/Profile/Profile";
import ProductDetail from "./pages/ProductDetail/ProductDetail";
import Cart from "./pages/Cart/Cart";
import Checkout from "./pages/Checkout/Checkout";
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute";
import SearchPage from "./pages/SearchPage/SearchPage";
import ProductFinder from "./components/ProductFinder/ProductFinder";
import AdminLayout from "./layouts/AdminLayout/AdminLayout";
import AdminProducts from "./pages/Admin/AdminProducts";
import AdminOrders from "./pages/Admin/AdminOrders";

export default function App() {
  const [waking, setWaking] = useState(false);

  useEffect(() => {
    const onWake = (e) => setWaking(Boolean(e.detail?.waking));
    window.addEventListener("app:server-waking", onWake);

    // Đánh thức server Render ngay khi mở web (không chặn UI)
    api.get("/health").catch(() => {});

    return () => {
      window.removeEventListener("app:server-waking", onWake);
    };
  }, []);

  return (
    <>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/product/:slug" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/finder" element={<ProductFinder />} />
        </Route>

        <Route element={<CheckoutLayout />}>
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route element={<ProfileLayout />}>
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route element={<AuthLayout />}>
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
        </Route>

        <Route
          path="/fashion"
          element={
            <FashionLayout>
              <Fashion />
            </FashionLayout>
          }
        />

        {/* ✅ TUYẾN ĐƯỜNG DÀNH RIÊNG CHO QUẢN TRỊ VIÊN (ADMIN) */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminProducts />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="products" element={<AdminProducts />} />
        </Route>
      </Routes>

      <ServerWakeBanner visible={waking} onDismiss={() => setWaking(false)} />
    </>
  );
}