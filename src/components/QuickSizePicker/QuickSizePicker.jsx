import { useEffect, useRef } from "react";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { getSizes } from "@/services/catalog.js";
import useAsync from "@/hooks/useAsync.js";
import { isSizeInStock } from "@/utils/product.js";
import "./QuickSizePicker.css";

/**
 * Small size chooser that opens over a product card's image.
 * Closes on a click outside (except on `toggleRef`, the button that opens it) and on Escape.
 */
export default function QuickSizePicker({ product, onPick, onClose, toggleRef }) {
  const { t, localize } = useLanguage();
  const sizes = useAsync(getSizes);
  const panelRef = useRef(null);

  useEffect(() => {
    const handlePointer = (event) => {
      if (panelRef.current?.contains(event.target) || toggleRef.current?.contains(event.target)) return;
      onClose();
    };
    const handleKey = (event) => {
      if (event.key !== "Escape") return;
      onClose();
      toggleRef.current?.focus();
    };
    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [onClose, toggleRef]);

  // keyboard users land on the first size they can pick
  useEffect(() => {
    panelRef.current?.querySelector("button:not(:disabled)")?.focus();
  }, [sizes.data]);

  const productSizes = (sizes.data ?? []).filter((size) => product.sizes.includes(size.key));

  return (
    <div ref={panelRef} className="quick-size-picker" role="dialog" aria-label={t("product.chooseSize")}>
      <p className="quick-size-picker-title">{t("product.chooseSize")}</p>
      <div className="quick-size-picker-options">
        {productSizes.map((size) => {
          const inStock = isSizeInStock(product, size.key);
          return (
            <button
              key={size.key}
              type="button"
              className="quick-size-picker-option"
              disabled={!inStock}
              onClick={() => onPick(size.key)}
              aria-label={inStock ? localize(size.label) : `${localize(size.label)} — ${t("product.soldOut")}`}
            >
              {localize(size.label)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
