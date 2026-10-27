import { Link } from "react-router-dom";
import { motion, useTransform } from "framer-motion";
import { ropeY } from "./clotheslineLayout.js";
import { useLanguage } from "@/context/LanguageContext.jsx";

export default function HangingSign({ entry, layout, dudu }) {
  const { lang, t } = useLanguage();
  const otherLang = lang === "ar" ? "en" : "ar";
  const y = useTransform(dudu, (state) => ropeY(layout, entry.centerX, state.onRope ? state : null));

  return (
    <motion.div
      className="hanging-sign"
      style={{ left: entry.centerX - layout.signWidth / 2, width: layout.signWidth, y }}
    >
      {/* the link swings on its own on hover / focus, on top of the breeze */}
      <Link
        to={`/shop/${entry.category}`}
        className="hanging-sign-link"
        aria-label={t("home.clothesline.signLabel", { name: entry.label[lang] })}
        draggable="false"
      >
        <img src="/scene/wooden-sign.svg" alt="" draggable="false" />
        <span className="hanging-sign-text" aria-hidden="true">
          <span className="hanging-sign-name">{entry.label[lang]}</span>
          <span className="hanging-sign-english" lang={otherLang}>{entry.label[otherLang]}</span>
        </span>
      </Link>
    </motion.div>
  );
}
