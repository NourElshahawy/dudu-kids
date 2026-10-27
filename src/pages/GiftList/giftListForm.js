import { nameError, required } from "@/utils/validation.js";
import { addressToValues, cleanAddress, EMPTY_ADDRESS, validateAddress } from "@/components/AddressFields/addressForm.js";
import { todayISO } from "@/utils/giftList.js";

// the "about the baby" part (create page step 1 and the owner's "edit details")
export const DETAILS_VALUES = {
  babyName: "",
  parentName: "",
  sebouDate: "",
  message: "",
  wantsAddress: false, // "لو حابة الهدايا توصل لعنوانك"
  ...EMPTY_ADDRESS,
};

export const MESSAGE_MAX = 200;

/** { field: "locale.key" } */
export function validateDetails(values) {
  const errors = {};
  const parent = nameError(values.parentName);
  if (parent) errors.parentName = parent;
  const date = required(values.sebouDate);
  if (date) errors.sebouDate = date;
  else if (values.sebouDate < todayISO()) errors.sebouDate = "validation.dateNotPast";
  if (values.wantsAddress) Object.assign(errors, validateAddress(values));
  return errors;
}

/** form values → what the service saves */
export const detailsFromValues = (values) => ({
  babyName: values.babyName,
  parentName: values.parentName,
  sebouDate: values.sebouDate,
  message: values.message,
  deliveryAddress: values.wantsAddress ? cleanAddress(values) : null,
});

/** an owner's list → form values */
export const valuesFromList = (list) => ({
  babyName: list.babyName ?? "",
  parentName: list.parentName ?? "",
  sebouDate: list.sebouDate ?? "",
  message: list.message ?? "",
  wantsAddress: Boolean(list.deliveryAddress),
  ...addressToValues(list.deliveryAddress),
});

export const MAX_PER_GIFT = 10;

/** Adds a gift to a list being edited; the same product + size just gets more. New items have no id yet. */
export function addGiftItem(items, { product, size, quantity }) {
  const existing = items.find((item) => item.productId === product.id && item.size === size);
  if (existing) {
    return items.map((item) => (item === existing ? { ...item, quantity: Math.min(MAX_PER_GIFT, item.quantity + quantity) } : item));
  }
  return [...items, { id: `new:${product.id}:${size}`, isNew: true, productId: product.id, size, quantity, reservedQuantity: 0, product }];
}

/** editor items → what updateGiftList / createGiftList expect (new items get their id from the service) */
export const itemsForSave = (items) =>
  items.map(({ id, isNew, productId, size, quantity }) => (isNew ? { productId, size, quantity } : { id, productId, size, quantity }));
