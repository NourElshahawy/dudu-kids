import { emailError, nameError, phoneError, required } from "@/utils/validation.js";

const MIN_PASSWORD = 8;

export function validateLogin(values) {
  const errors = {};
  const email = emailError(values.email);
  if (email) errors.email = email;
  const password = required(values.password);
  if (password) errors.password = password;
  return errors;
}

export function validateRegister(values) {
  const errors = {};
  const checks = {
    name: nameError(values.name),
    email: emailError(values.email),
    phone: phoneError(values.phone),
    password: required(values.password) ?? (values.password.length < MIN_PASSWORD ? "validation.passwordShort" : null),
    confirm: values.confirm === values.password ? null : "validation.passwordMatch",
  };
  for (const [field, message] of Object.entries(checks)) if (message) errors[field] = message;
  return errors;
}
