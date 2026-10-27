import { useRef } from "react";
import { motion, useSpring, useTransform } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { HANGER_DROP, JACKET_WIDTH, ROD, SHOWCASE, focusOf } from "./wardrobeLayout.js";
import Hanger from "./Hanger.jsx";

export default function HangingJacket({ product, x, index, dudu, showcaseX, onAdd }) {
  const imageRef = useRef(null);
  const { t, localize, formatPrice } = useLanguage();
  const name = localize(product.name);

  // 0 = on the rod, 1 = out on the showcase stand
  const focusTarget = useTransform(dudu, (state) => focusOf(state, index));
  const focus = useSpring(focusTarget, { stiffness: 110, damping: 22 });

  // Dudu bumps into it while sliding → it swings a little
  const bump = useTransform(dudu, (state) => {
    if (!state.zipping) return 0;
    const distance = (state.x - x) / 55;
    return 18 * Math.exp(-distance * distance);
  });
  const swing = useSpring(bump, { stiffness: 70 + index * 6, damping: 5 });
  const rotate = useTransform([swing, focus], ([angle, f]) => angle * (1 - f));

  // comes down and forward to the showcase
  const moveX = useTransform([focus, showcaseX], ([f, centerX]) => (centerX - x) * f);
  const moveY = useTransform(focus, (f) => (SHOWCASE.y - ROD.y) * f);
  const scale = useTransform(focus, (f) => 1 + (SHOWCASE.scale - 1) * f);
  const zIndex = useTransform(focus, (f) => (f > 0.02 ? 30 : 0));
  const tagOpacity = useTransform(focus, [0.6, 1], [0, 1]);
  const tagPointer = useTransform(focus, (f) => (f > 0.8 ? "auto" : "none"));

  return (
    <motion.div
      className="hanging-jacket"
      style={{
        left: x - JACKET_WIDTH / 2,
        top: ROD.y - 14,
        width: JACKET_WIDTH,
        x: moveX,
        y: moveY,
        scale,
        rotate,
        zIndex,
      }}
    >
      <Hanger />
      <button
        type="button"
        className="hanging-jacket-button"
        style={{ marginTop: HANGER_DROP - 22 }}
        onClick={() => onAdd(product, imageRef.current)}
        aria-label={t("product.addNamedToCart", { name })}
      >
        <img ref={imageRef} src={product.images[0]} alt={name} draggable="false" />
      </button>

      <motion.div className="jacket-tag" style={{ opacity: tagOpacity, pointerEvents: tagPointer }}>
        <span className="jacket-tag-name">{name}</span>
        <span className="jacket-tag-price">{formatPrice(product.price)}</span>
        <button type="button" className="jacket-tag-add" onClick={() => onAdd(product, imageRef.current)}>
          {t("product.addToCart")}
        </button>
      </motion.div>
    </motion.div>
  );
}
