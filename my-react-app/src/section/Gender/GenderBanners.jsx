import "./GenderBanners.css";
import { useTranslation } from "react-i18next";

export default function GenderBanners() {
  const { t } = useTranslation();

  return (
    <section className="gender-section">
      <div className="gender-grid">
        {/* HOMME */}
        <div className="gender-card homme">
          <div className="gender-content">
            <h2>
              {t("gender.homme.titleLine1")}
              <br />
              {t("gender.homme.titleLine2")}
            </h2>
            <button>{t("gender.cta")}</button>
          </div>
        </div>

        {/* FEMME */}
        <div className="gender-card femme">
          <div className="gender-content">
            <h2>
              {t("gender.femme.titleLine1")}
              <br />
              {t("gender.femme.titleLine2")}
            </h2>
            <button>{t("gender.cta")}</button>
          </div>
        </div>
      </div>
    </section>
  );
}
