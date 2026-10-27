import { useLanguage } from "@/context/LanguageContext.jsx";
import FormField from "@/components/FormField/FormField.jsx";
import AddressFields from "@/components/AddressFields/AddressFields.jsx";
import { giftListTitle, todayISO } from "@/utils/giftList.js";
import { MESSAGE_MAX } from "./giftListForm.js";
import "./GiftListDetailsFields.css";

/** Baby name, parent name, sebou date, message and the optional delivery address — wired to a useForm() object */
export default function GiftListDetailsFields({ form }) {
  const { t } = useLanguage();
  const { values } = form;
  const preview = values.babyName.trim() || values.parentName.trim()
    ? giftListTitle({ babyName: values.babyName.trim(), parentName: values.parentName.trim() }, t)
    : null;

  return (
    <div className="gift-details-fields">
      <FormField label={t("giftList.form.babyName")} name="babyName" optional hint={t("giftList.form.babyNameHint")}>
        <input {...form.field("babyName")} type="text" maxLength={40} />
      </FormField>
      <FormField label={t("giftList.form.parentName")} name="parentName" error={form.error("parentName")} hint={t("giftList.form.parentNameHint")}>
        <input {...form.field("parentName")} type="text" autoComplete="given-name" maxLength={40} />
      </FormField>
      {preview && (
        <p className="gift-details-preview">
          {t("giftList.form.preview")} <strong>{preview}</strong>
        </p>
      )}
      <FormField label={t("giftList.form.sebouDate")} name="sebouDate" error={form.error("sebouDate")}>
        <input {...form.field("sebouDate")} type="date" min={todayISO()} />
      </FormField>
      <FormField label={t("giftList.form.message")} name="message" optional hint={t("giftList.form.messageHint")}>
        <textarea {...form.field("message")} rows={3} maxLength={MESSAGE_MAX} />
      </FormField>

      <label className="gift-details-address-toggle">
        <input
          type="checkbox"
          checked={values.wantsAddress}
          onChange={(event) => form.setValue("wantsAddress", event.target.checked)}
        />
        <span>
          {t("giftList.form.wantsAddress")}
          <small>{t("giftList.form.addressPrivate")}</small>
        </span>
      </label>
      {values.wantsAddress && <AddressFields form={form} />}
    </div>
  );
}
