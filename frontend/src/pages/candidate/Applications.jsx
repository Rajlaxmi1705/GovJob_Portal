import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, ClipboardList, MessageSquare } from "lucide-react";
import { useToast } from "../../context/ToastContext";
import { candidateApi } from "../../services";
import { getErrorMessage } from "../../services/api";
import { useApi } from "../../hooks/useApi";
import { formatDate, formatDateTime } from "../../lib/format";
import { ApplicationStatusBadge } from "../../components/StatusBadge";
import { ConfirmDialog, EmptyState, ErrorState, Loader, PageHeader } from "../../components/ui";

const STEPS = ["APPLIED", "UNDER_REVIEW", "SHORTLISTED", "SELECTED"];
const STEP_LABELS = { APPLIED: "Submitted", UNDER_REVIEW: "Under review", SHORTLISTED: "Shortlisted", SELECTED: "Selected" };

/** Horizontal progress tracker. Rejected and withdrawn applications show a plain status instead. */
function Tracker({ status }) {
  const current = STEPS.indexOf(status);
  if (current === -1) return null;
  return (
    <ol className="mt-4 grid grid-cols-4 gap-1" aria-label="Application progress">
      {STEPS.map((step, index) => {
        const done = index <= current;
        return (
          <li key={step} className="flex flex-col gap-2" aria-current={index === current ? "step" : undefined}>
            <span className={`h-1.5 rounded-full ${done ? "bg-royal-600" : "bg-line"}`} />
            <span className={`flex items-center gap-1 text-xs ${done ? "font-semibold text-navy-900" : "text-muted"}`}>
              {done && <Check className="size-3" aria-hidden="true" />}
              {STEP_LABELS[step]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export default function Applications() {
  const toast = useToast();
  const { data, loading, error, reload, setData } = useApi(() => candidateApi.applications());
  const [withdrawing, setWithdrawing] = useState(null);
  const [busy, setBusy] = useState(false);

  const confirmWithdraw = async () => {
    setBusy(true);
    try {
      const updated = await candidateApi.withdraw(withdrawing.id);
      setData((list) => list.map((a) => (a.id === updated.id ? updated : a)));
      toast.info(`Application ${updated.applicationNumber} withdrawn`);
      setWithdrawing(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="My applications"
        description="Applications you submitted through GovConnect. Applications made on official websites are tracked there, not here."
      />
      {loading && <Loader label="Loading applications" />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && data.length === 0 && (
        <EmptyState icon={ClipboardList} title="No applications yet" action={<Link to="/candidate/jobs?applicationMode=PORTAL" className="btn-primary">Find jobs you can apply to here</Link>}>
          Jobs marked "Apply on GovConnect" can be applied for directly from their details page.
        </EmptyState>
      )}
      {data && data.length > 0 && (
        <ul className="space-y-4">
          {data.map((app) => (
            <li key={app.id} className="panel p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <Link to={`/candidate/jobs/${app.jobId}`} className="font-semibold text-navy-900 hover:text-royal-700 hover:underline">{app.jobTitle}</Link>
                  <p className="text-sm text-muted">{app.organizationName}, {app.location}</p>
                  <p className="mt-1 text-xs text-muted">
                    {app.applicationNumber}. Applied {formatDate(app.appliedAt)}. Last updated {formatDateTime(app.updatedAt)}.
                  </p>
                </div>
                <ApplicationStatusBadge status={app.status} />
              </div>
              <Tracker status={app.status} />
              {app.recruiterNote && (
                <div className="mt-4 flex gap-3 rounded-lg bg-royal-50 p-3 text-sm">
                  <MessageSquare className="mt-0.5 size-4 shrink-0 text-royal-700" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-navy-900">Message from the recruiter</p>
                    <p className="whitespace-pre-line text-ink">{app.recruiterNote}</p>
                  </div>
                </div>
              )}
              {(app.status === "APPLIED" || app.status === "UNDER_REVIEW" || app.status === "SHORTLISTED") && (
                <button type="button" className="mt-4 text-sm font-medium text-red-700 hover:underline" onClick={() => setWithdrawing(app)}>
                  Withdraw application
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog
        open={!!withdrawing}
        title="Withdraw this application?"
        message={withdrawing ? `${withdrawing.jobTitle} (${withdrawing.applicationNumber}). You cannot apply to this job again after withdrawing.` : ""}
        confirmLabel="Withdraw"
        danger
        busy={busy}
        onConfirm={confirmWithdraw}
        onCancel={() => setWithdrawing(null)}
      />
    </div>
  );
}
