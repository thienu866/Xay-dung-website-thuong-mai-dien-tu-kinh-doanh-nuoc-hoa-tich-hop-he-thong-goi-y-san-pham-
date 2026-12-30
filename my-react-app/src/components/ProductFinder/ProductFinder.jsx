import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./ProductFinder.css";

const API_BASE = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE ||
  "http://localhost:5000"
).replace(/\/+$/, "");

export default function ProductFinder() {
  const navigate = useNavigate();
  const { isAuthenticated, token, setUser } = useAuth();
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState({ gender: "", occasion: "", longevity: "" });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  // Xử lý khi khách hàng click chọn 1 đáp án
  const handleSelect = (field, value) => {
    const newAnswers = { ...answers, [field]: value };
    setAnswers(newAnswers);

    setTimeout(() => {
      if (step < 3) {
        setStep(step + 1);
      } else {
        setStep(4);
        fetchResults(newAnswers);
        saveScentProfile(newAnswers); // ✅ GỌI HÀM LƯU TẠI ĐÂY
      }
    }, 400);
  };

  // Gọi API lấy kết quả
  const fetchResults = async (finalAnswers) => {
    setLoading(true);
    try {
      const query = new URLSearchParams(finalAnswers).toString();
      const res = await fetch(`${API_BASE}/api/products?${query}`);
      const data = await res.json();
      setResults(data.items || []);
    } catch (error) {
      console.error("Lỗi khi tìm kiếm:", error);
    } finally {
      setLoading(false);
    }
  };

  const saveScentProfile = async (finalAnswers) => {
    if (!isAuthenticated || !token) return; // Khách chưa đăng nhập thì bỏ qua

    try {
      const res = await fetch(`${API_BASE}/api/auth/scent-profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`, // Gửi chìa khóa xác thực
        },
        body: JSON.stringify(finalAnswers),
      });

      if (res.ok) {
        const data = await res.json();
        setUser(data.user); // Cập nhật lại thông tin user trong bộ nhớ web
        console.log("Đã cập nhật Scent Profile thành công!");
      }
    } catch (error) {
      console.error("Lỗi khi lưu sở thích:", error);
    }
  };

  const resetQuiz = () => {
    setStep(1);
    setAnswers({ gender: "", occasion: "", longevity: "" });
    setResults([]);
  };

  return (
    <div className="quiz-wrapper">
      <div className="quiz-container">
        {/* THANH TIẾN ĐỘ */}
        {step < 4 && (
          <div className="quiz-header">
            <span className="quiz-step-text">Câu hỏi {step} / 3</span>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${(step / 3) * 100}%` }}></div>
            </div>
            {step > 1 && (
              <button className="back-btn" onClick={() => setStep(step - 1)}>
                ← Quay lại
              </button>
            )}
          </div>
        )}

        {/* BƯỚC 1: GIỚI TÍNH */}
        {step === 1 && (
          <div className="quiz-step fade-in">
            <h2>Hương thơm này dành cho ai?</h2>
            <div className="options-grid">
              <button className={`option-btn ${answers.gender === "Nam" ? "selected" : ""}`} onClick={() => handleSelect("gender", "Nam")}>
                <span className="icon">🤵‍♂️</span> Phái mạnh
              </button>
              <button className={`option-btn ${answers.gender === "Nữ" ? "selected" : ""}`} onClick={() => handleSelect("gender", "Nữ")}>
                <span className="icon">💃</span> Phái đẹp
              </button>
              <button className={`option-btn ${answers.gender === "Unisex" ? "selected" : ""}`} onClick={() => handleSelect("gender", "Unisex")}>
                <span className="icon">✨</span> Unisex (Phi giới tính)
              </button>
            </div>
          </div>
        )}

        {/* BƯỚC 2: HOÀN CẢNH */}
        {step === 2 && (
          <div className="quiz-step fade-in">
            <h2>Bạn thường sử dụng nước hoa khi nào?</h2>
            <div className="options-grid">
              <button className={`option-btn ${answers.occasion === "Hẹn hò" ? "selected" : ""}`} onClick={() => handleSelect("occasion", "Hẹn hò")}>
                <span className="icon">🍷</span> Hẹn hò lãng mạn
              </button>
              <button className={`option-btn ${answers.occasion === "Công sở" ? "selected" : ""}`} onClick={() => handleSelect("occasion", "Công sở")}>
                <span className="icon">💼</span> Làm việc & Công sở
              </button>
              <button className={`option-btn ${answers.occasion === "Thể thao" ? "selected" : ""}`} onClick={() => handleSelect("occasion", "Thể thao")}>
                <span className="icon">🏋️‍♂️</span> Thể thao & Vận động
              </button>
              <button className={`option-btn ${answers.occasion === "Dạ tiệc" ? "selected" : ""}`} onClick={() => handleSelect("occasion", "Dạ tiệc")}>
                <span className="icon">🍸</span> Dạ tiệc sang trọng
              </button>
            </div>
          </div>
        )}

        {/* BƯỚC 3: LƯU HƯƠNG */}
        {step === 3 && (
          <div className="quiz-step fade-in">
            <h2>Mức độ lưu hương bạn mong muốn?</h2>
            <div className="options-grid">
              <button className={`option-btn ${answers.longevity === "3-6h" ? "selected" : ""}`} onClick={() => handleSelect("longevity", "3-6h")}>
                <span className="icon">🕒</span> 3 - 6 tiếng (Nhẹ nhàng)
              </button>
              <button className={`option-btn ${answers.longevity === "6-8h" ? "selected" : ""}`} onClick={() => handleSelect("longevity", "6-8h")}>
                <span className="icon">🕕</span> 6 - 8 tiếng (Khá tốt)
              </button>
              <button className={`option-btn ${answers.longevity === ">8h" ? "selected" : ""}`} onClick={() => handleSelect("longevity", ">8h")}>
                <span className="icon">🕛</span> Hơn 8 tiếng (Lâu phai)
              </button>
            </div>
          </div>
        )}

        {/* BƯỚC 4: KẾT QUẢ */}
        {step === 4 && (
          <div className="quiz-results fade-in">
            <h2>Kết Quả Dành Riêng Cho Bạn</h2>
            <p className="result-subtitle">Dựa trên sở thích: {answers.gender} • {answers.occasion} • {answers.longevity}</p>

            {loading ? (
              <div className="loading-spinner">Đang phân tích mùi hương...</div>
            ) : results.length > 0 ? (
              <div className="results-grid">
                {results.map((product) => (
                  <div key={product.id} className="result-card">
                    {/* Hiển thị phần trăm phù hợp từ API mới */}
                    {product.matchPercentage && (
                      <div className="match-badge">Phù hợp {product.matchPercentage}%</div>
                    )}
                    <img src={product.image} alt={product.name} />
                    <h4>{product.name}</h4>
                    <p className="price">
                      £{product.prices && Object.values(product.prices).length > 0
                        ? Number(Object.values(product.prices)[0]).toFixed(2)
                        : "0.00"}
                    </p>
                    <button
                      className="view-btn"
                      onClick={() => navigate(`/product/${product.id}`)}
                    >
                      Xem chi tiết
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-result">
                <p>Rất tiếc, hiện chưa có mùi hương nào phù hợp tuyệt đối.</p>
              </div>
            )}

            <button className="restart-btn" onClick={resetQuiz}>Làm bài Quiz khác</button>
          </div>
        )}
      </div>
    </div>
  );
}