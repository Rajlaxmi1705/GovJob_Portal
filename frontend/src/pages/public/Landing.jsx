import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, FileText, Search, Sparkles, Timer } from "lucide-react";
import { contentApi, jobApi } from "../../services";
import { useApi } from "../../hooks/useApi";
import { CATEGORY_LABELS, deadlineText, formatDate, toOptions } from "../../lib/format";
import { WindowBadge } from "../../components/StatusBadge";

const POPULAR = ["UPSC", "SSC", "BANKING", "RAILWAY", "DEFENCE", "STATE_GOVT"];

/** The hero's right side: the latest real postings, shown like an office notice board. */
function NoticeBoard() {
  const { data: jobs, loading, error } = useApi(() => jobApi.latest());

  return (
    <section className="rounded-2xl bg-navy-900 p-5 text-white shadow-xl shadow-navy-900/20 sm:p-6" aria-labelledby="notice-heading">
      <div className="flex items-baseline justify-between gap-3 border-b border-white/15 pb-3">
        <h2 id="notice-heading" className="font-serif text-xl text-white">Notice board</h2>
        <span className="text-xs text-white/60">Latest open postings</span>
      </div>

      {loading && (
        <ul className="mt-2 space-y-3" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <li key={i} className="h-16 animate-pulse rounded-lg bg-white/5" />
          ))}
        </ul>
      )}

      {error && <p className="mt-4 text-sm text-white/70">Postings could not be loaded right now.</p>}

      {jobs && jobs.length === 0 && (
        <div className="mt-4 rounded-lg border border-dashed border-white/20 p-5 text-sm text-white/75">
          No postings yet. When recruiters publish their first jobs, they appear here with their last dates.
          <Link to="/register/recruiter" className="mt-2 block font-semibold text-saffron-500 hover:underline">
            Post a job as a recruiter
          </Link>
        </div>
      )}

      {jobs && jobs.length > 0 && (
        <ul className="divide-y divide-white/10">
          {jobs.slice(0, 5).map((job, index) => (
            <li key={job.id} className="notice-row py-3" style={{ animationDelay: `${index * 90}ms` }}>
              <Link to={`/jobs/${job.id}`} className="group flex items-start gap-4">
                <div className="w-16 shrink-0 rounded-md bg-white/10 py-1.5 text-center">
                  <span className="block text-[11px] text-white/60">Last date</span>
                  <span className="block text-sm font-semibold text-white">{formatDate(job.lastDate).replace(/ \d{4}$/, "")}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-white group-hover:underline">{job.title}</p>
                  <p className="truncate text-sm text-white/65">{job.organizationName}</p>
                  <p className="mt-1 text-xs text-saffron-500">{deadlineText(job.lastDate)}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Link to="/jobs" className="mt-3 inline-block text-sm font-semibold text-white hover:underline">
        See all open jobs
      </Link>
    </section>
  );
}

function Stats() {
  const { data } = useApi(() => jobApi.stats());
  if (!data) return null;
  const items = [
    { value: data.openJobs, label: "open jobs right now" },
    { value: data.candidates, label: "registered candidates" },
    { value: data.papers, label: "question papers" },
    { value: data.mockTests, label: "mock tests" },
  ];
  return (
    <section className="border-y border-line bg-white" aria-label="Platform numbers">
      <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-6 sm:px-6 md:grid-cols-4">
        {items.map((item) => (
          <div key={item.label}>
            <dt className="text-sm text-muted">{item.label}</dt>
            <dd className="font-serif text-3xl font-semibold text-navy-900 tabular-nums">{item.value.toLocaleString("en-IN")}</dd>
          </div>
        ))}
      </dl>
      <p className="mx-auto max-w-7xl px-4 pb-4 text-xs text-muted sm:px-6">Live counts from the GovConnect database.</p>
    </section>
  );
}

export default function Landing() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const { data: tests } = useApi(() => contentApi.mockTests());

  const search = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set("keyword", keyword.trim());
    if (category) params.set("category", category);
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <>
      <section className="bg-gradient-to-b from-white to-mist">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:py-20">
          <div>
            <h1 className="text-4xl leading-tight font-semibold sm:text-5xl lg:text-[3.4rem]">
              Find the government jobs you qualify for, before the last date.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted">
              Search postings, check your eligibility against each notification, and keep every application and
              deadline in one place.
            </p>

            <form onSubmit={search} className="mt-8 flex flex-col gap-2 rounded-xl border border-line bg-white p-2 shadow-sm sm:flex-row" role="search">
              <label className="sr-only" htmlFor="hero-keyword">Job title, organization or skill</label>
              <div className="flex flex-1 items-center gap-2 px-2">
                <Search className="size-5 text-muted" aria-hidden="true" />
                <input
                  id="hero-keyword"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Job title, organization or skill"
                  className="w-full py-2.5 text-base outline-none placeholder:text-slate-400"
                />
              </div>
              <label className="sr-only" htmlFor="hero-category">Category</label>
              <select id="hero-category" value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-lg border border-line bg-mist px-3 py-2.5 text-sm sm:w-44">
                <option value="">All categories</option>
                {toOptions(CATEGORY_LABELS).map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              <button type="submit" className="btn-primary px-6">Search jobs</button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted">Popular:</span>
              {POPULAR.map((key) => (
                <Link key={key} to={`/jobs?category=${key}`} className="rounded-full border border-line bg-white px-3 py-1 font-medium text-navy-800 hover:border-royal-200 hover:text-royal-700">
                  {CATEGORY_LABELS[key]}
                </Link>
              ))}
            </div>
          </div>
          <NoticeBoard />
        </div>
      </section>

      <Stats />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h2 className="text-3xl font-semibold">How it works</h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-3">
          {[
            ["Create your profile", "Add your qualification, date of birth and state once. GovConnect uses them to match and check jobs for you."],
            ["Check before you apply", "Each job shows its qualification, age limit and last date, with a quick eligibility check against your profile."],
            ["Apply and track", "Apply here when the recruiter accepts applications on GovConnect, or follow the official link. Saved jobs remind you before the deadline."],
          ].map(([title, text], index) => (
            <li key={title} className="border-t-2 border-navy-900 pt-4">
              <span className="font-serif text-4xl text-royal-200">{index + 1}</span>
              <h3 className="mt-2 font-sans text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 className="text-3xl font-semibold">Prepare while you wait for results</h2>
            <p className="mt-3 text-muted">
              Practise with timed tests that are graded on the server, download previous-year papers with their
              sources, and ask the career assistant about eligibility or preparation.
            </p>
            <Link to="/register/candidate" className="btn-primary mt-6">Create a free candidate account</Link>
          </div>
          <ul className="divide-y divide-line rounded-xl border border-line">
            <li className="flex gap-4 p-5">
              <FileText className="mt-0.5 size-5 shrink-0 text-royal-600" aria-hidden="true" />
              <div>
                <h3 className="font-sans font-semibold">Previous-year question papers</h3>
                <p className="mt-1 text-sm text-muted">PDFs uploaded by recruiters, each with the source it came from. Filter by exam, year and language.</p>
                <Link to="/papers" className="mt-2 inline-block text-sm font-semibold text-royal-700 hover:underline">Browse papers</Link>
              </div>
            </li>
            <li className="flex gap-4 p-5">
              <Timer className="mt-0.5 size-5 shrink-0 text-royal-600" aria-hidden="true" />
              <div>
                <h3 className="font-sans font-semibold">Timed mock tests</h3>
                <p className="mt-1 text-sm text-muted">
                  A timer, a question palette, mark-for-review, and answers with explanations after you submit.
                  {tests && ` ${tests.length} ${tests.length === 1 ? "test is" : "tests are"} available now.`}
                </p>
              </div>
            </li>
            <li className="flex gap-4 p-5">
              <Sparkles className="mt-0.5 size-5 shrink-0 text-royal-600" aria-hidden="true" />
              <div>
                <h3 className="font-sans font-semibold">AI career assistant</h3>
                <p className="mt-1 text-sm text-muted">
                  Ask which jobs fit your qualification. Answers point to real GovConnect listings and say clearly
                  what you still need to confirm in the official notification.
                </p>
              </div>
            </li>
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="flex flex-col gap-6 rounded-2xl bg-navy-900 p-8 text-white sm:p-10 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="text-2xl font-semibold text-white sm:text-3xl">Hiring through GovConnect?</h2>
            <p className="mt-2 text-white/75">
              Publish vacancies, receive applications, shortlist candidates and share study material from one
              recruiter workspace.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/register/recruiter" className="btn-primary bg-saffron-500 hover:bg-saffron-700">Register as a recruiter</Link>
            <Link to="/login/recruiter" className="btn-secondary border-white/30 bg-transparent text-white hover:bg-white/10">Recruiter login</Link>
          </div>
        </div>
        <p className="mt-6 flex items-start gap-2 text-sm text-muted">
          <BookOpen className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          GovConnect is an independent platform and is not a Government of India website. Job details are provided by
          recruiters; always confirm them in the official notification.
        </p>
      </section>
    </>
  );
}
