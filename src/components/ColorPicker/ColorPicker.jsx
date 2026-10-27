import { useLanguage } from "@/context/LanguageContext.jsx";
import "./ColorPicker.css";

/** Colour swatches (radio buttons); the chosen colour's name is shown next to the title */
export default function ColorPicker({ colors, value, onChange }) {
  const { t, localize } = useLanguage();
  const selected = colors.find((color) => color.key === value);

  return (
    <fieldset className="color-picker">
      <legend className="color-picker-title">
        {t("product.color")}: <span className="color-picker-current">{selected ? localize(selected.name) : ""}</span>
      </legend>
      <div className="color-picker-options">
        {colors.map((color) => (
          <label key={color.key} className="color-picker-option">
            <input
              type="radio"
              name="color"
              value={color.key}
              checked={value === color.key}
              onChange={() => onChange(color.key)}
              aria-label={localize(color.name)}
            />
            <span style={{ background: color.hex }} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
