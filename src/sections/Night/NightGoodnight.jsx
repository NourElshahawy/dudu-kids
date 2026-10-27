import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { getCategories } from "@/services/catalog.js";
import useAsync from "@/hooks/useAsync.js";
import "./NightGoodnight.css";

const REVEAL = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.5 },
  transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
};

/** The end of the story: good night + shortcuts to the shop (comes right after the sticky night sky) */
export default function NightGoodnight() {
  const { t, lang, localize } = useLanguage();
  const otherLang = lang === "ar" ? "en" : "ar";
  const { data: categories = [] } = useAsync(getCategories);

  return (
    <div className="night-goodnight">
      <motion.div className="night-text" {...REVEAL}>
        <h2 className="night-title">{t("home.night.title")}</h2>
        <p className="night-description">{t("home.night.description")}</p>
      </motion.div>

      <motion.div className="night-shortcuts" {...REVEAL} transition={{ ...REVEAL.transition, delay: 0.15 }}>
        <Link to="/shop" className="button button-primary night-shop-all">{t("home.night.shopAll")}</Link>

        <nav className="night-balloons" aria-label={t("nav.categories")}>
          {categories.map((category, index) => (
            <Link key={category.key} to={`/shop/${category.key}`} className="night-balloon">
              <span className="night-balloon-body" style={{ animationDelay: `${index * -0.8}s` }}>
                <img src={`/mascot/balloon-${category.color}.webp`} alt="" />
                <span className="night-balloon-label">
                  <span className="night-balloon-name">{localize(category.name)}</span>
                  <span className="night-balloon-subtitle" lang={otherLang}>{category.name[otherLang]}</span>
                </span>
              </span>
              <svg className="night-balloon-string" viewBox="0 0 20 60" aria-hidden="true">
                <path d="M10 0 C3 14 17 26 10 40 C5 50 13 56 10 60" />
              </svg>
            </Link>
          ))}
        </nav>
      </motion.div>
    </div>
  );
}
