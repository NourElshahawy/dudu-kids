import { motion, useTransform } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext.jsx";

// string ends at the top edge of walk.webp (as % of its width) and where each balloon floats
const BALLOONS = [
  { color: "lavender", stringX: 0.645, x: 0.42, y: -0.1 },
  { color: "peach",    stringX: 0.733, x: 0.68, y: -0.2 },
  { color: "mint",     stringX: 0.879, x: 0.94, y: -0.12 },
  { color: "blue",     stringX: 1.0,   x: 1.16, y: -0.03 },
];
const BALLOON_WIDTH = 0.36; // of Dudu's width
const BALLOON_RATIO = 1.25;

export default function WalkingDudu({ layout, dudu, progress }) {
  const { t } = useLanguage();
  const { width, height, feetX } = layout.dudu;

  const x = useTransform(dudu, (state) => state.x - width * feetX);
  const y = useTransform(dudu, (state) => state.y - height);
  const opacity = useTransform(dudu, (state) => state.opacity);
  const scale = useTransform(dudu, (state) => state.scale);

  // little steps while walking on the rope
  const bob = useTransform(progress, (p) => {
    const state = dudu.get();
    return state.onRope ? -Math.abs(Math.sin(p * 140)) * layout.base * 0.012 : 0;
  });
  const lean = useTransform(progress, (p) => (dudu.get().onRope ? Math.sin(p * 140) * 4 : 0));

  const balloonWidth = width * BALLOON_WIDTH;
  const balloonHeight = balloonWidth * BALLOON_RATIO;

  return (
    <motion.div className="walking-dudu" style={{ x, y, opacity, scale, width, height }}>
      <motion.div className="walking-dudu-body" style={{ y: bob, rotate: lean }}>
        <svg className="walking-dudu-strings" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
          {BALLOONS.map((balloon) => (
            <line
              key={balloon.color}
              x1={balloon.stringX * width}
              y1={1}
              x2={balloon.x * width}
              y2={balloon.y * height}
            />
          ))}
        </svg>

        {BALLOONS.map((balloon, index) => (
          <img
            key={balloon.color}
            src={`/mascot/balloon-${balloon.color}.webp`}
            alt=""
            className="walking-dudu-balloon"
            style={{
              width: balloonWidth,
              left: balloon.x * width - balloonWidth / 2,
              top: balloon.y * height - balloonHeight,
              animationDelay: `${index * -0.8}s`,
            }}
          />
        ))}

        <img src="/mascot/walk.webp" alt={t("home.clothesline.duduAlt")} className="walking-dudu-image" draggable="false" />
      </motion.div>
    </motion.div>
  );
}
