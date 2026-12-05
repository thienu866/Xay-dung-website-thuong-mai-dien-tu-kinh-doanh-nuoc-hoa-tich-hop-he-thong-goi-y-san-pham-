import "./profileFooter.css";
import { useTranslation } from "react-i18next";

export default function ProfileFooter() {
  const { t } = useTranslation();

  return (
    <footer className="pfooter">
      <div className="pfooter-inner">
        <div className="pfooter-logo">ThanhThien</div>

        <div className="pfooter-grid">
          {/* STORE */}
          <div className="pfooter-col">
            <div className="pfooter-title">{t("profile1.store.title")}</div>
            <a className="pfooter-link" href="#">{t("profile1.store.visit")}</a>
            <a className="pfooter-link" href="#">{t("profile1.store.guide")}</a>
            <a className="pfooter-link" href="#">{t("profile1.store.restaurants")}</a>
            <a className="pfooter-link" href="#">{t("profile1.store.events")}</a>
          </div>

          {/* ONLINE */}
          <div className="pfooter-col">
            <div className="pfooter-title">{t("profile1.online.title")}</div>
            <a className="pfooter-link" href="#">{t("profile1.online.delivery")}</a>
            <a className="pfooter-link" href="#">{t("profile1.online.returns")}</a>
            <a className="pfooter-link" href="#">{t("profile1.online.track")}</a>
            <a className="pfooter-link" href="#">{t("profile1.online.returnOrder")}</a>
            <a className="pfooter-link" href="#">{t("profile1.online.hampers")}</a>
            <a className="pfooter-link" href="#">{t("profile1.online.app")}</a>
          </div>

          {/* CUSTOMER SERVICE */}
          <div className="pfooter-col">
            <div className="pfooter-title">{t("profile1.service.title")}</div>
            <a className="pfooter-link" href="#">{t("profile1.service.rewards")}</a>
            <a className="pfooter-link" href="#">{t("profile1.service.partnership")}</a>
            <a className="pfooter-link" href="#">{t("profile1.service.faq")}</a>
            <a className="pfooter-link" href="#">{t("profile1.service.contact")}</a>
            <a className="pfooter-link" href="#">{t("profile1.service.recalls")}</a>
            <a className="pfooter-link" href="#">{t("profile1.service.cookies")}</a>
          </div>

          {/* ABOUT – PROFILE */}
          <div className="pfooter-col">
            <div className="pfooter-title">{t("profile1.about.title")}</div>
            <a className="pfooter-link" href="#">{t("profile1.about.group")}</a>
            <a className="pfooter-link" href="#">{t("profile1.about.responsibility")}</a>
            <a className="pfooter-link" href="#">{t("profile1.about.careers")}</a>
            <a className="pfooter-link" href="#">{t("profile1.about.press")}</a>
            <a className="pfooter-link" href="#">{t("profile1.about.governance")}</a>
          </div>
        </div>

        <div className="pfooter-divider" />

        <div className="pfooter-bottom">
          <div className="pfooter-payments">
            <span className="pay">VISA</span>
            <span className="pay">MC</span>
            <span className="pay">AMEX</span>
            <span className="pay">PayPal</span>
            <span className="pay">Apple Pay</span>
          </div>

          <div className="pfooter-follow">
            <span className="follow-label">{t("profile1.follow")}</span>
            <a className="social" href="#" aria-label="Facebook">f</a>
            <a className="social" href="#" aria-label="Instagram">◎</a>
            <a className="social" href="#" aria-label="TikTok">♪</a>
            <a className="social" href="#" aria-label="YouTube">▶</a>
            <a className="social" href="#" aria-label="WeChat">✳</a>
          </div>
        </div>

        <div className="pfooter-legal">
          <div className="pfooter-legal-links">
            <a href="#">{t("profile1.legal.accessibility")}</a>
            <a href="#">{t("profile1.legal.terms")}</a>
            <a href="#">{t("profile1.legal.privacy")}</a>
          </div>

          <div className="pfooter-copy">
            © {new Date().getFullYear()} ThanhThien. {t("profile1.rights")}
          </div>
        </div>
      </div>
    </footer>
  );
}
