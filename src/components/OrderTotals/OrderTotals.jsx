import { useLanguage } from "@/context/LanguageContext.jsx";
import "./OrderTotals.css";

/**
 * Subtotal / delivery / total.
 * subtotal null = a piece has no price yet → a friendly note instead of totals.
 * shippingFee undefined = not known yet ("calculated at checkout" / "choose your governorate").
 */
export default function OrderTotals({ subtotal, shippingFee, shippingHint }) {
  const { t, formatPrice } = useLanguage();

  if (subtotal == null) return <p className="order-totals-note">{t("cart.unpricedNote")}</p>;

  const hasShipping = shippingFee != null;

  return (
    <dl className="order-totals">
      <div className="order-totals-row">
        <dt>{t("cart.subtotal")}</dt>
        <dd>{formatPrice(subtotal)}</dd>
      </div>
      <div className="order-totals-row">
        <dt>{t("cart.shipping")}</dt>
        <dd className={hasShipping ? "" : "order-totals-pending"}>{hasShipping ? formatPrice(shippingFee) : shippingHint ?? t("cart.shippingAtCheckout")}</dd>
      </div>
      {hasShipping && (
        <div className="order-totals-row order-totals-total">
          <dt>{t("cart.total")}</dt>
          <dd>{formatPrice(subtotal + shippingFee)}</dd>
        </div>
      )}
    </dl>
  );
}
