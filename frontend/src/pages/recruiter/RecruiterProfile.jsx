import { useState } from "react";
import { BadgeCheck, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { recruiterApi } from "../../services";
import { getErrorMessage, getFieldErrors } from "../../services/api";
import { useApi } from "../../hooks/useApi";
import { ErrorState, Field, Loader, PageHeader, SelectField, TextAreaField } from "../../components/ui";
import { ORGANIZATION_TYPES } from "../auth/RegisterRecruiter";

const KEYS = ["fullName", "phone", "organizationName", "organizationType", "designation", "website", "address"];

function ProfileForm({ profile, onSaved }) {
  const toast = useToast();
  const { updateStoredName } = useAuth();
  const [form, setForm] = useState(() => Object.fromEntries(KEYS.map((k) => [k, profile[k] ?? ""])));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const updated = await recruiterApi.updateProfile(Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v === "" ? null : v])));
      updateStoredName(updated.fullName);
      onSaved(updated);
      toast.success("Profile saved");
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const props = (name) => ({ name, value: form[name], onChange: update, error: errors[name] });

  return (
    <form onSubmit={save} className="panel space-y-5 p-5 sm:p-6" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Your name" {...props("fullName")} required />
        <Field label="Designation" {...props("designation")} />
        <Field label="Email" value={profile.email} disabled hint="Email cannot be changed" />
        <Field label="Contact number" maxLength={10} {...props("phone")} required />
        <Field label="Organization name" {...props("organizationName")} required />
        <SelectField label="Organization type" {...props("organizationType")} options={ORGANIZATION_TYPES} required />
        <Field label="Website" type="url" {...props("website")} placeholder="https://" />
      </div>
      <TextAreaField label="Office address" rows={2} {...props("address")} />
      <div className="flex justify-end">
        <button type="submit" className="btn-primary" disabled={saving}>{saving ? "Saving…" : "Save profile"}</button>
      </div>
    </form>
  );
}

export default function RecruiterProfile() {
  const { data, loading, error, reload, setData } = useApi(() => recruiterApi.profile());
  if (loading) return <Loader label="Loading profile" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="max-w-3xl">
      <PageHeader title="Organization profile" description="Candidates see your organization name on every job you post." />
      <div className={`mb-6 flex gap-3 rounded-xl border p-4 text-sm ${data.verified ? "border-leaf-600/30 bg-leaf-50" : "border-line bg-white"}`}>
        {data.verified ? <BadgeCheck className="size-5 text-leaf-600" aria-hidden="true" /> : <ShieldCheck className="size-5 text-muted" aria-hidden="true" />}
        <p>
          {data.verified
            ? "Your organization is verified. Your jobs do not carry the unverified label."
            : "Not verified yet. Verification is done manually by the platform owner; until then your jobs show an \"Unverified organization\" label."}
        </p>
      </div>
      <ProfileForm key={data.id} profile={data} onSaved={setData} />
    </div>
  );
}
