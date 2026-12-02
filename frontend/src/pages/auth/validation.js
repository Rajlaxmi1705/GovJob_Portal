// Client-side checks for the registration forms. They mirror the backend rules and messages
// (CandidateRegisterRequest / RecruiterRegisterRequest) so users see field errors right away.
// The backend still validates everything; these only catch mistakes before the request is sent.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INDIAN_MOBILE = /^[6-9]\d{9}$/;

function checkAccountFields(form, errors, { nameMessage, phoneMessage }) {
  if (!form.fullName.trim()) errors.fullName = nameMessage;
  if (!form.email.trim()) errors.email = "Email is required";
  else if (!EMAIL.test(form.email.trim())) errors.email = "Enter a valid email";
  if (!form.phone.trim()) errors.phone = phoneMessage;
  else if (!INDIAN_MOBILE.test(form.phone.trim())) errors.phone = "Enter a valid 10-digit Indian mobile number";
  if (!form.password) errors.password = "Password is required";
  else if (form.password.length < 8 || form.password.length > 72) errors.password = "Password must be 8 to 72 characters";
  if (!form.confirmPassword) errors.confirmPassword = "Please confirm your password";
  else if (form.password !== form.confirmPassword) errors.confirmPassword = "Passwords do not match";
}

export function validateCandidate(form, today) {
  const errors = {};
  checkAccountFields(form, errors, { nameMessage: "Full name is required", phoneMessage: "Mobile number is required" });
  if (!form.dateOfBirth) errors.dateOfBirth = "Date of birth is required";
  else if (form.dateOfBirth >= today) errors.dateOfBirth = "Date of birth must be in the past";
  if (!form.highestEducation) errors.highestEducation = "Highest qualification is required";
  if (!form.state) errors.state = "State is required";
  if (!form.city.trim()) errors.city = "City is required";
  return errors;
}

export function validateRecruiter(form) {
  const errors = {};
  checkAccountFields(form, errors, { nameMessage: "Name is required", phoneMessage: "Contact number is required" });
  if (!form.organizationName.trim()) errors.organizationName = "Organization name is required";
  if (!form.organizationType) errors.organizationType = "Organization type is required";
  if (form.website && !/^https?:\/\/.+/.test(form.website)) errors.website = "Website must start with http:// or https://";
  return errors;
}

/** Moves keyboard focus to the first field with an error once React has re-rendered. */
export function focusFirstError(formElement) {
  requestAnimationFrame(() => formElement.querySelector('[aria-invalid="true"]')?.focus());
}
