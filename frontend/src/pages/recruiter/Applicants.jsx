import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Download, FileDown, Search, Users } from "lucide-react";
import { useToast } from "../../context/ToastContext";
import { recruiterApi } from "../../services";
import { downloadFile, getErrorMessage } from "../../services/api";
import { useApi } from "../../hooks/useApi";
import { APPLICATION_STATUS_LABELS, EDUCATION_LABELS, formatDate } from "../../lib/format";
import { ApplicationStatusBadge } from "../../components/StatusBadge";
import { EmptyState, ErrorState, Loader, Modal, PageHeader } from "../../components/ui";

const RECRUITER_STATUSES = ["UNDER_REVIEW", "SHORTLISTED", "REJECTED", "SELECTED"];

function toCsv(rows) {
  const header = ["Application number", "Name", "Email", "Mobile", "Qualification", "Stream", "City", "State", "Status", "Applied on"];
  const escape = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const lines = rows.map((a) =>
    [a.applicationNumber, a.candidateName, a.email, a.phone, EDUCATION_LABELS[a.highestEducation], a.stream, a.city, a.state,
      APPLICATION_STATUS_LABELS[a.status], formatDate(a.appliedAt)].map(escape).join(",")
  );
  return [header.map(escape).join(","), ...lines].join("\n");
}

