import React, { useEffect, useState } from "react";
import axios from "axios";

const RAW_BASE = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE ||
  "http://localhost:5000"
).replace(/\/+$/, "");
const API_BASE = `${RAW_BASE}/api/orders`;

const STATUS_LABELS = {
  pending: "Chờ xác nhận",
  processing: "Đang xử lý",
  shipping: "Đang giao",
  delivered: "Đã giao",
  cancelled: "Đã hủy",
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const authHeaders = () => {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const fetchOrders = async (status = filterStatus) => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE}/admin/all`, {
        params: { status },
        headers: authHeaders(),
      });
      setOrders(res.data.orders || []);
    } catch (err) {
      alert(err.response?.data?.message || "Không tải được danh sách đơn hàng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(filterStatus);
  }, [filterStatus]);

  const handleStatusChange = async (orderId, status) => {
    try {
      const res = await axios.patch(
        `${API_BASE}/admin/${orderId}/status`,
        { status },
        { headers: authHeaders() }
      );
      const updated = res.data.order;
      setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, status: updated.status } : o)));
      if (selectedOrder?._id === orderId) {
        setSelectedOrder((prev) => ({ ...prev, status: updated.status }));
      }
    } catch (err) {
      alert(err.response?.data?.message || "Cập nhật trạng thái thất bại");
    }
  };

  const handleDelete = async (orderId) => {
    if (!window.confirm("Xóa đơn hàng này?")) return;
    try {
      await axios.delete(`${API_BASE}/admin/${orderId}`, { headers: authHeaders() });
      setOrders((prev) => prev.filter((o) => o._id !== orderId));
      if (selectedOrder?._id === orderId) setSelectedOrder(null);
    } catch (err) {
      alert(err.response?.data?.message || "Xóa đơn hàng thất bại");
    }
  };

  const formatVND = (v) => `${Number(v || 0).toLocaleString("vi-VN")} đ`;

  return (
    <div style={{ padding: 24, background: "#fff", minHeight: "100vh" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
        <h2 style={{ margin: 0 }}>Quản lý Đơn hàng</h2>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="all">Tất cả trạng thái</option>
          {Object.entries(STATUS_LABELS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <p>Đang tải...</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#f3f4f6", textAlign: "left" }}>
              <th style={{ padding: 12 }}>Mã đơn</th>
              <th style={{ padding: 12 }}>Khách hàng</th>
              <th style={{ padding: 12 }}>Số lượng</th>
              <th style={{ padding: 12 }}>Tổng tiền</th>
              <th style={{ padding: 12 }}>Trạng thái</th>
              <th style={{ padding: 12 }}>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order._id} style={{ borderBottom: "1px solid #e5e7eb" }}>
                <td style={{ padding: 12 }}>#{String(order._id).slice(-6).toUpperCase()}</td>
                <td style={{ padding: 12 }}>
                  {order.userId?.name || order.shippingAddress?.fullName || order.userId?.email || "Khách hàng"}
                </td>
                <td style={{ padding: 12 }}>{order.totalQty}</td>
                <td style={{ padding: 12 }}>{formatVND(order.totalPrice)}</td>
                <td style={{ padding: 12 }}>
                  <select
                    value={order.status || "pending"}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                  >
                    {Object.entries(STATUS_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                </td>
                <td style={{ padding: 12, display: "flex", gap: 8 }}>
                  <button onClick={() => setSelectedOrder(order)}>Chi tiết</button>
                  <button onClick={() => handleDelete(order._id)}>Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {selectedOrder && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ background: "#fff", padding: 24, borderRadius: 8, width: 500, maxWidth: "90%" }}>
            <h3>Đơn hàng #{String(selectedOrder._id).slice(-6).toUpperCase()}</h3>
            <p>Trạng thái: {STATUS_LABELS[selectedOrder.status] || selectedOrder.status}</p>
            <ul>
              {(selectedOrder.items || []).map((item, i) => (
                <li key={i}>
                  {item.name || item.productId} — SL: {item.qty} — {formatVND(item.price)}
                </li>
              ))}
            </ul>
            <p><strong>Tổng tiền: {formatVND(selectedOrder.totalPrice)}</strong></p>
            <button onClick={() => setSelectedOrder(null)}>Đóng</button>
          </div>
        </div>
      )}
    </div>
  );
}