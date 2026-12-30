import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import axios from "axios";
import "./ChatBox.css";
import { Link } from "react-router-dom";



export default function ChatBox() {
  const { t, i18n } = useTranslation();
  const API_BASE = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE ||
  "http://localhost:5000"
).replace(/\/+$/, "");
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false); // ✅ Trạng thái Micro
  const [msgs, setMsgs] = useState([
    {
      id: Date.now(),
      role: "assistant",
      content: t("chat.welcome"),
      isWelcome: true,
    },
  ]);
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, open]);

  useEffect(() => {
    setMsgs((prev) => {
      if (!prev.length) return prev;
      if (!prev[0]?.isWelcome) return prev;
      const next = [...prev];
      next[0] = { ...next[0], content: t("chat.welcome") };
      return next;
    });
  }, [i18n.language, t]);

  // ✅ HÀM XỬ LÝ NHẬN DIỆN GIỌNG NÓI
  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      alert("Trình duyệt của bạn không hỗ trợ nhận diện giọng nói. Vui lòng sử dụng Chrome hoặc Edge.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "vi-VN"; // Nhận diện Tiếng Việt
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript); // Tự động điền lời nói vào ô input
    };

    recognition.onerror = (event) => {
      console.error("Lỗi micro:", event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  async function onSend() {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { id: Date.now(), role: "user", content: text };
    setMsgs((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const lang = localStorage.getItem("lang") || "vi";
      const { data } = await axios.post(`${API_BASE}/api/chat`, {
  message: text,
  lang,
});

      const answer =
        data?.answer ||
        t("chat.notUnderstand") ||
        "Xin lỗi, tôi chưa tìm thấy sản phẩm nào phù hợp với yêu cầu này.";
      const products = Array.isArray(data?.products) ? data.products : [];

      setMsgs((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: answer,
          products,
        },
      ]);
    } catch (e) {
      console.log("CHAT ERROR:", e?.message);
      setMsgs((prev) => [
        ...prev,
        {
          id: Date.now() + 2,
          role: "assistant",
          content: t("chat.error") || "Có lỗi xảy ra khi kết nối với AI.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }
  function onKeyDown(e) {
    if (e.key === "Enter") onSend();
  }

  return (
    <>
      <button className="chat-fab" onClick={() => setOpen((o) => !o)} aria-label="Chat">
        {open ? "✕" : t("chat.button")}
      </button>

      {open && (
        <div className="chat-panel">
          <div className="chat-header">
            <div className="chat-title">{t("chat.title")}</div>
            <div className="chat-subtitle">{t("chat.subtitle")}</div>
          </div>

          <div className="chat-body">
            {msgs.map((m) => (
              <div key={m.id} className={`chat-bubble ${m.role === "user" ? "user" : "assistant"}`}>
                {m.content}
                {m.role === "assistant" && Array.isArray(m.products) && m.products.length > 0 && (
                    <div className="chat-products">
                      {m.products.map((p) => {
                        const displayPrice = p.prices ? Object.values(p.prices)[0] : p.price;
                        const productUrl = p.url || `/product/${p.id}`;
                        return (
                          <Link key={p._id} to={productUrl} className="chat-product-card">
                            <img src={p.image} alt={p.name} />
                            <div className="chat-product-info">
                              <div className="chat-product-name">{p.name}</div>
                              <div className="chat-product-sub">{p.subtitle}</div>
                              {displayPrice && <div className="chat-product-price">${displayPrice}</div>}
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
              </div>
            ))}
            <div ref={endRef} />
          </div>

          <div className="chat-input">
            {/* ✅ NÚT MICROPHONE */}
            <button 
              className={`mic-btn ${isListening ? "listening" : ""}`} 
              onClick={startListening}
              title="Tìm kiếm bằng giọng nói"
              disabled={loading}
            >
              {isListening ? "🎙️" : "🎤"}
            </button>

            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={isListening ? "Đang nghe..." : t("chat.placeholder")}
            />
            <button onClick={onSend} disabled={loading || !input.trim()}>
              {loading ? t("chat.loading") : t("chat.send")}
            </button>
          </div>
        </div>
      )}
    </>
  );
}