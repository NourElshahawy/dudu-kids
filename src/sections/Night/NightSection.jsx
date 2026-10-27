import { useRef } from "react";
import { motion, useMotionTemplate, useScroll, useTransform } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext.jsx";
import useNearViewport from "@/hooks/useNearViewport.js";
import DreamCloud from "./DreamCloud.jsx";
import { FoldedClothes, GiftBox, HeightRuler, JacketThumbnail } from "./DreamIllustrations.jsx";
import NightGoodnight from "./NightGoodnight.jsx";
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

// Dudu's dreams, in the order they rise (soon = the page is still "coming soon")
const DREAMS = [
  { key: "dress", labelKey: "home.night.dreams.dress", to: "/dress-dudu", Drawing: JacketThumbnail },
  { key: "grow", labelKey: "home.night.dreams.grow", to: "/grow-with-dudu", Drawing: HeightRuler, soon: true },
  { key: "again", labelKey: "home.night.dreams.again", to: "/dudu-again", Drawing: FoldedClothes, soon: true },
  { key: "giftList", labelKey: "home.night.dreams.giftList", to: "/gift-list/new", Drawing: GiftBox, soon: true },
];

// The sky / moon / Dudu keep the scroll distance they had before the dreams were added
// (the story used to scroll 160vh). The story is now 400vh tall = 300vh of scrolling:
// "story" runs 0 → 1 over the first 160vh exactly like before, the dreams use the rest.
const STORY_SCALE = 300 / 160;
const DREAMS_START = 0.36; // scroll progress, after Dudu fell asleep (old 0.6 = 0.32)
const DREAM_STEP = 0.13;

function NightCloud({ cloud, progress }) {
  // same speed as before, and it keeps drifting while the dreams rise
  const y = useTransform(progress, (p) => p * cloud.speed);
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
  const storyRef = useRef(null);
  const near = useNearViewport(sectionRef);
  const { scrollYProgress: progress } = useScroll({ target: storyRef, offset: ["start start", "end end"] });
  const story = useTransform(progress, (p) => p * STORY_SCALE);

  // the sky goes from the gift's pink to night
  const skyTop = useTransform(story, [0, 0.35], ["#e9dcf7", "#231d45"]);
  const skyBottom = useTransform(story, [0, 0.35], ["#fdeee6", "#4b3d78"]);
  const sky = useMotionTemplate`linear-gradient(to bottom, ${skyTop}, ${skyBottom})`;

  const starsOpacity = useTransform(story, [0.2, 0.4], [0, 1]);
  const moonY = useTransform(story, [0.15, 0.45], ["60vh", "0vh"]);
  const moonOpacity = useTransform(story, [0.15, 0.3], [0, 1]);
  // clouds fade into the dark sky instead of turning grey
  const cloudOpacity = useTransform(story, [0, 0.35], [1, 0.38]);

  // Dudu floats in on his cloud and falls asleep
  const duduY = useTransform(story, [0.3, 0.6], ["40vh", "0vh"]);
  const duduOpacity = useTransform(story, [0.3, 0.45], [0, 1]);

  return (
    <section ref={sectionRef} className="night-section" data-paused={!near || undefined} aria-label={t("home.night.label")}>
      <div ref={storyRef} className="night-story">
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
              <NightCloud key={cloud.src} cloud={cloud} progress={story} />
            ))}
          </motion.div>

          <div className="night-content">
            <nav className="night-dreams" aria-label={t("home.night.dreamsLabel")}>
              {DREAMS.map((dream, index) => (
                <DreamCloud key={dream.key} dream={dream} progress={progress} start={DREAMS_START + index * DREAM_STEP} />
              ))}
            </nav>

            <motion.div className="night-dudu" style={{ y: duduY, opacity: duduOpacity }}>
              <div className="night-dudu-figure">
                <img src="/mascot/sleep.webp" alt={t("home.night.duduAlt")} className="night-dudu-sleep" />
                <img src="/mascot/zzz.webp" alt="" className="night-dudu-zzz" />
              </div>
              <img src="/sky/cloud-large-1.webp" alt="" className="night-dudu-cloud" />
            </motion.div>
          </div>
        </motion.div>
      </div>

      <NightGoodnight />
    </section>
  );
}
