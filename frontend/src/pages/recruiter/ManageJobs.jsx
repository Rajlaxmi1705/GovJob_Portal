import { useState } from "react";
import { Link } from "react-router-dom";
import { Briefcase, Eye, Pencil, Plus, Trash2, Users } from "lucide-react";
import { useToast } from "../../context/ToastContext";
import { recruiterApi } from "../../services";
import { getErrorMessage } from "../../services/api";
import { useApi } from "../../hooks/useApi";
import { CATEGORY_LABELS, formatDate } from "../../lib/format";
import { JobStatusBadge, WindowBadge } from "../../components/StatusBadge";
import { ConfirmDialog, EmptyState, ErrorState, Loader, PageHeader } from "../../components/ui";

export default function ManageJobs() {
  const toast = useToast();
  const { data, loading, error, reload } = useApi(() => recruiterApi.jobs());
  const [action, setAction] = useState(null); // { type: "delete" | "close" | "publish", job }
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setBusy(true);
    try {
      if (action.type === "delete") {
        await recruiterApi.deleteJob(action.job.id);
        toast.success("Job deleted");
      } else {
        const status = action.type === "close" ? "CLOSED" : "PUBLISHED";
        await recruiterApi.changeJobStatus(action.job.id, status);
        toast.success(status === "CLOSED" ? "Applications closed" : "Job published");
      }
      setAction(null);
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const dialog = action && {
    delete: { title: "Delete this job?", message: `"${action.job.title}" will be removed. Jobs with applicants cannot be deleted; close them instead.`, label: "Delete", danger: true },
    close: { title: "Close applications?", message: `Candidates will no longer be able to apply to "${action.job.title}". Existing applicants stay visible to you.`, label: "Close applications", danger: true },
    publish: { title: "Publish this job?", message: `"${action.job.title}" will be visible to all candidates.`, label: "Publish" },
  }[action.type];

  return (
    <div>
      <PageHeader title="My jobs" description="Every posting you created, with live applicant counts." actions={<Link to="/recruiter/jobs/new" className="btn-primary"><Plus className="size-4" /> Post a job</Link>} />
      {loading && <Loader label="Loading jobs" />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && data.length === 0 && (
        <EmptyState icon={Briefcase} title="You have not posted any jobs" action={<Link to="/recruiter/jobs/new" className="btn-primary">Post your first job</Link>}>
          Save a draft first if you want to review it before candidates can see it.
        </EmptyState>
      )}
      {data && data.length > 0 && (
        <div className="panel overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Job</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Published</th>
                <th className="px-4 py-3 font-medium">Last date</th>
                <th className="px-4 py-3 font-medium">Applicants</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.map((job) => (
                <tr key={job.id} className="align-top">
                  <td className="px-4 py-3">
                    <p className="font-medium text-navy-900">{job.title}</p>
                    <p className="text-xs text-muted">{CATEGORY_LABELS[job.category]}, {job.applicationMode === "PORTAL" ? "applications on GovConnect" : "external application"}</p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col items-start gap-1">
                      <JobStatusBadge status={job.status} />
                      {job.status === "PUBLISHED" && <WindowBadge status={job.windowStatus} />}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted">{job.publishedAt ? formatDate(job.publishedAt) : "Not yet"}</td>
                  <td className="px-4 py-3">{formatDate(job.lastDate)}</td>
                  <td className="px-4 py-3">
                    {job.applicationMode === "PORTAL" ? (
                      <Link to={`/recruiter/jobs/${job.id}/applicants`} className="inline-flex items-center gap-1.5 font-semibold text-royal-700 hover:underline">
                        <Users className="size-4" aria-hidden="true" /> {job.applicantCount}
                      </Link>
                    ) : <span className="text-muted">External</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      {job.status !== "DRAFT" && (
                        <Link to={`/jobs/${job.id}`} className="rounded p-1.5 text-muted hover:bg-mist hover:text-ink" aria-label={`View ${job.title} as candidates see it`}><Eye className="size-4" /></Link>
                      )}
                      <Link to={`/recruiter/jobs/${job.id}/edit`} className="rounded p-1.5 text-muted hover:bg-mist hover:text-ink" aria-label={`Edit ${job.title}`}><Pencil className="size-4" /></Link>
                      {job.status === "DRAFT" && <button type="button" className="rounded px-2 py-1 text-xs font-semibold text-royal-700 hover:bg-royal-50" onClick={() => setAction({ type: "publish", job })}>Publish</button>}
                      {job.status === "PUBLISHED" && <button type="button" className="rounded px-2 py-1 text-xs font-semibold text-saffron-700 hover:bg-saffron-50" onClick={() => setAction({ type: "close", job })}>Close</button>}
                      {job.status === "CLOSED" && <button type="button" className="rounded px-2 py-1 text-xs font-semibold text-royal-700 hover:bg-royal-50" onClick={() => setAction({ type: "publish", job })}>Reopen</button>}
                      {job.applicantCount === 0 && <button type="button" className="rounded p-1.5 text-muted hover:bg-red-50 hover:text-red-700" onClick={() => setAction({ type: "delete", job })} aria-label={`Delete ${job.title}`}><Trash2 className="size-4" /></button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmDialog open={!!action} title={dialog?.title} message={dialog?.message} confirmLabel={dialog?.label} danger={dialog?.danger} busy={busy} onConfirm={run} onCancel={() => setAction(null)} />
    </div>
  );
}
