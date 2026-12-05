import "./footer.css";
import { useTranslation } from "react-i18next";

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="footer">
      <div className="footer-top">
        {/* SIGN UP */}
        <div className="footer-col signup">
          <h4>{t("footer.signup.title")}</h4>
          <p className="mandatory">{t("footer.signup.mandatory")}</p>

          <input type="text" placeholder={t("footer.signup.birthPlaceholder")} />
          <input type="email" placeholder={t("footer.signup.emailPlaceholder")} />

          <label className="checkbox">
            <input type="checkbox" />
            <span>
              {t("footer.signup.agreePrefix")}{" "}
              <a href="#">{t("footer.signup.termsLink")}</a>
              {t("footer.signup.requiredStar")}
            </span>
          </label>

          <button className="signup-btn">{t("footer.signup.button")}</button>
        </div>

        {/* CONTACT */}
        <div className="footer-col">
          <h4>{t("footer.contact.title")}</h4>

          <p>
            {t("footer.contact.period1.title")}
            <br />
            {t("footer.contact.period1.time")}
          </p>

          <p>
            {t("footer.contact.period2.title")}
            <br />
            {t("footer.contact.period2.time")}
          </p>

          <p>
            {t("footer.contact.formText")} <a href="#">{t("footer.contact.here")}</a>
          </p>
        </div>

        {/* HELP */}
        <div className="footer-col">
          <h4>{t("footer.help.title")}</h4>
          <a href="#">{t("footer.help.accessibility")}</a>
          <a href="#">{t("footer.help.termsUse")}</a>
        </div>

        {/* ABOUT */}
        <div className="footer-col">
          <h4>{t("footer.about.title")}</h4>
          <a href="#">{t("footer.about.aboutBrand")}</a>
          <a href="#">{t("footer.about.privacy")}</a>
          <a href="#">{t("footer.about.cookies")}</a>
          <a href="#">{t("footer.about.joinUs")}</a>
          <a href="#">{t("footer.about.puig")}</a>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="follow">
          {t("footer.bottom.followUs")}
          <span>Ⓧ</span>
          <span>ⓕ</span>
          <span>ⓘ</span>
          <span>▶</span>
        </div>

        <div className="signature">{t("footer.bottom.signature")}</div>

        <div className="worldwide">{t("footer.bottom.worldwide")}</div>
      </div>
    </footer>
  );
}
