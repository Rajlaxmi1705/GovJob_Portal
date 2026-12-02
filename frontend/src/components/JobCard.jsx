import { Link } from "react-router-dom";
import { Bookmark, BookmarkCheck, Building2, Calendar, GraduationCap, MapPin, Users } from "lucide-react";
import { CATEGORY_LABELS, EDUCATION_LABELS, deadlineText, formatDate } from "../lib/format";
import { WindowBadge } from "./StatusBadge";

/**
 * One job in a list. The left edge colour mirrors the deadline state,
 * so a scan down the page shows which postings need attention first.
 */
export default function JobCard({ job, detailsPath, saved, onToggleSave, saving }) {
  const edge = {
    OPEN: "border-l-leaf-600",
    CLOSING_SOON: "border-l-saffron-500",
    UPCOMING: "border-l-royal-500",
    CLOSED: "border-l-slate-300",
  }[job.windowStatus];

  return (
    <article className={`panel flex flex-col border-l-4 p-5 transition-colors hover:border-royal-200 ${edge}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <WindowBadge status={job.windowStatus} />
            <span className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-medium text-navy-800">{CATEGORY_LABELS[job.category]}</span>
          </div>
          <h3 className="font-sans text-base leading-snug font-semibold text-navy-900">
            <Link to={detailsPath} className="hover:text-royal-700 hover:underline">
              {job.title}
            </Link>
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
            <Building2 className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{job.organizationName}</span>
          </p>
        </div>
        {onToggleSave && (
          <button
            type="button"
            onClick={() => onToggleSave(job)}
            disabled={saving}
            className={`rounded-lg p-2 ${saved ? "text-royal-600" : "text-muted"} hover:bg-royal-50 hover:text-royal-700`}
            aria-label={saved ? "Remove from saved jobs" : "Save job"}
            aria-pressed={saved}
          >
            {saved ? <BookmarkCheck className="size-5" /> : <Bookmark className="size-5" />}
          </button>
        )}
      </div>

      <dl className="mt-4 grid grid-cols-1 gap-x-4 gap-y-2 text-sm text-ink sm:grid-cols-2">
        <div className="flex items-center gap-1.5">
          <MapPin className="size-3.5 text-muted" aria-hidden="true" />
          <dt className="sr-only">Location</dt>
          <dd className="truncate">{job.location}</dd>
        </div>
        <div className="flex items-center gap-1.5">
          <GraduationCap className="size-3.5 text-muted" aria-hidden="true" />
          <dt className="sr-only">Minimum qualification</dt>
          <dd>{EDUCATION_LABELS[job.minimumEducation]} or above</dd>
        </div>
        {job.vacancies && (
          <div className="flex items-center gap-1.5">
            <Users className="size-3.5 text-muted" aria-hidden="true" />
            <dt className="sr-only">Vacancies</dt>
            <dd>{job.vacancies.toLocaleString("en-IN")} vacancies</dd>
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <Calendar className="size-3.5 text-muted" aria-hidden="true" />
          <dt className="sr-only">Last date</dt>
          <dd>
            Last date {formatDate(job.lastDate)}
            {job.windowStatus !== "CLOSED" && job.windowStatus !== "UPCOMING" && (
              <span className="text-muted"> ({deadlineText(job.lastDate)})</span>
            )}
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-muted">
            {job.applicationMode === "PORTAL" ? "Apply on GovConnect" : "Apply on the official website"}
          </span>
          {!job.recruiterVerified && (
            <span className="rounded border border-saffron-500/40 px-1.5 py-0.5 text-saffron-700">Unverified organization</span>
          )}
        </div>
        <Link to={detailsPath} className="text-sm font-semibold text-royal-700 hover:underline">
          View details
        </Link>
      </div>
    </article>
  );
}
