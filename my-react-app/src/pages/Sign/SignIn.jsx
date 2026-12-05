import "./auth.css";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";
import { signin } from "../../api/auth";
import { useAuth } from "../../context/AuthContext";
import { useTranslation } from "react-i18next";

export default function SignIn() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { t } = useTranslation();

  const from = location.state?.from || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await signin({ email, password });
      login(data);
      navigate(from, { replace: true });
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.errors?.[0]?.msg ||
        t("auth.signin.error");

      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">{t("auth.signIn")}</h1>

<p className="auth-subtitle">
  {t("auth.signinPage.subtitle")}
</p>


        {error && (
          <p style={{ color: "crimson", marginBottom: 12 }}>{error}</p>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="auth-label">
  {t("auth.signinPage.email")}

            <input
              className="auth-input"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label className="auth-label">
  {t("auth.signinPage.password")}

            <input
              className="auth-input"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          <button className="auth-btn" disabled={loading}>
  {loading
    ? t("auth.signinPage.submitting")
    : t("auth.signIn")}
</button>


          <p className="auth-foot">
  {t("auth.signinPage.noAccount")}{" "}
  <Link to="/signup">{t("auth.signUp")}</Link>
</p>

        </form>
      </div>
    </main>
  );
}
