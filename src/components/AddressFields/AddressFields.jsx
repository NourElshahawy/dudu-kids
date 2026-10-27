import { useLanguage } from "@/context/LanguageContext.jsx";
import { getGovernorates } from "@/services/shipping.js";
import useAsync from "@/hooks/useAsync.js";
import FormField from "@/components/FormField/FormField.jsx";
import "./AddressFields.css";

/** Governorate, city, street, building / floor / apartment, landmark — wired to a useForm() object */
export default function AddressFields({ form }) {
  const { t, localize } = useLanguage();
  const governorates = useAsync(getGovernorates);

  return (
    <div className="address-fields">
      <FormField label={t("checkout.governorate")} name="governorate" error={form.error("governorate")}>
        <select {...form.field("governorate")} autoComplete="address-level1">
          <option value="">{t("checkout.chooseGovernorate")}</option>
          {(governorates.data ?? []).map((entry) => (
            <option key={entry.key} value={entry.key}>{localize(entry.name)}</option>
          ))}
        </select>
      </FormField>
      <FormField label={t("checkout.city")} name="city" error={form.error("city")}>
        <input {...form.field("city")} type="text" autoComplete="address-level2" maxLength={80} />
      </FormField>
      <FormField label={t("checkout.street")} name="street" error={form.error("street")}>
        <input {...form.field("street")} type="text" autoComplete="address-line1" maxLength={120} />
      </FormField>
      <div className="address-fields-row">
        <FormField label={t("checkout.building")} name="building" error={form.error("building")}>
          <input {...form.field("building")} type="text" maxLength={20} />
        </FormField>
        <FormField label={t("checkout.floor")} name="floor" optional>
          <input {...form.field("floor")} type="text" maxLength={10} />
        </FormField>
        <FormField label={t("checkout.apartment")} name="apartment" optional>
          <input {...form.field("apartment")} type="text" maxLength={10} />
        </FormField>
      </div>
      <FormField label={t("checkout.landmark")} name="landmark" optional hint={t("checkout.landmarkHint")}>
        <input {...form.field("landmark")} type="text" maxLength={120} />
      </FormField>
    </div>
  );
}
