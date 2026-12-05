import "./divinity-section.css";
import { useTranslation } from "react-i18next";

export default function DivinitySection() {
  const { t } = useTranslation();

  return (
    <section className="divinity-section">
      {/* LEFT */}
      <div className="divinity-left">
        <h2>{t("divinity.title")}</h2>

        <p>{t("divinity.p1")}</p>
        <p>{t("divinity.p2")}</p>
        <p>{t("divinity.p3")}</p>

        <button className="divinity-btn">{t("divinity.cta")}</button>
      </div>

      {/* RIGHT */}
      <div className="divinity-right">
        <img src="/anh4.jpg" alt={t("divinity.alt")} />
      </div>
    </section>
  );
}
