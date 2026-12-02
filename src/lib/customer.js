import { isEmail } from "./integrations";

export const emptyCustomer = {
  name: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  pin: "",
  country: "India",
};

export function isIndianMobile(value) {
  return /^[6-9]\d{9}$/.test(String(value || "").replace(/\s/g, ""));
}

export function customerErrors(form) {
  const next = {};
  if (form.name.trim().length < 2) next.name = "Enter the full name.";
  if (!isEmail(form.email.trim())) next.email = "Enter a valid email address.";
  if (!isIndianMobile(form.phone)) next.phone = "Enter a 10-digit mobile number.";
  if (form.address.trim().length < 5) next.address = "Enter the complete address.";
  if (form.city.trim().length < 2) next.city = "Enter the city.";
  if (form.state.trim().length < 2) next.state = "Enter the state.";
  if (!/^\d{6}$/.test(form.pin.trim())) next.pin = "Enter a 6-digit PIN code.";
  if (form.country.trim().length < 2) next.country = "Enter the country.";
  return next;
}

export function customerFrom(form) {
  return {
    name: form.name.trim(),
    email: form.email.trim().toLowerCase(),
    phone: form.phone.replace(/\s/g, ""),
    address: form.address.trim(),
    city: form.city.trim(),
    state: form.state.trim(),
    pin: form.pin.trim(),
    country: form.country.trim(),
  };
}
