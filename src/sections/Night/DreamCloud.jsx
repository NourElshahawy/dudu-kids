import { Link } from "react-router-dom";
import { motion, useTransform } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext.jsx";
import "./DreamCloud.css";

const DOTS = 3;
const DOT_STEP = 0.02; // progress between two thought dots
const DOT_FADE = 0.015;
const CLOUD_DELAY = 0.06; // the cloud comes after its dots
const CLOUD_RISE = 0.05;

function ThoughtDot({ progress, at }) {
  const opacity = useTransform(progress, [at, at + DOT_FADE], [0, 1]);
  const scale = useTransform(progress, [at, at + DOT_FADE], [0.3, 1]);
  return <motion.span className="dream-dot" style={{ opacity, scale }} />;
}

/** One dream: small thought dots appear first, then the cloud rises (start = scroll progress) */
export default function DreamCloud({ dream, progress, start }) {
  const { t } = useLanguage();
  const cloudFrom = start + CLOUD_DELAY;
  const cloudTo = cloudFrom + CLOUD_RISE;

  const opacity = useTransform(progress, [cloudFrom, cloudTo], [0, 1]);
  const y = useTransform(progress, [cloudFrom, cloudTo], [36, 0]);
  const scale = useTransform(progress, [cloudFrom, cloudTo], [0.7, 1]);
  const pointerEvents = useTransform(opacity, (value) => (value > 0.6 ? "auto" : "none"));
  const Drawing = dream.Drawing;

  return (
    <div className="dream">
      <span className="dream-dots" aria-hidden="true">
        {Array.from({ length: DOTS }, (_, index) => (
          // the dot nearest Dudu's head appears first
          <ThoughtDot key={index} progress={progress} at={start + (DOTS - 1 - index) * DOT_STEP} />
        ))}
      </span>

      <motion.div className="dream-reveal" style={{ opacity, y, scale, pointerEvents }}>
        <Link to={dream.to} className="dream-cloud">
          <span className="dream-cloud-body">
            <span className="dream-picture">
              <Drawing />
            </span>
            <span className="dream-label">{t(dream.labelKey)}</span>
            {dream.soon && <span className="dream-soon">{t("common.soon")}</span>}
          </span>
        </Link>
      </motion.div>
    </div>
  );
}
