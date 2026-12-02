import { Link } from "react-router-dom";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="mt-20 bg-navy-900 text-white/80">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            GovConnect is an independent job-information platform. It is not a Government of India website and is
            not affiliated with any recruiting commission. Always confirm details in the official notification.
          </p>
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold text-white">For candidates</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="hover:text-white" to="/jobs">Browse jobs</Link></li>
            <li><Link className="hover:text-white" to="/papers">Previous-year papers</Link></li>
            <li><Link className="hover:text-white" to="/register/candidate">Create a candidate account</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold text-white">Platform</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="hover:text-white" to="/register/recruiter">Post jobs as a recruiter</Link></li>
            <li><Link className="hover:text-white" to="/about">About GovConnect</Link></li>
            <li><Link className="hover:text-white" to="/contact">Contact</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-4 text-xs text-white/60 sm:px-6">
          © {new Date().getFullYear()} GovConnect. A portfolio project built with Spring Boot and React.
        </p>
      </div>
    </footer>
  );
}
