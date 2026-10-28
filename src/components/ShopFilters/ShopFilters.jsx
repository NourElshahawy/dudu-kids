import { useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext.jsx";
import useDialog from "@/hooks/useDialog.js";
import { toggleInList } from "@/utils/shopFilters.js";
import "./ShopFilters.css";

const WIDE_SCREEN = "(min-width: 900px)";

function ChipGroup({ legend, children }) {
  return (
    <fieldset className="filter-group">
      <legend className="filter-group-title">{legend}</legend>
      <div className="filter-chips">{children}</div>
    </fieldset>
  );
}

/**
 * One panel: a sidebar on wide screens, a bottom sheet on phones (open / onClose).
 * options = { sizes: [{ key, label }], colors: [{ key, name, hex }], priceRange: { min, max } | null }
 */
export default function ShopFilters({ filters, options, resultCount, onChange, onClear, open, onClose }) {
  const { t, tn, localize, formatNumber } = useLanguage();
  const closeRef = useDialog(open, onClose);

  // the sheet only exists on phones: close it if the screen becomes wide
  useEffect(() => {
    if (!open) return;
    const media = window.matchMedia(WIDE_SCREEN);
    const handleChange = () => media.matches && onClose();
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, [open, onClose]);

  const update = (changes) => onChange({ ...filters, ...changes });
  const priceValue = (value) => (value === "" ? undefined : Math.max(0, Number(value)));

  return (
    <>
      {open && <div className="shop-filters-backdrop" onClick={onClose} aria-hidden="true" />}

      <aside
        className={`shop-filters ${open ? "shop-filters-open" : ""}`}
        role={open ? "dialog" : undefined}
        aria-modal={open || undefined}
        aria-label={t("filters.title")}
      >
        <div className="shop-filters-header">
          <h2 className="shop-filters-title">{t("filters.title")}</h2>
          <button ref={closeRef} type="button" className="shop-filters-close" onClick={onClose} aria-label={t("common.close")}>
            ✕
          </button>
        </div>

        <div className="shop-filters-body">
          {options.sizes.length > 0 && (
            <ChipGroup legend={t("filters.size")}>
              {options.sizes.map((size) => (
                <label key={size.key} className="filter-chip">
                  <input
                    type="checkbox"
                    checked={filters.sizes.includes(size.key)}
                    onChange={() => update({ sizes: toggleInList(filters.sizes, size.key) })}
                  />
                  <span>{localize(size.label)}</span>
                </label>
              ))}
            </ChipGroup>
          )}

          {options.colors.length > 0 && (
            <ChipGroup legend={t("filters.color")}>
              {options.colors.map((color) => (
                <label key={color.key} className="filter-chip">
                  <input
                    type="checkbox"
                    checked={filters.colors.includes(color.key)}
                    onChange={() => update({ colors: toggleInList(filters.colors, color.key) })}
                  />
                  <span>
                    <span className="filter-swatch" style={{ background: color.hex }} aria-hidden="true" />
                    {localize(color.name)}
                  </span>
                </label>
              ))}
            </ChipGroup>
          )}

          {/* hidden only if no product in this list has a price */}
          {options.priceRange && (
            <fieldset className="filter-group">
              <legend className="filter-group-title">{t("filters.price")}</legend>
              <div className="filter-price">
                <label className="filter-price-field">
                  <span>{t("filters.priceFrom")}</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min="0"
                    placeholder={formatNumber(options.priceRange.min)}
                    value={filters.minPrice ?? ""}
                    onChange={(event) => update({ minPrice: priceValue(event.target.value) })}
                  />
                </label>
                <label className="filter-price-field">
                  <span>{t("filters.priceTo")}</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min="0"
                    placeholder={formatNumber(options.priceRange.max)}
                    value={filters.maxPrice ?? ""}
                    onChange={(event) => update({ maxPrice: priceValue(event.target.value) })}
                  />
                </label>
              </div>
            </fieldset>
          )}

          <label className="filter-switch">
            <input type="checkbox" checked={filters.inStock} onChange={(event) => update({ inStock: event.target.checked })} />
            <span>{t("filters.inStock")}</span>
          </label>
        </div>

        <div className="shop-filters-footer">
          <button type="button" className="button button-secondary" onClick={onClear}>
            {t("filters.clear")}
          </button>
          <button type="button" className="button button-primary shop-filters-apply" onClick={onClose}>
            {t("filters.showResults", { count: tn("plural.pieces", resultCount) })}
          </button>
        </div>
      </aside>
    </>
  );
}
