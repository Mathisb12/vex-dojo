// Captures scripts/og/index.html (served by the dev server) into public/og.png.
// Usage: npm run dev -- --port 5174, then node scripts/og/render.mjs
// (French card, public/og.png) and node scripts/og/render.mjs en (public/og-en.png).
// Set CHROME to your Chrome/Edge executable if it is not in the default place.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

const candidates = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].filter(Boolean)
const chrome = candidates.find(p => existsSync(p))
if (!chrome) throw new Error('No Chrome found: set CHROME to its path.')

const en = process.argv[2] === 'en'
const url = (process.env.OG_URL ?? 'http://localhost:5174/scripts/og/') + (en ? '?lang=en' : '')
const out = resolve(en ? 'public/og-en.png' : 'public/og.png')

execFileSync(chrome, [
  '--headless=new',
  '--hide-scrollbars',
  '--enable-unsafe-swiftshader', // WebGL without a GPU, for the 3D viewer
  '--use-angle=swiftshader',
  '--virtual-time-budget=10000', // fonts, then the viewer's first frames
  '--window-size=1200,630',
  `--screenshot=${out}`,
  url,
], { stdio: 'inherit' })
console.log('wrote', out)
