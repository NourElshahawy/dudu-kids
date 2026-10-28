import { useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useIsPresent } from "framer-motion";
import { useCart } from "@/context/CartContext.jsx";
import { useLanguage } from "@/context/LanguageContext.jsx";
import useDialog from "@/hooks/useDialog.js";
import ReducedMotion from "@/components/ReducedMotion/ReducedMotion.jsx";
import CartLine from "@/components/CartLine/CartLine.jsx";
import DuduMessage from "@/components/DuduMessage/DuduMessage.jsx";
import OrderTotals from "@/components/OrderTotals/OrderTotals.jsx";
import "./CartDrawer.css";

function DrawerContent({ onClose }) {
  const { items, count, subtotal, missingSizes } = useCart();
  const { t, dir, formatNumber } = useLanguage();
  const navigate = useNavigate();
  const closeRef = useDialog(true, onClose);
  // while closing, nothing in the drawer may catch clicks
  const isPresent = useIsPresent();
  const from = dir === "rtl" ? "100%" : "-100%"; // slides in from the inline-start side

  return (
    <div className="cart-drawer-layer" style={{ pointerEvents: isPresent ? "auto" : "none" }}>
      <motion.div
        className="cart-drawer-backdrop"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        aria-hidden="true"
      />
      <motion.aside
        className="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        initial={{ x: from }}
        animate={{ x: 0 }}
        exit={{ x: from }}
        transition={{ type: "tween", duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        <header className="cart-drawer-header">
          <h2 id="cart-drawer-title" className="cart-drawer-title">
            {t("cart.title")} <span className="cart-drawer-count">({formatNumber(count)})</span>
          </h2>
          <button ref={closeRef} type="button" className="cart-drawer-close" onClick={onClose} aria-label={t("common.close")}>
            ✕
          </button>
        </header>

        {items.length === 0 ? (
          <div className="cart-drawer-empty">
            <DuduMessage title={t("cart.emptyTitle")} text={t("cart.emptyText")} balloon="mint" compact>
              <Link to="/shop" className="button button-primary">{t("nav.shopAll")}</Link>
            </DuduMessage>
          </div>
        ) : (
          <>
            <ul className="cart-drawer-items">
              {items.map((item) => (
                <CartLine key={item.key} item={item} onNavigate={onClose} />
              ))}
            </ul>

            <footer className="cart-drawer-footer">
              {missingSizes > 0 && <p className="cart-drawer-warning" role="status">{t("cart.missingSizes")}</p>}
              <OrderTotals subtotal={subtotal} />
              <div className="cart-drawer-actions">
                <button
                  type="button"
                  className="button button-primary"
                  disabled={missingSizes > 0 || subtotal == null}
                  onClick={() => navigate("/checkout")}
                >
                  {t("cart.checkout")}
                </button>
                <Link to="/cart" className="button button-secondary">{t("cart.viewCart")}</Link>
              </div>
            </footer>
          </>
        )}
      </motion.aside>
    </div>
  );
}

/**
 * The basket opens this side drawer. It closes on Esc, backdrop click and any navigation.
 * Loaded on demand (see CartContext): it mounts already open the first time.
 */
export default function CartDrawer() {
  const { drawerOpen, closeCart } = useCart();
  const { key } = useLocation();
  const shownAt = useRef(key);

  // a new page closes it (not the page it was opened on)
  useEffect(() => {
    if (shownAt.current === key) return;
    shownAt.current = key;
    closeCart();
  }, [key, closeCart]);

  return (
    <ReducedMotion>
      <AnimatePresence>{drawerOpen && <DrawerContent key="cart-drawer" onClose={closeCart} />}</AnimatePresence>
    </ReducedMotion>
  );
}
