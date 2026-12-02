import { Mail } from "lucide-react";

// Set VITE_CONTACT_EMAIL in the frontend environment to show a real address.
const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL;

export default function Contact() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="text-4xl font-semibold">Contact</h1>
      <p className="mt-4 text-lg text-muted">
        Questions about a listing, a recruiter account or a problem with the site? Write to us and include the job
        title or page link so we can help faster.
      </p>
      <div className="panel mt-8 flex items-start gap-4 p-6">
        <Mail className="mt-1 size-5 text-royal-600" aria-hidden="true" />
        {CONTACT_EMAIL ? (
          <div>
            <p className="font-semibold text-navy-900">Email</p>
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-royal-700 hover:underline">{CONTACT_EMAIL}</a>
          </div>
        ) : (
          <p className="text-sm text-muted">
            A contact address has not been configured for this deployment yet. The site owner can set
            <code className="mx-1 rounded bg-mist px-1">VITE_CONTACT_EMAIL</code>to show one here.
          </p>
        )}
      </div>
      <p className="mt-6 text-sm text-muted">
        For questions about a specific recruitment (fees, results, admit cards), contact the recruiting organization
        listed in the official notification. GovConnect cannot change official decisions.
      </p>
    </div>
  );
}
