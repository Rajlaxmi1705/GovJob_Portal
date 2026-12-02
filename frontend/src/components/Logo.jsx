import { Link } from "react-router-dom";

export default function Logo({ light = false, to = "/", name = "GovConnect", textClassName = "font-serif" }) {
  return (
    <Link to={to} className="flex items-center gap-2.5" aria-label={`${name} home`}>
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="7" fill={light ? "#ffffff" : "#0A2342"} />
        <rect x="7" y="9" width="18" height="3" rx="1.5" fill="#E8862A" />
        <rect x="7" y="14.5" width="18" height="3" rx="1.5" fill={light ? "#0A2342" : "#ffffff"} />
        <rect x="7" y="20" width="12" height="3" rx="1.5" fill="#138A3E" />
      </svg>
      <span className={`${textClassName} text-xl font-semibold tracking-tight ${light ? "text-white" : "text-navy-900"}`}>
        {name}
      </span>
    </Link>
  );
}
