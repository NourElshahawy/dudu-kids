import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "@/context/CartContext.jsx";
import { useLanguage } from "@/context/LanguageContext.jsx";
import usePageTitle from "@/hooks/usePageTitle.js";
import CartLine from "@/components/CartLine/CartLine.jsx";
import DuduMessage from "@/components/DuduMessage/DuduMessage.jsx";
import OrderTotals from "@/components/OrderTotals/OrderTotals.jsx";
import "./CartPage.css";

export default function CartPage() {
  const { items, ready, count, subtotal, missingSizes, clearCart } = useCart();
  const { t, formatNumber } = useLanguage();
  const [confirmClear, setConfirmClear] = useState(false);
  usePageTitle("pages.cart");

  if (!ready) {
    return (
      <main className="inner-page" role="status">
        <DuduMessage text={t("common.loading")} balloon="blue" compact />
      </main>
    );
  }

  if (!items.length) {
    return (
      <main className="inner-page">
        <div className="page-container">
          <DuduMessage title={t("cart.emptyTitle")} text={t("cart.emptyText")} balloon="mint" headingLevel={1}>
            <Link to="/shop" className="button button-primary">{t("nav.shopAll")}</Link>
          </DuduMessage>
        </div>
      </main>
    );
  }

  const blocked = missingSizes > 0 || subtotal == null;

  return (
    <main className="inner-page">
      <div className="page-container cart-page">
        <h1 className="cart-page-title">
          {t("cart.title")} <span className="cart-page-count">({t("shop.count", { count: formatNumber(count) })})</span>
        </h1>

        <div className="cart-page-layout">
          <section className="cart-page-items" aria-label={t("cart.title")}>
            <ul className="cart-page-list">
              {items.map((item) => (
                <CartLine key={item.key} item={item} />
              ))}
            </ul>

            <div className="cart-page-clear">
              {confirmClear ? (
                <>
                  <span>{t("cart.clearConfirm")}</span>
                  <button type="button" className="cart-page-text-button cart-page-danger" onClick={clearCart}>{t("cart.clearYes")}</button>
                  <button type="button" className="cart-page-text-button" onClick={() => setConfirmClear(false)}>{t("cart.clearNo")}</button>
                </>
              ) : (
                <button type="button" className="cart-page-text-button" onClick={() => setConfirmClear(true)}>{t("cart.clear")}</button>
              )}
            </div>
          </section>

          <aside className="cart-page-summary" aria-label={t("cart.summary")}>
            <h2 className="cart-page-summary-title">{t("cart.summary")}</h2>
            {missingSizes > 0 && (
              <p className="cart-page-warning" role="status">
                {t("cart.missingSizesCount", { count: formatNumber(missingSizes) })}
              </p>
            )}
            <OrderTotals subtotal={subtotal} />
            {blocked ? (
              <button type="button" className="button button-primary" disabled>{t("cart.checkout")}</button>
            ) : (
              <Link to="/checkout" className="button button-primary">{t("cart.checkout")}</Link>
            )}
            <Link to="/shop" className="button button-secondary">{t("cart.keepShopping")}</Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
