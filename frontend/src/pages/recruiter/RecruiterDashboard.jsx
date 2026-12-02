import { Link } from "react-router-dom";
import { AlertTriangle, Briefcase, CalendarClock, Clock, Plus, Star, Users, XCircle } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { recruiterApi } from "../../services";
import { useApi } from "../../hooks/useApi";
import { EDUCATION_LABELS, formatDate } from "../../lib/format";
import { ApplicationStatusBadge } from "../../components/StatusBadge";
import { EmptyState, ErrorState, Loader, StatCard } from "../../components/ui";

const PIE_COLORS = { Applied: "#2F63E0", "Under review": "#E8862A", Shortlisted: "#138A3E", Selected: "#0F6B30", Rejected: "#DC2626", Withdrawn: "#94A3B8" };

function ChartPanel({ title, children, empty }) {
  return (
    <section className="panel p-5">
      <h2 className="font-sans text-base font-semibold">{title}</h2>
      {empty ? <p className="mt-4 text-sm text-muted">{empty}</p> : <div className="mt-4 h-60">{children}</div>}
    </section>
  );
}

export default function RecruiterDashboard() {
  const { data, loading, error, reload } = useApi(() => recruiterApi.dashboard());
  const profile = useApi(() => recruiterApi.profile());

  if (loading) return <Loader label="Loading dashboard" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Recruitment overview</h1>
          <p className="mt-1 text-muted">{profile.data?.organizationName}</p>
        </div>
        <Link to="/recruiter/jobs/new" className="btn-primary"><Plus className="size-4" /> Post a job</Link>
      </div>

      {profile.data && !profile.data.verified && (
        <div className="flex gap-3 rounded-xl border border-saffron-500/40 bg-saffron-50 p-4 text-sm">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-saffron-700" aria-hidden="true" />
          <p className="text-ink">
            Your organization is not verified yet, so candidates see an &ldquo;Unverified organization&rdquo; label on your
            jobs. Keep your <Link to="/recruiter/profile" className="font-semibold text-royal-700 hover:underline">organization profile</Link> complete
            and link official notifications on every posting.
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Jobs posted" value={data.totalJobs} icon={Briefcase} hint={`${data.draftJobs} drafts, ${data.closedJobs} closed`} />
        <StatCard label="Active jobs" value={data.activeJobs} icon={Clock} tone="leaf" />
        <StatCard label="Closing within 7 days" value={data.closingSoon} icon={CalendarClock} tone="saffron" />
        <StatCard label="Total applicants" value={data.totalApplicants} icon={Users} />
        <StatCard label="Awaiting review" value={data.pending} icon={Clock} tone="saffron" />
        <StatCard label="Shortlisted" value={data.shortlisted} icon={Star} tone="leaf" />
        <StatCard label="Selected" value={data.selected} icon={Star} tone="leaf" />
        <StatCard label="Rejected" value={data.rejected} icon={XCircle} tone="red" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartPanel title="Applicants per job" empty={data.applicantsPerJob.length === 0 && "Publish a job to see applicant counts here."}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.applicantsPerJob} layout="vertical" margin={{ left: 10, right: 16 }}>
              <CartesianGrid stroke="#DFE5EE" strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
              <YAxis type="category" dataKey="label" width={130} tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => [v, "Applicants"]} />
              <Bar dataKey="value" fill="#1F4FD6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>

        <ChartPanel title="Application status" empty={data.statusDistribution.length === 0 && "No applications yet."}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data.statusDistribution} dataKey="value" nameKey="label" innerRadius={55} outerRadius={90} paddingAngle={2}>
                {data.statusDistribution.map((point) => <Cell key={point.label} fill={PIE_COLORS[point.label] || "#94A3B8"} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartPanel>
      </div>

      <ChartPanel title="Applications received, last 6 months" empty={data.totalApplicants === 0 && "Applications will be charted here as they arrive."}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data.monthlyApplications} margin={{ left: -20, right: 16, top: 8 }}>
            <CartesianGrid stroke="#DFE5EE" strokeDasharray="3 3" />
            <XAxis dataKey="label" tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v) => [v, "Applications"]} />
            <Line type="monotone" dataKey="value" stroke="#E8862A" strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </ChartPanel>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Latest applicants</h2>
        {data.recentApplicants.length === 0 ? (
          <EmptyState icon={Users} title="No applicants yet">Applicants to your GovConnect-managed jobs appear here.</EmptyState>
        ) : (
          <div className="panel overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-muted">
                <tr><th className="px-4 py-3 font-medium">Candidate</th><th className="px-4 py-3 font-medium">Job</th><th className="px-4 py-3 font-medium">Qualification</th><th className="px-4 py-3 font-medium">Applied</th><th className="px-4 py-3 font-medium">Status</th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.recentApplicants.map((a) => (
                  <tr key={a.applicationId}>
                    <td className="px-4 py-3 font-medium text-navy-900">{a.candidateName}</td>
                    <td className="px-4 py-3"><Link to={`/recruiter/jobs/${a.jobId}/applicants`} className="text-royal-700 hover:underline">{a.jobTitle}</Link></td>
                    <td className="px-4 py-3">{EDUCATION_LABELS[a.highestEducation] || "—"}</td>
                    <td className="px-4 py-3 text-muted">{formatDate(a.appliedAt)}</td>
                    <td className="px-4 py-3"><ApplicationStatusBadge status={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
