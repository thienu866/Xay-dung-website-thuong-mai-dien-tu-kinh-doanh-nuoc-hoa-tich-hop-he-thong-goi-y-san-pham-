import { api } from "./client";

export async function checkoutOrder(token, payload) {
  const res = await api.post("/api/checkout", payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data; // { orderId }
}