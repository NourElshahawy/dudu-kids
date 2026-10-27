import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext.jsx";
import usePageTitle from "@/hooks/usePageTitle.js";
import DuduFigure from "@/components/DuduFigure/DuduFigure.jsx";
import "./NotFound.css";

// Dudu floated away holding one balloon and got lost between the clouds
export default function NotFound() {
  const { t, formatNumber } = useLanguage();
  usePageTitle("pages.notFound");

  return (
    <main className="inner-page not-found">
      <div className="not-found-sky" aria-hidden="true">
        <img src="/sky/cloud-large-1.webp" alt="" className="not-found-cloud not-found-cloud-1" />
        <img src="/sky/cloud-medium-2.webp" alt="" className="not-found-cloud not-found-cloud-2" />
        <img src="/sky/cloud-small-1.webp" alt="" className="not-found-cloud not-found-cloud-3" />
        <img src="/sky/star-2.webp" alt="" className="not-found-star" />
      </div>

      <div className="page-container not-found-content">
        <div className="not-found-dudu">
          <span className="not-found-question" aria-hidden="true">{t("notFound.question")}</span>
          <DuduFigure balloon="peach" alt={t("notFound.duduAlt")} />
        </div>
        <p className="not-found-code" aria-hidden="true">{formatNumber(404)}</p>
        <h1 className="not-found-title">{t("notFound.title")}</h1>
        <p className="not-found-text">{t("notFound.text")}</p>
        <div className="not-found-actions">
          <Link to="/" className="button button-primary">{t("common.backHome")}</Link>
          <Link to="/shop" className="button button-secondary">{t("nav.shopAll")}</Link>
        </div>
      </div>
    </main>
  );
}
