import axios from "axios";

// ✅ Vite dùng import.meta.env
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export async function checkoutOrder(token, payload) {
  const res = await axios.post(`${API_URL}/checkout`, payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data; // { orderId }
}
