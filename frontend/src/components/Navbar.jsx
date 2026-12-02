import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { homePathFor, useAuth } from "../context/AuthContext";
import Logo from "./Logo";
import { TricolorBand } from "./ui";

const LINKS = [
  { to: "/jobs", label: "Government jobs" },
  { to: "/papers", label: "Question papers" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const linkClass = ({ isActive }) =>
    `rounded-md px-3 py-2 text-sm font-medium ${isActive ? "text-royal-700" : "text-navy-800 hover:text-royal-700"}`;

  const accountActions = user ? (
    <>
      <Link to={homePathFor(user)} className="btn-primary" onClick={() => setOpen(false)}>
        My dashboard
      </Link>
      <button type="button" className="btn-ghost" onClick={logout}>
        Log out
      </button>
    </>
  ) : (
    <>
      <Link to="/login/candidate" className="btn-ghost" onClick={() => setOpen(false)}>
        Log in
      </Link>
      <Link to="/register/candidate" className="btn-primary" onClick={() => setOpen(false)}>
        Create account
      </Link>
    </>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <TricolorBand />
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          {!user && (
            <Link to="/register/recruiter" className="mr-2 text-sm font-medium text-muted hover:text-royal-700">
              For recruiters
            </Link>
          )}
          {accountActions}
        </div>
        <button type="button" className="rounded-lg p-2 text-navy-900 lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-line bg-white px-4 pt-2 pb-4 lg:hidden">
          <nav className="flex flex-col" aria-label="Main mobile">
            {LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} className={linkClass} onClick={() => setOpen(false)}>
                {link.label}
              </NavLink>
            ))}
            {!user && (
              <NavLink to="/register/recruiter" className={linkClass} onClick={() => setOpen(false)}>
                For recruiters
              </NavLink>
            )}
          </nav>
          <div className="mt-3 flex flex-wrap gap-2">{accountActions}</div>
        </div>
      )}
    </header>
  );
}
