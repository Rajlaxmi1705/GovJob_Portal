// Display labels for the enum values the backend sends.

export const CATEGORY_LABELS = {
  UPSC: "UPSC",
  SSC: "SSC",
  BANKING: "Banking",
  RAILWAY: "Railway",
  DEFENCE: "Defence",
  TEACHING: "Teaching",
  POLICE: "Police",
  PSU: "PSU",
  STATE_GOVT: "State government",
  PRIVATE: "Private sector",
  OTHER: "Other",
};

export const EDUCATION_LABELS = {
  TENTH: "10th pass",
  TWELFTH: "12th pass",
  DIPLOMA: "Diploma",
  GRADUATE: "Graduate",
  POST_GRADUATE: "Post graduate",
  DOCTORATE: "Doctorate",
};

export const JOB_TYPE_LABELS = {
  PERMANENT: "Permanent",
  CONTRACT: "Contract",
  TEMPORARY: "Temporary",
  APPRENTICESHIP: "Apprenticeship",
  INTERNSHIP: "Internship",
};

export const APPLICATION_STATUS_LABELS = {
  APPLIED: "Submitted",
  UNDER_REVIEW: "Under review",
  SHORTLISTED: "Shortlisted",
  REJECTED: "Rejected",
  SELECTED: "Selected",
  WITHDRAWN: "Withdrawn",
};

export const JOB_STATUS_LABELS = { DRAFT: "Draft", PUBLISHED: "Published", CLOSED: "Closed" };

export const WINDOW_LABELS = {
  OPEN: "Applications open",
  CLOSING_SOON: "Closing soon",
  UPCOMING: "Upcoming",
  CLOSED: "Closed",
};

export const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana",
  "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands", "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
];

export const toOptions = (labels) => Object.entries(labels).map(([value, label]) => ({ value, label }));

/** "2026-07-12" -> Date at local midnight (avoids the UTC off-by-one-day bug). */
function parseDate(value) {
  if (!value) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  return new Date(value);
}

export function formatDate(value) {
  const date = parseDate(value);
  return date ? date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";
}

export function formatDateTime(value) {
  const date = parseDate(value);
  return date
    ? date.toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" })
    : "—";
}

export function daysUntil(value) {
  const date = parseDate(value);
  if (!date) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((date - today) / 86400000);
}

/** Short human phrase for a deadline, e.g. "Last day today", "3 days left". */
export function deadlineText(lastDate) {
  const days = daysUntil(lastDate);
  if (days === null) return "";
  if (days < 0) return "Deadline passed";
  if (days === 0) return "Last day today";
  if (days === 1) return "1 day left";
  return `${days} days left`;
}

export function formatFileSize(bytes) {
  if (!bytes) return "";
  return bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function initials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}
