import { useRef } from "react";
import { motion, useMotionTemplate, useScroll, useTransform } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext.jsx";
import useNearViewport from "@/hooks/useNearViewport.js";
import "./Night.css";

// left / top in %, size in px
const STARS = [
  { src: "star-1", left: 8, top: 12, size: 26, delay: 0 },
  { src: "sparkle-1", left: 18, top: 30, size: 18, delay: 0.6 },
  { src: "star-3", left: 30, top: 8, size: 22, delay: 1.2 },
  { src: "sparkle-3", left: 42, top: 22, size: 16, delay: 0.3 },
  { src: "star-4", left: 55, top: 6, size: 24, delay: 0.9 },
  { src: "sparkle-2", left: 63, top: 28, size: 18, delay: 1.5 },
  { src: "star-6", left: 90, top: 30, size: 22, delay: 0.4 },
  { src: "star-2", left: 4, top: 44, size: 18, delay: 1.1 },
  { src: "sparkle-1", left: 94, top: 10, size: 16, delay: 0.7 },
  { src: "star-5", left: 26, top: 48, size: 16, delay: 1.8 },
  { src: "heart-1", left: 74, top: 46, size: 16, delay: 0.2 },
  { src: "star-1", left: 84, top: 56, size: 14, delay: 1.4 },
];

const CLOUDS = [
  { src: "cloud-large-2", left: "-8%", top: "62%", width: "42vw", speed: -60 },
  { src: "cloud-medium-1", left: "70%", top: "58%", width: "30vw", speed: -90 },
  { src: "cloud-small-2", left: "40%", top: "20%", width: "12vw", speed: -40 },
];

function NightCloud({ cloud, progress }) {
  const y = useTransform(progress, [0, 1], [0, cloud.speed]);
  return (
    <motion.img
      src={`/sky/${cloud.src}.webp`}
      alt=""
      className="night-cloud"
      style={{ left: cloud.left, top: cloud.top, width: cloud.width, y }}
    />
  );
}

export default function NightSection() {
  const { t } = useLanguage();
  const sectionRef = useRef(null);
  const near = useNearViewport(sectionRef);
  const { scrollYProgress: progress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });

  // the sky goes from the gift's pink to night
  const skyTop = useTransform(progress, [0, 0.35], ["#e9dcf7", "#231d45"]);
  const skyBottom = useTransform(progress, [0, 0.35], ["#fdeee6", "#4b3d78"]);
  const sky = useMotionTemplate`linear-gradient(to bottom, ${skyTop}, ${skyBottom})`;

  const starsOpacity = useTransform(progress, [0.2, 0.4], [0, 1]);
  const moonY = useTransform(progress, [0.15, 0.45], ["60vh", "0vh"]);
  const moonOpacity = useTransform(progress, [0.15, 0.3], [0, 1]);
  // clouds fade into the dark sky instead of turning grey
  const cloudOpacity = useTransform(progress, [0, 0.35], [1, 0.38]);

  // Dudu floats in on his cloud and falls asleep
  const duduY = useTransform(progress, [0.3, 0.6], ["40vh", "0vh"]);
  const duduOpacity = useTransform(progress, [0.3, 0.45], [0, 1]);
  const textOpacity = useTransform(progress, [0.55, 0.7], [0, 1]);
  const textY = useTransform(progress, [0.55, 0.7], [30, 0]);

  return (
    <section ref={sectionRef} className="night-section" data-paused={!near || undefined} aria-label={t("home.night.label")}>
      <motion.div className="night-scene" style={{ background: sky }}>
        <motion.div className="night-stars" style={{ opacity: starsOpacity }} aria-hidden="true">
          {STARS.map((star, index) => (
            <img
              key={index}
              src={`/sky/${star.src}.webp`}
              alt=""
              style={{ left: `${star.left}%`, top: `${star.top}%`, width: star.size, animationDelay: `${star.delay}s` }}
            />
          ))}
        </motion.div>

        <motion.img
          src="/sky/moon.webp"
          alt=""
          className="night-moon"
          style={{ y: moonY, opacity: moonOpacity }}
        />

        <motion.div style={{ opacity: cloudOpacity }} className="night-clouds" aria-hidden="true">
          {CLOUDS.map((cloud) => (
            <NightCloud key={cloud.src} cloud={cloud} progress={progress} />
          ))}
        </motion.div>

        <div className="night-content">
          <motion.div className="night-dudu" style={{ y: duduY, opacity: duduOpacity }}>
            <div className="night-dudu-figure">
              <img src="/mascot/sleep.webp" alt={t("home.night.duduAlt")} className="night-dudu-sleep" />
              <img src="/mascot/zzz.webp" alt="" className="night-dudu-zzz" />
            </div>
            <img src="/sky/cloud-large-1.webp" alt="" className="night-dudu-cloud" />
          </motion.div>

          <motion.div className="night-text" style={{ opacity: textOpacity, y: textY }}>
            <h2 className="night-title">{t("home.night.title")}</h2>
            <p className="night-description">
              {t("home.night.description")}
            </p>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
