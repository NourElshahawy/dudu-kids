import { emailError, nameError, phoneError } from "@/utils/validation.js";
import { ADDRESS_FIELDS, EMPTY_ADDRESS, validateAddress } from "@/components/AddressFields/addressForm.js";

export const INITIAL_VALUES = {
  // contact
  name: "",
  phone: "",
  email: "",
  // address
  ...EMPTY_ADDRESS,
  // payment
  payment: "cod",
};

// UI only for now: nothing is charged. TODO: connect the real payment flows before launch.
export const PAYMENT_METHODS = [
  { key: "cod", icon: "💵" },
  { key: "vodafone-cash", icon: "📱" },
  { key: "instapay", icon: "⚡" },
  { key: "card", icon: "💳" },
];

// which fields belong to each step (for the progress at the top)
export const STEPS = [
  { key: "contact", fields: ["name", "phone", "email"] },
  { key: "address", fields: ADDRESS_FIELDS },
  { key: "payment", fields: ["payment"] },
];

/** Returns { field: "locale.key" } for every invalid field. */
export function validateCheckout(values) {
  const errors = {};
  // keeps the first problem found for each field
  const set = (field, message) => {
    if (message && !errors[field]) errors[field] = message;
  };

  set("name", nameError(values.name));
  set("phone", phoneError(values.phone));
  set("email", emailError(values.email, { optional: true }));

  Object.entries(validateAddress(values)).forEach(([field, message]) => set(field, message));

  set("payment", values.payment ? null : "validation.payment");
  return errors;
}
