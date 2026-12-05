import axios from "axios";

const CHAT_API_URL =
  import.meta.env.VITE_CHAT_API_URL || "http://localhost:5000/api/chat";

export async function sendChat(message) {
  const { data } = await axios.post(
    CHAT_API_URL,
    { message },
    { headers: { "Content-Type": "application/json" }, timeout: 15000 }
  );

  // hỗ trợ cả backend trả {answer} hoặc {text}
  return data;
}
