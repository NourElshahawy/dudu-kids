import { motion, useSpring, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import { products } from "@/data/products.js";
import { useCart } from "@/context/CartContext.jsx";
import { useLanguage } from "@/context/LanguageContext.jsx";
import {
  DOORS, DRAWERS, DUDU_HANG, DUDU_JUMP, GIFT, HANGER_DROP, JACKET_XS, SHOWCASE, TIMING, WARDROBE,
  cameraAt, duduAt, focusOf,
} from "./wardrobeLayout.js";
import HangingJacket from "./HangingJacket.jsx";
import Hanger from "./Hanger.jsx";

const SCENE = "/scene";
const jackets = products.filter((product) => product.homeSection === "wardrobe");

export default function WardrobeScene({ width, height, progress }) {
  const { addToCart } = useCart();
  const { t } = useLanguage();
  const fit = Math.min(height / 1000, width / 620);

  // ---- camera ----
  const camera = useTransform(progress, (p) => cameraAt(p, fit, width, height));
  const roomX = useTransform(camera, (c) => width / 2 - c.x * fit * c.scale);
  const roomY = useTransform(camera, (c) => height / 2 - c.y * fit * c.scale);
  const roomScale = useTransform(camera, (c) => fit * c.scale);

  // ---- doors + light ----
  const leftDoor = useTransform(progress, [TIMING.doorsStart, TIMING.doorsEnd], [0, -112]);
  const rightDoor = useTransform(progress, [TIMING.doorsStart, TIMING.doorsEnd], [0, 112]);
  const glow = useTransform(progress, [TIMING.doorsStart, TIMING.doorsEnd], [0, 1]);

  // ---- bottom drawer slides out, the gift rises a little ----
  const drawerY = useTransform(progress, [TIMING.drawerStart, TIMING.drawerEnd], [0, 44]);
  const drawerScale = useTransform(progress, [TIMING.drawerStart, TIMING.drawerEnd], [1, 1.07]);
  const drawerInside = useTransform(progress, [TIMING.drawerStart, TIMING.drawerEnd], [0, 1]);
  const giftY = useTransform(progress, [TIMING.drawerStart, TIMING.drawerEnd], [60, GIFT.raise]);

  // ---- gift lid: opens, Dudu jumps in, closes, the box wiggles ----
  const lidRange = [TIMING.lidOpenStart, TIMING.lidOpenEnd, TIMING.lidCloseStart, TIMING.lidCloseEnd];
  // the lid flips open to the left, so Dudu can jump in from the right
  const lidY = useTransform(progress, lidRange, [0, -18, -18, 0]);
  const lidX = useTransform(progress, lidRange, [0, -105, -105, 0]);
  const lidRotate = useTransform(progress, lidRange, [0, -18, -18, 0]);
  const giftWiggle = useTransform(
    progress,
    [TIMING.lidCloseEnd, TIMING.lidCloseEnd + 0.008, TIMING.lidCloseEnd + 0.016, TIMING.lidCloseEnd + 0.024],
    [0, -5, 5, 0]
  );

  // ---- Dudu ----
  const dudu = useTransform(progress, (p) => duduAt(p));
  const duduX = useTransform(dudu, (d) => d.x);
  const duduY = useTransform(dudu, (d) => d.y);
  const duduScale = useTransform(dudu, (d) => d.scale);
  const duduOpacity = useTransform(dudu, (d) => d.opacity);
  const hangOpacity = useTransform(dudu, (d) => d.hang);
  const jumpOpacity = useTransform(dudu, (d) => 1 - d.hang);
  const swingBack = useTransform(progress, (p) => (duduAt(p).zipping ? -6 + Math.sin(p * 90) * 3 : 0));

  // ---- showcase stand (the jacket Dudu stops at comes down here) ----
  const showcaseX = useTransform(camera, (c) => c.x);
  const standTarget = useTransform(dudu, (d) => Math.max(...JACKET_XS.map((_, index) => focusOf(d, index))));
  const standOpacity = useSpring(standTarget, { stiffness: 110, damping: 22 });

  // ---- texts ----
  const introOpacity = useTransform(progress, [0, TIMING.doorsStart], [1, 0]);
  const outroOpacity = useTransform(progress, [TIMING.lidCloseStart, TIMING.lidCloseEnd], [0, 1]);
  // the title link can only be clicked while the intro is still visible
  const introPointer = useTransform(introOpacity, (value) => (value > 0.3 ? "auto" : "none"));

  const hangWidth = DUDU_HANG.height * DUDU_HANG.ratio;
  const jumpWidth = DUDU_JUMP.height * DUDU_JUMP.ratio;
  const giftStyle = { left: GIFT.left, top: GIFT.top, width: GIFT.width, y: giftY, opacity: drawerInside, rotate: giftWiggle };

  return (
    <>
      <motion.div className="wardrobe-room" style={{ x: roomX, y: roomY, scale: roomScale }}>
        <div className="room-wall" />
        <div className="room-floor" />
        <div className="room-rug" />
        <div className="room-frame" style={{ left: 330, top: 250 }}><img src="/sky/sun.webp" alt="" /></div>
        <div className="room-frame" style={{ left: 1520, top: 300 }}><img src="/sky/moon.webp" alt="" /></div>

        <div className="wardrobe" style={{ left: WARDROBE.x, top: WARDROBE.y, width: WARDROBE.width, height: WARDROBE.height }}>
          <img src={`${SCENE}/wardrobe-body.svg`} alt="" className="wardrobe-body" />
          <motion.div className="wardrobe-glow" style={{ opacity: glow }} />
        </div>

        <motion.div
          className="showcase-stand"
          style={{ x: showcaseX, top: SHOWCASE.y - 30, opacity: standOpacity }}
          aria-hidden="true"
        >
          <div className="showcase-light" />
          <div className="showcase-pole" />
          <div className="showcase-base" />
        </motion.div>

        {jackets.map((product, index) => (
          <HangingJacket
            key={product.id}
            product={product}
            x={JACKET_XS[index]}
            index={index}
            dudu={dudu}
            showcaseX={showcaseX}
            onAdd={addToCart}
          />
        ))}

        <img
          src={`${SCENE}/drawer-front.svg`}
          alt=""
          className="drawer-front"
          style={{ left: DRAWERS.x, top: DRAWERS.topY, width: DRAWERS.width }}
        />

        {/* open bottom drawer (behind everything that goes inside it) */}
        <motion.img
          src={`${SCENE}/drawer-inside.svg`}
          alt=""
          className="drawer-inside"
          style={{
            left: DRAWERS.x - 12,
            top: DRAWERS.bottomY - 70,
            width: DRAWERS.width + 24,
            opacity: drawerInside,
            scaleY: drawerInside,
            y: drawerY,
          }}
        />
        <motion.div className="gift-glow" style={giftStyle} aria-hidden="true" />

        {/* Dudu */}
        <motion.div className="wardrobe-dudu" style={{ zIndex: 10, x: duduX, y: duduY, scale: duduScale, opacity: duduOpacity }}>
          <motion.div className="wardrobe-dudu-hang" style={{ opacity: hangOpacity, rotate: swingBack }}>
            <div className="wardrobe-dudu-hanger" style={{ top: -HANGER_DROP - 14 }}>
              <Hanger />
            </div>
            <img
              src="/mascot/hang.webp"
              alt=""
              style={{
                width: hangWidth,
                height: DUDU_HANG.height,
                left: -hangWidth * DUDU_HANG.handX,
                top: -DUDU_HANG.height * DUDU_HANG.handY,
              }}
            />
          </motion.div>
          <motion.img
            src="/mascot/jump.webp"
            alt=""
            className="wardrobe-dudu-jump"
            style={{ opacity: jumpOpacity, width: jumpWidth, height: DUDU_JUMP.height, left: -jumpWidth / 2, top: -DUDU_JUMP.height }}
          />
        </motion.div>

        {/* gift box: the base hides Dudu once he is inside */}
        <motion.div className="drawer-gift" style={{ ...giftStyle, zIndex: 11 }}>
          <img src={`${SCENE}/gift-box-base.svg`} alt="" className="drawer-gift-base" />
        </motion.div>

        <motion.img
          src={`${SCENE}/drawer-front.svg`}
          alt=""
          className="drawer-front"
          style={{ left: DRAWERS.x, top: DRAWERS.bottomY, width: DRAWERS.width, y: drawerY, scale: drawerScale, zIndex: 12 }}
        />

        <motion.div className="drawer-gift" style={{ ...giftStyle, zIndex: 13 }}>
          <motion.div className="drawer-gift-top" style={{ x: lidX, y: lidY, rotate: lidRotate }}>
            <img src={`${SCENE}/gift-box-lid.svg`} alt="" className="drawer-gift-lid" />
            <img src={`${SCENE}/gift-bow-left.svg`} alt="" className="drawer-gift-bow-left" />
            <img src={`${SCENE}/gift-bow-right.svg`} alt="" className="drawer-gift-bow-right" />
            <img src={`${SCENE}/gift-bow-knot.svg`} alt="" className="drawer-gift-knot" />
          </motion.div>
        </motion.div>

        <motion.img
          src={`${SCENE}/wardrobe-door-left.svg`}
          alt=""
          className="wardrobe-door wardrobe-door-left"
          style={{ left: DOORS.leftX, top: DOORS.top, width: DOORS.width, height: DOORS.height, rotateY: leftDoor, transformPerspective: 1400, zIndex: 14 }}
        />
        <motion.img
          src={`${SCENE}/wardrobe-door-right.svg`}
          alt=""
          className="wardrobe-door wardrobe-door-right"
          style={{ left: DOORS.rightX, top: DOORS.top, width: DOORS.width, height: DOORS.height, rotateY: rightDoor, transformPerspective: 1400, zIndex: 14 }}
        />
      </motion.div>

      <motion.div className="wardrobe-intro" style={{ opacity: introOpacity }}>
        <p className="wardrobe-eyebrow">{t("home.wardrobe.eyebrow")}</p>
        <h2 className="wardrobe-title">
          <motion.span className="wardrobe-title-motion" style={{ pointerEvents: introPointer }}>
            <Link to="/shop?tag=jackets" className="wardrobe-title-link">{t("home.wardrobe.title")}</Link>
          </motion.span>
        </h2>
        <p className="wardrobe-description">{t("home.wardrobe.description")}</p>
      </motion.div>

      <motion.p className="wardrobe-outro" style={{ opacity: outroOpacity }}>
        {t("home.wardrobe.outro")} <span aria-hidden="true">↓</span>
      </motion.p>
    </>
  );
}
