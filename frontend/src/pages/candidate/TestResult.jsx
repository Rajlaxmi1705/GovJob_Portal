import { Link, useParams } from "react-router-dom";
import { CheckCircle2, MinusCircle, XCircle } from "lucide-react";
import { candidateApi } from "../../services";
import { useApi } from "../../hooks/useApi";
import { formatDateTime } from "../../lib/format";
import { ErrorState, Loader } from "../../components/ui";

const OPTIONS = ["A", "B", "C", "D"];

export default function TestResult() {
  const { attemptId } = useParams();
  const { data: result, loading, error, reload } = useApi(() => candidateApi.attempt(attemptId), [attemptId]);

  if (loading) return <Loader label="Loading result" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-8">
      <div>
        <Link to="/candidate/mock-tests" className="text-sm font-medium text-royal-700 hover:underline">Back to mock tests</Link>
        <h1 className="mt-3 text-3xl font-semibold">{result.testTitle}</h1>
        <p className="mt-1 text-sm text-muted">Submitted {formatDateTime(result.submittedAt)}{result.sample ? ". Sample practice set." : "."}</p>
      </div>

      <section className="panel grid gap-6 p-6 sm:grid-cols-[auto_1fr] sm:items-center">
        <div className="text-center sm:pr-8 sm:text-left">
          <p className="font-serif text-6xl font-semibold text-navy-900 tabular-nums">{result.percentage}%</p>
          <p className="mt-1 text-sm text-muted">{result.correctCount} of {result.totalQuestions} correct</p>
        </div>
        <dl className="grid grid-cols-3 gap-4 border-line sm:border-l sm:pl-8">
          <div><dt className="flex items-center gap-1.5 text-sm text-muted"><CheckCircle2 className="size-4 text-leaf-600" aria-hidden="true" /> Correct</dt><dd className="text-2xl font-semibold tabular-nums">{result.correctCount}</dd></div>
          <div><dt className="flex items-center gap-1.5 text-sm text-muted"><XCircle className="size-4 text-red-600" aria-hidden="true" /> Wrong</dt><dd className="text-2xl font-semibold tabular-nums">{result.wrongCount}</dd></div>
          <div><dt className="flex items-center gap-1.5 text-sm text-muted"><MinusCircle className="size-4 text-muted" aria-hidden="true" /> Skipped</dt><dd className="text-2xl font-semibold tabular-nums">{result.unansweredCount}</dd></div>
        </dl>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-semibold">Answer review</h2>
        <ol className="space-y-4">
          {result.review.map((q) => (
            <li key={q.questionId} className={`panel border-l-4 p-5 ${q.correct ? "border-l-leaf-600" : q.selectedOption ? "border-l-red-500" : "border-l-slate-300"}`}>
              <p className="text-sm text-muted">Question {q.number}{!q.selectedOption && ", not answered"}</p>
              <p className="mt-1 font-medium text-navy-900">{q.questionText}</p>
              <ul className="mt-3 space-y-1.5 text-sm">
                {OPTIONS.map((letter) => {
                  const isCorrect = letter === q.correctOption;
                  const isChosen = letter === q.selectedOption;
                  return (
                    <li key={letter} className={`flex items-start gap-2 rounded-md px-3 py-2 ${isCorrect ? "bg-leaf-50 text-leaf-700" : isChosen ? "bg-red-50 text-red-700" : "text-ink"}`}>
                      <span className="font-semibold">{letter}.</span>
                      <span className="flex-1">{q[`option${letter}`]}</span>
                      {isCorrect && <span className="text-xs font-semibold">Correct answer</span>}
                      {isChosen && !isCorrect && <span className="text-xs font-semibold">Your answer</span>}
                    </li>
                  );
                })}
              </ul>
              {q.explanation && <p className="mt-3 rounded-md bg-mist p-3 text-sm text-ink"><span className="font-semibold">Explanation: </span>{q.explanation}</p>}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
