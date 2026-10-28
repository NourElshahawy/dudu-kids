import { useEffect, useRef, useState } from "react";
import { useCart } from "@/context/CartContext.jsx";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { remainingOf } from "@/utils/giftList.js";
import { productImageProps } from "@/utils/image.js";
import ProductPrice from "@/components/ProductPrice/ProductPrice.jsx";
import QuantityStepper from "@/components/QuantityStepper/QuantityStepper.jsx";
import "./GuestGiftItem.css";

const ADDED_MS = 2500;

/** Family view of one gift: status + "اشتري الهدية دي" (goes to the basket tagged with the list) */
export default function GuestGiftItem({ list, item, product, sizeLabel }) {
  const { addToCart } = useCart();
  const { t, localize, formatNumber } = useLanguage();
  const imageRef = useRef(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const name = localize(product.name);
  const remaining = remainingOf(item);
  const inStock = product.stock[item.size] ?? 0;
  const max = Math.min(remaining, inStock);
  const status = remaining === 0 ? "taken" : item.reservedQuantity > 0 ? "partly" : "available";

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), ADDED_MS);
    return () => clearTimeout(timer);
  }, [added]);

  const buy = () => {
    addToCart(product, imageRef.current, {
      size: item.size,
      quantity: Math.min(quantity, max),
      gift: { listId: list.id, itemId: item.id, max: remaining, babyName: list.babyName, parentName: list.parentName },
    });
    setAdded(true);
    setQuantity(1);
  };

  return (
    <li className={`guest-gift-item guest-gift-item-${status}`} data-category={product.category}>
      <img ref={imageRef} {...productImageProps(product.images[0], "(max-width: 600px) 30vw, 160px")} alt="" loading="lazy" className="guest-gift-item-image" />

      <div className="guest-gift-item-body">
        <span className={`guest-gift-item-status guest-gift-item-status-${status}`}>
          {status === "taken" && t("giftList.guest.taken")}
          {status === "partly" && t("giftList.guest.partly", { left: formatNumber(remaining) })}
          {status === "available" &&
            (item.quantity > 1 ? t("giftList.guest.availableMany", { count: formatNumber(item.quantity) }) : t("giftList.guest.available"))}
        </span>
        <h3 className="guest-gift-item-name">{name}</h3>
        <span className="guest-gift-item-meta">{t("product.size")}: <bdi>{sizeLabel(item.size)}</bdi></span>
        <ProductPrice price={product.price} compareAtPrice={product.compareAtPrice} />

        {remaining > 0 &&
          (inStock > 0 ? (
            <div className="guest-gift-item-buy">
              {max > 1 && <QuantityStepper value={quantity} onChange={setQuantity} max={max} label={t("cart.quantityFor", { name })} />}
              <button type="button" className="button button-primary guest-gift-item-button" onClick={buy} aria-label={t("giftList.guest.buyNamed", { name })}>
                {t("giftList.guest.buy")}
              </button>
            </div>
          ) : (
            <p className="guest-gift-item-note">{t("giftList.guest.outOfStock")}</p>
          ))}
        <p className="guest-gift-item-added" role="status">{added && t("giftList.guest.added")}</p>
      </div>
    </li>
  );
}
