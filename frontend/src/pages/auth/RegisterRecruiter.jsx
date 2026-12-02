import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2, Globe, IdCard, Info, Landmark, Lock, Mail, MapPin, Phone, ShieldCheck, User } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getErrorMessage, getFieldErrors } from "../../services/api";
import { AuthInput, AuthSelect, AuthTextArea, FormAlert, FormSection, PasswordInput, PasswordStrength, SubmitButton } from "./AuthFields";
import AuthShell from "./AuthShell";
import { focusFirstError, validateRecruiter } from "./validation";

export const ORGANIZATION_TYPES = [
  "Central government", "State government", "Public sector undertaking", "Bank",
  "Educational institution", "Private company", "Recruitment agency", "Other",
].map((value) => ({ value, label: value }));

const EMPTY = {
  fullName: "", email: "", phone: "", organizationName: "", organizationType: "",
  designation: "", website: "", address: "", password: "", confirmPassword: "",
};

export default function RegisterRecruiter() {
  const { registerRecruiter } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setMessage("");
    const clientErrors = validateRecruiter(form);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      setMessage("Please correct the highlighted fields.");
      focusFirstError(event.currentTarget);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      await registerRecruiter(form);
      toast.success("Recruiter account created.");
      navigate("/recruiter", { replace: true });
    } catch (err) {
      setErrors(getFieldErrors(err));
      setMessage(getErrorMessage(err, "Registration failed"));
      setSubmitting(false);
    }
  };

  return (
    <AuthShell variant="register" role="RECRUITER" wide title="Create Your Account" subtitle="Join GovConnect and start building your future.">
      <form onSubmit={submit} className="space-y-7" noValidate>
        {message && <FormAlert>{message}</FormAlert>}

        <div className="flex items-start gap-3 rounded-xl border border-royal-100 bg-royal-50/70 px-4 py-3 text-sm text-navy-800">
          <Info className="mt-0.5 size-4 shrink-0 text-royal-600" aria-hidden="true" />
          <p>New organizations are marked unverified until checked by the platform owner.</p>
        </div>

        <FormSection title="About you">
          <div className="grid gap-4 sm:grid-cols-2">
            <AuthInput label="Your name" icon={User} name="fullName" value={form.fullName} onChange={update} error={errors.fullName} autoComplete="name" placeholder="Full name" required />
            <AuthInput label="Designation" icon={IdCard} name="designation" value={form.designation} onChange={update} error={errors.designation} placeholder="e.g. HR Manager" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <AuthInput label="Work email" icon={Mail} name="email" type="email" value={form.email} onChange={update} error={errors.email} autoComplete="email" placeholder="you@organization.in" required />
            <AuthInput label="Contact number" icon={Phone} name="phone" inputMode="numeric" maxLength={10} value={form.phone} onChange={update} error={errors.phone} autoComplete="tel-national" placeholder="10-digit number" required />
          </div>
        </FormSection>

        <FormSection title="Organization">
          <AuthInput label="Organization name" icon={Building2} name="organizationName" value={form.organizationName} onChange={update} error={errors.organizationName} autoComplete="organization" placeholder="Department, PSU or company" required />
          <div className="grid gap-4 sm:grid-cols-2">
            <AuthSelect label="Organization type" icon={Landmark} name="organizationType" value={form.organizationType} onChange={update} error={errors.organizationType} options={ORGANIZATION_TYPES} required />
            <AuthInput label="Website" icon={Globe} name="website" type="url" value={form.website} onChange={update} error={errors.website} placeholder="https://" />
          </div>
          <AuthTextArea label="Office address" icon={MapPin} name="address" value={form.address} onChange={update} error={errors.address} placeholder="Street, city, PIN code" />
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
        <Link to="/login/recruiter" className="font-semibold text-royal-700 underline-offset-4 transition hover:text-royal-600 hover:underline">
          Sign in.
        </Link>
      </p>
    </AuthShell>
  );
}
