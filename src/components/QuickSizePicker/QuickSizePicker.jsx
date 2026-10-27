import { useEffect, useRef } from "react";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { useChildSizeLabel, useChildSizeMap } from "@/context/ChildProfilesContext.jsx";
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
  const bySize = useChildSizeMap();
  const childLabel = useChildSizeLabel();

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

  // keyboard users land on the child's size, or the first size they can pick
  useEffect(() => {
    const panel = panelRef.current;
    (panel?.querySelector(".quick-size-picker-option-child:not(:disabled)") ?? panel?.querySelector("button:not(:disabled)"))?.focus();
  }, [sizes.data, bySize]);

  const productSizes = (sizes.data ?? []).filter((size) => product.sizes.includes(size.key));

  return (
    <div ref={panelRef} className="quick-size-picker" role="dialog" aria-label={t("product.chooseSize")}>
      <p className="quick-size-picker-title">{t("product.chooseSize")}</p>
      <div className="quick-size-picker-options">
        {productSizes.map((size) => {
          const inStock = isSizeInStock(product, size.key);
          const children = bySize.get(size.key);
          const label = [localize(size.label), children && childLabel(children), !inStock && t("product.soldOut")].filter(Boolean).join(" — ");
          return (
            <button
              key={size.key}
              type="button"
              className={`quick-size-picker-option ${children ? "quick-size-picker-option-child" : ""}`}
              disabled={!inStock}
              onClick={() => onPick(size.key)}
              aria-label={label}
            >
              {localize(size.label)}
              {children && <small className="quick-size-picker-child">{childLabel(children)}</small>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
