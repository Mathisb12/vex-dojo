// The mark: an @ drawn with points, because points are what VEX works on.
// 9×9 grid, one dot per X.
const MAP = [
  '..XXXXX..',
  '.X.....X.',
  'X..XXX..X',
  'X.X..X..X',
  'X.X..X..X',
  'X.X..X.X.',
  'X..XX.X..',
  '.X.......',
  '..XXXXX..',
]

const DOTS: { x: number; y: number }[] = []
MAP.forEach((row, r) => {
  for (let c = 0; c < row.length; c++) {
    if (row[c] === 'X') DOTS.push({ x: 5 + c * 10, y: 5 + r * 10 })
  }
})

export function LogoMark({ size = 30, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 90 90" role="img" aria-label="VEX Dojo" className={className}>
      {DOTS.map(d => (
        <circle key={`${d.x}-${d.y}`} cx={d.x} cy={d.y} r={4.3} fill="currentColor" />
      ))}
    </svg>
  )
}
