import { Link } from "react-router-dom";
import { Bell, Bookmark, CalendarClock, ClipboardList, Search, Star } from "lucide-react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { candidateApi } from "../../services";
import { useApi } from "../../hooks/useApi";
import { deadlineText, formatDate } from "../../lib/format";
import JobCard from "../../components/JobCard";
import { ApplicationStatusBadge } from "../../components/StatusBadge";
import { EmptyState, ErrorState, Loader, StatCard } from "../../components/ui";

export default function CandidateDashboard() {
  const { data, loading, error, reload } = useApi(() => candidateApi.dashboard());

  if (loading) return <Loader label="Loading your dashboard" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const firstName = data.fullName.split(" ")[0];
  const shortlisted = (data.applicationsByStatus.SHORTLISTED || 0) + (data.applicationsByStatus.SELECTED || 0);
  const chartData = [...data.recentAttempts].reverse().map((a, i) => ({ name: `#${i + 1}`, score: a.percentage, title: a.testTitle }));

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Namaste, {firstName}</h1>
          <p className="mt-1 text-muted">Here is where your job search stands today.</p>
        </div>
        <Link to="/candidate/jobs" className="btn-primary"><Search className="size-4" /> Find jobs</Link>
      </div>

      {data.profileCompletion < 100 && (
        <div className="panel flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
          <div className="flex-1">
            <p className="font-semibold text-navy-900">Your profile is {data.profileCompletion}% complete</p>
            <p className="text-sm text-muted">Recruiters see your profile when you apply, and eligibility checks need your details.</p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-mist" role="progressbar" aria-valuenow={data.profileCompletion} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full bg-royal-600" style={{ width: `${data.profileCompletion}%` }} />
            </div>
          </div>
          <Link to="/candidate/profile" className="btn-secondary">Complete profile</Link>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Saved jobs" value={data.savedJobs} icon={Bookmark} />
        <StatCard label="Applications" value={data.totalApplications} icon={ClipboardList} />
        <StatCard label="Shortlisted or selected" value={shortlisted} icon={Star} tone="leaf" />
        <StatCard label="Unread notifications" value={data.unreadNotifications} icon={Bell} tone="saffron" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Recommended for you</h2>
            <Link to="/candidate/jobs" className="text-sm font-semibold text-royal-700 hover:underline">See all</Link>
          </div>
          {data.recommendedJobs.length === 0 ? (
            <EmptyState icon={Search} title="No matching open jobs right now">
              Set a preferred category in your profile, or browse all jobs.
            </EmptyState>
          ) : (
            <div className="grid gap-4">
              {data.recommendedJobs.slice(0, 4).map((job) => (
                <JobCard key={job.id} job={job} detailsPath={`/candidate/jobs/${job.id}`} />
              ))}
            </div>
          )}
        </section>

        <div className="space-y-6">
          <section className="panel p-5">
            <h2 className="flex items-center gap-2 font-sans text-base font-semibold"><CalendarClock className="size-4 text-saffron-700" /> Saved jobs closing soon</h2>
            {data.upcomingDeadlines.length === 0 ? (
              <p className="mt-3 text-sm text-muted">None of your saved jobs close in the next 14 days.</p>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {data.upcomingDeadlines.map((job) => (
                  <li key={job.id} className="py-2.5">
                    <Link to={`/candidate/jobs/${job.id}`} className="text-sm font-medium text-navy-900 hover:text-royal-700">{job.title}</Link>
                    <p className="text-xs text-muted">{formatDate(job.lastDate)} ({deadlineText(job.lastDate)})</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="panel p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-sans text-base font-semibold">Recent applications</h2>
              <Link to="/candidate/applications" className="text-sm font-semibold text-royal-700 hover:underline">Track all</Link>
            </div>
            {data.recentApplications.length === 0 ? (
              <p className="mt-3 text-sm text-muted">You have not applied through GovConnect yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {data.recentApplications.map((app) => (
                  <li key={app.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-navy-900">{app.jobTitle}</p>
                      <p className="text-xs text-muted">{app.applicationNumber}</p>
                    </div>
                    <ApplicationStatusBadge status={app.status} />
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="panel p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-sans text-base font-semibold">Mock test scores</h2>
              <Link to="/candidate/mock-tests" className="text-sm font-semibold text-royal-700 hover:underline">Practise</Link>
            </div>
            {chartData.length < 2 ? (
              <p className="mt-3 text-sm text-muted">
                {chartData.length === 0 ? "Take a mock test to start tracking your scores." : `Last score: ${chartData[0].score}%. Take another test to see your trend.`}
              </p>
            ) : (
              <div className="mt-3 h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ left: -20, right: 8, top: 8 }}>
                    <CartesianGrid stroke="#DFE5EE" strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(value) => [`${value}%`, "Score"]} labelFormatter={(_, p) => p?.[0]?.payload.title} />
                    <Line type="monotone" dataKey="score" stroke="#1F4FD6" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
