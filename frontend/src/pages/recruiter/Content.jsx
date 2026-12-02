import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FileText, Plus, Timer, Trash2, Upload } from "lucide-react";
import { useToast } from "../../context/ToastContext";
import { recruiterApi } from "../../services";
import { getErrorMessage, getFieldErrors } from "../../services/api";
import { useApi } from "../../hooks/useApi";
import { CATEGORY_LABELS, formatFileSize, toOptions } from "../../lib/format";
import { ConfirmDialog, EmptyState, Field, Loader, PageHeader, SelectField } from "../../components/ui";

const EMPTY_PAPER = { examName: "", category: "", year: "", subject: "", language: "English", sourceNote: "" };

function PapersTab() {
  const toast = useToast();
  const { data, loading, setData } = useApi(() => recruiterApi.papers());
  const [form, setForm] = useState(EMPTY_PAPER);
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const fileRef = useRef(null);
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const upload = async (event) => {
    event.preventDefault();
    if (!file) {
      setErrors({ file: "Choose the PDF to upload" });
      return;
    }
    setUploading(true);
    setErrors({});
    try {
      const created = await recruiterApi.uploadPaper(form, file);
      setData((list) => [created, ...list]);
      setForm(EMPTY_PAPER);
      setFile(null);
      fileRef.current.value = "";
      toast.success("Paper uploaded");
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const remove = async () => {
    try {
      await recruiterApi.deletePaper(deleting.id);
      setData((list) => list.filter((p) => p.id !== deleting.id));
      setDeleting(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <form onSubmit={upload} className="panel h-fit space-y-4 p-5" noValidate>
        <h2 className="font-sans text-lg font-semibold">Upload a question paper</h2>
        <p className="text-sm text-muted">Only upload papers you are allowed to share, such as those published by the exam body. Name the source below.</p>
        <Field label="Exam name" name="examName" value={form.examName} onChange={update} error={errors.examName} placeholder="e.g. SSC CGL Tier 1" required />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField label="Category" name="category" value={form.category} onChange={update} error={errors.category} options={toOptions(CATEGORY_LABELS)} required />
          <Field label="Year" name="year" type="number" value={form.year} onChange={update} error={errors.year} required />
          <Field label="Subject or paper" name="subject" value={form.subject} onChange={update} error={errors.subject} placeholder="e.g. General Awareness" required />
          <SelectField label="Language" name="language" value={form.language} onChange={update} error={errors.language} options={["English", "Hindi", "Bilingual"].map((l) => ({ value: l, label: l }))} required />
        </div>
        <Field label="Source" name="sourceNote" value={form.sourceNote} onChange={update} error={errors.sourceNote} placeholder="e.g. Downloaded from the commission's official website" required />
        <Field label="PDF file" error={errors.file} hint="PDF only, up to 5 MB">
          <input ref={fileRef} type="file" accept="application/pdf,.pdf" onChange={(e) => setFile(e.target.files[0] || null)} className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-royal-50 file:px-3 file:py-2 file:font-semibold file:text-royal-700" />
        </Field>
        <button type="submit" className="btn-primary" disabled={uploading}><Upload className="size-4" /> {uploading ? "Uploading…" : "Upload paper"}</button>
      </form>

      <section>
        <h2 className="mb-3 font-sans text-lg font-semibold">Your uploads</h2>
        {loading && <Loader />}
        {data && data.length === 0 && <EmptyState icon={FileText} title="No papers uploaded yet" />}
        {data && data.length > 0 && (
          <ul className="panel divide-y divide-line">
            {data.map((p) => (
              <li key={p.id} className="flex items-start justify-between gap-3 p-4">
                <div>
                  <p className="font-medium text-navy-900">{p.examName} {p.year}</p>
                  <p className="text-sm text-muted">{p.subject}, {p.language}{p.fileSize ? `, ${formatFileSize(p.fileSize)}` : ""}</p>
                </div>
                <button type="button" className="rounded p-1.5 text-muted hover:bg-red-50 hover:text-red-700" onClick={() => setDeleting(p)} aria-label={`Delete ${p.examName} ${p.year}`}><Trash2 className="size-4" /></button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <ConfirmDialog open={!!deleting} title="Delete this paper?" message={deleting ? `${deleting.examName} ${deleting.year}` : ""} confirmLabel="Delete" danger onConfirm={remove} onCancel={() => setDeleting(null)} />
    </div>
  );
}

function TestsTab() {
  const toast = useToast();
  const { data, loading, setData } = useApi(() => recruiterApi.tests());
  const [deleting, setDeleting] = useState(null);

  const remove = async () => {
    try {
      await recruiterApi.deleteTest(deleting.id);
      setData((list) => list.filter((t) => t.id !== deleting.id));
      setDeleting(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
      setDeleting(null);
    }
  };

  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-sans text-lg font-semibold">Your mock tests</h2>
        <Link to="/recruiter/content/tests/new" className="btn-primary"><Plus className="size-4" /> Create mock test</Link>
      </div>
      {loading && <Loader />}
      {data && data.length === 0 && <EmptyState icon={Timer} title="No mock tests yet">Create a timed multiple-choice test. Candidates see answers only after they submit.</EmptyState>}
      {data && data.length > 0 && (
        <ul className="panel divide-y divide-line">
          {data.map((t) => (
            <li key={t.id} className="flex items-center justify-between gap-3 p-4">
              <div>
                <p className="font-medium text-navy-900">{t.title}</p>
                <p className="text-sm text-muted">{CATEGORY_LABELS[t.category]}, {t.questionCount} questions, {t.durationMinutes} minutes</p>
              </div>
              <button type="button" className="rounded p-1.5 text-muted hover:bg-red-50 hover:text-red-700" onClick={() => setDeleting(t)} aria-label={`Delete ${t.title}`}><Trash2 className="size-4" /></button>
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog open={!!deleting} title="Delete this mock test?" message={deleting ? `${deleting.title}. Tests that candidates have already taken cannot be deleted.` : ""} confirmLabel="Delete" danger onConfirm={remove} onCancel={() => setDeleting(null)} />
    </section>
  );
}

export default function Content() {
  const [tab, setTab] = useState("papers");
  return (
    <div>
      <PageHeader title="Papers and tests" description="Study material you share with all candidates on GovConnect." />
      <div className="mb-6 flex gap-1 border-b border-line" role="tablist">
        {[["papers", "Question papers"], ["tests", "Mock tests"]].map(([key, label]) => (
          <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)}
            className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-semibold ${tab === key ? "border-royal-600 text-royal-700" : "border-transparent text-muted hover:text-ink"}`}>
            {label}
          </button>
        ))}
      </div>
      {tab === "papers" ? <PapersTab /> : <TestsTab />}
    </div>
  );
}
