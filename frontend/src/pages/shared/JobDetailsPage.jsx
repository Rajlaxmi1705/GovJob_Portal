import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  AlertTriangle, ArrowLeft, Bookmark, BookmarkCheck, CheckCircle2, CircleDot, ExternalLink, FileText, HelpCircle, XCircle,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { candidateApi, jobApi } from "../../services";
import { getErrorMessage } from "../../services/api";
import { useApi } from "../../hooks/useApi";
import { CATEGORY_LABELS, EDUCATION_LABELS, JOB_TYPE_LABELS, deadlineText, formatDate } from "../../lib/format";
import { ApplicationStatusBadge, WindowBadge } from "../../components/StatusBadge";
import { ErrorState, Loader } from "../../components/ui";

function Section({ title, children }) {
  if (!children) return null;
  return (
    <section className="border-t border-line pt-6">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="mt-3 text-[15px] leading-relaxed whitespace-pre-line text-ink">{children}</div>
    </section>
  );
}

const CHECK_ICON = {
  PASS: <CheckCircle2 className="size-4 text-leaf-600" aria-label="Meets" />,
  FAIL: <XCircle className="size-4 text-red-600" aria-label="Does not meet" />,
  UNKNOWN: <HelpCircle className="size-4 text-muted" aria-label="Cannot check" />,
};

