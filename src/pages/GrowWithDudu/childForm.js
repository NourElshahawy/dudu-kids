import { required, toLatinDigits } from "@/utils/validation.js";

// the child form; currentSize "unsure" = "مش متأكدة" (we suggest one)
export const CHILD_VALUES = {
  name: "",
  sex: "skip",
  birthMonth: "",
  birthYear: "",
  currentSize: "",
  heightCm: "",
  weightKg: "",
};

export const UNSURE = "unsure";
export const OLDEST_MONTHS = 156; // the sizes go up to 12 years (until 13)

/** the birth years to choose from: this year back to 13 years ago */
export function birthYears(now = new Date()) {
  const year = now.getFullYear();
  return Array.from({ length: 14 }, (_, index) => year - index);
}

/** "٧٥" / "9,5" → 75 / 9.5 */
const toNumber = (value) => Number(toLatinDigits(String(value)).replace(/[,٫]/, ".").trim());

const inRange = (value, min, max) => {
  const number = toNumber(value);
  return Number.isFinite(number) && number >= min && number <= max;
};

/** { field: "locale.key" } */
export function validateChild(values, now = new Date()) {
  const errors = {};
  const month = required(values.birthMonth);
  const year = required(values.birthYear);
  if (month) errors.birthMonth = month;
  if (year) errors.birthYear = year;
  if (!month && !year) {
    const months = (now.getFullYear() - Number(values.birthYear)) * 12 + (now.getMonth() + 1 - Number(values.birthMonth));
    if (months < 0) errors.birthMonth = "validation.birthFuture";
    else if (months >= OLDEST_MONTHS) errors.birthYear = "validation.childTooOld";
  }
  if (!values.currentSize) errors.currentSize = "validation.chooseSizeOrUnsure";
  if (values.heightCm.trim() && !inRange(values.heightCm, 30, 180)) errors.heightCm = "validation.height";
  if (values.weightKg.trim() && !inRange(values.weightKg, 1, 80)) errors.weightKg = "validation.weight";
  return errors;
}

/** form values → what the service saves (invalid measurements are left out) */
export const childFromValues = (values) => ({
  name: values.name,
  sex: values.sex,
  birthMonth: Number(values.birthMonth),
  birthYear: Number(values.birthYear),
  currentSize: values.currentSize === UNSURE ? null : values.currentSize || null,
  heightCm: inRange(values.heightCm, 30, 180) ? toNumber(values.heightCm) : null,
  weightKg: inRange(values.weightKg, 1, 80) ? toNumber(values.weightKg) : null,
});

/** a saved profile → form values */
export const valuesFromChild = (profile) => ({
  name: profile.name ?? "",
  sex: profile.sex,
  birthMonth: String(profile.birthMonth),
  birthYear: String(profile.birthYear),
  currentSize: profile.currentSize ?? UNSURE,
  heightCm: profile.heightCm == null ? "" : String(profile.heightCm),
  weightKg: profile.weightKg == null ? "" : String(profile.weightKg),
});
