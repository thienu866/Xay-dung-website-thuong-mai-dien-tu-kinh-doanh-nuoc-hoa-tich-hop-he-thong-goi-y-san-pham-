import "./Header.css";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useTranslation } from "react-i18next";
import { useEffect, useRef, useState } from "react";

export default function Header() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const { totalQty, items } = useCart();
  const { t, i18n } = useTranslation();

  const cartCount =
    typeof totalQty === "number"
      ? totalQty
      : (items || []).reduce((sum, it) => sum + (Number(it.qty) || 1), 0);

  const handleLogout = () => {
    logout();
    navigate("/signin", { replace: true });
  };

  const currentLang = i18n.language?.startsWith("vi") ? "vi" : "en";
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef(null);
  const langLabel = currentLang === "vi" ? "VI" : "English";

  const changeLang = (code) => {
    i18n.changeLanguage(code);
    setLangOpen(false);
  };

  useEffect(() => {
    const onDown = (e) => {
      if (e.key === "Escape") setLangOpen(false);
    };
    const onClickOutside = (e) => {
      if (!langRef.current) return;
      if (!langRef.current.contains(e.target)) setLangOpen(false);
    };

    document.addEventListener("keydown", onDown);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      document.removeEventListener("keydown", onDown);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  return (
    <header className="site-header">
      <div className="header-inner">
        <nav className="nav-left" aria-label="Primary">
          <a className="nav-link" href="#fragrances">{t("nav.fragrances")}</a>
          <a className="nav-link" href="#happy-holidays">{t("nav.happyHolidays")}</a>
          <a className="nav-link" href="#gaultieruniverse">{t("nav.fragranceUniverse")}</a>
          <span className="nav-sep" aria-hidden="true">—</span>
          <Link className="nav-link" to="/fashion">{t("nav.fashion")}</Link>
        </nav>

        <a className="brand" href="/" aria-label="Jean Paul Gaultier">
          <span className="brand-line">Thanh Thiên</span>
          <span className="brand-line brand-strong">Fragrance</span>
        </a>

        <div className="header-right">
          <Link 
            className="nav-link" 
            style={{ fontWeight: "bold", color: "#d89851", marginRight: "20px" }} 
            to="/finder"
          >
            {t("nav.finder")}
          </Link>

          <div className="lang-dd minimal" ref={langRef}>
            <button
              type="button"
              className={`lang-trigger ${langOpen ? "is-open" : ""}`}
              aria-haspopup="menu"
              aria-expanded={langOpen}
              onClick={() => setLangOpen((s) => !s)}
            >
              {currentLang === "vi" ? "VI" : "EN"}
            </button>

            {langOpen && (
              <div className="lang-menu" role="menu">
                {currentLang !== "en" && (
                  <button
                    type="button"
                    className="lang-item"
                    role="menuitem"
                    onClick={() => changeLang("en")}
                  >
                    EN
                  </button>
                )}

                {currentLang !== "vi" && (
                  <button
                    type="button"
                    className="lang-item"
                    role="menuitem"
                    onClick={() => changeLang("vi")}
                  >
                    VI
                  </button>
                )}
              </div>
            )}
          </div>

          <Link className="icon-btn cart-btn" to="/cart" aria-label={t("aria.cart")}>
            <svg viewBox="0 0 24 24">
              <path
                d="M2.5 3.5h2l2.1 11.2a2 2 0 0 0 2 1.6h8.7a2 2 0 0 0 2-1.6L22 7H6.2"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <circle cx="9.5" cy="20" r="1.3" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="17.5" cy="20" r="1.3" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>

            {cartCount > 0 && (
              <span className="cart-badge" aria-label={`${cartCount} items in cart`}>
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>

          <div className="auth-links">
            {!isAuthenticated ? (
              <>
                <Link className="auth-link" to="/signin">{t("auth.signIn")}</Link>
                <span className="auth-sep" aria-hidden="true">/</span>
                <Link className="auth-link" to="/signup">{t("auth.signUp")}</Link>
              </>
            ) : (
              <>
                {/* ĐOẠN CODE NÀY ĐÃ ĐƯỢC THÊM LẠI: HIỂN THỊ NÚT QUẢN TRỊ NẾU LÀ ADMIN */}
                {user?.role === "admin" && (
                  <>
                    <Link
                      className="auth-link"
                      to="/admin/products"
                      style={{ color: "#c0392b", fontWeight: "bold" }}
                    >
                      {t("nav.admin")}
                    </Link>
                    <span className="auth-sep" aria-hidden="true">/</span>
                  </>
                )}

                <Link
                  className="icon-btn profile-btn"
                  to="/profile"
                  aria-label={t("aria.profile")}
                  title={user?.name || user?.email || t("aria.profile")}
                >
                  <svg viewBox="0 0 24 24">
                    <path
                      d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4z"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M4 20a8 8 0 0 1 16 0"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </Link>

                <span className="auth-sep" aria-hidden="true">/</span>

                <button
                  type="button"
                  className="auth-link"
                  onClick={handleLogout}
                  style={{ background: "none", border: "none", padding: 0 }}
                >
                  {t("auth.logout")}
                </button>
              </>
            )}
          </div>

          <div className="header-icons">
            <button className="icon-btn" aria-label={t("aria.contact")}>
              <svg viewBox="0 0 24 24">
                <path d="M4 6h16v12H4z" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <path d="M4 6l8 7 8-7" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>

            <button className="icon-btn" aria-label={t("aria.locator")}>
              <svg viewBox="0 0 24 24">
                <path
                  d="M12 22s7-7.5 7-13a7 7 0 1 0-14 0c0 5.5 7 13 7 13z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <circle cx="12" cy="9" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>

            <button
              className="icon-btn"
              aria-label={t("aria.search")}
              onClick={() => navigate("/search")}
            >
              <svg viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <line x1="16" y1="16" x2="21" y2="21" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}