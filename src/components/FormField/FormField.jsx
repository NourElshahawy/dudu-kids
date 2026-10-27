import { useLanguage } from "@/context/LanguageContext.jsx";
import "./FormField.css";

/**
 * Label + control + hint + error message.
 * The control gets its id / aria props from useForm().field(name):
 * <FormField label="..." name="phone" error={form.error("phone")}><input {...form.field("phone")} /></FormField>
 */
export default function FormField({ label, name, error, hint, optional = false, className = "", children }) {
  const { t } = useLanguage();
  const id = `field-${name}`;

  return (
    <div className={`form-field ${error ? "form-field-invalid" : ""} ${className}`}>
      <label htmlFor={id} className="form-field-label">
        {label}
        {optional && <span className="form-field-optional"> ({t("validation.optional")})</span>}
      </label>
      {children}
      {hint && !error && <p className="form-field-hint">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="form-field-error">
          {t(error)}
        </p>
      )}
    </div>
  );
}
