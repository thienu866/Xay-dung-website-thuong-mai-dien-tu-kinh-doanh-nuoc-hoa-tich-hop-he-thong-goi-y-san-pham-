import "./profileHeader.css";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTranslation } from "react-i18next";

export default function ProfileHeader() {
  const { user } = useAuth();
  const { t, i18n } = useTranslation();

  const changeLang = (lang) => {
    i18n.changeLanguage(lang);
    localStorage.setItem("lang", lang);
  };

  const currentLang = i18n.language;

  return (
    <header className="pheader">
      <div className="pheader-top">
        <span>{t("header.top.text")} </span>
        <a href="#" className="pheader-top-link">
          {t("header.top.link")}
        </a>
      </div>

      <div className="pheader-main">
        <div className="pheader-row">
          <div className="pheader-left">
            <button
              className={`lang-btn ${currentLang === "en" ? "active" : ""}`}
              onClick={() => changeLang("en")}
              type="button"
            >
              🇬🇧 EN
            </button>

            <button
              className={`lang-btn ${currentLang === "vi" ? "active" : ""}`}
              onClick={() => changeLang("vi")}
              type="button"
            >
              🇻🇳 VI
            </button>
          </div>

          <Link to="/" className="pheader-logo">
            ThanhThien
          </Link>

          <div className="pheader-right">
            <span className="hello">
              {t("header.hello")},{" "}
              {user?.name || user?.email}
            </span>
          </div>
        </div>

        <nav className="pheader-nav">
          <a href="#" className="pnav-link">{t("header.nav.designers")}</a>
          <a href="#" className="pnav-link">{t("header.nav.newIn")}</a>
          <a href="#" className="pnav-link">{t("header.nav.women")}</a>
          <a href="#" className="pnav-link">{t("header.nav.men")}</a>
          <a href="#" className="pnav-link">{t("header.nav.beauty")}</a>
          <a href="#" className="pnav-link">{t("header.nav.jewellery")}</a>
          <a href="#" className="pnav-link">{t("header.nav.kids")}</a>
          <a href="#" className="pnav-link">{t("header.nav.home")}</a>
          <a href="#" className="pnav-link">{t("header.nav.food")}</a>
          <a href="#" className="pnav-link">{t("header.nav.gifts")}</a>
          <a href="#" className="pnav-link">{t("header.nav.stores")}</a>
        </nav>
      </div>
    </header>
  );
}
