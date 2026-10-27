import { useLanguage } from "@/context/LanguageContext.jsx";
import { useChildSizeLabel, useChildSizeMap } from "@/context/ChildProfilesContext.jsx";
import { isSizeInStock } from "@/utils/product.js";
import "./SizePicker.css";

/**
 * Radio buttons for the product's sizes; sold-out sizes are shown but disabled.
 * name: give each picker its own when several are on one screen (e.g. the outfit card).
 * Sizes the parent's children wear now ("دودو بيكبر معاك") are marked "مقاس يوسف".
 */
export default function SizePicker({ product, sizes, value, onChange, invalid = false, describedBy, name = "size" }) {
  const { t, localize } = useLanguage();
  const productSizes = sizes.filter((size) => product.sizes.includes(size.key));
  const bySize = useChildSizeMap();
  const childLabel = useChildSizeLabel();

  return (
    <fieldset className={`size-picker ${invalid ? "size-picker-invalid" : ""}`} aria-describedby={describedBy}>
      <legend className="size-picker-title">{t("product.size")}</legend>
      <div className="size-picker-options">
        {productSizes.map((size) => {
          const inStock = isSizeInStock(product, size.key);
          const children = bySize.get(size.key);
          return (
            <label key={size.key} className={`size-picker-option ${children ? "size-picker-option-child" : ""}`}>
              <input
                type="radio"
                name={name}
                value={size.key}
                checked={value === size.key}
                disabled={!inStock}
                onChange={() => onChange(size.key)}
              />
              <span>
                {localize(size.label)}
                {!inStock && <small className="size-picker-sold-out">{t("product.soldOut")}</small>}
                {children && <small className="size-picker-child">{childLabel(children)}</small>}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