function ApplicantDetail({ applicationId, onClose, onUpdated }) {
  const toast = useToast();
  const { data, loading, error } = useApi(() => recruiterApi.applicant(applicationId), [applicationId]);
  const [status, setStatus] = useState("");
  const [note, setNote] = useState(null);
  const [saving, setSaving] = useState(false);

  const hasChanges = !!data && (
    (status && status !== data.summary.status) || (note !== null && note.trim() !== (data.recruiterNote || ""))
  );

  const save = async () => {
    setSaving(true);
    try {
      const updated = await recruiterApi.updateApplicationStatus(applicationId, status || data.summary.status, note ?? data.recruiterNote ?? "");
      onUpdated(updated);
      toast.success("Saved. The candidate has been notified.");
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
      setSaving(false);
    }
  };

  return (
    <Modal open title="Applicant" onClose={onClose} wide>
      {loading && <Loader />}
      {error && <ErrorState message={error} />}
      {data && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xl font-semibold text-navy-900">{data.summary.candidateName}</p>
              <p className="text-sm text-muted">{data.summary.applicationNumber}, applied {formatDate(data.summary.appliedAt)}</p>
            </div>
            <ApplicationStatusBadge status={data.summary.status} />
          </div>

          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div><dt className="text-muted">Email</dt><dd><a className="text-royal-700 hover:underline" href={`mailto:${data.summary.email}`}>{data.summary.email}</a></dd></div>
            <div><dt className="text-muted">Mobile</dt><dd>{data.summary.phone || "—"}</dd></div>
            <div><dt className="text-muted">Highest qualification</dt><dd>{EDUCATION_LABELS[data.summary.highestEducation] || "—"}{data.summary.stream ? `, ${data.summary.stream}` : ""}</dd></div>
            <div><dt className="text-muted">Graduation year</dt><dd>{data.graduationYear || "—"}</dd></div>
            <div><dt className="text-muted">Date of birth</dt><dd>{data.dateOfBirth ? formatDate(data.dateOfBirth) : "—"}</dd></div>
            <div><dt className="text-muted">Location</dt><dd>{[data.summary.city, data.summary.state].filter(Boolean).join(", ") || "—"}</dd></div>
            <div className="sm:col-span-2"><dt className="text-muted">Skills</dt><dd>{data.summary.skills || "—"}</dd></div>
          </dl>

          {data.educations.length > 0 && (
            <div>
              <h3 className="font-sans text-sm font-semibold">Education</h3>
              <ul className="mt-2 divide-y divide-line rounded-lg border border-line text-sm">
                {data.educations.map((e) => (
                  <li key={e.id} className="px-3 py-2">
                    <span className="font-medium">{e.courseName}</span>, {e.institution}
                    <span className="text-muted">{e.passingYear ? `, ${e.passingYear}` : ""}{e.scorePercent != null ? `, ${e.scorePercent}%` : ""}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {data.coverNote && (
            <div>
              <h3 className="font-sans text-sm font-semibold">Note from the candidate</h3>
              <p className="mt-1 rounded-lg bg-mist p-3 text-sm whitespace-pre-line">{data.coverNote}</p>
            </div>
          )}

          {data.summary.hasResume ? (
            <button type="button" className="btn-secondary" onClick={() => downloadFile(`/recruiter/applications/${applicationId}/resume`, "resume.pdf").catch((err) => toast.error(getErrorMessage(err)))}>
              <Download className="size-4" /> Download resume
            </button>
          ) : <p className="text-sm text-muted">No resume uploaded.</p>}

          {data.summary.status === "WITHDRAWN" ? (
            <p className="rounded-lg bg-mist p-3 text-sm text-muted">The candidate withdrew this application.</p>
          ) : (
            <div className="space-y-3 border-t border-line pt-5">
              <h3 className="font-sans text-sm font-semibold">Update status</h3>
              <div className="flex flex-wrap gap-2">
                {RECRUITER_STATUSES.map((s) => {
                  const selected = (status || data.summary.status) === s;
                  return (
                    <button key={s} type="button" onClick={() => setStatus(s)} aria-pressed={selected}
                      className={`rounded-full border px-3 py-1.5 text-sm font-medium ${selected ? "border-royal-600 bg-royal-600 text-white" : "border-line text-ink hover:border-royal-200"}`}>
                      {APPLICATION_STATUS_LABELS[s]}
                    </button>
                  );
                })}
              </div>
              <label htmlFor="recruiter-note" className="label">Message to the candidate</label>
              <textarea id="recruiter-note" rows={3} maxLength={1000} className="input" value={note ?? data.recruiterNote ?? ""} onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Interview on 14 Aug at 10:30 AM, Room 204. Bring original certificates." />
              <div className="flex justify-end">
                <button type="button" className="btn-primary" onClick={save} disabled={saving || !hasChanges}>{saving ? "Saving…" : "Save and notify candidate"}</button>
              </div>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}

export default function Applicants() {
  const { jobId } = useParams();
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState(null);
  const job = useApi(() => recruiterApi.job(jobId), [jobId]);
  const { data, loading, error, reload, setData } = useApi(() => recruiterApi.applicants(jobId, statusFilter), [jobId, statusFilter]);

  const term = search.trim().toLowerCase();
  const rows = (data || []).filter((a) => !term || a.candidateName.toLowerCase().includes(term) || a.email.toLowerCase().includes(term));

  const exportCsv = () => {
    const blob = new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `applicants-job-${jobId}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <Link to="/recruiter/jobs" className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-royal-700 hover:underline"><ArrowLeft className="size-4" /> My jobs</Link>
      <PageHeader
        title={job.data ? job.data.title : "Applicants"}
        description="Candidate details are private. Only you can see applicants for your own jobs."
        actions={rows.length > 0 && <button type="button" className="btn-secondary" onClick={exportCsv}><FileDown className="size-4" /> Export CSV</button>}
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <label htmlFor="applicant-search" className="sr-only">Search by name or email</label>
          <input id="applicant-search" className="input pl-9" placeholder="Search by name or email" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <label htmlFor="status-filter" className="sr-only">Filter by status</label>
        <select id="status-filter" className="input sm:w-52" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          {Object.entries(APPLICATION_STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>

      {loading && <Loader label="Loading applicants" />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && rows.length === 0 && (
        <EmptyState icon={Users} title={data.length === 0 && !statusFilter ? "No applicants yet" : "No applicants match"}>
          {data.length === 0 && !statusFilter ? "Applicants appear here as soon as candidates apply." : "Try another status or search term."}
        </EmptyState>
      )}
      {rows.length > 0 && (
        <div className="panel overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr><th className="px-4 py-3 font-medium">Candidate</th><th className="px-4 py-3 font-medium">Qualification</th><th className="px-4 py-3 font-medium">Location</th><th className="px-4 py-3 font-medium">Applied</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3"><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((a) => (
                <tr key={a.applicationId}>
                  <td className="px-4 py-3"><p className="font-medium text-navy-900">{a.candidateName}</p><p className="text-xs text-muted">{a.email}</p></td>
                  <td className="px-4 py-3">{EDUCATION_LABELS[a.highestEducation] || "—"}{a.stream && <p className="text-xs text-muted">{a.stream}</p>}</td>
                  <td className="px-4 py-3">{[a.city, a.state].filter(Boolean).join(", ") || "—"}</td>
                  <td className="px-4 py-3 text-muted">{formatDate(a.appliedAt)}</td>
                  <td className="px-4 py-3"><ApplicationStatusBadge status={a.status} /></td>
                  <td className="px-4 py-3 text-right"><button type="button" className="font-semibold text-royal-700 hover:underline" onClick={() => setOpenId(a.applicationId)}>Review</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {openId && (
        <ApplicantDetail
          applicationId={openId}
          onClose={() => setOpenId(null)}
          onUpdated={(updated) => setData((list) => list.map((a) => (a.applicationId === updated.applicationId ? updated : a)))}
        />
      )}
    </div>
  );
}
