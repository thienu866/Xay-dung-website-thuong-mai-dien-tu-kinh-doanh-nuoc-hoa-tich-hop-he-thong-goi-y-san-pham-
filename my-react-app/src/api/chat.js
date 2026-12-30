import axios from "axios";

const API_BASE = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE ||
  "http://localhost:5000"
).replace(/\/+$/, "");

const CHAT_API_URL = (
  import.meta.env.VITE_CHAT_API_URL || `${API_BASE}/api/chat`
).replace(/\/+$/, "");

export async function sendChat(message) {
  const { data } = await axios.post(
    CHAT_API_URL,
    { message },
    { headers: { "Content-Type": "application/json" }, timeout: 15000 }
  );

  // hỗ trợ cả backend trả {answer} hoặc {text}
  return data;
}