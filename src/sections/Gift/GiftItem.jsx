import { forwardRef } from "react";
import { motion, useTransform } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { itemRange } from "./giftLayout.js";

// A piece comes out of the box folded, flies up and unfolds in the air
const GiftItem = forwardRef(function GiftItem({ product, index, spot, layout, progress, onAdd }, imageRef) {
  const { t, localize, formatPrice } = useLanguage();
  const name = localize(product.name);
  const [start, end] = itemRange(index);
  const middle = (start + end) / 2;
  const range = [start, middle, end];

  const fromX = layout.box.centerX;
  const fromY = layout.box.top + 60;
  const peakY = Math.min(fromY, spot.y) - 120;

  const x = useTransform(progress, range, [fromX, (fromX + spot.x) / 2, spot.x]);
  const y = useTransform(progress, range, [fromY, peakY, spot.y]);
  const scaleX = useTransform(progress, range, [0.3, 0.75, 1]);
  const scaleY = useTransform(progress, range, [0.12, 0.55, 1]);
  const rotate = useTransform(progress, range, [0, index === 1 ? -8 : index === 0 ? -16 : 16, 0]);
  const opacity = useTransform(progress, [start, start + 0.01], [0, 1]);
  const tagOpacity = useTransform(progress, [end - 0.02, end + 0.03], [0, 1]);
  const tagPointer = useTransform(tagOpacity, (value) => (value > 0.6 ? "auto" : "none"));

  return (
    <motion.div className="gift-item" style={{ x, y, opacity, width: spot.width, marginLeft: -spot.width / 2 }}>
      <motion.button
        type="button"
        className="gift-item-button"
        style={{ scaleX, scaleY, rotate }}
        onClick={() => onAdd(product, imageRef.current)}
        aria-label={t("product.addNamedToCart", { name })}
      >
        <img ref={imageRef} src={product.images[0]} alt={name} draggable="false" />
      </motion.button>

      <motion.div className="gift-item-tag" style={{ opacity: tagOpacity, pointerEvents: tagPointer }}>
        <span className="gift-item-name">{name}</span>
        <span className="gift-item-price">{formatPrice(product.price)}</span>
        <button type="button" className="gift-item-add" onClick={() => onAdd(product, imageRef.current)}>
          {t("product.addToCart")}
        </button>
      </motion.div>
    </motion.div>
  );
});

export default GiftItem;
