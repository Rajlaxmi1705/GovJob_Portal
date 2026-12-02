import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="font-serif text-6xl text-royal-200">404</p>
      <h1 className="mt-4 text-3xl font-semibold">This page does not exist</h1>
      <p className="mt-3 text-muted">The link may be old, or the job may have been removed by its recruiter.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link to="/" className="btn-primary">Go to home page</Link>
        <Link to="/jobs" className="btn-secondary">Browse jobs</Link>
      </div>
    </div>
  );
}
