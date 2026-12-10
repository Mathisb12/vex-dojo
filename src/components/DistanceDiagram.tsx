// What length(@P) measures: the straight line from the centre to the point.
// The two dashed legs show why it is 5 and not 3 + 4. Labels are code only,
// so the same picture works in every language.
export function DistanceDiagram() {
  const mono = 'IBM Plex Mono, ui-monospace, monospace'
  const u = 36
  const ox = 110, oy = 180
  const px = ox + 3 * u, py = oy - 4 * u
  return (
    <svg viewBox="0 0 600 220" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
      <rect x="20" y="10" width="560" height="200" rx="12" fill="#1E1B1C" stroke="#353031" strokeWidth="1.5" />

      {/* Unit grid */}
      {[0, 1, 2, 3, 4].map(i => (
        <line key={`v${i}`} x1={ox + i * u} y1={oy - 4 * u} x2={ox + i * u} y2={oy} stroke="#2A2627" strokeWidth="1" />
      ))}
      {[0, 1, 2, 3, 4].map(i => (
        <line key={`h${i}`} x1={ox} y1={oy - i * u} x2={ox + 4 * u} y2={oy - i * u} stroke="#2A2627" strokeWidth="1" />
      ))}

      {/* The two legs: 3 across, 4 up */}
      <line x1={ox} y1={oy} x2={px} y2={oy} stroke="#948D8E" strokeWidth="1.5" strokeDasharray="5 4" />
      <line x1={px} y1={oy} x2={px} y2={py} stroke="#948D8E" strokeWidth="1.5" strokeDasharray="5 4" />
      <text x={(ox + px) / 2} y={oy + 18} fontFamily={mono} fontSize="12" fill="#ADA6A7" textAnchor="middle">3</text>
      <text x={px + 12} y={(oy + py) / 2 + 4} fontFamily={mono} fontSize="12" fill="#ADA6A7">4</text>

      {/* The straight line length() measures */}
      <line x1={ox} y1={oy} x2={px} y2={py} stroke="#FF5A67" strokeWidth="3" />
      <text x={(ox + px) / 2 - 14} y={(oy + py) / 2 - 2} fontFamily={mono} fontSize="14" fill="#FF5A67" textAnchor="end" fontWeight="600">5</text>

      <circle cx={ox} cy={oy} r="5" fill="#FFFFFF" />
      <text x={ox - 10} y={oy + 18} fontFamily={mono} fontSize="11" fill="#FFFFFF" textAnchor="end">{'{0, 0, 0}'}</text>
      <circle cx={px} cy={py} r="6" fill="#FF5A67" stroke="#141313" strokeWidth="1.5" />
      <text x={px + 12} y={py + 4} fontFamily={mono} fontSize="11" fill="#FFFFFF">{'@P = {3, 4, 0}'}</text>

      {/* The reading */}
      <text x="380" y="92" fontFamily={mono} fontSize="17" fill="#FF5A67" fontWeight="600">length(@P) = 5</text>
      <text x="380" y="122" fontFamily={mono} fontSize="13" fill="#ADA6A7">≠ 3 + 4</text>
      <text x="380" y="148" fontFamily={mono} fontSize="13" fill="#ADA6A7">√(3² + 4²) = 5</text>
    </svg>
  )
}
