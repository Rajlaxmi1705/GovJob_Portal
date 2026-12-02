import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Briefcase, Filter, Search } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { candidateApi, jobApi } from "../../services";
import { getErrorMessage } from "../../services/api";
import { useApi } from "../../hooks/useApi";
import { CATEGORY_LABELS, EDUCATION_LABELS, INDIAN_STATES, JOB_TYPE_LABELS, toOptions } from "../../lib/format";
import JobCard from "../../components/JobCard";
import { EmptyState, ErrorState, Loader, PageHeader, Pagination } from "../../components/ui";

const DEADLINE_OPTIONS = [
  { value: "7", label: "Within 7 days" },
  { value: "15", label: "Within 15 days" },
  { value: "30", label: "Within 30 days" },
];

function FilterSelect({ label, value, onChange, options, placeholder = "Any" }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <select className="input" value={value || ""} onChange={(e) => onChange(e.target.value)}>
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  );
}

/** Used at /jobs (public) and /candidate/jobs (inside the dashboard). Filters live in the URL, so results can be shared. */
export default function JobsPage({ basePath }) {
  const { user } = useAuth();
  const toast = useToast();
  const isCandidate = user?.role === "CANDIDATE";
  const [params, setParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const [busyJobId, setBusyJobId] = useState(null);

  const query = params.toString();
  const page = Number(params.get("page") || 0);
  const { data, loading, error, reload } = useApi(
    () => jobApi.search({ ...Object.fromEntries(new URLSearchParams(query)), size: 12 }),
    [query]
  );
  const saved = useApi(() => (isCandidate ? candidateApi.savedJobIds() : Promise.resolve([])), [isCandidate]);
  const savedIds = new Set(saved.data || []);

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next);
  };

  const submitKeyword = (event) => {
    event.preventDefault();
    setFilter("keyword", new FormData(event.currentTarget).get("keyword").trim());
  };

  const toggleSave = async (job) => {
    setBusyJobId(job.id);
    try {
      if (savedIds.has(job.id)) {
        await candidateApi.unsaveJob(job.id);
        saved.setData((ids) => ids.filter((id) => id !== job.id));
        toast.info("Removed from saved jobs");
      } else {
        await candidateApi.saveJob(job.id);
        saved.setData((ids) => [...ids, job.id]);
        toast.success("Saved. You will get a reminder before the last date.");
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyJobId(null);
    }
  };

  const activeFilterCount = ["category", "education", "location", "jobType", "applicationMode", "closingWithinDays", "includeClosed"]
    .filter((key) => params.get(key)).length;

  const inDashboard = basePath.startsWith("/candidate");

  return (
    <div className={inDashboard ? "" : "mx-auto max-w-7xl px-4 py-10 sm:px-6"}>
      <PageHeader
        title="Government jobs"
        description="Postings published by registered recruiters. Open the official notification before applying."
      />

      <form key={params.get("keyword") || ""} onSubmit={submitKeyword} className="mb-6 flex gap-2" role="search">
        <label htmlFor="job-keyword" className="sr-only">Search jobs</label>
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input id="job-keyword" name="keyword" defaultValue={params.get("keyword") || ""} className="input pl-9" placeholder="Job title, organization, department or skill" />
        </div>
        <button type="submit" className="btn-primary">Search</button>
        <button type="button" className="btn-secondary lg:hidden" onClick={() => setShowFilters(!showFilters)} aria-expanded={showFilters}>
          <Filter className="size-4" /> {activeFilterCount > 0 ? activeFilterCount : ""}
        </button>
      </form>

      <div className="grid gap-6 lg:grid-cols-[250px_1fr]">
        <aside className={`${showFilters ? "block" : "hidden"} panel h-fit space-y-4 p-4 lg:block`} aria-label="Filters">
          <FilterSelect label="Category" value={params.get("category")} onChange={(v) => setFilter("category", v)} options={toOptions(CATEGORY_LABELS)} />
          <FilterSelect label="My qualification" value={params.get("education")} onChange={(v) => setFilter("education", v)} options={toOptions(EDUCATION_LABELS)} placeholder="Show all" />
          <FilterSelect label="State" value={params.get("location")} onChange={(v) => setFilter("location", v)} options={INDIAN_STATES.map((s) => ({ value: s, label: s }))} />
          <FilterSelect label="Job type" value={params.get("jobType")} onChange={(v) => setFilter("jobType", v)} options={toOptions(JOB_TYPE_LABELS)} />
          <FilterSelect
            label="How to apply"
            value={params.get("applicationMode")}
            onChange={(v) => setFilter("applicationMode", v)}
            options={[{ value: "PORTAL", label: "On GovConnect" }, { value: "EXTERNAL", label: "Official website" }]}
          />
          <FilterSelect label="Last date" value={params.get("closingWithinDays")} onChange={(v) => setFilter("closingWithinDays", v)} options={DEADLINE_OPTIONS} />
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" className="size-4 accent-royal-600" checked={params.get("includeClosed") === "true"} onChange={(e) => setFilter("includeClosed", e.target.checked ? "true" : "")} />
            Include closed jobs
          </label>
          {activeFilterCount > 0 && (
            <button type="button" className="text-sm font-semibold text-royal-700 hover:underline" onClick={() => setParams(params.get("keyword") ? { keyword: params.get("keyword") } : {})}>
              Clear filters
            </button>
          )}
        </aside>

        <section aria-live="polite">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">
              {data ? `${data.totalElements.toLocaleString("en-IN")} ${data.totalElements === 1 ? "job" : "jobs"} found` : " "}
            </p>
            <label className="flex items-center gap-2 text-sm">
              <span className="text-muted">Sort by</span>
              <select className="rounded-lg border border-line bg-white px-2 py-1.5" value={params.get("sort") || "latest"} onChange={(e) => setFilter("sort", e.target.value === "latest" ? "" : e.target.value)}>
                <option value="latest">Newest first</option>
                <option value="deadline">Closing first</option>
              </select>
            </label>
          </div>

          {loading && <Loader label="Loading jobs" />}
          {error && <ErrorState message={error} onRetry={reload} />}
          {data && data.content.length === 0 && (
            <EmptyState icon={Briefcase} title="No jobs match these filters">
              {query ? "Try removing a filter or searching for a broader term." : "No jobs have been published yet. Check back soon."}
            </EmptyState>
          )}
          {data && data.content.length > 0 && (
            <>
              <div className="grid gap-4 xl:grid-cols-2">
                {data.content.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    detailsPath={`${basePath}/${job.id}`}
                    saved={savedIds.has(job.id)}
                    saving={busyJobId === job.id}
                    onToggleSave={isCandidate ? toggleSave : undefined}
                  />
                ))}
              </div>
              <Pagination page={page} totalPages={data.totalPages} onChange={(p) => setFilter("page", p > 0 ? String(p) : "")} />
            </>
          )}
          {!user && data && data.content.length > 0 && (
            <p className="mt-6 text-center text-sm text-muted">
              <Link to="/register/candidate" className="font-semibold text-royal-700 hover:underline">Create a candidate account</Link> to save jobs and get deadline reminders.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
