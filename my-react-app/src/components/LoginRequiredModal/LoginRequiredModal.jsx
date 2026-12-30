import "./LoginRequiredModal.css";
import { useNavigate } from "react-router-dom";

export default function LoginRequiredModal({ open, onClose, from = "/" }) {
  const navigate = useNavigate();

  if (!open) return null;

  const goAuth = () => {
    // Bạn có thể chuyển thẳng signin hoặc mở lựa chọn signin/signup
    navigate("/signin", { state: { from } });
    onClose?.();
  };

  return (
    <div className="lr-backdrop" onClick={onClose}>
      <div className="lr-modal" onClick={(e) => e.stopPropagation()}>
        <button className="lr-close" onClick={onClose} aria-label="Close">
          ✕
        </button>

        <div className="lr-top">
          <div className="lr-pin">📍</div>
          <div className="lr-country">Vietnam</div>
        </div>

        <p className="lr-text">
          Vui lòng đăng nhập/ đăng ký để tiếp tục 
          <br />
          Please sign in / sign up to continue.
        </p>

        {/* Bấm vào chữ Harrods để chuyển login */}
        <button className="lr-brand" onClick={goAuth} type="button">
          ThanhThien
        </button>

        <button className="lr-link" onClick={goAuth} type="button">
          Sign in / Sign up
        </button>
      </div>
    </div>
  );
}
