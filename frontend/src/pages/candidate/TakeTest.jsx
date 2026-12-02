import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, Flag, Timer } from "lucide-react";
import { useToast } from "../../context/ToastContext";
import { candidateApi, contentApi } from "../../services";
import { getErrorMessage } from "../../services/api";
import { useApi } from "../../hooks/useApi";
import { ConfirmDialog, ErrorState, Loader } from "../../components/ui";

const OPTIONS = ["A", "B", "C", "D"];

function formatClock(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function TakeTest() {
  const { testId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { data: tests, loading, error } = useApi(() => contentApi.mockTests());
  const test = tests?.find((t) => String(t.id) === testId);

  const [attempt, setAttempt] = useState(null); // response of the start endpoint
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({}); // questionId -> "A".."D"
  const [marked, setMarked] = useState(new Set());
  const [remaining, setRemaining] = useState(0);
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const answersRef = useRef(answers);
  const submittedRef = useRef(false);

  // Keep the latest answers available to the timer's auto-submit without restarting the timer.
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  const submit = useCallback(
    async (auto = false) => {
      if (submittedRef.current || !attempt) return;
      submittedRef.current = true;
      setSubmitting(true);
      try {
        const result = await candidateApi.submitTest(attempt.attemptId, answersRef.current);
        if (auto) toast.info("Time is up. Your answers were submitted.");
        navigate(`/candidate/mock-tests/results/${result.attemptId}`, { replace: true });
      } catch (err) {
        submittedRef.current = false;
        setSubmitting(false);
        toast.error(getErrorMessage(err, "Could not submit. Check your connection and try again."));
      }
    },
    [attempt, navigate, toast]
  );

  // Countdown. Time is measured from when this browser started the test.
  useEffect(() => {
    if (!attempt) return undefined;
    const endsAt = Date.now() + attempt.durationMinutes * 60 * 1000;
    const tick = () => {
      const left = Math.max(0, Math.round((endsAt - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) {
        clearInterval(timer);
        submit(true);
      }
    };
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [attempt, submit]);

  // Warn before closing the tab mid-test.
  useEffect(() => {
    if (!attempt) return undefined;
    const warn = (event) => {
      if (!submittedRef.current) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [attempt]);

  const start = async () => {
    setStarting(true);
    try {
      const started = await candidateApi.startTest(testId);
      setRemaining(started.durationMinutes * 60);
      setAttempt(started);
    } catch (err) {
      toast.error(getErrorMessage(err));
      setStarting(false);
    }
  };

  if (loading) return <Loader label="Loading test" />;
  if (error) return <ErrorState message={error} />;
  if (!test) return <ErrorState message="This mock test does not exist." />;

  if (!attempt) {
    return (
      <div className="mx-auto max-w-2xl">
        <Link to="/candidate/mock-tests" className="text-sm font-medium text-royal-700 hover:underline">Back to mock tests</Link>
        <div className="panel mt-4 p-6 sm:p-8">
          {test.sample && <p className="mb-3 inline-block rounded-full bg-saffron-50 px-2.5 py-0.5 text-xs font-semibold text-saffron-700">Sample practice set, not from an official exam</p>}
          <h1 className="text-3xl font-semibold">{test.title}</h1>
          <p className="mt-2 text-muted">{test.questionCount} questions, {test.durationMinutes} minutes.</p>
          <h2 className="mt-6 font-sans text-base font-semibold">Instructions</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-ink">
            <li>The timer starts when you press Start and keeps running if you leave the page.</li>
            <li>Each question has one correct answer. There is no negative marking.</li>
            <li>Use the palette to jump between questions. Mark questions to review them before submitting.</li>
            <li>When the time runs out, your answers are submitted automatically.</li>
            <li>Correct answers and explanations are shown only after you submit.</li>
          </ul>
          <button type="button" className="btn-primary mt-8" onClick={start} disabled={starting}>
            <Timer className="size-4" /> {starting ? "Starting…" : "Start test"}
          </button>
        </div>
      </div>
    );
  }

  const question = attempt.questions[current];
  const answeredCount = Object.keys(answers).length;
  const lowTime = remaining <= 60;

  const toggleMark = () => {
    setMarked((set) => {
      const next = new Set(set);
      if (next.has(question.id)) next.delete(question.id);
      else next.add(question.id);
      return next;
    });
  };

  return (
    <div>
      <div className="sticky top-16 z-10 -mx-4 mb-6 flex items-center justify-between gap-4 border-b border-line bg-white/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <p className="truncate font-semibold text-navy-900">{attempt.title}</p>
        <p className={`flex items-center gap-2 rounded-lg px-3 py-1.5 font-mono text-lg tabular-nums ${lowTime ? "bg-red-50 text-red-700" : "bg-mist text-navy-900"}`} aria-live={lowTime ? "assertive" : "off"}>
          <Timer className="size-4" aria-hidden="true" /> {formatClock(remaining)}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_260px]">
        <section className="panel p-5 sm:p-6">
          <p className="text-sm text-muted">Question {question.number} of {attempt.questions.length}</p>
          <h2 className="mt-2 font-sans text-lg leading-relaxed font-medium text-navy-900">{question.questionText}</h2>
          <fieldset className="mt-5 space-y-3">
            <legend className="sr-only">Options</legend>
            {OPTIONS.map((letter) => {
              const text = question[`option${letter}`];
              const chosen = answers[question.id] === letter;
              return (
                <label key={letter} className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 text-sm transition-colors ${chosen ? "border-royal-500 bg-royal-50" : "border-line hover:border-royal-200"}`}>
                  <input type="radio" name={`q-${question.id}`} className="mt-0.5 accent-royal-600" checked={chosen} onChange={() => setAnswers({ ...answers, [question.id]: letter })} />
                  <span><span className="font-semibold">{letter}.</span> {text}</span>
                </label>
              );
            })}
          </fieldset>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <div className="flex gap-2">
              <button type="button" className="btn-secondary" disabled={current === 0} onClick={() => setCurrent(current - 1)}>
                <ChevronLeft className="size-4" /> Previous
              </button>
              <button type="button" className="btn-secondary" disabled={current === attempt.questions.length - 1} onClick={() => setCurrent(current + 1)}>
                Next <ChevronRight className="size-4" />
              </button>
            </div>
            <div className="flex gap-2">
              {answers[question.id] && (
                <button type="button" className="btn-ghost" onClick={() => { const next = { ...answers }; delete next[question.id]; setAnswers(next); }}>
                  Clear answer
                </button>
              )}
              <button type="button" className={`btn-secondary ${marked.has(question.id) ? "border-saffron-500 text-saffron-700" : ""}`} onClick={toggleMark} aria-pressed={marked.has(question.id)}>
                <Flag className="size-4" /> {marked.has(question.id) ? "Marked" : "Mark for review"}
              </button>
            </div>
          </div>
        </section>

        <aside className="panel h-fit p-4">
          <h2 className="font-sans text-sm font-semibold">Question palette</h2>
          <div className="mt-3 grid grid-cols-6 gap-2 lg:grid-cols-5">
            {attempt.questions.map((q, index) => {
              const isAnswered = !!answers[q.id];
              const isMarked = marked.has(q.id);
              const style = isMarked ? "border-saffron-500 bg-saffron-50 text-saffron-700" : isAnswered ? "border-royal-600 bg-royal-600 text-white" : "border-line bg-white text-ink";
              return (
                <button key={q.id} type="button" onClick={() => setCurrent(index)}
                  className={`h-9 rounded-md border text-sm font-semibold ${style} ${index === current ? "ring-2 ring-navy-900 ring-offset-1" : ""}`}
                  aria-label={`Question ${q.number}${isAnswered ? ", answered" : ""}${isMarked ? ", marked for review" : ""}`}>
                  {q.number}
                </button>
              );
            })}
          </div>
          <dl className="mt-4 space-y-1 text-xs text-muted">
            <div className="flex justify-between"><dt>Answered</dt><dd className="tabular-nums">{answeredCount}</dd></div>
            <div className="flex justify-between"><dt>Not answered</dt><dd className="tabular-nums">{attempt.questions.length - answeredCount}</dd></div>
            <div className="flex justify-between"><dt>Marked for review</dt><dd className="tabular-nums">{marked.size}</dd></div>
          </dl>
          <button type="button" className="btn-primary mt-4 w-full" onClick={() => setConfirmOpen(true)} disabled={submitting}>
            {submitting ? "Submitting…" : "Submit test"}
          </button>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Submit the test?"
        message={`You have answered ${answeredCount} of ${attempt.questions.length} questions${marked.size ? ` and marked ${marked.size} for review` : ""}. You cannot change answers after submitting.`}
        confirmLabel="Submit"
        busy={submitting}
        onConfirm={() => submit(false)}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
