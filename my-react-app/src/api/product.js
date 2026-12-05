import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const getProducts = async () => {
  const res = await axios.get(`${API}/api/products`);
  return res.data;
};

export const getProductById = async (id) => {
  const res = await axios.get(`${API}/api/products/${id}`);
  return res.data;
};
