import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Eye } from "lucide-react";
import { useToast } from "../../context/ToastContext";
import { recruiterApi } from "../../services";
import { getErrorMessage, getFieldErrors } from "../../services/api";
import { useApi } from "../../hooks/useApi";
import { CATEGORY_LABELS, EDUCATION_LABELS, INDIAN_STATES, JOB_TYPE_LABELS, formatDate, toOptions } from "../../lib/format";
import { ErrorState, Field, Loader, Modal, PageHeader, SelectField, TextAreaField } from "../../components/ui";

const EMPTY = {
  title: "", organizationName: "", department: "", category: "", description: "", minimumEducation: "",
  qualificationDetails: "", skills: "", experience: "", location: "", state: "", vacancies: "", salary: "",
  minAge: "", maxAge: "", ageRelaxation: "", selectionProcess: "", applicationFee: "", jobType: "",
  applicationMode: "PORTAL", officialNotificationUrl: "", externalApplyUrl: "", applicationStartDate: "", lastDate: "",
};

const toPayload = (form) =>
  Object.fromEntries(Object.entries(form).map(([key, value]) => [key, value === "" ? null : value]));

function Form({ initial, jobId, defaultOrganization }) {
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState(() => ({ ...EMPTY, organizationName: defaultOrganization || "", ...initial }));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(null);
  const [preview, setPreview] = useState(false);
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async (publish) => {
    setSaving(publish ? "publish" : "save");
    setErrors({});
    setMessage("");
    try {
      if (jobId) {
        await recruiterApi.updateJob(jobId, toPayload(form));
        toast.success("Changes saved");
      } else {
        await recruiterApi.createJob(toPayload(form), publish);
        toast.success(publish ? "Job published" : "Draft saved");
      }
      navigate("/recruiter/jobs");
    } catch (err) {
      setErrors(getFieldErrors(err));
      setMessage(getErrorMessage(err));
      setSaving(null);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const fieldProps = (name) => ({ name, value: form[name] ?? "", onChange: update, error: errors[name] });

  return (
    <form onSubmit={(e) => { e.preventDefault(); save(!jobId); }} className="space-y-6" noValidate>
      {message && <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{message}</p>}

      <section className="panel space-y-5 p-5 sm:p-6">
        <h2 className="font-sans text-lg font-semibold">Basic details</h2>
        <Field label="Job title" {...fieldProps("title")} placeholder="e.g. Junior Engineer (Electrical)" required />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Organization" {...fieldProps("organizationName")} required />
          <Field label="Department" {...fieldProps("department")} />
          <SelectField label="Category" {...fieldProps("category")} options={toOptions(CATEGORY_LABELS)} required />
          <SelectField label="Job type" {...fieldProps("jobType")} options={toOptions(JOB_TYPE_LABELS)} required />
          <Field label="Location" {...fieldProps("location")} placeholder="City, district or 'Across India'" required />
          <SelectField label="State" {...fieldProps("state")} options={INDIAN_STATES.map((s) => ({ value: s, label: s }))} placeholder="Not specific to a state" />
          <Field label="Number of vacancies" type="number" min="1" {...fieldProps("vacancies")} />
          <Field label="Pay scale or salary" {...fieldProps("salary")} placeholder="As stated in the notification" />
        </div>
        <TextAreaField label="Job description" rows={6} {...fieldProps("description")} required />
      </section>

      <section className="panel space-y-5 p-5 sm:p-6">
        <h2 className="font-sans text-lg font-semibold">Eligibility</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <SelectField label="Minimum qualification" {...fieldProps("minimumEducation")} options={toOptions(EDUCATION_LABELS)} required />
          <Field label="Experience" {...fieldProps("experience")} placeholder="e.g. Freshers can apply" />
          <Field label="Minimum age" type="number" {...fieldProps("minAge")} />
          <Field label="Maximum age" type="number" {...fieldProps("maxAge")} />
        </div>
        <TextAreaField label="Qualification details" rows={3} {...fieldProps("qualificationDetails")} placeholder="Exact degree, branch and marks required" />
        <TextAreaField label="Age relaxation" rows={2} {...fieldProps("ageRelaxation")} placeholder="Category-wise relaxation as per the notification" />
        <Field label="Required skills" {...fieldProps("skills")} />
      </section>

      <section className="panel space-y-5 p-5 sm:p-6">
        <h2 className="font-sans text-lg font-semibold">Application</h2>
        <fieldset>
          <legend className="label">How do candidates apply?</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ["PORTAL", "Through GovConnect", "You receive and review applications here."],
              ["EXTERNAL", "On the official website", "Candidates are sent to your official portal. GovConnect does not collect these applications."],
            ].map(([value, label, help]) => (
              <label key={value} className={`flex cursor-pointer gap-3 rounded-lg border p-4 ${form.applicationMode === value ? "border-royal-500 bg-royal-50" : "border-line"}`}>
                <input type="radio" name="applicationMode" value={value} checked={form.applicationMode === value} onChange={update} className="mt-1 accent-royal-600" />
                <span><span className="block text-sm font-semibold text-navy-900">{label}</span><span className="text-xs text-muted">{help}</span></span>
              </label>
            ))}
          </div>
        </fieldset>
        {form.applicationMode === "EXTERNAL" && <Field label="Official application link" type="url" {...fieldProps("externalApplyUrl")} placeholder="https://" required />}
        <Field label="Official notification link" type="url" {...fieldProps("officialNotificationUrl")} placeholder="https://" hint="Strongly recommended. Candidates trust postings that link the source." />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Applications open on" type="date" {...fieldProps("applicationStartDate")} required />
          <Field label="Last date" type="date" {...fieldProps("lastDate")} required />
          <Field label="Application fee" {...fieldProps("applicationFee")} placeholder="e.g. No fee, or as per notification" />
        </div>
        <TextAreaField label="Selection process" rows={3} {...fieldProps("selectionProcess")} placeholder="e.g. Written exam, skill test, document verification" />
      </section>

      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" className="btn-ghost" onClick={() => setPreview(true)}><Eye className="size-4" /> Preview</button>
        {jobId ? (
          <button type="submit" className="btn-primary" disabled={!!saving}>{saving ? "Saving…" : "Save changes"}</button>
        ) : (
          <>
            <button type="button" className="btn-secondary" onClick={() => save(false)} disabled={!!saving}>{saving === "save" ? "Saving…" : "Save as draft"}</button>
            <button type="submit" className="btn-primary" disabled={!!saving}>{saving === "publish" ? "Publishing…" : "Publish job"}</button>
          </>
        )}
      </div>

      <Modal open={preview} title="Preview" onClose={() => setPreview(false)} wide>
        <p className="text-sm text-muted">This is how the main details will read for candidates.</p>
        <h3 className="mt-4 text-2xl font-semibold">{form.title || "Job title"}</h3>
        <p className="text-muted">{form.organizationName || "Organization"}{form.department ? `, ${form.department}` : ""}</p>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div><dt className="text-muted">Location</dt><dd>{form.location || "—"}</dd></div>
          <div><dt className="text-muted">Minimum qualification</dt><dd>{EDUCATION_LABELS[form.minimumEducation] || "—"}</dd></div>
          <div><dt className="text-muted">Applications open</dt><dd>{form.applicationStartDate ? formatDate(form.applicationStartDate) : "—"}</dd></div>
          <div><dt className="text-muted">Last date</dt><dd>{form.lastDate ? formatDate(form.lastDate) : "—"}</dd></div>
        </dl>
        <p className="mt-4 text-sm whitespace-pre-line">{form.description || "No description yet."}</p>
      </Modal>
    </form>
  );
}

export default function JobForm() {
  const { id } = useParams();
  const job = useApi(() => (id ? recruiterApi.job(id) : Promise.resolve(null)), [id]);
  const profile = useApi(() => recruiterApi.profile());

  if (job.loading || profile.loading) return <Loader />;
  if (job.error) return <ErrorState message={job.error} onRetry={job.reload} />;

  const initial = job.data ? Object.fromEntries(Object.keys(EMPTY).map((key) => [key, job.data[key] ?? ""])) : {};

  return (
    <div className="max-w-4xl">
      <PageHeader
        title={id ? "Edit job" : "Post a job"}
        description={id ? "Changes are visible to candidates as soon as you save." : "Enter details exactly as they appear in the official notification."}
      />
      <Form key={id || "new"} initial={initial} jobId={id} defaultOrganization={profile.data?.organizationName} />
    </div>
  );
}
