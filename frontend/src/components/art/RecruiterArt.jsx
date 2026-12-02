// Original illustration for the recruiter pages: a public office building with a shortlist and a hiring chart.
export default function RecruiterArt({ className = "" }) {
  return (
    <svg viewBox="0 0 400 420" className={className} role="img" aria-label="Illustration of an office building with a candidate shortlist and a hiring chart">
      {/* ground */}
      <rect x="0" y="372" width="400" height="48" fill="#12325C" />

      {/* building: a generic colonnaded office, not any real or official emblem */}
      <g>
        <path d="M60 150 L200 92 L340 150 Z" fill="#1B4476" />
        <path d="M86 146 L200 104 L314 146 Z" fill="#12325C" />
        <circle cx="200" cy="130" r="10" fill="#E8862A" />
        <rect x="56" y="150" width="288" height="14" fill="#2F63E0" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i}>
            <rect x={78 + i * 46} y="170" width="18" height="164" fill="#DCE6FD" />
            <rect x={74 + i * 46} y="164" width="26" height="8" fill="#B9CCFA" />
            <rect x={74 + i * 46} y="332" width="26" height="8" fill="#B9CCFA" />
          </g>
        ))}
        <rect x="186" y="270" width="28" height="70" rx="2" fill="#0A2342" />
        <rect x="44" y="340" width="312" height="10" fill="#2F63E0" />
        <rect x="32" y="350" width="336" height="10" fill="#1F4FD6" />
        <rect x="20" y="360" width="360" height="12" fill="#1A40AD" />
      </g>

      {/* shortlist card */}
      <g transform="rotate(4 310 240)">
        <rect x="248" y="186" width="128" height="150" rx="8" fill="#FFFFFF" />
        <rect x="292" y="178" width="40" height="16" rx="4" fill="#0A2342" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(262 ${210 + i * 30})`}>
            <rect width="16" height="16" rx="4" fill={i < 3 ? "#EAF6EE" : "#F3F6FA"} stroke={i < 3 ? "#138A3E" : "#C9D3E3"} strokeWidth="2" />
            {i < 3 && <path d="M4 8 l3 3 l6 -7" fill="none" stroke="#138A3E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />}
            <rect x="26" y="2" width={i === 1 ? 60 : 72} height="5" rx="2" fill="#0A2342" opacity="0.8" />
            <rect x="26" y="10" width="48" height="4" rx="2" fill="#C9D3E3" />
          </g>
        ))}
      </g>

      {/* hiring chart */}
      <g transform="translate(22 196)">
        <rect width="120" height="104" rx="8" fill="#FFFFFF" />
        <rect x="14" y="14" width="56" height="6" rx="2" fill="#0A2342" />
        <rect x="18" y="66" width="14" height="24" rx="2" fill="#B9CCFA" />
        <rect x="40" y="54" width="14" height="36" rx="2" fill="#2F63E0" />
        <rect x="62" y="42" width="14" height="48" rx="2" fill="#1F4FD6" />
        <rect x="84" y="32" width="14" height="58" rx="2" fill="#E8862A" />
        <line x1="12" y1="90" x2="108" y2="90" stroke="#C9D3E3" strokeWidth="2" />
      </g>

    </svg>
  );
}
