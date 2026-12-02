import { Link } from "react-router-dom";
import { Building2, GraduationCap } from "lucide-react";
import Logo from "../../components/Logo";
import AuthSlideshow from "./AuthSlideshow";

/** The one line shown over the photos on both the login and the registration pages. */
const QUOTE = "Your preparation today is your success tomorrow.";

const ROLE_TABS = [
  { role: "CANDIDATE", label: "Candidate", icon: GraduationCap },
  { role: "RECRUITER", label: "Recruiter", icon: Building2 },
];

function Tricolor({ className = "" }) {
  return (
    <span className={`flex overflow-hidden ${className}`} aria-hidden="true">
      <span className="flex-1 bg-saffron-500" />
      <span className="flex-1 bg-white" />
      <span className="flex-1 bg-leaf-600" />
    </span>
  );
}

/**
 * Split-screen layout shared by the login and registration pages.
 * variant: "login" | "register" (picks the role-tab links)
 * role:    "CANDIDATE" | "RECRUITER" (highlights the matching tab)
 */
export default function AuthShell({ variant = "login", role, title, subtitle, wide = false, children }) {
  const year = new Date().getFullYear();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-inter text-ink lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      {/* ---------- Left: photo slideshow with one motivational quote ---------- */}
      <AuthSlideshow className="flex min-h-80 flex-col px-5 pt-5 pb-16 text-white sm:min-h-96 sm:px-8 sm:pt-7 lg:sticky lg:top-0 lg:h-screen lg:min-h-0 lg:p-12 xl:p-14">
        <Logo light textClassName="font-inter" />

        <p className="auth-rise mt-auto max-w-lg pt-10 font-inter text-[1.6rem]/tight font-bold tracking-tight text-white drop-shadow-md sm:text-4xl/tight lg:pt-0 xl:text-5xl/[1.1]">
          {QUOTE}
        </p>
      </AuthSlideshow>

      {/* ---------- Right: the form card ---------- */}
      <main className="relative flex min-w-0 flex-1 flex-col">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="auth-float absolute -top-28 -right-20 size-80 rounded-full bg-saffron-500/15 blur-3xl" />
          <div className="auth-float-slow absolute top-1/3 -left-28 size-80 rounded-full bg-royal-500/10 blur-3xl" />
          <div className="auth-float absolute -bottom-28 right-1/4 size-80 rounded-full bg-leaf-600/10 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] mask-[radial-gradient(ellipse_at_center,black,transparent_75%)] bg-size-[22px_22px] opacity-50" />
        </div>

        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 pb-8 sm:px-6 lg:px-10 lg:py-12">
          <div
            className={`auth-card-in relative -mt-10 w-full ${wide ? "max-w-2xl" : "max-w-md"} rounded-3xl bg-white/95 p-6 shadow-[0_30px_70px_-25px_rgba(10,35,66,0.35)] ring-1 ring-slate-900/5 backdrop-blur sm:p-9 lg:mt-0`}
          >
            <Tricolor className="absolute inset-x-12 top-0 h-1 rounded-b-full [&>span:nth-child(2)]:bg-slate-200" />

            <nav aria-label="Account type" className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
              {ROLE_TABS.map(({ role: tabRole, label, icon: Icon }) => {
                const active = tabRole === role;
                return (
                  <Link
                    key={tabRole}
                    to={`/${variant}/${tabRole.toLowerCase()}`}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all duration-200 ${
                      active ? "bg-white text-royal-700 shadow-sm ring-1 ring-slate-900/5" : "text-slate-500 hover:text-navy-900"
                    }`}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {label}
                  </Link>
                );
              })}
            </nav>

            <h1 className="mt-7 font-inter text-[1.75rem]/tight font-bold tracking-tight text-navy-900 sm:text-3xl">{title}</h1>
            {subtitle && <p className="mt-2 text-[15px] text-slate-500">{subtitle}</p>}

            <div className="mt-7">{children}</div>
          </div>

          <p className="mt-8 text-center text-xs text-slate-500">
            © {year} GovConnect. Empowering Aspirations, Connecting Opportunities.
          </p>
          <p className="mt-1 text-center text-[11px] text-slate-400">An independent platform. Not a Government of India website.</p>
        </div>
      </main>
    </div>
  );
}
