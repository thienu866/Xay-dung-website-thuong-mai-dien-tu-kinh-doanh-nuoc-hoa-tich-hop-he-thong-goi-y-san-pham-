// src/pages/Admin/AdminProducts.jsx
import { useState, useEffect } from "react";

const API_BASE = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE ||
  "http://localhost:5000"
).replace(/\/+$/, "");

export default function AdminProducts() {
  const [products, setProducts] = useState([]);

  // Gọi API lấy danh sách sản phẩm từ DB hiển thị ra bảng
  useEffect(() => {
    fetch(`${API_BASE}/api/products`)
      .then((res) => res.json())
      .then((data) => setProducts(data.items || []))
      .catch((err) => console.error("Lỗi:", err));
  }, []);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
        <h2>Quản lý Sản phẩm</h2>
        <button style={{ background: "#27ae60", color: "#fff", padding: "10px 20px", border: "none", borderRadius: "5px", cursor: "pointer" }}>
          + Thêm sản phẩm mới
        </button>
      </div>

      <table style={{ width: "100%", background: "#fff", borderCollapse: "collapse", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
        <thead>
          <tr style={{ background: "#ecf0f1", textAlign: "left" }}>
            <th style={{ padding: "12px", borderBottom: "2px solid #ddd" }}>Hình ảnh</th>
            <th style={{ padding: "12px", borderBottom: "2px solid #ddd" }}>Tên sản phẩm</th>
            <th style={{ padding: "12px", borderBottom: "2px solid #ddd" }}>Mã (ID)</th>
            <th style={{ padding: "12px", borderBottom: "2px solid #ddd" }}>Giới tính</th>
            <th style={{ padding: "12px", borderBottom: "2px solid #ddd" }}>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id} style={{ borderBottom: "1px solid #eee" }}>
              <td style={{ padding: "12px" }}>
                <img src={p.image} alt={p.name} style={{ width: "50px", height: "50px", objectFit: "cover", borderRadius: "5px" }} />
              </td>
              <td style={{ padding: "12px", fontWeight: "bold" }}>{p.name}</td>
              <td style={{ padding: "12px", color: "#7f8c8d" }}>{p.id}</td>
              <td style={{ padding: "12px" }}>{p.gender || "Chưa cập nhật"}</td>
              <td style={{ padding: "12px" }}>
                <button style={{ background: "#2980b9", color: "white", border: "none", padding: "6px 12px", marginRight: "5px", borderRadius: "3px", cursor: "pointer" }}>Sửa</button>
                <button style={{ background: "#c0392b", color: "white", border: "none", padding: "6px 12px", borderRadius: "3px", cursor: "pointer" }}>Xóa</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}