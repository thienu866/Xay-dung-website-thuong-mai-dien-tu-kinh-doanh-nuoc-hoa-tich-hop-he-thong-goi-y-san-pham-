import axios from "axios";

const API_BASE = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE ||
  "http://localhost:5000"
).replace(/\/+$/, "");

export async function getCart(token) {
  const res = await axios.get(`${API_BASE}/api/cart`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data; // { items }
}

export async function saveCart(token, items) {
  const res = await axios.put(
    `${API_BASE}/api/cart`,
    { items },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data; // { items }
}