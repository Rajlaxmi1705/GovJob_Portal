import { APPLICATION_STATUS_LABELS, JOB_STATUS_LABELS, WINDOW_LABELS } from "../lib/format";

const base = "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap";

const WINDOW_STYLES = {
  OPEN: "bg-leaf-50 text-leaf-700",
  CLOSING_SOON: "bg-saffron-50 text-saffron-700",
  UPCOMING: "bg-royal-50 text-royal-700",
  CLOSED: "bg-slate-100 text-slate-600",
};

const APPLICATION_STYLES = {
  APPLIED: "bg-royal-50 text-royal-700",
  UNDER_REVIEW: "bg-saffron-50 text-saffron-700",
  SHORTLISTED: "bg-leaf-50 text-leaf-700",
  SELECTED: "bg-leaf-600 text-white",
  REJECTED: "bg-red-50 text-red-700",
  WITHDRAWN: "bg-slate-100 text-slate-600",
};

const JOB_STATUS_STYLES = {
  DRAFT: "bg-slate-100 text-slate-700",
  PUBLISHED: "bg-leaf-50 text-leaf-700",
  CLOSED: "bg-slate-100 text-slate-600",
};

export function WindowBadge({ status }) {
  return <span className={`${base} ${WINDOW_STYLES[status]}`}>{WINDOW_LABELS[status]}</span>;
}

export function ApplicationStatusBadge({ status }) {
  return <span className={`${base} ${APPLICATION_STYLES[status]}`}>{APPLICATION_STATUS_LABELS[status]}</span>;
}

export function JobStatusBadge({ status }) {
  return <span className={`${base} ${JOB_STATUS_STYLES[status]}`}>{JOB_STATUS_LABELS[status]}</span>;
}
