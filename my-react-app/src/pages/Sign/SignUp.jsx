import "./auth.css";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { signup } from "../../api/auth";
import { useAuth } from "../../context/AuthContext";
import { useTranslation } from "react-i18next";

const COOLDOWN_MS = 1500;
const WAKE_NOTICE_MS = 4000;

export default function SignUp() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { t } = useTranslation();

  const from = location.state?.from || "/";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(false);
  const [wakingNotice, setWakingNotice] = useState(false);
  const [error, setError] = useState("");

  const inFlightRef = useRef(false);
  const wakeTimerRef = useRef(null);
  const cooldownTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (wakeTimerRef.current) clearTimeout(wakeTimerRef.current);
      if (cooldownTimerRef.current) clearTimeout(cooldownTimerRef.current);
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (inFlightRef.current || loading || cooldown) return;

    inFlightRef.current = true;
    setError("");
    setLoading(true);
    setWakingNotice(false);

    wakeTimerRef.current = setTimeout(() => {
      setWakingNotice(true);
    }, WAKE_NOTICE_MS);

    try {
      const data = await signup({ name, email, password });
      login(data);
      navigate(from, { replace: true });
    } catch (err) {
      const isTimeout = err?.code === "ECONNABORTED";
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.errors?.[0]?.msg ||
        (isTimeout
          ? "Máy chủ đang khởi động (mất khoảng 1 phút), vui lòng thử lại."
          : t("auth.signupPage.error"));

      setError(msg);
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
  };

  const isDisabled = loading || cooldown;

  return (
    <main className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">{t("auth.signUp")}</h1>

        <p className="auth-subtitle">
          {t("auth.signupPage.subtitle")}
        </p>

        {wakingNotice && (
          <p style={{ color: "#92400e", background: "#fef3c7", padding: "8px 12px", borderRadius: 6, marginBottom: 12, fontSize: 13 }}>
            Hệ thống đang khởi động (~1 phút), vui lòng đợi và không bấm liên tục.
          </p>
        )}

        {error && (
          <p style={{ color: "crimson", marginBottom: 12 }}>{error}</p>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="auth-label">
            {t("auth.signupPage.name")}
            <input
              className="auth-input"
              type="text"
              placeholder={t("auth.signupPage.namePlaceholder")}
              required
              disabled={isDisabled}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>

          <label className="auth-label">
            {t("auth.signupPage.email")}
            <input
              className="auth-input"
              type="email"
              required
              disabled={isDisabled}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label className="auth-label">
            {t("auth.signupPage.password")}
            <input
              className="auth-input"
              type="password"
              required
              disabled={isDisabled}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          <button className="auth-btn" type="submit" disabled={isDisabled}>
            {loading
              ? t("auth.signupPage.submitting")
              : cooldown
              ? "Vui lòng đợi..."
              : t("auth.signupPage.submit")}
          </button>

          <p className="auth-foot">
            {t("auth.signupPage.hasAccount")}{" "}
            <Link to="/signin" state={{ from }}>
              {t("auth.signIn")}
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}