import { Link } from "react-router-dom";
import { Clock, ListChecks, Timer } from "lucide-react";
import { candidateApi, contentApi } from "../../services";
import { useApi } from "../../hooks/useApi";
import { CATEGORY_LABELS, formatDateTime } from "../../lib/format";
import { EmptyState, ErrorState, Loader, PageHeader } from "../../components/ui";

export default function MockTests() {
  const tests = useApi(() => contentApi.mockTests());
  const history = useApi(() => candidateApi.attempts());

  return (
    <div className="space-y-10">
      <section>
        <PageHeader title="Mock tests" description="Timed practice tests. Answers are checked on the server after you submit." />
        {tests.loading && <Loader label="Loading tests" />}
        {tests.error && <ErrorState message={tests.error} onRetry={tests.reload} />}
        {tests.data && tests.data.length === 0 && <EmptyState icon={Timer} title="No mock tests yet">Recruiters have not published any tests.</EmptyState>}
        {tests.data && tests.data.length > 0 && (
          <ul className="grid gap-4 md:grid-cols-2">
            {tests.data.map((test) => (
              <li key={test.id} className="panel flex flex-col p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-medium text-navy-800">{CATEGORY_LABELS[test.category]}</span>
                  {test.sample && <span className="rounded-full bg-saffron-50 px-2.5 py-0.5 text-xs font-semibold text-saffron-700">Sample practice set</span>}
                </div>
                <h2 className="mt-3 font-sans text-lg font-semibold">{test.title}</h2>
                {test.description && <p className="mt-1 text-sm text-muted">{test.description}</p>}
                <p className="mt-3 flex gap-4 text-sm text-ink">
                  <span className="flex items-center gap-1.5"><ListChecks className="size-4 text-muted" aria-hidden="true" /> {test.questionCount} questions</span>
                  <span className="flex items-center gap-1.5"><Clock className="size-4 text-muted" aria-hidden="true" /> {test.durationMinutes} minutes</span>
                </p>
                <p className="mt-1 text-xs text-muted">By {test.createdBy}</p>
                <Link to={`/candidate/mock-tests/${test.id}/take`} className="btn-primary mt-4 self-start">Start test</Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-semibold">My attempts</h2>
        {history.data && history.data.length === 0 && <p className="text-sm text-muted">Your submitted tests will appear here.</p>}
        {history.data && history.data.length > 0 && (
          <div className="panel overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-muted">
                <tr><th className="px-4 py-3 font-medium">Test</th><th className="px-4 py-3 font-medium">Score</th><th className="px-4 py-3 font-medium">Submitted</th><th className="px-4 py-3"><span className="sr-only">Actions</span></th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {history.data.map((a) => (
                  <tr key={a.attemptId}>
                    <td className="px-4 py-3 font-medium text-navy-900">{a.testTitle}</td>
                    <td className="px-4 py-3 tabular-nums">{a.correctCount}/{a.totalQuestions} ({a.percentage}%)</td>
                    <td className="px-4 py-3 text-muted">{formatDateTime(a.submittedAt)}</td>
                    <td className="px-4 py-3 text-right"><Link to={`/candidate/mock-tests/results/${a.attemptId}`} className="font-semibold text-royal-700 hover:underline">Review</Link></td>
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
