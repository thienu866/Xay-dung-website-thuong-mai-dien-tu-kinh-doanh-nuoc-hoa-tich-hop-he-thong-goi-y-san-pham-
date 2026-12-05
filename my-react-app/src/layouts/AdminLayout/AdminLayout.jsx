// src/layouts/AdminLayout.jsx
import { Link, Outlet, useNavigate } from "react-router-dom";
import "./AdminLayout.css";

export default function AdminLayout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    // Tạm thời là nút đăng xuất quay về trang chủ
    navigate("/");
  };

  return (
    <div className="admin-container">
      {/* Cột Sidebar bên trái */}
      <aside className="admin-sidebar">
        <div className="admin-logo">
          <h2>Thanh Thiên</h2>
          <p>Admin Panel</p>
        </div>
        <nav className="admin-nav">
          <Link to="/admin/products" className="admin-link">📦 Quản lý Sản phẩm</Link>
          <Link to="/admin/orders" className="admin-link">🛒 Quản lý Đơn hàng</Link>
          <Link to="/" className="admin-link return-home">🏠 Về Trang Web</Link>
        </nav>
        <button onClick={handleLogout} className="admin-logout-btn">Đăng xuất</button>
      </aside>

      {/* Cột Nội dung bên phải */}
      <main className="admin-main-content">
        <header className="admin-header">
          <h3>Xin chào, Quản trị viên!</h3>
        </header>
        <div className="admin-body">
          {/* Nơi hiển thị các trang con (Sản phẩm, Đơn hàng...) */}
          <Outlet /> 
        </div>
      </main>
    </div>
  );
}