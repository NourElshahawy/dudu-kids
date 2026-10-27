import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { getSizes } from "@/services/catalog.js";
import useAsync from "@/hooks/useAsync.js";
import useForm from "@/hooks/useForm.js";
import { suggestedSize } from "@/utils/growth.js";
import FormField from "@/components/FormField/FormField.jsx";
import { birthYears, CHILD_VALUES, childFromValues, UNSURE, validateChild, valuesFromChild } from "./childForm.js";
import "./ChildForm.css";

const SEXES = ["boy", "girl", "skip"];

/** Add or edit a child. onSave(input) gets what the service stores. */
export default function ChildForm({ profile = null, onSave, onCancel }) {
  const { t, localize, monthNames } = useLanguage();
  const sizes = useAsync(getSizes);
  const form = useForm(profile ? valuesFromChild(profile) : CHILD_VALUES, validateChild);
  const [saving, setSaving] = useState(false);
  const { values, errors } = form;

  // "مش متأكدة": show the size we'd suggest as soon as we know the age
  const hasBirth = values.birthMonth && values.birthYear && !errors.birthMonth && !errors.birthYear;
  const child = childFromValues(values);
  const suggestion = values.currentSize === UNSURE && hasBirth && sizes.data ? suggestedSize(sizes.data, child) : null;
  const fromMeasurements = Boolean(child.heightCm || child.weightKg);

  const save = async (valid) => {
    setSaving(true);
    await onSave(childFromValues(valid));
    setSaving(false);
  };

  const sizeError = form.error("currentSize");

  return (
    <form className="child-form" onSubmit={form.handleSubmit(save)} noValidate>
      <h2 className="child-form-title">{profile ? t("grow.form.editTitle") : t("grow.form.addTitle")}</h2>

      <FormField label={t("grow.form.name")} name="name" optional hint={t("grow.form.nameHint")}>
        <input {...form.field("name")} type="text" maxLength={30} />
      </FormField>

      <fieldset className="child-form-group">
        <legend className="child-form-label">{t("grow.form.sex")}</legend>
        <div className="child-form-chips">
          {SEXES.map((sex) => (
            <label key={sex} className="child-form-chip">
              <input type="radio" name="sex" value={sex} checked={values.sex === sex} onChange={() => form.setValue("sex", sex)} />
              <span>{t(`grow.form.sexes.${sex}`)}</span>
            </label>
          ))}
        </div>
        <p className="child-form-hint">{t("grow.form.sexHint")}</p>
      </fieldset>

      <div className="child-form-row">
        <FormField label={t("grow.form.birthMonth")} name="birthMonth" error={form.error("birthMonth")}>
          <select {...form.field("birthMonth")}>
            <option value="">{t("grow.form.chooseMonth")}</option>
            {monthNames.map((month, index) => (
              <option key={month} value={index + 1}>{month}</option>
            ))}
          </select>
        </FormField>
        <FormField label={t("grow.form.birthYear")} name="birthYear" error={form.error("birthYear")}>
          <select {...form.field("birthYear")}>
            <option value="">{t("grow.form.chooseYear")}</option>
            {birthYears().map((year) => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </FormField>
      </div>

      <fieldset
        className={`child-form-group ${sizeError ? "child-form-group-invalid" : ""}`}
        aria-describedby={sizeError ? "field-currentSize-error" : undefined}
      >
        <legend className="child-form-label">{t("grow.form.currentSize")}</legend>
        <div className="child-form-chips">
          {/* the first radio carries the id so a failed submit can focus the group */}
          {(sizes.data ?? []).map((size, index) => (
            <label key={size.key} className="child-form-chip">
              <input
                id={index === 0 ? "field-currentSize" : undefined}
                type="radio"
                name="currentSize"
                value={size.key}
                checked={values.currentSize === size.key}
                onChange={() => form.setValue("currentSize", size.key)}
              />
              <span>{localize(size.label)}</span>
            </label>
          ))}
          <label className="child-form-chip child-form-chip-unsure">
            <input
              type="radio"
              name="currentSize"
              value={UNSURE}
              checked={values.currentSize === UNSURE}
              onChange={() => form.setValue("currentSize", UNSURE)}
            />
            <span>{t("grow.form.unsure")}</span>
          </label>
        </div>
        {sizeError && <p id="field-currentSize-error" className="form-field-error">{t(sizeError)}</p>}
        {suggestion && (
          <p className="child-form-suggestion" role="status">
            {t(fromMeasurements ? "grow.form.suggestionMeasured" : "grow.form.suggestionAge", { size: localize(suggestion.label) })}
          </p>
        )}
      </fieldset>

      <p className="child-form-label">{t("grow.form.measurements")}</p>
      <div className="child-form-row">
        <FormField label={t("grow.form.height")} name="heightCm" error={form.error("heightCm")} optional>
          <input {...form.field("heightCm")} type="text" inputMode="decimal" dir="ltr" placeholder="75" maxLength={5} />
        </FormField>
        <FormField label={t("grow.form.weight")} name="weightKg" error={form.error("weightKg")} optional>
          <input {...form.field("weightKg")} type="text" inputMode="decimal" dir="ltr" placeholder="9.5" maxLength={5} />
        </FormField>
      </div>

      <div className="child-form-actions">
        {onCancel && (
          <button type="button" className="button button-secondary" onClick={onCancel}>{t("grow.form.cancel")}</button>
        )}
        <button type="submit" className="button button-primary" disabled={saving}>
          {profile ? t("grow.form.save") : t("grow.form.add")}
        </button>
      </div>
    </form>
  );
}
