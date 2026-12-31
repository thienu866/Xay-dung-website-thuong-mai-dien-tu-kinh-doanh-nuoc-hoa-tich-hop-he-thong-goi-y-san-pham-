import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { api } from "../../api/client"; // chỉnh lại đường dẫn nếu file api nằm chỗ khác
import "./ChatBox.css";
import { Link } from "react-router-dom";

const COOLDOWN_MS = 1500;
const WAKE_NOTICE_MS = 4000;

export default function ChatBox() {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [msgs, setMsgs] = useState([
    {
      id: Date.now(),
      role: "assistant",
      content: t("chat.welcome"),
      isWelcome: true,
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(false);
  const [wakingNotice, setWakingNotice] = useState(false);

  const endRef = useRef(null);
  const inFlightRef = useRef(false);
  const wakeTimerRef = useRef(null);
  const cooldownTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (wakeTimerRef.current) clearTimeout(wakeTimerRef.current);
      if (cooldownTimerRef.current) clearTimeout(cooldownTimerRef.current);
    };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, open, wakingNotice]);

  useEffect(() => {
    setMsgs((prev) => {
      if (!prev.length) return prev;
      if (!prev[0]?.isWelcome) return prev;
      const next = [...prev];
      next[0] = { ...next[0], content: t("chat.welcome") };
      return next;
    });
  }, [i18n.language, t]);

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Trình duyệt của bạn không hỗ trợ nhận diện giọng nói. Vui lòng sử dụng Chrome hoặc Edge.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "vi-VN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
    };
    recognition.onerror = (event) => {
      console.error("Lỗi micro:", event.error);
      setIsListening(false);
    };
    recognition.onend = () => setIsListening(false);

    recognition.start();
  };

  async function onSend() {
    const text = input.trim();
    if (!text || inFlightRef.current || loading || cooldown) return;

    inFlightRef.current = true;
    const userMsg = { id: Date.now(), role: "user", content: text };
    setMsgs((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    setWakingNotice(false);

    wakeTimerRef.current = setTimeout(() => {
      setWakingNotice(true);
    }, WAKE_NOTICE_MS);

    try {
      const lang = localStorage.getItem("lang") || "vi";
      const { data } = await api.post("/api/chat", {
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
      const isTimeout = e?.code === "ECONNABORTED";
      setMsgs((prev) => [
        ...prev,
        {
          id: Date.now() + 2,
          role: "assistant",
          content: isTimeout
            ? "Máy chủ đang khởi động (mất khoảng 1 phút), vui lòng gửi lại câu hỏi sau ít giây."
            : t("chat.error") || "Có lỗi xảy ra khi kết nối với AI.",
        },
      ]);
    } finally {
      if (wakeTimerRef.current) {
        clearTimeout(wakeTimerRef.current);
        wakeTimerRef.current = null;
      }
      setWakingNotice(false);
      setLoading(false);
      inFlightRef.current = false;

      setCooldown(true);
      cooldownTimerRef.current = setTimeout(() => {
        setCooldown(false);
      }, COOLDOWN_MS);
    }
  }

  function onKeyDown(e) {
    if (e.key === "Enter") onSend();
  }

  const isBusy = loading || cooldown;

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

            {wakingNotice && (
              <div className="chat-bubble assistant" style={{ fontSize: 13, opacity: 0.9 }}>
                Hệ thống đang khởi động (~1 phút), vui lòng đợi và không gửi tin nhắn liên tục.
              </div>
            )}

            <div ref={endRef} />
          </div>

          <div className="chat-input">
            <button
              className={`mic-btn ${isListening ? "listening" : ""}`}
              onClick={startListening}
              title="Tìm kiếm bằng giọng nói"
              disabled={isBusy}
            >
              {isListening ? "🎙️" : "🎤"}
            </button>

            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              disabled={isBusy}
              placeholder={isListening ? "Đang nghe..." : t("chat.placeholder")}
            />
            <button onClick={onSend} disabled={isBusy || !input.trim()}>
              {loading ? t("chat.loading") : cooldown ? "Đợi..." : t("chat.send")}
            </button>
          </div>
        </div>
      )}
    </>
  );
}