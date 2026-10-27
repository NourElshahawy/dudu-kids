import { useRef } from "react";
import { motion, useSpring, useTransform } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { ropeY } from "./clotheslineLayout.js";
import { productImageProps } from "@/utils/image.js";

const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));

export default function HangingItem({ entry, index, layout, dudu, velocity, onAdd }) {
  const { product, centerX } = entry;
  const imageRef = useRef(null);
  const { t, localize, formatPrice } = useLanguage();
  const name = localize(product.name);

  // follows the rope (it dips when Dudu walks near it)
  const y = useTransform(dudu, (state) => ropeY(layout, centerX, state.onRope ? state : null));

  // swings with scroll speed, then keeps swinging a bit after you stop
  const push = useTransform(velocity, (value) => clamp(value * 70, 16));
  const swing = useSpring(push, { stiffness: 55 + (index % 3) * 12, damping: 4.5, mass: 1 });

  const pinHeight = layout.itemWidth * 0.34;

  return (
    <motion.div
      className="hanging-item"
      style={{ left: centerX - layout.itemWidth / 2, width: layout.itemWidth, y, "--pin-height": `${pinHeight}px` }}
    >
      <motion.button
        type="button"
        className="hanging-garment"
        style={{ rotate: swing, animationDelay: `${(index % 4) * -0.7}s` }}
        onClick={() => onAdd(product, imageRef.current)}
        aria-label={t("product.addNamedToCart", { name })}
      >
        <img ref={imageRef} {...productImageProps(product.images[0], "(max-width: 760px) 30vw, 200px")} alt={name} draggable="false" />
        <span className="garment-tag">
          <span className="garment-name">{name}</span>
          <span className="garment-price">{formatPrice(product.price)}</span>
        </span>
      </motion.button>

      <img src="/scene/clothespin.svg" alt="" className="clothespin clothespin-right" />
      <img src="/scene/clothespin.svg" alt="" className="clothespin clothespin-left" />
    </motion.div>
  );
}
