import { motion, useTransform } from "framer-motion";
import { ropeY } from "./clotheslineLayout.js";
import { useLanguage } from "@/context/LanguageContext.jsx";

export default function HangingSign({ entry, layout, dudu }) {
  const { lang } = useLanguage();
  const otherLang = lang === "ar" ? "en" : "ar";
  const y = useTransform(dudu, (state) => ropeY(layout, entry.centerX, state.onRope ? state : null));

  return (
    <motion.div
      className="hanging-sign"
      style={{ left: entry.centerX - layout.signWidth / 2, width: layout.signWidth, y }}
    >
      <img src="/scene/wooden-sign.svg" alt="" draggable="false" />
      <span className="hanging-sign-text">
        <span className="hanging-sign-name">{entry.label[lang]}</span>
        <span className="hanging-sign-english" lang={otherLang}>{entry.label[otherLang]}</span>
      </span>
    </motion.div>
  );
}
