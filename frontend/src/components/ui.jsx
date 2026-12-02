// Small building blocks used across many pages.
import { useEffect, useId } from "react";
import { AlertTriangle, ChevronLeft, ChevronRight, Loader2, X } from "lucide-react";

export function Loader({ label = "Loading" }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted" role="status">
      <Loader2 className="size-5 animate-spin text-royal-600" aria-hidden="true" />
      {label}…
    </div>
  );
}

export function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="panel flex flex-col items-center px-6 py-12 text-center">
      {Icon && <Icon className="mb-3 size-8 text-royal-500" aria-hidden="true" />}
      <h3 className="font-sans text-base font-semibold text-navy-900">{title}</h3>
      {children && <p className="mt-1 max-w-md text-sm text-muted">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="panel flex flex-col items-center gap-3 border-red-200 px-6 py-10 text-center">
      <AlertTriangle className="size-7 text-red-600" aria-hidden="true" />
      <p className="max-w-md text-sm text-ink">{message}</p>
      {onRetry && (
        <button type="button" className="btn-secondary" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function PageHeader({ title, description, actions }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, tone = "royal", hint }) {
  const tones = {
    royal: "bg-royal-50 text-royal-700",
    saffron: "bg-saffron-50 text-saffron-700",
    leaf: "bg-leaf-50 text-leaf-700",
    slate: "bg-slate-100 text-slate-600",
    red: "bg-red-50 text-red-700",
  };
  return (
    <div className="panel p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">{label}</p>
        {Icon && (
          <span className={`rounded-md p-1.5 ${tones[tone]}`}>
            <Icon className="size-4" aria-hidden="true" />
          </span>
        )}
      </div>
      <p className="mt-2 text-2xl font-semibold text-navy-900 tabular-nums">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

/** Label + control + error message. Pass the control as children, or use the input props directly. */
export function Field({ label, error, hint, required, children, ...inputProps }) {
  const id = useId();
  return (
    <div>
      {label && (
        <label htmlFor={inputProps.id || id} className="label">
          {label}
          {required && <span className="text-red-600"> *</span>}
        </label>
      )}
      {children || (
        <input id={id} className="input" aria-invalid={!!error} required={required} {...inputProps} />
      )}
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function SelectField({ label, error, options, placeholder = "Select", required, ...props }) {
  const id = useId();
  return (
    <Field label={label} error={error} required={required} id={id}>
      <select id={id} className="input" aria-invalid={!!error} required={required} {...props}>
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function TextAreaField({ label, error, required, rows = 4, ...props }) {
  const id = useId();
  return (
    <Field label={label} error={error} required={required} id={id}>
      <textarea id={id} rows={rows} className="input" aria-invalid={!!error} required={required} {...props} />
    </Field>
  );
}

export function Modal({ open, title, onClose, children, wide = false }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-navy-950/50 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-6 shadow-xl sm:rounded-2xl ${wide ? "sm:max-w-3xl" : "sm:max-w-lg"}`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-xl font-semibold">{title}</h2>
          <button type="button" onClick={onClose} className="rounded p-1 text-muted hover:bg-mist hover:text-ink" aria-label="Close">
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel, danger, busy, onConfirm, onCancel }) {
  return (
    <Modal open={open} title={title} onClose={onCancel}>
      <p className="text-sm text-muted">{message}</p>
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" className="btn-secondary" onClick={onCancel} disabled={busy}>
          Cancel
        </button>
        <button type="button" className={danger ? "btn-danger" : "btn-primary"} onClick={onConfirm} disabled={busy}>
          {busy ? "Working…" : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  return (
    <nav className="mt-6 flex items-center justify-center gap-3 text-sm" aria-label="Pagination">
      <button type="button" className="btn-secondary px-3" disabled={page === 0} onClick={() => onChange(page - 1)}>
        <ChevronLeft className="size-4" /> Previous
      </button>
      <span className="text-muted">
        Page {page + 1} of {totalPages}
      </span>
      <button type="button" className="btn-secondary px-3" disabled={page + 1 >= totalPages} onClick={() => onChange(page + 1)}>
        Next <ChevronRight className="size-4" />
      </button>
    </nav>
  );
}

export function TricolorBand({ className = "" }) {
  return (
    <div className={`flex h-1 ${className}`} aria-hidden="true">
      <span className="flex-1 bg-saffron-500" />
      <span className="flex-1 bg-white" />
      <span className="flex-1 bg-leaf-600" />
    </div>
  );
}
