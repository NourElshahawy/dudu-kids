import { useMemo, useRef } from "react";
import { motion, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import { products } from "@/data/products.js";
import { useCart } from "@/context/CartContext.jsx";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { GIFT_ITEMS, TIMING, buildLayout } from "./giftLayout.js";
import GiftItem from "./GiftItem.jsx";

const SCENE = "/scene";
const giftProducts = GIFT_ITEMS.map((id) => products.find((product) => product.id === id));

const CONFETTI = Array.from({ length: 26 }, (_, index) => ({
  src: ["star-1", "star-2", "star-4", "sparkle-1", "sparkle-2", "heart-1", "heart-2", "star-5"][index % 8],
  left: `${(index * 37) % 100}%`,
  size: 14 + ((index * 7) % 14),
  delay: -((index * 0.43) % 4),
  duration: 3.2 + ((index * 0.31) % 2),
}));

export default function GiftScene({ width, height, progress }) {
  const { addToCart } = useCart();
  const { t, formatPrice, formatNumber } = useLanguage();
  const layout = useMemo(() => buildLayout(width, height), [width, height]);
  const imageRefs = useRef([]);

  const { box } = layout;
  const boxScale = box.width / 300; // the svg pieces are drawn for a 300-wide box
  const boxLeft = box.centerX - box.width / 2;

  // ---- box wiggles while Dudu is inside ----
  const wiggle = useTransform(progress, (p) => (p < TIMING.bowStart ? "gift-wiggle" : "none"));

  // ---- bow unties ----
  const bowRange = [TIMING.bowStart, TIMING.bowEnd];
  const bowLeftX = useTransform(progress, bowRange, [0, -90]);
  const bowRightX = useTransform(progress, bowRange, [0, 90]);
  const bowY = useTransform(progress, bowRange, [0, 160]);
  const bowLeftRotate = useTransform(progress, bowRange, [0, -70]);
  const bowRightRotate = useTransform(progress, bowRange, [0, 70]);
  const bowOpacity = useTransform(progress, [TIMING.bowStart + 0.05, TIMING.bowEnd], [1, 0]);

  // ---- lid flies away ----
  const lidRange = [TIMING.lidStart, TIMING.lidEnd];
  const lidY = useTransform(progress, lidRange, [0, -2200]);
  const lidOpacity = useTransform(progress, [TIMING.lidEnd - 0.04, TIMING.lidEnd], [1, 0]);
  const lidX = useTransform(progress, lidRange, [0, 180]);
  const lidRotate = useTransform(progress, lidRange, [0, 35]);

  // ---- light from inside the box ----
  const raysOpacity = useTransform(progress, [TIMING.raysStart, TIMING.raysEnd], [0, 1]);
  const raysScale = useTransform(progress, [TIMING.raysStart, TIMING.raysEnd], [0.3, 1]);

  // ---- Dudu jumps out ----
  const duduRange = [TIMING.duduStart, (TIMING.duduStart + TIMING.duduEnd) / 2, TIMING.duduEnd];
  const duduHeight = layout.dudu.height;
  const duduWidth = duduHeight * (793 / 977);
  const duduY = useTransform(progress, duduRange, [box.top + duduHeight + 20, box.top - 160, box.top + 8]);
  const duduRotate = useTransform(progress, duduRange, [0, -10, 0]);
  const duduOpacity = useTransform(progress, [TIMING.duduStart, TIMING.duduStart + 0.01], [0, 1]);
  const confettiOpacity = useTransform(progress, [TIMING.duduStart + 0.05, TIMING.duduEnd], [0, 1]);

  // ---- texts ----
  const introOpacity = useTransform(progress, [0, TIMING.bowStart], [1, 0]);
  const middleOpacity = useTransform(progress, [TIMING.raysStart, TIMING.raysEnd, TIMING.duduStart, TIMING.panelStart], [0, 1, 1, 0]);
  const panelOpacity = useTransform(progress, [TIMING.panelStart, TIMING.panelEnd], [0, 1]);
  const panelPointer = useTransform(panelOpacity, (value) => (value > 0.6 ? "auto" : "none"));

  const total = giftProducts.every((product) => product.price != null)
    ? giftProducts.reduce((sum, product) => sum + product.price, 0)
    : null;

  const addWholeSet = () => {
    giftProducts.forEach((product, index) => {
      setTimeout(() => addToCart(product, imageRefs.current[index]), index * 180);
    });
  };

  return (
    <>
      <motion.div className="gift-confetti" style={{ opacity: confettiOpacity }} aria-hidden="true">
        {CONFETTI.map((piece, index) => (
          <img
            key={index}
            src={`/sky/${piece.src}.webp`}
            alt=""
            style={{
              left: piece.left,
              width: piece.size,
              animationDelay: `${piece.delay}s`,
              animationDuration: `${piece.duration}s`,
            }}
          />
        ))}
      </motion.div>

      <div
        className="gift-stage"
        style={{
          left: layout.left,
          top: layout.top,
          width: layout.width,
          height: layout.height,
          transform: `scale(${layout.fit})`,
        }}
      >
        <motion.div
          className="gift-rays"
          style={{ left: box.centerX, top: box.top + 20, opacity: raysOpacity, scale: raysScale }}
          aria-hidden="true"
        />

        {giftProducts.map((product, index) => (
          <GiftItem
            key={product.id}
            ref={(element) => (imageRefs.current[index] = element)}
            product={product}
            index={index}
            spot={layout.items[index]}
            layout={layout}
            progress={progress}
            onAdd={addToCart}
          />
        ))}

        <motion.img
          src="/mascot/jump.webp"
          alt={t("home.gift.duduAlt")}
          className="gift-dudu"
          style={{
            left: box.centerX - duduWidth / 2,
            top: -duduHeight,
            width: duduWidth,
            height: duduHeight,
            y: duduY,
            rotate: duduRotate,
            opacity: duduOpacity,
          }}
        />

        <motion.div
          className="gift-box"
          style={{ left: boxLeft, top: box.top - 96 * boxScale, width: 300, scale: boxScale, animationName: wiggle }}
        >
          <img src={`${SCENE}/gift-box-base.svg`} alt="" className="gift-box-base" />

          <motion.div className="gift-box-top" style={{ x: lidX, y: lidY, rotate: lidRotate, opacity: lidOpacity }}>
            <img src={`${SCENE}/gift-box-lid.svg`} alt="" className="gift-box-lid" />
            <motion.img
              src={`${SCENE}/gift-bow-left.svg`}
              alt=""
              className="gift-box-bow-left"
              style={{ x: bowLeftX, y: bowY, rotate: bowLeftRotate, opacity: bowOpacity }}
            />
            <motion.img
              src={`${SCENE}/gift-bow-right.svg`}
              alt=""
              className="gift-box-bow-right"
              style={{ x: bowRightX, y: bowY, rotate: bowRightRotate, opacity: bowOpacity }}
            />
            <motion.img
              src={`${SCENE}/gift-bow-knot.svg`}
              alt=""
              className="gift-box-knot"
              style={{ opacity: bowOpacity }}
            />
          </motion.div>
        </motion.div>
      </div>

      <div className={`gift-text ${layout.tall ? "gift-text-top" : "gift-text-side"}`}>
        <motion.div className="gift-text-block" style={{ opacity: introOpacity }}>
          <p className="gift-eyebrow">{t("home.gift.introEyebrow")}</p>
          <h2 className="gift-title">{t("home.gift.introTitle")}</h2>
          <p className="gift-description">{t("home.gift.introDescription")}</p>
        </motion.div>

        <motion.div className="gift-text-block" style={{ opacity: middleOpacity }}>
          <p className="gift-eyebrow">{t("home.gift.setEyebrow")}</p>
          <h2 className="gift-title">{t("home.gift.setTitle")}</h2>
          <p className="gift-description">{t("home.gift.setDescription")}</p>
        </motion.div>

        <motion.div className="gift-text-block gift-panel" style={{ opacity: panelOpacity, pointerEvents: panelPointer }}>
          <p className="gift-eyebrow">{t("home.gift.panelEyebrow")}</p>
          <h2 className="gift-title">
            <Link to="/shop/gifts" className="gift-title-link">{t("home.gift.panelTitle")}</Link>
          </h2>
          <p className="gift-description">
            {t("common.pieces", { count: formatNumber(giftProducts.length) })}
            {total != null && <> · {formatPrice(total)}</>}
          </p>
          <div className="gift-actions">
            <button type="button" className="gift-button gift-button-primary" onClick={addWholeSet}>
              {t("home.gift.addSet")}
            </button>
            <Link to="/gift-list/new" className="gift-button">{t("home.gift.giftList")}</Link>
          </div>
        </motion.div>
      </div>
    </>
  );
}
