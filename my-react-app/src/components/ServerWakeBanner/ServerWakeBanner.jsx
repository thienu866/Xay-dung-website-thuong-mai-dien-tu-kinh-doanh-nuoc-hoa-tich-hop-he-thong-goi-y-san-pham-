import { useEffect, useState } from "react";

export default function ServerWakeBanner({ visible, onDismiss }) {
  const [secondsLeft, setSecondsLeft] = useState(60);

  useEffect(() => {
    if (!visible) {
      setSecondsLeft(60);
      return;
    }

    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: "fixed",
        bottom: 16,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 9999,
        maxWidth: 520,
        width: "calc(100% - 32px)",
        background: "#1f2937",
        color: "#f9fafb",
        border: "1px solid rgba(255,255,255,0.16)",
        borderRadius: 10,
        padding: "12px 16px",
        boxShadow: "0 10px 25px rgba(0,0,0,0.28)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        fontSize: 14,
      }}
    >
      <div>
        <strong>Hệ thống đang khởi động (~1 phút)</strong>
        <div style={{ color: "#d1d5db", fontSize: 13, marginTop: 2 }}>
          Vui lòng đợi thêm {secondsLeft}s và hạn chế bấm liên tục để tránh lỗi.
        </div>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          style={{
            background: "transparent",
            color: "#9ca3af",
            border: "1px solid rgba(255,255,255,0.2)",
            borderRadius: 6,
            padding: "4px 10px",
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          Ẩn
        </button>
      )}
    </div>
  );
}