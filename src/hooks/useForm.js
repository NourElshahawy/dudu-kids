import { useState } from "react";

/**
 * Plain React form state.
 * validate(values) returns { fieldName: "locale.key" } for every invalid field.
 * Errors show after a field is left (blur) or after the first submit attempt.
 *
 * const form = useForm(initialValues, validate);
 * <input {...form.field("phone")} />   {form.error("phone")}
 * <form onSubmit={form.handleSubmit((values) => ...)}>
 */
export default function useForm(initialValues, validate) {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const errors = validate(values);
  const error = (name) => (touched[name] || submitted ? errors[name] ?? null : null);
  const setValue = (name, value) => setValues((current) => ({ ...current, [name]: value }));
  /** overwrite several fields (e.g. a saved address was chosen) */
  const assign = (partial) => setValues((current) => ({ ...current, ...partial }));
  /** fill only the fields that are still empty (pre-filling never overwrites what was typed) */
  const fillEmpty = (partial) =>
    setValues((current) => ({
      ...current,
      ...Object.fromEntries(Object.entries(partial).filter(([name, value]) => value != null && !current[name])),
    }));
  /** start over with new values (e.g. a form in a modal opened again) */
  const reset = (next) => {
    setValues(next);
    setTouched({});
    setSubmitted(false);
  };

  const field = (name) => {
    const message = error(name);
    return {
      id: `field-${name}`,
      name,
      value: values[name],
      onChange: (event) => setValue(name, event.target.value),
      onBlur: () => setTouched((current) => ({ ...current, [name]: true })),
      "aria-invalid": message ? true : undefined,
      "aria-describedby": message ? `field-${name}-error` : undefined,
    };
  };

  const handleSubmit = (onValid) => (event) => {
    event.preventDefault();
    setSubmitted(true);
    const invalid = Object.keys(errors);
    if (invalid.length) {
      // take the visitor to the first problem
      document.getElementById(`field-${invalid[0]}`)?.focus();
      return;
    }
    onValid(values);
  };

  return { values, errors, error, field, setValue, assign, fillEmpty, reset, handleSubmit, isValid: Object.keys(errors).length === 0 };
}
