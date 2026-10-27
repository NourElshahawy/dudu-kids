import { useMemo } from "react";
import { Link } from "react-router-dom";
import { motion, useTransform, useVelocity } from "framer-motion";
import { buildLayout, cameraX, duduAt, ropeY, TIMING } from "./clotheslineLayout.js";
import HangingItem from "./HangingItem.jsx";
import HangingSign from "./HangingSign.jsx";
import WalkingDudu from "./WalkingDudu.jsx";
import { useCart } from "@/context/CartContext.jsx";
import { useLanguage } from "@/context/LanguageContext.jsx";

const SCENE = "/scene";
const ROPE_POINTS = 90;

export default function ClotheslineWorld({ width, height, progress }) {
  const layout = useMemo(() => buildLayout(width, height), [width, height]);

  const dudu = useTransform(progress, (p) => duduAt(layout, p));
  const camera = useTransform(dudu, (state) => cameraX(layout, state.x));
  const cloudsX = useTransform(camera, (x) => x * 0.15);
  const velocity = useVelocity(progress);

  const ropePath = useTransform(dudu, (state) => {
    const { leftAnchorX, rightAnchorX } = layout;
    let d = "";
    for (let i = 0; i <= ROPE_POINTS; i++) {
      const x = leftAnchorX + ((rightAnchorX - leftAnchorX) * i) / ROPE_POINTS;
      const y = ropeY(layout, x, state.onRope ? state : null);
      d += `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)} `;
    }
    return d;
  });

  const introOpacity = useTransform(progress, [0, TIMING.hopOnStart], [1, 0]);
  const outroOpacity = useTransform(progress, [TIMING.onLeftRail, TIMING.atDoor], [0, 1]);
  // the shop link can only be clicked while the intro is still visible
  const introPointer = useTransform(introOpacity, (value) => (value > 0.3 ? "auto" : "none"));

  const { addToCart } = useCart();
  const { t, lang } = useLanguage();

  return (
    <>
      <motion.div className="clothesline-clouds" style={{ x: cloudsX }} aria-hidden="true">
        <img src="/sky/cloud-large-1.webp" alt="" style={{ left: "8%", top: "6%", width: "26vw" }} />
        <img src="/sky/cloud-small-1.webp" alt="" style={{ left: "46%", top: "14%", width: "10vw" }} />
        <img src="/sky/cloud-medium-2.webp" alt="" style={{ left: "72%", top: "4%", width: "16vw" }} />
      </motion.div>

      <motion.div
        className="clothesline-world"
        style={{ x: camera, width: layout.worldWidth, height: layout.height }}
      >
        <img
          src={`${SCENE}/balcony-left.svg`}
          alt=""
          className="balcony"
          style={{ left: 0, top: layout.balconyTop, width: layout.balconyWidth, height: layout.balconyHeight }}
        />
        <img
          src={`${SCENE}/balcony-right.svg`}
          alt=""
          className="balcony"
          style={{ left: layout.rightBalconyX, top: layout.balconyTop, width: layout.balconyWidth, height: layout.balconyHeight }}
        />

        <svg className="clothesline-rope" width={layout.worldWidth} height={layout.height} aria-hidden="true">
          <motion.path d={ropePath} />
        </svg>

        {layout.entries.map((entry, index) =>
          entry.type === "sign" ? (
            <HangingSign key={entry.key} entry={entry} layout={layout} dudu={dudu} />
          ) : (
            <HangingItem
              key={entry.key}
              entry={entry}
              index={index}
              layout={layout}
              dudu={dudu}
              velocity={velocity}
              onAdd={addToCart}
            />
          )
        )}

        <WalkingDudu layout={layout} dudu={dudu} progress={progress} />
      </motion.div>

      <motion.div className="clothesline-intro" style={{ opacity: introOpacity }}>
        <p className="clothesline-eyebrow">{t("home.clothesline.eyebrow")} · <span lang="en">dudu kids</span></p>
        <h1 className="clothesline-title">
          <span>{t("home.clothesline.titleLine1")}</span>
          <span>{t("home.clothesline.titleLine2")}</span>
        </h1>
        <p className="clothesline-description">
          {t("home.clothesline.description")}
        </p>
        <p className="clothesline-hint">
          <span>{t("home.clothesline.hint")} <span aria-hidden="true">↓</span></span>
          <motion.span style={{ pointerEvents: introPointer }}>
            <Link to="/shop" className="clothesline-shop-link">
              {t("home.clothesline.shopNow")} <span aria-hidden="true">{lang === "ar" ? "←" : "→"}</span>
            </Link>
          </motion.span>
        </p>
      </motion.div>

      <motion.p className="clothesline-outro" style={{ opacity: outroOpacity }}>
        {t("home.clothesline.outro")} <span aria-hidden="true">↓</span>
      </motion.p>

    </>
  );
}
