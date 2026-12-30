import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext"; // Sửa lại đường dẫn nếu cần

const API_BASE = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE ||
  "http://localhost:5000"
).replace(/\/+$/, "");

export default function Recommendation() {
  const { user } = useAuth();
  const [recommendedItems, setRecommendedItems] = useState([]);

  // State điều khiển nút đóng (nút "X")
  const [isVisible, setIsVisible] = useState(true);

  // Tự động gọi API lấy sản phẩm dựa trên sở thích
  useEffect(() => {
    if (user?.scentProfile?.gender) {
      const { gender, occasion, longevity } = user.scentProfile;
      const query = new URLSearchParams({ gender, occasion, longevity }).toString();

      fetch(`${API_BASE}/api/products?${query}`)
        .then((res) => res.json())
        .then((data) => {
          setRecommendedItems(data.items || []);
        })
        .catch((err) => console.error("Lỗi tải gợi ý:", err));
    }
  }, [user]);

  // Nếu người dùng ẩn khối này đi, hoặc không có user, hoặc không có item nào thì không render
  if (!isVisible || !user?.scentProfile?.gender || recommendedItems.length === 0) {
    return null;
  }

  return (
    <section style={{ padding: "60px 20px", background: "#fdfbf7", position: "relative" }}>
      {/* 🔴 NÚT TẮT NẰM Ở ĐÂY */}
      <button
        onClick={() => setIsVisible(false)}
        title="Đóng phần gợi ý"
        style={{
          position: "absolute",
          top: "15px",
          right: "20px",
          background: "transparent",
          border: "none",
          fontSize: "24px",
          color: "#888",
          cursor: "pointer",
          transition: "transform 0.2s ease, color 0.2s ease",
          zIndex: 10,
        }}
        onMouseEnter={(e) => {
          e.target.style.color = "#333";
          e.target.style.transform = "scale(1.1)";
        }}
        onMouseLeave={(e) => {
          e.target.style.color = "#888";
          e.target.style.transform = "scale(1)";
        }}
      >
        ✕
      </button>

      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <h2 style={{ textAlign: "center", color: "#2c3e50", textTransform: "uppercase", letterSpacing: "2px" }}>
          Mùi hương dành riêng cho {user.name}
        </h2>
        <p style={{ textAlign: "center", color: "#7f8c8d", marginBottom: "40px" }}>
          Dựa trên sở thích: {user.scentProfile.gender} • {user.scentProfile.occasion} • {user.scentProfile.longevity}
        </p>

        <div style={{ display: "flex", gap: "20px", overflowX: "auto", paddingBottom: "20px" }}>
          {recommendedItems.slice(0, 4).map((item) => (
            <div
              key={item.id}
              style={{
                minWidth: "260px",
                border: "1px solid #eee",
                padding: "20px",
                background: "#fff",
                borderRadius: "8px",
                position: "relative",
                flex: "0 0 auto",
              }}
            >
              {item.matchPercentage && (
                <span
                  style={{
                    position: "absolute",
                    top: "15px",
                    right: "15px",
                    background: "#27ae60",
                    color: "#fff",
                    padding: "4px 10px",
                    borderRadius: "20px",
                    fontSize: "12px",
                    fontWeight: "bold",
                  }}
                >
                  Phù hợp {item.matchPercentage}%
                </span>
              )}
              <img
                src={item.image}
                alt={item.name}
                style={{ width: "100%", height: "250px", objectFit: "cover", marginBottom: "15px" }}
              />
              <h4 style={{ margin: "10px 0", fontSize: "16px", color: "#333" }}>{item.name}</h4>

              <p style={{ color: "#d89851", fontWeight: "bold", fontSize: "18px" }}>
                £{item.prices && Object.values(item.prices).length > 0 ? Number(Object.values(item.prices)[0]).toFixed(2) : "0.00"}
              </p>

              <Link
                to={`/product/${item.id}`}
                style={{
                  display: "block",
                  textAlign: "center",
                  padding: "12px",
                  background: "#2c3e50",
                  color: "#fff",
                  textDecoration: "none",
                  borderRadius: "4px",
                  marginTop: "15px",
                  fontWeight: "bold",
                }}
              >
                Xem chi tiết
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}