function EligibilityPanel({ jobId }) {
  const { data, loading } = useApi(() => candidateApi.eligibility(jobId), [jobId]);
  if (loading || !data) return null;
  return (
    <div className="panel p-5">
      <h2 className="font-sans text-base font-semibold">Quick eligibility check</h2>
      <ul className="mt-3 space-y-3">
        {data.checks.map((check) => (
          <li key={check.label} className="flex gap-3 text-sm">
            <span className="mt-0.5">{CHECK_ICON[check.result]}</span>
            <span>
              <span className="font-medium text-navy-900">{check.label}.</span> {check.detail}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-muted">{data.note}</p>
    </div>
  );
}

function ApplyPanel({ job, user }) {
  const toast = useToast();
  const isCandidate = user?.role === "CANDIDATE";
  const [coverNote, setCoverNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const applications = useApi(() => (isCandidate ? candidateApi.applications() : Promise.resolve([])), [isCandidate]);
  const existing = applications.data?.find((a) => a.jobId === job.id);
  const accepting = job.windowStatus === "OPEN" || job.windowStatus === "CLOSING_SOON";

  if (job.applicationMode === "EXTERNAL") {
    return (
      <div className="panel p-5">
        <h2 className="font-sans text-base font-semibold">Apply on the official website</h2>
        <p className="mt-2 text-sm text-muted">
          This recruitment accepts applications only on its official portal. GovConnect does not submit the
          application or collect fees for it.
        </p>
        {job.externalApplyUrl && accepting && (
          <a href={job.externalApplyUrl} target="_blank" rel="noopener noreferrer" className="btn-primary mt-4 w-full">
            Open official application page <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        )}
        {!accepting && <p className="mt-3 text-sm font-medium text-navy-900">{job.windowStatus === "UPCOMING" ? `Applications open on ${formatDate(job.applicationStartDate)}.` : "Applications are closed."}</p>}
        <p className="mt-3 text-xs text-muted">Save this job to get a reminder before the last date.</p>
      </div>
    );
  }

  const apply = async () => {
    setSubmitting(true);
    try {
      const created = await candidateApi.apply(job.id, coverNote);
      applications.setData((list) => [created, ...(list || [])]);
      toast.success(`Application ${created.applicationNumber} submitted`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="panel p-5">
      <h2 className="font-sans text-base font-semibold">Apply on GovConnect</h2>
      {!user && (
        <>
          <p className="mt-2 text-sm text-muted">The recruiter accepts applications through GovConnect. Log in as a candidate to apply.</p>
          <Link to="/login/candidate" state={{ from: `/jobs/${job.id}` }} className="btn-primary mt-4 w-full">Log in to apply</Link>
        </>
      )}
      {user && !isCandidate && <p className="mt-2 text-sm text-muted">Only candidate accounts can apply.</p>}
      {isCandidate && existing && (
        <div className="mt-3 space-y-2 text-sm">
          <p className="flex items-center gap-2">
            Application {existing.applicationNumber} <ApplicationStatusBadge status={existing.status} />
          </p>
          <Link to="/candidate/applications" className="font-semibold text-royal-700 hover:underline">Track my applications</Link>
        </div>
      )}
      {isCandidate && !existing && !applications.loading && accepting && (
        <>
          <label htmlFor="cover-note" className="label mt-3">Note to the recruiter (optional)</label>
          <textarea id="cover-note" rows={3} maxLength={1000} className="input" value={coverNote} onChange={(e) => setCoverNote(e.target.value)} placeholder="Anything the recruiter should know" />
          <p className="mt-2 text-xs text-muted">Your profile, education and resume are shared with this recruiter when you apply.</p>
          <button type="button" className="btn-primary mt-3 w-full" onClick={apply} disabled={submitting}>
            {submitting ? "Submitting…" : "Submit application"}
          </button>
        </>
      )}
      {isCandidate && !existing && !accepting && (
        <p className="mt-2 text-sm font-medium text-navy-900">
          {job.windowStatus === "UPCOMING" ? `Applications open on ${formatDate(job.applicationStartDate)}.` : "Applications are closed."}
        </p>
      )}
    </div>
  );
}

export default function JobDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const isCandidate = user?.role === "CANDIDATE";
  const inDashboard = location.pathname.startsWith("/candidate");

  const { data: job, loading, error, reload } = useApi(() => jobApi.get(id), [id]);
  const saved = useApi(() => (isCandidate ? candidateApi.savedJobIds() : Promise.resolve([])), [isCandidate]);
  const isSaved = saved.data?.includes(Number(id));

  const toggleSave = async () => {
    try {
      if (isSaved) {
        await candidateApi.unsaveJob(id);
        saved.setData((ids) => ids.filter((x) => x !== Number(id)));
      } else {
        await candidateApi.saveJob(id);
        saved.setData((ids) => [...ids, Number(id)]);
        toast.success("Saved. You will get a reminder before the last date.");
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const wrapper = inDashboard ? "" : "mx-auto max-w-6xl px-4 py-10 sm:px-6";
  if (loading) return <div className={wrapper}><Loader label="Loading job" /></div>;
  if (error) return <div className={wrapper}><ErrorState message={error} onRetry={reload} /></div>;

  const ageText = job.minAge || job.maxAge ? `${job.minAge ?? "No minimum"} to ${job.maxAge ?? "no maximum"} years` : null;
  const facts = [
    ["Category", CATEGORY_LABELS[job.category]],
    ["Department", job.department],
    ["Location", job.location + (job.state && !job.location.includes(job.state) ? `, ${job.state}` : "")],
    ["Vacancies", job.vacancies?.toLocaleString("en-IN")],
    ["Pay", job.salary],
    ["Job type", JOB_TYPE_LABELS[job.jobType]],
    ["Minimum qualification", `${EDUCATION_LABELS[job.minimumEducation]} or above`],
    ["Age limit", ageText],
    ["Experience", job.experience],
    ["Application fee", job.applicationFee],
    ["Applications open", formatDate(job.applicationStartDate)],
    ["Last date", `${formatDate(job.lastDate)}${job.windowStatus !== "CLOSED" ? ` (${deadlineText(job.lastDate)})` : ""}`],
  ].filter(([, value]) => value);

  return (
    <div className={wrapper}>
      <Link to={inDashboard ? "/candidate/jobs" : "/jobs"} className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-royal-700 hover:underline">
        <ArrowLeft className="size-4" /> All jobs
      </Link>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <article className="space-y-6">
          <header>
            <div className="flex flex-wrap items-center gap-2">
              <WindowBadge status={job.windowStatus} />
              {!job.recruiterVerified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-saffron-50 px-2.5 py-0.5 text-xs font-semibold text-saffron-700">
                  <AlertTriangle className="size-3" aria-hidden="true" /> Unverified organization
                </span>
              )}
            </div>
            <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">{job.title}</h1>
            <p className="mt-2 text-lg text-muted">{job.organizationName}</p>
            {isCandidate && (
              <button type="button" onClick={toggleSave} className="btn-secondary mt-4" aria-pressed={!!isSaved}>
                {isSaved ? <BookmarkCheck className="size-4 text-royal-600" /> : <Bookmark className="size-4" />}
                {isSaved ? "Saved" : "Save job"}
              </button>
            )}
          </header>

          <dl className="panel grid gap-x-6 gap-y-4 p-5 sm:grid-cols-2">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-muted">{label}</dt>
                <dd className="mt-0.5 text-sm font-medium text-navy-900">{value}</dd>
              </div>
            ))}
          </dl>

          <Section title="About this job">{job.description}</Section>
          <Section title="Eligibility and qualification">{job.qualificationDetails}</Section>
          <Section title="Age relaxation">{job.ageRelaxation}</Section>
          <Section title="Selection process">{job.selectionProcess}</Section>
          <Section title="Skills">{job.skills}</Section>
        </article>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:h-fit">
          <ApplyPanel job={job} user={user} />
          {isCandidate && <EligibilityPanel jobId={job.id} />}
          <div className="panel p-5 text-sm">
            <h2 className="font-sans text-base font-semibold">Official notification</h2>
            {job.officialNotificationUrl ? (
              <a href={job.officialNotificationUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 font-semibold text-royal-700 hover:underline">
                <FileText className="size-4" aria-hidden="true" /> Read the notification <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            ) : (
              <p className="mt-2 text-muted">The recruiter has not linked an official notification.</p>
            )}
            <p className="mt-3 flex gap-2 text-xs text-muted">
              <CircleDot className="mt-0.5 size-3 shrink-0" aria-hidden="true" />
              Details on GovConnect are entered by the recruiter. The official notification is the final authority.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
