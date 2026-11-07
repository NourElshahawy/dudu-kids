import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { getSizes } from "@/services/catalog.js";
import useAsync from "@/hooks/useAsync.js";
import { smallImage } from "@/utils/image.js";
import { giftTagText } from "@/utils/giftList.js";
import OrderTotals from "@/components/OrderTotals/OrderTotals.jsx";

/** Order summary next to the checkout form */
export default function CheckoutSummary({ items, subtotal, shippingFee, shippingHint, deliveryHint }) {
  const { t, localize, formatNumber, formatPrice } = useLanguage();
  const sizes = useAsync(getSizes);
  const sizeLabel = (key) => localize(sizes.data?.find((size) => size.key === key)?.label) || key;

  return (
    <aside className="checkout-summary" aria-labelledby="checkout-summary-title">
      <div className="checkout-summary-header">
        <h2 id="checkout-summary-title" className="checkout-section-title">{t("cart.summary")}</h2>
        <Link to="/cart" className="checkout-summary-edit">{t("checkout.editCart")}</Link>
      </div>

      <ul className="checkout-summary-items">
        {items.map((item) => (
          <li key={item.key} className="checkout-summary-item">
            <span className="checkout-summary-image">
              <img src={smallImage(item.product.images[0])} alt="" loading="lazy" />
              <span className="checkout-summary-quantity">{formatNumber(item.quantity)}</span>
            </span>
            <span className="checkout-summary-text">
              <span className="checkout-summary-name">{localize(item.product.name)}</span>
              <span className="checkout-summary-size">
                {t("product.size")}: <bdi>{sizeLabel(item.size)}</bdi>
                {item.product.colors.length > 1 && item.color && (
                  <> · {t("product.color")}: {localize(item.product.colors.find((color) => color.key === item.color)?.name)}</>
                )}
              </span>
              {item.gift && <span className="checkout-summary-gift">🎁 {giftTagText(item.gift, t)}</span>}
            </span>
            {item.product.price != null && (
              <span className="checkout-summary-price">{formatPrice(item.product.price * item.quantity)}</span>
            )}
          </li>
        ))}
      </ul>

      <OrderTotals subtotal={subtotal} shippingFee={shippingFee} shippingHint={shippingHint} />
      {deliveryHint && <p className="checkout-summary-delivery"><span aria-hidden="true">🚚</span> {deliveryHint}</p>}
    </aside>
  );
}
