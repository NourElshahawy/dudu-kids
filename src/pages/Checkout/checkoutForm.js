import { emailError, nameError, phoneError } from "@/utils/validation.js";
import { ADDRESS_FIELDS, EMPTY_ADDRESS, validateAddress } from "@/components/AddressFields/addressForm.js";

export const INITIAL_VALUES = {
  // contact
  name: "",
  phone: "",
  email: "",
  // gifts from a "لستة السبوع": who the gift is from + where it goes ("parent" = the list's address)
  giverName: "",
  delivery: "parent",
  // address
  ...EMPTY_ADDRESS,
  // payment
  payment: "cod",
  // optional notes for the sales rep (sent in the WhatsApp message)
  notes: "",
};

// Nothing is charged on the site: the sales rep sends the payment details on WhatsApp (except cash on delivery).
// TODO: connect the real payment flows before launch.
export const PAYMENT_METHODS = [
  { key: "cod", icon: "💵" },
  { key: "vodafone-cash", icon: "📱" },
  { key: "instapay", icon: "⚡" },
  { key: "card", icon: "💳" },
];

// which fields belong to each step (for the progress at the top)
export const STEPS = [
  { key: "contact", fields: ["name", "phone", "email", "giverName"] },
  { key: "address", fields: ADDRESS_FIELDS },
  { key: "payment", fields: ["payment"] },
];

/**
 * Returns { field: "locale.key" } for every invalid field.
 * hasGifts: the basket has gifts from a list (the giver's name is required)
 * sendToParent: they go to the list's saved address (no address to fill in)
 */
export function validateCheckout(values, { hasGifts = false, sendToParent = false } = {}) {
  const errors = {};
  // keeps the first problem found for each field
  const set = (field, message) => {
    if (message && !errors[field]) errors[field] = message;
  };

  set("name", nameError(values.name));
  set("phone", phoneError(values.phone));
  set("email", emailError(values.email, { optional: true }));

  if (hasGifts) set("giverName", nameError(values.giverName));
  if (!sendToParent) Object.entries(validateAddress(values)).forEach(([field, message]) => set(field, message));

  set("payment", values.payment ? null : "validation.payment");
  return errors;
}
