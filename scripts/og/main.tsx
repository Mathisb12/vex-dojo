import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../../src/index.css'
import { LanguageProvider } from '../../src/i18n/LanguageContext'
import { LogoMark } from '../../src/components/Logo'
import { PointCloudViewer } from '../../src/visualization/PointCloudViewer'
import { makeDefaultPoints, type PointAttrs } from '../../src/interpreter/evaluator'

// A sphere coloured by height, red on top to violet underneath: what the
// sandbox's first recipe family does, rendered by the site's own viewer.
function hsl(h: number, s: number, l: number) {
  const k = (n: number) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return { x: f(0), y: f(8), z: f(4) }
}
const points: PointAttrs[] = makeDefaultPoints(900, 'sphere').map(p => ({
  ...p,
  Cd: hsl((1 - (p.P.y + 1) / 2) * 270, 1, 0.55),
}))

// ?lang=en renders the English card (public/og-en.png); French by default.
const EN = new URLSearchParams(location.search).get('lang') === 'en'
const TEXT = EN
  ? { lines: ['LEARN', 'HOUDINI', 'VEX'], lead: ['Short lessons, real code,', 'the 3D result, live.'], meta: 'Free · no signup · EN/FR' }
  : { lines: ['APPRENDS', 'LE VEX DE', 'HOUDINI'], lead: ['Des cours, du vrai code,', 'le résultat en 3D en direct.'], meta: 'Gratuit · sans inscription · FR/EN' }

// Every gap below is one of three steps (12, 32, 56 px) so the rhythm reads.
function Card() {
  return (
    <div style={{ width: 1200, height: 630, position: 'relative', overflow: 'hidden', background: '#141313', color: '#fff', fontFamily: "'Inter Tight', sans-serif" }}>
      <div style={{ position: 'absolute', right: 0, top: 0, width: 760, height: 630 }}>
        <PointCloudViewer points={points} fill bare shiftY={5} />
        {/* Melt the viewport's left edge into the page */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, #141313 0%, rgba(20,19,19,0) 26%)', pointerEvents: 'none' }} />
      </div>

      {/* One column, centred on the card: the gaps step down from the name to
          the claim (48), the claim to its line (28), and on to the URL (32). */}
      <div style={{ position: 'absolute', left: 72, top: 0, bottom: 0, width: 500, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <LogoMark size={40} />
          <span style={{ fontWeight: 800, fontSize: 20, letterSpacing: '0.28em' }}>VEX DOJO</span>
        </div>

        <h1 style={{ margin: '48px 0 0', fontWeight: 800, fontSize: 76, lineHeight: 1, letterSpacing: '-0.01em' }}>
          {TEXT.lines[0]}<br />{TEXT.lines[1]}<br /><span style={{ color: '#FF5A67' }}>{TEXT.lines[2]}</span>
        </h1>
        <p style={{ margin: '28px 0 0', fontWeight: 500, fontSize: 24, lineHeight: 1.4, color: '#ADA6A7' }}>
          {TEXT.lead[0]}<br />{TEXT.lead[1]}
        </p>

        <div style={{ marginTop: 32, display: 'flex', flexDirection: 'column', gap: 10, fontSize: 18, lineHeight: 1.2, fontWeight: 500, color: '#948D8E' }}>
          <span style={{ fontFamily: "'IBM Plex Mono', monospace", color: '#D8D3D3' }}>vex-dojo.vercel.app</span>
          <span>{TEXT.meta}</span>
        </div>
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <Card />
    </LanguageProvider>
  </StrictMode>,
)

// Tell the renderer when the fonts are in and a few frames have drawn.
document.fonts.ready.then(() => {
  let n = 0
  const tick = () => { if (++n < 30) requestAnimationFrame(tick); else document.body.dataset.ready = '1' }
  requestAnimationFrame(tick)
})
