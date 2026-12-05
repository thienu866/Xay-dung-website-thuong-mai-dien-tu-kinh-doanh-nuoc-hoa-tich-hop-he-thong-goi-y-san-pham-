import "./auth.css";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";
import { signup } from "../../api/auth";
import { useAuth } from "../../context/AuthContext";
import { useTranslation } from "react-i18next";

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
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await signup({ name, email, password });
      login(data);
      navigate(from, { replace: true });
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.errors?.[0]?.msg ||
        t("auth.signupPage.error");

      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">{t("auth.signUp")}</h1>

        <p className="auth-subtitle">
          {t("auth.signupPage.subtitle")}
        </p>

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
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          <button className="auth-btn" type="submit" disabled={loading}>
            {loading
              ? t("auth.signupPage.submitting")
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
