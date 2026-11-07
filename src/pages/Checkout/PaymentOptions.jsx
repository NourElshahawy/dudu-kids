import { useLanguage } from "@/context/LanguageContext.jsx";
import { paymentDetails } from "@/config/shop.js";
import { PAYMENT_METHODS } from "./checkoutForm.js";

/** Payment methods as big radio cards (UI only — nothing is charged yet) */
export default function PaymentOptions({ value, onChange }) {
  const { t, localize } = useLanguage();
  // shop-specific notes live in config/shop.js, the general ones in the locale files
  const note = (key) => (paymentDetails[key] ? localize(paymentDetails[key].note) : t(`checkout.payment.${key}.note`));

  return (
    <div className="payment-options" role="radiogroup" aria-label={t("checkout.paymentTitle")}>
      {PAYMENT_METHODS.map((method) => (
        <label key={method.key} className="payment-option">
          <input
            type="radio"
            name="payment"
            id={method.key === value ? "field-payment" : undefined}
            value={method.key}
            checked={value === method.key}
            onChange={() => onChange(method.key)}
          />
          <span className="payment-option-card">
            <span className="payment-option-icon" aria-hidden="true">{method.icon}</span>
            <span className="payment-option-text">
              <span className="payment-option-name">{t(`checkout.payment.${method.key}.name`)}</span>
              <span className="payment-option-note">{note(method.key)}</span>
              {method.key !== "cod" && <span className="payment-option-whatsapp">{t("checkout.payment.viaWhatsapp")}</span>}
            </span>
          </span>
        </label>
      ))}
    </div>
  );
}
