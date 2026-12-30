import axios from "axios";

const RAW_BASE =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE ||
  "http://localhost:5000";

export const API_BASE = RAW_BASE.replace(/\/+$/, "");

export const api = axios.create({
  baseURL: API_BASE,
});