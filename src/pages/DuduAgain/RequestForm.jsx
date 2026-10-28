import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext.jsx";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { createRequest } from "@/services/duduAgain.js";
import { getAddresses } from "@/services/addresses.js";
import { getSizes } from "@/services/catalog.js";
import { getGovernorates } from "@/services/shipping.js";
import useAsync from "@/hooks/useAsync.js";
import useForm from "@/hooks/useForm.js";
import { normalizeEgyptianPhone } from "@/utils/validation.js";
import DuduMessage from "@/components/DuduMessage/DuduMessage.jsx";
import FormField from "@/components/FormField/FormField.jsx";
import { CONDITIONS, emptyItem, ITEM_TYPES, itemErrors, MAX_ITEMS, PICKUP_TIMES, REQUEST_VALUES, validateRequest } from "./requestForm.js";
import "./RequestForm.css";

/** One piece: type, size, condition (all dropdowns) */
function ItemRow({ item, index, sizes, showErrors, onChange, onRemove, canRemove }) {
  const { t, localize, formatNumber } = useLanguage();
  const missing = showErrors ? itemErrors(item) : [];
  const select = (field, options, placeholder) => (
    <label className={`request-item-field ${missing.includes(field) ? "request-item-field-invalid" : ""}`}>
      <span className="request-item-label">{t(`duduAgain.form.item.${field}`)}</span>
      <select
        id={`item-${item.id}-${field}`}
        value={item[field]}
        onChange={(event) => onChange({ ...item, [field]: event.target.value })}
        aria-invalid={missing.includes(field) || undefined}
      >
        <option value="">{placeholder}</option>
        {options}
      </select>
    </label>
  );

  return (
    <li className="request-item">
      <span className="request-item-number" aria-hidden="true">{formatNumber(index + 1)}</span>
      <fieldset className="request-item-fields">
        <legend className="visually-hidden">{t("duduAgain.form.item.legend", { number: formatNumber(index + 1) })}</legend>
        {select(
          "type",
          ITEM_TYPES.map((type) => <option key={type} value={type}>{t(`duduAgain.types.${type}`)}</option>),
          t("duduAgain.form.item.choose")
        )}
        {select(
          "size",
          sizes.map((size) => <option key={size.key} value={size.key}>{localize(size.label)}</option>),
          t("duduAgain.form.item.choose")
        )}
        {select(
          "condition",
          CONDITIONS.map((condition) => <option key={condition} value={condition}>{t(`duduAgain.conditions.${condition}`)}</option>),
          t("duduAgain.form.item.choose")
        )}
      </fieldset>
      {canRemove && (
        <button type="button" className="request-item-remove" onClick={onRemove} aria-label={t("duduAgain.form.removeItem", { number: formatNumber(index + 1) })}>
          ✕
        </button>
      )}
    </li>
  );
}

