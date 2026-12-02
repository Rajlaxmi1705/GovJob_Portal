// Original illustration for the candidate pages: a study desk at night with a notice pinned above it.
export default function CandidateArt({ className = "" }) {
  return (
    <svg viewBox="0 0 400 420" className={className} role="img" aria-label="Illustration of a study desk with books, a lamp and a pinned job notice">
      <defs>
        <radialGradient id="lampGlow" cx="0.5" cy="0" r="1">
          <stop offset="0" stopColor="#FFD9A8" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FFD9A8" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* window with night sky */}
      <rect x="236" y="40" width="130" height="150" rx="6" fill="#12325C" />
      <rect x="236" y="40" width="130" height="150" rx="6" fill="none" stroke="#1B4476" strokeWidth="6" />
      <line x1="301" y1="40" x2="301" y2="190" stroke="#1B4476" strokeWidth="5" />
      <line x1="236" y1="115" x2="366" y2="115" stroke="#1B4476" strokeWidth="5" />
      <circle cx="338" cy="72" r="12" fill="#F6E7C8" />
      <circle cx="262" cy="64" r="2" fill="#fff" /><circle cx="284" cy="90" r="1.5" fill="#fff" /><circle cx="258" cy="150" r="1.5" fill="#fff" /><circle cx="345" cy="160" r="2" fill="#fff" />

      {/* pinned notice */}
      <g transform="rotate(-3 120 120)">
        <rect x="46" y="52" width="150" height="176" rx="4" fill="#FFFFFF" />
        <rect x="46" y="52" width="150" height="8" fill="#E8862A" />
        <rect x="62" y="76" width="96" height="9" rx="2" fill="#0A2342" />
        <rect x="62" y="96" width="118" height="5" rx="2" fill="#C9D3E3" />
        <rect x="62" y="108" width="104" height="5" rx="2" fill="#C9D3E3" />
        <rect x="62" y="120" width="112" height="5" rx="2" fill="#C9D3E3" />
        <rect x="58" y="140" width="126" height="22" rx="3" fill="#FFF4E8" />
        <rect x="66" y="148" width="54" height="6" rx="2" fill="#A85A12" />
        <rect x="140" y="148" width="36" height="6" rx="2" fill="#A85A12" />
        <rect x="62" y="174" width="110" height="5" rx="2" fill="#C9D3E3" />
        <rect x="62" y="186" width="90" height="5" rx="2" fill="#C9D3E3" />
        <circle cx="168" cy="206" r="10" fill="none" stroke="#138A3E" strokeWidth="3" />
        <path d="M163 206 l4 4 l7 -8" fill="none" stroke="#138A3E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="121" cy="50" r="6" fill="#E8862A" />
      </g>

      {/* lamp light */}
      <path d="M300 236 L210 360 L390 360 Z" fill="url(#lampGlow)" />
      {/* desk */}
      <rect x="0" y="356" width="400" height="16" fill="#1B4476" />
      <rect x="0" y="372" width="400" height="48" fill="#12325C" />

      {/* lamp */}
      <rect x="318" y="346" width="44" height="10" rx="3" fill="#0A2342" stroke="#2F63E0" strokeWidth="2" />
      <line x1="340" y1="346" x2="318" y2="282" stroke="#2F63E0" strokeWidth="6" strokeLinecap="round" />
      <line x1="318" y1="282" x2="296" y2="240" stroke="#2F63E0" strokeWidth="6" strokeLinecap="round" />
      <path d="M278 226 L318 226 L306 248 L290 248 Z" fill="#E8862A" />

      {/* stacked books */}
      <rect x="40" y="326" width="120" height="16" rx="2" fill="#1F4FD6" />
      <rect x="48" y="310" width="108" height="16" rx="2" fill="#E8862A" />
      <rect x="36" y="294" width="116" height="16" rx="2" fill="#138A3E" />
      <rect x="40" y="342" width="122" height="14" rx="2" fill="#F3F6FA" />
      <line x1="58" y1="300" x2="130" y2="300" stroke="#fff" strokeOpacity="0.5" strokeWidth="2" />

      {/* open book */}
      <path d="M180 352 Q215 334 250 344 L250 356 Q215 346 180 360 Z" fill="#FFFFFF" />
      <path d="M250 344 Q285 334 316 352 L316 360 Q285 346 250 356 Z" fill="#EEF3FE" />
      <line x1="196" y1="350" x2="236" y2="342" stroke="#B9CCFA" strokeWidth="2" />
      <line x1="262" y1="342" x2="300" y2="350" stroke="#B9CCFA" strokeWidth="2" />

      {/* graduation cap */}
      <g transform="translate(70 252)">
        <path d="M0 18 L44 0 L88 18 L44 36 Z" fill="#0A2342" stroke="#2F63E0" strokeWidth="2" />
        <path d="M18 26 L18 40 Q44 52 70 40 L70 26" fill="#0A2342" stroke="#2F63E0" strokeWidth="2" />
        <line x1="80" y1="21" x2="80" y2="40" stroke="#E8862A" strokeWidth="3" />
        <circle cx="80" cy="42" r="4" fill="#E8862A" />
      </g>
    </svg>
  );
}
