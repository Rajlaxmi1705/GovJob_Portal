import { useRef, useState } from "react";
import { Download, GraduationCap, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { candidateApi } from "../../services";
import { downloadFile, getErrorMessage, getFieldErrors } from "../../services/api";
import { useApi } from "../../hooks/useApi";
import { CATEGORY_LABELS, EDUCATION_LABELS, INDIAN_STATES, initials, toOptions } from "../../lib/format";
import { ConfirmDialog, ErrorState, Field, Loader, Modal, PageHeader, SelectField, TextAreaField } from "../../components/ui";

const EMPTY_EDUCATION = { level: "", courseName: "", institution: "", boardOrUniversity: "", passingYear: "", scorePercent: "" };

function toForm(profile) {
  const keys = ["fullName", "phone", "dateOfBirth", "gender", "state", "city", "highestEducation", "stream", "graduationYear", "preferredCategory", "skills"];
  return Object.fromEntries(keys.map((key) => [key, profile[key] ?? ""]));
}

/** Empty strings become null so optional fields are cleared rather than rejected. */
const clean = (form) => Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v === "" ? null : v]));

function ProfileForm({ profile, onSaved }) {
  const toast = useToast();
  const { updateStoredName } = useAuth();
  const [form, setForm] = useState(() => toForm(profile));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const updated = await candidateApi.updateProfile(clean(form));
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

  return (
    <form onSubmit={save} className="panel space-y-5 p-5 sm:p-6" noValidate>
      <h2 className="font-sans text-lg font-semibold">Personal details</h2>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" name="fullName" value={form.fullName} onChange={update} error={errors.fullName} required />
        <Field label="Email" value={profile.email} disabled hint="Email cannot be changed" />
        <Field label="Mobile number" name="phone" maxLength={10} value={form.phone} onChange={update} error={errors.phone} required />
        <Field label="Date of birth" name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={update} error={errors.dateOfBirth} />
        <SelectField label="Gender" name="gender" value={form.gender} onChange={update} placeholder="Prefer not to say"
          options={["Female", "Male", "Other"].map((g) => ({ value: g, label: g }))} />
        <SelectField label="State" name="state" value={form.state} onChange={update} options={INDIAN_STATES.map((s) => ({ value: s, label: s }))} />
        <Field label="City" name="city" value={form.city} onChange={update} error={errors.city} />
      </div>
      <h2 className="border-t border-line pt-5 font-sans text-lg font-semibold">Education and preferences</h2>
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField label="Highest qualification" name="highestEducation" value={form.highestEducation} onChange={update} options={toOptions(EDUCATION_LABELS)} />
        <Field label="Branch or stream" name="stream" value={form.stream} onChange={update} error={errors.stream} />
        <Field label="Graduation year" name="graduationYear" type="number" value={form.graduationYear} onChange={update} error={errors.graduationYear} />
        <SelectField label="Preferred exam category" name="preferredCategory" value={form.preferredCategory} onChange={update} options={toOptions(CATEGORY_LABELS)} />
      </div>
      <TextAreaField label="Skills" name="skills" rows={2} value={form.skills} onChange={update} error={errors.skills} placeholder="e.g. Typing 35 wpm, MS Excel, Hindi and English" />
      <div className="flex justify-end">
        <button type="submit" className="btn-primary" disabled={saving}>{saving ? "Saving…" : "Save profile"}</button>
      </div>
    </form>
  );
}

