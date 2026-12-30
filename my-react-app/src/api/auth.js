import axios from "axios";

const API_BASE = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE ||
  "http://localhost:5000"
).replace(/\/+$/, "");

export async function signup({ name, email, password }) {
  const res = await axios.post(`${API_BASE}/api/auth/signup`, { name, email, password });
  return res.data; // { token, user }
}

export async function signin({ email, password }) {
  const res = await axios.post(`${API_BASE}/api/auth/signin`, { email, password });
  return res.data; // { token, user }
}

export async function getMe(token) {
  const res = await axios.get(`${API_BASE}/api/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data; // { user }
}