/** The pickup request (UI only: saved on this device through services/duduAgain.js) */
export default function RequestForm() {
  const { user } = useAuth();
  const { t, tn, localize } = useLanguage();
  const sizes = useAsync(getSizes);
  const governorates = useAsync(getGovernorates);
  const savedAddresses = useAsync(() => (user ? getAddresses(user.id) : Promise.resolve([])), [user?.id]);
  const form = useForm(REQUEST_VALUES, validateRequest);
  const [items, setItems] = useState(() => [emptyItem()]);
  const [tried, setTried] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(null);

  // logged in: name, phone and the default address's governorate / area (never over what was typed)
  useEffect(() => {
    if (user) form.fillEmpty({ name: user.name, phone: user.phone });
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const address = savedAddresses.data?.[0];
    if (address) form.fillEmpty({ governorate: address.governorate, area: address.city });
  }, [savedAddresses.data]); // eslint-disable-line react-hooks/exhaustive-deps

  const itemsValid = items.every((item) => itemErrors(item).length === 0);

  const send = async (values) => {
    if (!itemsValid) {
      const first = items.find((item) => itemErrors(item).length);
      document.getElementById(`item-${first.id}-${itemErrors(first)[0]}`)?.focus();
      return;
    }
    setSending(true);
    const request = await createRequest({
      userId: user?.id ?? null,
      name: values.name.trim(),
      phone: normalizeEgyptianPhone(values.phone),
      governorate: values.governorate,
      area: values.area.trim(),
      pickupTime: values.pickupTime,
      notes: values.notes.trim() || null,
      items: items.map(({ type, size, condition }) => ({ type, size, condition })),
    });
    setSending(false);
    setSent(request);
    document.getElementById("dudu-again-request")?.scrollIntoView({ block: "start" });
  };

  const handleSubmit = (event) => {
    setTried(true);
    form.handleSubmit(send)(event);
  };

  if (sent) {
    return (
      <div className="request-sent" role="status">
        <DuduMessage title={t("duduAgain.sent.title")} text={t("duduAgain.sent.text")} balloon={null}>
          <p className="request-sent-number">
            {t("duduAgain.sent.number")} <strong dir="ltr">{sent.number}</strong>
          </p>
          {user && <Link to="/account" className="button button-primary">{t("duduAgain.sent.toAccount")}</Link>}
          <Link to="/" className="button button-secondary">{t("common.backHome")}</Link>
        </DuduMessage>
      </div>
    );
  }

  return (
    <form className="request-form" onSubmit={handleSubmit} noValidate>
      <fieldset className="request-section">
        <legend className="request-section-title">{t("duduAgain.form.itemsTitle")}</legend>
        <ul className="request-items">
          {items.map((item, index) => (
            <ItemRow
              key={item.id}
              item={item}
              index={index}
              sizes={sizes.data ?? []}
              showErrors={tried}
              canRemove={items.length > 1}
              onChange={(next) => setItems((current) => current.map((entry) => (entry.id === item.id ? next : entry)))}
              onRemove={() => setItems((current) => current.filter((entry) => entry.id !== item.id))}
            />
          ))}
        </ul>
        {tried && !itemsValid && <p className="form-field-error" role="alert">{t("duduAgain.form.itemsMissing")}</p>}
        <div className="request-items-footer">
          <span className="request-items-count">{tn("plural.pieces", items.length)}</span>
          {items.length < MAX_ITEMS && (
            <button type="button" className="button button-secondary" onClick={() => setItems((current) => [...current, emptyItem()])}>
              + {t("duduAgain.form.addItem")}
            </button>
          )}
        </div>
      </fieldset>

      <fieldset className="request-section">
        <legend className="request-section-title">{t("duduAgain.form.pickupTitle")}</legend>
        <FormField label={t("checkout.name")} name="name" error={form.error("name")}>
          <input {...form.field("name")} type="text" autoComplete="name" maxLength={80} />
        </FormField>
        <FormField label={t("checkout.phone")} name="phone" error={form.error("phone")} hint={t("duduAgain.form.phoneHint")}>
          <input {...form.field("phone")} type="tel" inputMode="tel" autoComplete="tel" dir="ltr" placeholder="01XXXXXXXXX" maxLength={20} />
        </FormField>
        <div className="request-row">
          <FormField label={t("checkout.governorate")} name="governorate" error={form.error("governorate")}>
            <select {...form.field("governorate")} autoComplete="address-level1">
              <option value="">{t("checkout.chooseGovernorate")}</option>
              {(governorates.data ?? []).map((entry) => (
                <option key={entry.key} value={entry.key}>{localize(entry.name)}</option>
              ))}
            </select>
          </FormField>
          <FormField label={t("duduAgain.form.area")} name="area" error={form.error("area")}>
            <input {...form.field("area")} type="text" autoComplete="address-level2" maxLength={80} />
          </FormField>
        </div>
        <FormField label={t("duduAgain.form.pickupTime")} name="pickupTime" error={form.error("pickupTime")}>
          <select {...form.field("pickupTime")}>
            <option value="">{t("duduAgain.form.chooseTime")}</option>
            {PICKUP_TIMES.map((time) => (
              <option key={time} value={time}>{t(`duduAgain.times.${time}`)}</option>
            ))}
          </select>
        </FormField>
        <FormField label={t("duduAgain.form.notes")} name="notes" optional hint={t("duduAgain.form.notesHint")}>
          <textarea {...form.field("notes")} rows={3} maxLength={300} />
        </FormField>
      </fieldset>

      <div className="request-clean">
        <label className="request-clean-label">
          <input
            {...form.field("clean")}
            type="checkbox"
            checked={form.values.clean}
            onChange={(event) => form.setValue("clean", event.target.checked)}
          />
          {t("duduAgain.form.clean")}
        </label>
        {form.error("clean") && (
          <p id="field-clean-error" className="form-field-error">{t(form.error("clean"))}</p>
        )}
      </div>

      <p className="request-note">{t("duduAgain.form.uiOnly")}</p>
      <button type="submit" className="button button-primary request-submit" disabled={sending}>
        {sending ? t("duduAgain.form.sending") : t("duduAgain.form.submit")}
      </button>
    </form>
  );
}
