import { nameError, phoneError, required } from "@/utils/validation.js";

// "دودو تاني" pickup request (the list of pieces is kept apart from useForm: it's an array)
export const ITEM_TYPES = ["bodysuit", "romper", "jacket", "pants", "dress", "other"];
export const CONDITIONS = ["like-new", "good"]; // information only: every piece gets the same points
export const PICKUP_TIMES = ["morning", "afternoon", "evening"];
export const MAX_ITEMS = 30;

export const REQUEST_VALUES = {
  name: "",
  phone: "",
  governorate: "",
  area: "",
  pickupTime: "",
  notes: "",
  clean: false, // "الهدوم نضيفة وسليمة وتنفع تتلبس" (required)
};

let nextItemId = 0;
export const emptyItem = () => ({ id: `item-${(nextItemId += 1)}`, type: "", size: "", condition: "" });

/** { field: "locale.key" } for the contact / pickup part */
export function validateRequest(values) {
  const errors = {};
  const checks = {
    name: nameError(values.name),
    phone: phoneError(values.phone),
    governorate: values.governorate ? null : "validation.governorate",
    area: required(values.area),
    pickupTime: values.pickupTime ? null : "validation.pickupTime",
    clean: values.clean ? null : "validation.cleanClothes",
  };
  for (const [field, message] of Object.entries(checks)) if (message) errors[field] = message;
  return errors;
}

/** per piece: which of type / size / condition is still missing */
export const itemErrors = (item) => ["type", "size", "condition"].filter((field) => !item[field]);
