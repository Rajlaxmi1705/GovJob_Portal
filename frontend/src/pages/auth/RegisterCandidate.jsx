import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, CalendarDays, GraduationCap, Lock, Mail, Map as MapIcon, MapPin, Phone, ShieldCheck, User } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getErrorMessage, getFieldErrors } from "../../services/api";
import { EDUCATION_LABELS, INDIAN_STATES, toOptions } from "../../lib/format";
import { AuthInput, AuthSelect, FormAlert, FormSection, PasswordInput, PasswordStrength, SubmitButton } from "./AuthFields";
import AuthShell from "./AuthShell";
import { focusFirstError, validateCandidate } from "./validation";

const EMPTY = {
  fullName: "", email: "", phone: "", dateOfBirth: "", state: "", city: "",
  highestEducation: "", stream: "", password: "", confirmPassword: "",
};

const STATE_OPTIONS = INDIAN_STATES.map((s) => ({ value: s, label: s }));
const EDUCATION_OPTIONS = toOptions(EDUCATION_LABELS);

export default function RegisterCandidate() {
  const { registerCandidate } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // "en-CA" formats as YYYY-MM-DD in the user's own time zone, which is what <input type="date"> expects.
  const today = new Date().toLocaleDateString("en-CA");

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setMessage("");
    const clientErrors = validateCandidate(form, today);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      setMessage("Please correct the highlighted fields.");
      focusFirstError(event.currentTarget);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      await registerCandidate(form);
      toast.success("Account created. Welcome to GovConnect.");
      navigate("/candidate", { replace: true });
    } catch (err) {
      setErrors(getFieldErrors(err));
      setMessage(getErrorMessage(err, "Registration failed"));
      setSubmitting(false);
    }
  };

  return (
    <AuthShell variant="register" role="CANDIDATE" wide title="Create Your Account" subtitle="Join GovConnect and start building your future.">
      <form onSubmit={submit} className="space-y-7" noValidate>
        {message && <FormAlert>{message}</FormAlert>}

        <FormSection title="Personal details">
          <AuthInput label="Full name" icon={User} name="fullName" value={form.fullName} onChange={update} error={errors.fullName} autoComplete="name" placeholder="As on your certificates" required />
          <div className="grid gap-4 sm:grid-cols-2">
            <AuthInput label="Email" icon={Mail} name="email" type="email" value={form.email} onChange={update} error={errors.email} autoComplete="email" placeholder="you@example.com" required />
            <AuthInput label="Mobile number" icon={Phone} name="phone" inputMode="numeric" maxLength={10} value={form.phone} onChange={update} error={errors.phone} autoComplete="tel-national" placeholder="10-digit number" hint="10 digits" required />
          </div>
          <AuthInput label="Date of birth" icon={CalendarDays} name="dateOfBirth" type="date" max={today} value={form.dateOfBirth} onChange={update} error={errors.dateOfBirth} hint="Used to check age limits on each job" required />
        </FormSection>

        <FormSection title="Education & location">
          <div className="grid gap-4 sm:grid-cols-2">
            <AuthSelect label="Highest qualification" icon={GraduationCap} name="highestEducation" value={form.highestEducation} onChange={update} error={errors.highestEducation} options={EDUCATION_OPTIONS} required />
            <AuthInput label="Branch or stream" icon={BookOpen} name="stream" value={form.stream} onChange={update} error={errors.stream} placeholder="e.g. B.Tech Electronics, B.Com" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <AuthSelect label="State" icon={MapIcon} name="state" value={form.state} onChange={update} error={errors.state} options={STATE_OPTIONS} required />
            <AuthInput label="City" icon={MapPin} name="city" value={form.city} onChange={update} error={errors.city} autoComplete="address-level2" placeholder="Your city" required />
          </div>
        </FormSection>

        <FormSection title="Secure your account">
          <div className="grid gap-4 sm:grid-cols-2">
            <PasswordInput label="Password" icon={Lock} name="password" value={form.password} onChange={update} error={errors.password} autoComplete="new-password" placeholder="At least 8 characters" hint="At least 8 characters" required>
              <PasswordStrength value={form.password} />
            </PasswordInput>
            <PasswordInput label="Confirm password" icon={ShieldCheck} name="confirmPassword" value={form.confirmPassword} onChange={update} error={errors.confirmPassword} autoComplete="new-password" placeholder="Re-enter password" required />
          </div>
        </FormSection>

        <SubmitButton busy={submitting} busyLabel="Creating account…">
          Create Account
        </SubmitButton>
      </form>

      <p className="mt-7 border-t border-slate-100 pt-6 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link to="/login/candidate" className="font-semibold text-royal-700 underline-offset-4 transition hover:text-royal-600 hover:underline">
          Sign in.
        </Link>
      </p>
    </AuthShell>
  );
}
