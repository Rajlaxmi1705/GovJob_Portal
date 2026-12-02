import { Link } from "react-router-dom";

export default function About() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="text-4xl font-semibold">About GovConnect</h1>
      <div className="mt-6 space-y-5 text-lg leading-relaxed text-ink">
        <p>
          Every year, lakhs of candidates across India track recruitment notifications from many different
          commissions and departments. Deadlines are easy to miss, eligibility rules are spread across long PDFs,
          and preparation material is scattered.
        </p>
        <p>
          GovConnect brings this into one place. Candidates search jobs, check the basic eligibility criteria
          against their own profile, save jobs to get deadline reminders, and track the applications they make.
          Recruiters publish vacancies, review applicants and share preparation material.
        </p>
        <h2 className="pt-4 text-2xl font-semibold">What we will not do</h2>
        <p>
          GovConnect is an independent platform. It is not a Government of India website and is not affiliated
          with any recruiting body. We do not invent vacancies, deadlines or statistics. When a job is applied for
          on an official website, we send you there and never claim to submit that application for you.
        </p>
        <p>
          Jobs come from registered recruiters. Postings from organizations we have not verified carry an
          &ldquo;Unverified organization&rdquo; label. The official notification is always the final word.
        </p>
      </div>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link to="/jobs" className="btn-primary">Browse jobs</Link>
        <Link to="/contact" className="btn-secondary">Contact us</Link>
      </div>
    </div>
  );
}
