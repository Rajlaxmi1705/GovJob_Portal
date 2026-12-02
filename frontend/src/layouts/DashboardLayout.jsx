import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Bell, Bookmark, BookOpen, Briefcase, Building2, ClipboardList, FileText, LayoutDashboard,
  LogOut, Menu, Plus, Search, Sparkles, Timer, User, X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { notificationApi } from "../services";
import { initials } from "../lib/format";
import Logo from "../components/Logo";
import { TricolorBand } from "../components/ui";

const NAV = {
  CANDIDATE: [
    { to: "/candidate", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/candidate/jobs", label: "Find jobs", icon: Search },
    { to: "/candidate/saved", label: "Saved jobs", icon: Bookmark },
    { to: "/candidate/applications", label: "My applications", icon: ClipboardList },
    { to: "/candidate/papers", label: "Question papers", icon: FileText },
    { to: "/candidate/mock-tests", label: "Mock tests", icon: Timer },
    { to: "/candidate/assistant", label: "AI assistant", icon: Sparkles },
    { to: "/candidate/notifications", label: "Notifications", icon: Bell },
    { to: "/candidate/profile", label: "My profile", icon: User },
  ],
  RECRUITER: [
    { to: "/recruiter", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/recruiter/jobs", label: "My jobs", icon: Briefcase, end: true },
    { to: "/recruiter/jobs/new", label: "Post a job", icon: Plus },
    { to: "/recruiter/content", label: "Papers and tests", icon: BookOpen },
    { to: "/recruiter/notifications", label: "Notifications", icon: Bell },
    { to: "/recruiter/profile", label: "Organization profile", icon: Building2 },
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  const items = NAV[user.role];
  const home = user.role === "RECRUITER" ? "/recruiter" : "/candidate";

  // Refresh the unread count whenever the page changes.
  useEffect(() => {
    let active = true;
    notificationApi
      .unreadCount()
      .then((result) => active && setUnread(result.count))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const sidebar = (
    <nav className="flex flex-col gap-1" aria-label="Dashboard">
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={() => setMenuOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              isActive ? "bg-white text-navy-900" : "text-white/80 hover:bg-white/10 hover:text-white"
            }`
          }
        >
          <Icon className="size-4" aria-hidden="true" />
          <span className="flex-1">{label}</span>
          {label === "Notifications" && unread > 0 && (
            <span className="rounded-full bg-saffron-500 px-2 text-xs font-semibold text-white">{unread}</span>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen flex-col bg-navy-900 px-4 py-5 lg:flex">
        <div className="px-2">
          <Logo light to={home} />
        </div>
        <p className="mt-6 mb-2 px-3 text-xs font-medium text-white/50">
          {user.role === "RECRUITER" ? "Recruiter workspace" : "Candidate workspace"}
        </p>
        {sidebar}
        <button type="button" onClick={handleLogout} className="mt-auto flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white">
          <LogOut className="size-4" aria-hidden="true" /> Log out
        </button>
      </aside>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 bg-navy-950/50 lg:hidden" onClick={() => setMenuOpen(false)}>
          <aside className="flex h-full w-72 flex-col bg-navy-900 px-4 py-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-2">
              <Logo light to={home} />
              <button type="button" onClick={() => setMenuOpen(false)} className="text-white" aria-label="Close menu">
                <X className="size-6" />
              </button>
            </div>
            <div className="mt-6">{sidebar}</div>
            <button type="button" onClick={handleLogout} className="mt-auto flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/80">
              <LogOut className="size-4" aria-hidden="true" /> Log out
            </button>
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur">
          <TricolorBand className="lg:hidden" />
          <div className="flex h-16 items-center justify-between gap-4 border-b border-line px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <button type="button" className="rounded-lg p-2 text-navy-900 lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Open menu">
                <Menu className="size-6" />
              </button>
              <Link to="/" className="hidden text-sm text-muted hover:text-royal-700 sm:inline">
                Back to public site
              </Link>
            </div>
            <div className="flex items-center gap-3">
              <Link
                to={`${home}/notifications`}
                className="relative rounded-lg p-2 text-navy-800 hover:bg-royal-50"
                aria-label={unread > 0 ? `${unread} unread notifications` : "Notifications"}
              >
                <Bell className="size-5" />
                {unread > 0 && <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-saffron-500" />}
              </Link>
              <Link to={`${home}/profile`} className="flex items-center gap-2">
                <span className="flex size-9 items-center justify-center rounded-full bg-royal-600 text-sm font-semibold text-white">
                  {initials(user.fullName)}
                </span>
                <span className="hidden text-sm font-medium text-navy-900 sm:block">{user.fullName}</span>
              </Link>
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
