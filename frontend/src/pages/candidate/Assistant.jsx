import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Briefcase, Send, Sparkles } from "lucide-react";
import { aiApi } from "../../services";
import { getErrorMessage } from "../../services/api";
import { useApi } from "../../hooks/useApi";
import { formatDate } from "../../lib/format";
import { WindowBadge } from "../../components/StatusBadge";
import { Loader, PageHeader } from "../../components/ui";

const SUGGESTIONS = [
  "I completed B.Tech in Electronics. Which jobs here can I apply for?",
  "Show me SSC opportunities",
  "How should I plan preparation for a banking exam in 3 months?",
  "What does age relaxation mean in a notification?",
];

function Message({ message }) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-royal-600 px-4 py-2.5 text-sm whitespace-pre-line text-white">{message.content}</p>
      </div>
    );
  }
  if (message.role === "error") {
    return <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">{message.content}</p>;
  }
  return (
    <div className="max-w-[92%] space-y-3">
      <div className="rounded-2xl rounded-bl-sm border border-line bg-white px-4 py-3">
        <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-muted"><Sparkles className="size-3.5" aria-hidden="true" /> AI guidance</p>
        <p className="text-sm leading-relaxed whitespace-pre-line text-ink">{message.content}</p>
      </div>
      {message.matchedJobs?.length > 0 && (
        <div className="rounded-xl border border-leaf-600/30 bg-leaf-50 p-3">
          <p className="mb-2 text-xs font-semibold text-leaf-700">Matching GovConnect listings (records from our database)</p>
          <ul className="space-y-2">
            {message.matchedJobs.map((job) => (
              <li key={job.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-sm">
                <Link to={`/candidate/jobs/${job.id}`} className="flex items-center gap-2 font-medium text-navy-900 hover:text-royal-700 hover:underline">
                  <Briefcase className="size-4 text-muted" aria-hidden="true" /> {job.title}, {job.organizationName}
                </Link>
                <span className="flex items-center gap-2 text-xs text-muted">Last date {formatDate(job.lastDate)} <WindowBadge status={job.windowStatus} /></span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function Assistant() {
  const status = useApi(() => aiApi.status());
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, sending]);

  const send = async (text) => {
    const question = text.trim();
    if (!question || sending) return;
    // Only completed user/assistant turns are sent back as context.
    const history = messages.filter((m) => m.role === "user" || m.role === "assistant").map(({ role, content }) => ({ role, content }));
    setMessages((list) => [...list, { role: "user", content: question }]);
    setInput("");
    setSending(true);
    try {
      const reply = await aiApi.chat(question, history);
      setMessages((list) => [...list, { role: "assistant", content: reply.reply, matchedJobs: reply.matchedJobs }]);
    } catch (err) {
      // Drop the unanswered question from the context so the next request stays valid.
      setMessages((list) => [...list.slice(0, -1), { role: "error", content: getErrorMessage(err) }]);
    } finally {
      setSending(false);
    }
  };

  if (status.loading) return <Loader label="Checking the assistant" />;

  if (!status.data?.configured) {
    return (
      <div>
        <PageHeader title="AI career assistant" />
        <div className="panel max-w-2xl p-6">
          <p className="font-semibold text-navy-900">The assistant is not available on this server</p>
          <p className="mt-2 text-sm text-muted">
            {status.data?.message || status.error} Everything else on GovConnect works without it. You can still
            search jobs, check eligibility on each job page and practise with mock tests.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-10rem)] min-h-[520px] flex-col">
      <PageHeader title="AI career assistant" description="Answers are AI-generated guidance. Job listings shown in green come from the GovConnect database. Confirm every detail in the official notification." />
      <div className="panel flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {messages.length === 0 && (
            <div className="mx-auto max-w-xl py-6 text-center">
              <Sparkles className="mx-auto size-8 text-royal-500" aria-hidden="true" />
              <p className="mt-3 font-semibold text-navy-900">Ask about jobs, eligibility or preparation</p>
              <div className="mt-5 grid gap-2">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => send(s)} className="rounded-lg border border-line px-4 py-2.5 text-left text-sm text-ink hover:border-royal-200 hover:bg-royal-50">{s}</button>
                ))}
              </div>
            </div>
          )}
          {messages.map((message, index) => <Message key={index} message={message} />)}
          {sending && (
            <div className="flex items-center gap-1.5 px-1" role="status" aria-label="The assistant is typing">
              {[0, 1, 2].map((i) => <span key={i} className="size-2 animate-bounce rounded-full bg-royal-500" style={{ animationDelay: `${i * 150}ms` }} />)}
            </div>
          )}
          <div ref={endRef} />
        </div>
        <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2 border-t border-line p-3">
          <label htmlFor="assistant-input" className="sr-only">Your question</label>
          <input id="assistant-input" value={input} onChange={(e) => setInput(e.target.value)} maxLength={1000} className="input" placeholder="Type your question" disabled={sending} />
          <button type="submit" className="btn-primary" disabled={sending || !input.trim()} aria-label="Send"><Send className="size-4" /></button>
        </form>
      </div>
    </div>
  );
}
