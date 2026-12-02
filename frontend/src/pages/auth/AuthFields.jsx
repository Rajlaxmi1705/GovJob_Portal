// Form controls used only by the login and registration pages: inputs with a leading icon,
// a show/hide password field, a submit button and an error banner.
import { useId, useState } from "react";
import { ArrowRight, ChevronDown, CircleAlert, Eye, EyeOff, Loader2 } from "lucide-react";

const controlBase =
  "w-full rounded-xl border bg-slate-50/70 py-3 text-[15px] text-ink placeholder:text-slate-400 " +
  "transition duration-200 hover:border-slate-300 focus:bg-white focus:outline-none focus:ring-4 " +
  "disabled:cursor-not-allowed disabled:opacity-60";

function controlClass(error, extra = "") {
  const state = error
    ? "border-red-300 focus:border-red-500 focus:ring-red-500/10"
    : "border-slate-200 focus:border-royal-500 focus:ring-royal-500/15";
  return `${controlBase} ${state} ${extra}`;
}

/** Label, icon, control and the hint/error line under it. */
function FieldFrame({ id, label, icon: Icon, error, hint, required, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>
      <div className="group relative">
        {Icon && (
          <Icon
            className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-royal-600"
            aria-hidden="true"
          />
        )}
        {children}
      </div>
      {error ? (
        <p id={`${id}-message`} className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600">
          <CircleAlert className="size-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-message`} className="mt-1.5 text-xs text-slate-500">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

function describedBy(id, error, hint) {
  return error || hint ? `${id}-message` : undefined;
}

export function AuthInput({ label, icon, error, hint, required, ...inputProps }) {
  const id = useId();
  return (
    <FieldFrame id={id} label={label} icon={icon} error={error} hint={hint} required={required}>
      <input
        id={id}
        className={controlClass(error, icon ? "pr-4 pl-11" : "px-4")}
        aria-invalid={!!error}
        aria-describedby={describedBy(id, error, hint)}
        required={required}
        {...inputProps}
      />
    </FieldFrame>
  );
}

export function PasswordInput({ label, icon, error, hint, required, children, ...inputProps }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <FieldFrame id={id} label={label} icon={icon} error={error} hint={hint} required={required}>
        <input
          id={id}
          type={visible ? "text" : "password"}
          className={controlClass(error, icon ? "pr-12 pl-11" : "pr-12 pl-4")}
          aria-invalid={!!error}
          aria-describedby={describedBy(id, error, hint)}
          required={required}
          {...inputProps}
        />
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-royal-700"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
        >
          {visible ? <EyeOff className="size-[18px]" aria-hidden="true" /> : <Eye className="size-[18px]" aria-hidden="true" />}
        </button>
      </FieldFrame>
      {children}
    </div>
  );
}

export function AuthSelect({ label, icon, error, hint, required, options, placeholder = "Select", ...selectProps }) {
  const id = useId();
  return (
    <FieldFrame id={id} label={label} icon={icon} error={error} hint={hint} required={required}>
      <select
        id={id}
        className={controlClass(error, `appearance-none pr-10 ${icon ? "pl-11" : "pl-4"} ${selectProps.value ? "" : "text-slate-400"}`)}
        aria-invalid={!!error}
        aria-describedby={describedBy(id, error, hint)}
        required={required}
        {...selectProps}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value} className="text-ink">
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
    </FieldFrame>
  );
}

export function AuthTextArea({ label, icon: Icon, error, hint, required, rows = 2, ...props }) {
  const id = useId();
  return (
    <FieldFrame id={id} label={label} error={error} hint={hint} required={required}>
      {Icon && (
        <Icon
          className="pointer-events-none absolute top-3.5 left-3.5 size-[18px] text-slate-400 transition-colors group-focus-within:text-royal-600"
          aria-hidden="true"
        />
      )}
      <textarea
        id={id}
        rows={rows}
        className={controlClass(error, `resize-y ${Icon ? "pr-4 pl-11" : "px-4"}`)}
        aria-invalid={!!error}
        aria-describedby={describedBy(id, error, hint)}
        required={required}
        {...props}
      />
    </FieldFrame>
  );
}

/** Small heading that groups related fields in the longer registration forms. */
export function FormSection({ title, children }) {
  return (
    <fieldset className="space-y-4">
      <legend className="mb-4 flex w-full items-center gap-3 text-xs font-semibold tracking-wider text-slate-500 uppercase">
        {title}
        <span className="h-px flex-1 bg-slate-200" aria-hidden="true" />
      </legend>
      {children}
    </fieldset>
  );
}

export function FormAlert({ children }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}

export function SubmitButton({ busy, busyLabel, disabled, children }) {
  return (
    <button
      type="submit"
      disabled={busy || disabled}
      className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-linear-to-r from-royal-600 via-royal-500 to-navy-800 bg-size-[200%_100%] bg-left px-5 py-3.5 text-[15px] font-semibold text-white shadow-lg shadow-royal-600/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-right hover:shadow-xl hover:shadow-royal-600/30 focus-visible:ring-4 focus-visible:ring-royal-500/30 active:translate-y-0 disabled:pointer-events-none disabled:opacity-60 disabled:shadow-none"
    >
      {busy ? (
        <>
          <Loader2 className="size-[18px] animate-spin" aria-hidden="true" />
          {busyLabel}
        </>
      ) : (
        <>
          {children}
          <ArrowRight className="size-[18px] transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
        </>
      )}
    </button>
  );
}

const STRENGTH = [
  { label: "Too short", color: "bg-red-500", text: "text-red-600" },
  { label: "Weak", color: "bg-red-500", text: "text-red-600" },
  { label: "Fair", color: "bg-saffron-500", text: "text-saffron-700" },
  { label: "Good", color: "bg-royal-500", text: "text-royal-700" },
  { label: "Strong", color: "bg-leaf-600", text: "text-leaf-700" },
];

/** Visual guide only; the server still decides what is accepted (8 to 72 characters). */
export function PasswordStrength({ value }) {
  if (!value) return null;
  let score = 0;
  if (value.length >= 8) {
    score = 1;
    if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
    if (/\d/.test(value)) score += 1;
    if (/[^A-Za-z0-9]/.test(value) || value.length >= 12) score += 1;
  }
  const level = STRENGTH[score];
  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1" aria-hidden="true">
        {[1, 2, 3, 4].map((bar) => (
          <span key={bar} className={`h-1 flex-1 rounded-full transition-colors duration-300 ${bar <= Math.max(score, 1) ? level.color : "bg-slate-200"}`} />
        ))}
      </div>
      <p className={`mt-1 text-xs font-medium ${level.text}`}>Password strength: {level.label}</p>
    </div>
  );
}
