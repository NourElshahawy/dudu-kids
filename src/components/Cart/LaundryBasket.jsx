import { forwardRef } from "react";
import { useLocation } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { smallImage } from "@/utils/image.js";
import { isBasketHidden } from "@/utils/basket.js";

// The floating basket: shows the last pieces dropped in, opens the cart drawer.
// Not shown on the cart / checkout / thank-you pages (addToCart then skips the falling animation).
const LaundryBasket = forwardRef(function LaundryBasket({ items, count, onOpen, expanded }, ref) {
  const { t, tn, formatNumber } = useLanguage();
  const { pathname } = useLocation();
  const lastItems = items.slice(-3);

  if (isBasketHidden(pathname)) return null;

  return (
    <button
      type="button"
      ref={ref}
      className="laundry-basket"
      aria-label={t("basket.label", { count: tn("plural.pieces", count) })}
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

      {/* key: a new count mounts again, so the pop plays on every change */}
      {count > 0 && (
        <span key={count} className="laundry-basket-count">
          {formatNumber(count)}
        </span>
      )}
    </button>
  );
});

export default LaundryBasket;
