export interface ValidationErrors {
  [key: string]: string;
}

export function validateEmail(email: string) {
  if (!email.trim()) return "Email is required.";
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) return "Enter a valid email address.";
  return "";
}

export function validatePassword(password: string) {
  if (!password) return "Password is required.";
  if (password.length < 8) return "Password must be at least 8 characters.";
  return "";
}

export function validateName(name: string) {
  if (!name.trim()) return "Full name is required.";
  if (name.trim().length < 2) return "Name must be at least 2 characters.";
  return "";
}

export function validatePhone(phone: string) {
  if (!phone.trim()) return "Phone number is required.";
  const phonePattern = /^[+]?[(]?[0-9\s-]{7,}$/;
  if (!phonePattern.test(phone)) return "Enter a valid phone number.";
  return "";
}

export function validateForm(values: Record<string, string>, rules: Record<string, (value: string) => string>) {
  const errors: ValidationErrors = {};

  Object.entries(rules).forEach(([field, validator]) => {
    const message = validator(values[field] ?? "");
    if (message) errors[field] = message;
  });

  return errors;
}
