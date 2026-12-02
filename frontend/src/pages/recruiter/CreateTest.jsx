import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2 } from "lucide-react";
import { useToast } from "../../context/ToastContext";
import { recruiterApi } from "../../services";
import { getErrorMessage, getFieldErrors } from "../../services/api";
import { CATEGORY_LABELS, toOptions } from "../../lib/format";
import { Field, PageHeader, SelectField, TextAreaField } from "../../components/ui";

const newQuestion = () => ({ key: crypto.randomUUID(), questionText: "", optionA: "", optionB: "", optionC: "", optionD: "", correctOption: "", explanation: "" });

export default function CreateTest() {
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({ title: "", category: "", description: "", durationMinutes: "20" });
  const [questions, setQuestions] = useState([newQuestion()]);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const updateQuestion = (key, field, value) => setQuestions((list) => list.map((q) => (q.key === key ? { ...q, [field]: value } : q)));

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    setMessage("");
    try {
      await recruiterApi.createTest({
        ...form,
        durationMinutes: Number(form.durationMinutes),
        questions: questions.map(({ key: _key, ...q }) => q),
      });
      toast.success("Mock test published");
      navigate("/recruiter/content");
    } catch (err) {
      setErrors(getFieldErrors(err));
      setMessage(getErrorMessage(err));
      setSaving(false);
    }
  };

  // Backend field errors look like "questions[2].optionB".
  const questionError = (index, field) => errors[`questions[${index}].${field}`];

  return (
    <form onSubmit={save} className="max-w-4xl space-y-6" noValidate>
      <PageHeader title="Create a mock test" description="It is published to all candidates as soon as you save. Correct answers stay on the server until a candidate submits." />
      {message && <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{message}</p>}

      <section className="panel space-y-4 p-5 sm:p-6">
        <Field label="Title" name="title" value={form.title} onChange={update} error={errors.title} required />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField label="Category" name="category" value={form.category} onChange={update} error={errors.category} options={toOptions(CATEGORY_LABELS)} required />
          <Field label="Duration (minutes)" name="durationMinutes" type="number" min="1" max="180" value={form.durationMinutes} onChange={update} error={errors.durationMinutes} required />
        </div>
        <TextAreaField label="Description" name="description" rows={2} value={form.description} onChange={update} error={errors.description} />
      </section>

      {questions.map((q, index) => (
        <section key={q.key} className="panel space-y-4 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-base font-semibold">Question {index + 1}</h2>
            {questions.length > 1 && (
              <button type="button" className="rounded p-1.5 text-muted hover:bg-red-50 hover:text-red-700" onClick={() => setQuestions((list) => list.filter((x) => x.key !== q.key))} aria-label={`Remove question ${index + 1}`}>
                <Trash2 className="size-4" />
              </button>
            )}
          </div>
          <TextAreaField label="Question" rows={2} value={q.questionText} onChange={(e) => updateQuestion(q.key, "questionText", e.target.value)} error={questionError(index, "questionText")} required />
          <div className="grid gap-4 sm:grid-cols-2">
            {["A", "B", "C", "D"].map((letter) => (
              <Field key={letter} label={`Option ${letter}`} value={q[`option${letter}`]} onChange={(e) => updateQuestion(q.key, `option${letter}`, e.target.value)} error={questionError(index, `option${letter}`)} required />
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
            <SelectField label="Correct option" value={q.correctOption} onChange={(e) => updateQuestion(q.key, "correctOption", e.target.value)} error={questionError(index, "correctOption")} options={["A", "B", "C", "D"].map((l) => ({ value: l, label: `Option ${l}` }))} required />
            <Field label="Explanation (shown after submission)" value={q.explanation} onChange={(e) => updateQuestion(q.key, "explanation", e.target.value)} />
          </div>
        </section>
      ))}

      <div className="flex flex-wrap justify-between gap-2">
        <button type="button" className="btn-secondary" onClick={() => setQuestions((list) => [...list, newQuestion()])} disabled={questions.length >= 100}>
          <Plus className="size-4" /> Add question
        </button>
        <button type="submit" className="btn-primary" disabled={saving}>{saving ? "Publishing…" : `Publish test (${questions.length} ${questions.length === 1 ? "question" : "questions"})`}</button>
      </div>
    </form>
  );
}
