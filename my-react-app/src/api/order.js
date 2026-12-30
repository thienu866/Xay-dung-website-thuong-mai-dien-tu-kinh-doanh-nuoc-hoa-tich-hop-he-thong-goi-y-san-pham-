import { api } from "./client";

export async function checkout(token) {
  const res = await api.post(
    "/api/orders/checkout",
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data; // { message, orderId }
}