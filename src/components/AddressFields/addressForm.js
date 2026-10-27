import { required } from "@/utils/validation.js";

// the address part of a form (checkout, saved addresses)
export const EMPTY_ADDRESS = {
  governorate: "",
  city: "",
  street: "",
  building: "",
  floor: "",
  apartment: "",
  landmark: "",
};

export const ADDRESS_FIELDS = Object.keys(EMPTY_ADDRESS);

/** { field: "locale.key" } for the address fields */
export function validateAddress(values) {
  const errors = {};
  if (!values.governorate) errors.governorate = "validation.governorate";
  for (const field of ["city", "street", "building"]) {
    const message = required(values[field]);
    if (message) errors[field] = message;
  }
  return errors;
}

/** Trimmed address object to save (empty optional fields become null) */
export const cleanAddress = (values) =>
  Object.fromEntries(ADDRESS_FIELDS.map((field) => [field, values[field]?.trim() || null]));

/** One readable line: "شارع الجمهورية، عمارة 12، دور 3، المنصورة، الدقهلية" (labels come from t) */
export function addressLine(address, governorateName, t) {
  return [
    address.street,
    address.building && `${t("addresses.buildingShort")} ${address.building}`,
    address.floor && `${t("addresses.floorShort")} ${address.floor}`,
    address.apartment && `${t("addresses.apartmentShort")} ${address.apartment}`,
    address.city,
    governorateName,
  ]
    .filter(Boolean)
    .join("، ");
}

/** Saved address → form values (null → "") */
export const addressToValues = (address) =>
  Object.fromEntries(ADDRESS_FIELDS.map((field) => [field, address?.[field] ?? ""]));
