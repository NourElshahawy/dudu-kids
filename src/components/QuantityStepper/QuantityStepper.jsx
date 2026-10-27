import { useLanguage } from "@/context/LanguageContext.jsx";
import "./QuantityStepper.css";

/** − 2 + (also used by the cart in phase 3) */
export default function QuantityStepper({ value, onChange, min = 1, max = 99, label }) {
  const { t, formatNumber } = useLanguage();

  return (
    <div className="quantity-stepper" role="group" aria-label={label ?? t("product.quantity")}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={t("product.decrease")}>
        −
      </button>
      <output aria-live="polite">{formatNumber(value)}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={t("product.increase")}>
        +
      </button>
    </div>
  );
}