function EducationSection({ onChanged }) {
  const toast = useToast();
  const { data, setData } = useApi(() => candidateApi.educations());
  const [editing, setEditing] = useState(null); // null = closed, {} = new, {id...} = edit
  const [form, setForm] = useState(EMPTY_EDUCATION);
  const [errors, setErrors] = useState({});
  const [deleting, setDeleting] = useState(null);

  const openForm = (education) => {
    setEditing(education || {});
    setForm(education ? Object.fromEntries(Object.keys(EMPTY_EDUCATION).map((k) => [k, education[k] ?? ""])) : EMPTY_EDUCATION);
    setErrors({});
  };

  const save = async (event) => {
    event.preventDefault();
    try {
      const payload = clean(form);
      if (editing.id) {
        const updated = await candidateApi.updateEducation(editing.id, payload);
        setData((list) => list.map((e) => (e.id === updated.id ? updated : e)));
      } else {
        const created = await candidateApi.addEducation(payload);
        setData((list) => [created, ...list]);
      }
      setEditing(null);
      onChanged();
      toast.success("Education saved");
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    }
  };

  const remove = async () => {
    try {
      await candidateApi.deleteEducation(deleting.id);
      setData((list) => list.filter((e) => e.id !== deleting.id));
      setDeleting(null);
      onChanged();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <section className="panel p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-sans text-lg font-semibold">Education history</h2>
        <button type="button" className="btn-secondary" onClick={() => openForm(null)}><Plus className="size-4" /> Add</button>
      </div>
      {data && data.length === 0 && <p className="mt-3 text-sm text-muted">Add your 10th, 12th and degree details. Recruiters see these when you apply.</p>}
      {data && data.length > 0 && (
        <ul className="mt-4 divide-y divide-line">
          {data.map((e) => (
            <li key={e.id} className="flex items-start justify-between gap-3 py-3">
              <div className="flex gap-3">
                <GraduationCap className="mt-0.5 size-5 text-royal-600" aria-hidden="true" />
                <div>
                  <p className="font-medium text-navy-900">{e.courseName}</p>
                  <p className="text-sm text-muted">
                    {e.institution}{e.boardOrUniversity ? `, ${e.boardOrUniversity}` : ""}
                  </p>
                  <p className="text-xs text-muted">
                    {EDUCATION_LABELS[e.level]}{e.passingYear ? `, passed ${e.passingYear}` : ""}{e.scorePercent != null ? `, ${e.scorePercent}%` : ""}
                  </p>
                </div>
              </div>
              <div className="flex gap-1">
                <button type="button" className="rounded p-1.5 text-muted hover:bg-mist hover:text-ink" onClick={() => openForm(e)} aria-label={`Edit ${e.courseName}`}><Pencil className="size-4" /></button>
                <button type="button" className="rounded p-1.5 text-muted hover:bg-red-50 hover:text-red-700" onClick={() => setDeleting(e)} aria-label={`Delete ${e.courseName}`}><Trash2 className="size-4" /></button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={!!editing} title={editing?.id ? "Edit education" : "Add education"} onClose={() => setEditing(null)}>
        <form onSubmit={save} className="space-y-4" noValidate>
          <SelectField label="Level" name="level" value={form.level} onChange={update} error={errors.level} options={toOptions(EDUCATION_LABELS)} required />
          <Field label="Course or class" name="courseName" value={form.courseName} onChange={update} error={errors.courseName} placeholder="e.g. B.Tech Electronics, Class 12 (Science)" required />
          <Field label="School or college" name="institution" value={form.institution} onChange={update} error={errors.institution} required />
          <Field label="Board or university" name="boardOrUniversity" value={form.boardOrUniversity} onChange={update} error={errors.boardOrUniversity} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Passing year" name="passingYear" type="number" value={form.passingYear} onChange={update} error={errors.passingYear} />
            <Field label="Score (%)" name="scorePercent" type="number" step="0.01" value={form.scorePercent} onChange={update} error={errors.scorePercent} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
            <button type="submit" className="btn-primary">Save</button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog open={!!deleting} title="Delete this education record?" message={deleting?.courseName} confirmLabel="Delete" danger onConfirm={remove} onCancel={() => setDeleting(null)} />
    </section>
  );
}

function ResumeSection({ profile, onUploaded }) {
  const toast = useToast();
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const upload = async (event) => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File is too large. The limit is 5 MB.");
      return;
    }
    setUploading(true);
    try {
      onUploaded(await candidateApi.uploadResume(file));
      toast.success("Resume uploaded");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  return (
    <section className="panel p-5 sm:p-6">
      <h2 className="font-sans text-lg font-semibold">Resume</h2>
      <p className="mt-1 text-sm text-muted">PDF only, up to 5 MB. Only recruiters you apply to can download it.</p>
      {profile.resumeFileName && <p className="mt-3 text-sm font-medium text-navy-900">{profile.resumeFileName}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <input ref={inputRef} type="file" accept="application/pdf,.pdf" className="hidden" onChange={upload} />
        <button type="button" className="btn-secondary" onClick={() => inputRef.current.click()} disabled={uploading}>
          <Upload className="size-4" /> {uploading ? "Uploading…" : profile.resumeFileName ? "Replace resume" : "Upload resume"}
        </button>
        {profile.resumeFileName && (
          <button type="button" className="btn-ghost" onClick={() => downloadFile("/candidate/resume", profile.resumeFileName).catch((err) => toast.error(getErrorMessage(err)))}>
            <Download className="size-4" /> Download
          </button>
        )}
      </div>
    </section>
  );
}

export default function CandidateProfile() {
  const { data: profile, loading, error, reload, setData } = useApi(() => candidateApi.profile());

  if (loading) return <Loader label="Loading profile" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div>
      <PageHeader title="My profile" description="Keep this up to date. It is used for eligibility checks and shared with recruiters when you apply." />
      <div className="mb-6 flex items-center gap-4">
        <span className="flex size-14 items-center justify-center rounded-full bg-royal-600 text-lg font-semibold text-white">{initials(profile.fullName)}</span>
        <div className="flex-1">
          <p className="font-semibold text-navy-900">{profile.fullName}</p>
          <div className="mt-1 flex items-center gap-3">
            <div className="h-2 w-40 overflow-hidden rounded-full bg-line">
              <div className="h-full bg-leaf-600" style={{ width: `${profile.profileCompletion}%` }} />
            </div>
            <span className="text-sm text-muted">{profile.profileCompletion}% complete</span>
          </div>
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <ProfileForm key={profile.id} profile={profile} onSaved={setData} />
        <div className="space-y-6">
          <ResumeSection profile={profile} onUploaded={setData} />
          <EducationSection onChanged={reload} />
        </div>
      </div>
    </div>
  );
}
