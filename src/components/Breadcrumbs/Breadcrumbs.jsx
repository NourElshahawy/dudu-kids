import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext.jsx";
import "./Breadcrumbs.css";

/** items = [{ label, to }] — the last one is the current page (no link) */
export default function Breadcrumbs({ items }) {
  const { t } = useLanguage();

  return (
    <nav className="breadcrumbs" aria-label={t("nav.breadcrumbs")}>
      <ol>
        {items.map((item, index) => {
          const current = index === items.length - 1;
          return (
            <li key={item.to ?? item.label} className="breadcrumbs-item">
              {current ? <span aria-current="page">{item.label}</span> : <Link to={item.to}>{item.label}</Link>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
