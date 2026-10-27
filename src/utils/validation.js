// Small validation helpers. Validators return a locale key (the message) or null.

/** ٠١٢٣ → 0123 (Arabic-Indic and Persian digits typed on Arabic keyboards) */
export const toLatinDigits = (text) =>
  text.replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0));

/** "+20 100 123 4567", "٠١٠٠١٢٣٤٥٦٧" → "01001234567" */
export function normalizeEgyptianPhone(text) {
  const digits = toLatinDigits(text).replace(/[\s\-()]/g, "");
  if (digits.startsWith("+20")) return `0${digits.slice(3)}`;
  if (digits.startsWith("0020")) return `0${digits.slice(4)}`;
  return digits;
}

// Egyptian mobile numbers: 010, 011, 012, 015 + 8 digits
export const isEgyptianMobile = (text) => /^01[0125]\d{8}$/.test(normalizeEgyptianPhone(text));

export const isEmail = (text) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text.trim());

export const required = (value) => (String(value ?? "").trim() ? null : "validation.required");

// one field each — shared by checkout, register and login
export const nameError = (value) => required(value) ?? (value.trim().length < 2 ? "validation.nameShort" : null);
export const phoneError = (value) => required(value) ?? (isEgyptianMobile(value) ? null : "validation.phone");
export const emailError = (value, { optional = false } = {}) => {
  if (!value.trim()) return optional ? null : "validation.required";
  return isEmail(value) ? null : "validation.email";
};
