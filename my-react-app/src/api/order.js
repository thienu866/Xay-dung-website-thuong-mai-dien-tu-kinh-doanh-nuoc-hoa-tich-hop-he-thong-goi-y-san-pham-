import axios from "axios";
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

export async function checkout(token) {
  const res = await axios.post(
    `${API_BASE}/api/orders/checkout`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data; // { message, orderId }
}
