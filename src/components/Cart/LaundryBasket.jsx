import { forwardRef } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { smallImage } from "@/utils/image.js";
import { isBasketHidden } from "@/utils/basket.js";

// The floating basket: shows the last pieces dropped in, opens the cart drawer.
// Not shown on the cart / checkout / thank-you pages (addToCart then skips the falling animation).
const LaundryBasket = forwardRef(function LaundryBasket({ items, count, onOpen, expanded }, ref) {
  const { t, formatNumber } = useLanguage();
  const { pathname } = useLocation();
  const lastItems = items.slice(-3);

  if (isBasketHidden(pathname)) return null;

  return (
    <button
      type="button"
      ref={ref}
      className="laundry-basket"
      aria-label={t("basket.label", { count: formatNumber(count) })}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      onClick={onOpen}
    >
      <img src="/scene/laundry-basket-back.svg" alt="" className="laundry-basket-layer" />
      <div className="laundry-basket-contents">
        {lastItems.map((item, index) => (
          <img
            key={item.key}
            src={smallImage(item.product.images[0])}
            alt=""
            style={{ rotate: `${(index - 1) * 14}deg`, translate: `${(index - 1) * 22}% 0` }}
          />
        ))}
      </div>
      <img src="/scene/laundry-basket-front.svg" alt="" className="laundry-basket-layer" />

      <AnimatePresence>
        {count > 0 && (
          <motion.span
            key={count}
            className="laundry-basket-count"
            initial={{ scale: 0.4 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 14 }}
          >
            {formatNumber(count)}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
});

export default LaundryBasket;
