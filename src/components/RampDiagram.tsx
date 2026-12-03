// Breaks down chramp(name, pos)'s two arguments visually: "name" selects
// WHICH ramp curve, "pos" selects WHERE along that curve (0..1) to sample.
// Kept deliberately simple (a straight line) — the point is the two
// arguments, not curve-drawing; a fancy S-curve just adds noise here.
export function RampDiagram() {
  return (
    <svg viewBox="0 0 600 200" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
      <rect x="20" y="20" width="560" height="160" rx="12" fill="#130505" stroke="#331113" strokeWidth="1.5" />
      <text x="40" y="44" fontFamily="ui-sans-serif, system-ui" fontSize="12" fill="#FFFFFF" fontWeight="600">
        Ramp parameter: &quot;falloff&quot;
      </text>

      {/* Axes */}
      <line x1="80" y1="150" x2="520" y2="150" stroke="#331113" strokeWidth="1.5" />
      <line x1="80" y1="60" x2="80" y2="150" stroke="#331113" strokeWidth="1.5" />

      {/* A simple straight ramp: value rises steadily from 0 to 1 */}
      <line x1="80" y1="150" x2="520" y2="65" stroke="#FF5A67" strokeWidth="2.5" />

      {/* Sample point at pos = 0.65 -> value = 0.65 */}
      <line x1="366" y1="65" x2="366" y2="150" stroke="#9E8384" strokeWidth="1" strokeDasharray="4 3" />
      <circle cx="366" cy="95" r="5" fill="#FF5A67" stroke="#0A0203" strokeWidth="1.5" />
      <line x1="80" y1="95" x2="366" y2="95" stroke="#9E8384" strokeWidth="1" strokeDasharray="4 3" />

      {/* Axis labels */}
      <text x="80" y="168" fontFamily="IBM Plex Mono, ui-monospace, monospace" fontSize="10" fill="#B8A0A1">pos = 0</text>
      <text x="520" y="168" fontFamily="IBM Plex Mono, ui-monospace, monospace" fontSize="10" fill="#B8A0A1" textAnchor="end">pos = 1</text>
      <text x="366" y="168" fontFamily="IBM Plex Mono, ui-monospace, monospace" fontSize="10" fill="#FF5A67" textAnchor="middle">pos = 0.65</text>

      <text x="60" y="64" fontFamily="IBM Plex Mono, ui-monospace, monospace" fontSize="10" fill="#B8A0A1" textAnchor="end">1</text>
      <text x="60" y="152" fontFamily="IBM Plex Mono, ui-monospace, monospace" fontSize="10" fill="#B8A0A1" textAnchor="end">0</text>

      <text x="390" y="92" fontFamily="IBM Plex Mono, ui-monospace, monospace" fontSize="11" fill="#FF5A67">
        chramp(&quot;falloff&quot;, 0.65) → 0.65
      </text>
    </svg>
  )
}
