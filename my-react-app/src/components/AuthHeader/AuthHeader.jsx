import "./AuthHeader.css";
import { Link, useNavigate } from "react-router-dom";

export default function AuthHeader({ brand = "Thanh Thiên" }) {
  const navigate = useNavigate();

  return (
    <header className="auth-header">
      {/* Top row: centered brand (click -> home) */}
      <div className="auth-top">
        <div className="auth-top-spacer" />
        <Link className="auth-logo" to="/" aria-label="Go to homepage">
          {brand}
        </Link>
        <div className="auth-top-spacer" />
      </div>

      <div className="auth-divider" />

      {/* Bottom row: compact back */}
      <div className="auth-bottom">
        <button className="auth-back" type="button" onClick={() => navigate(-1)}>
          <span className="auth-back-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path
                d="M15 18l-6-6 6-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="auth-back-text">BACK</span>
        </button>
      </div>


    </header>
  );
}
