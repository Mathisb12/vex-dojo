import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { readFileSync } from 'node:fs'
import { seoBody, seoHead, type SeoLang } from './src/seo/staticPage'

// One page per language (/ in English, /fr/ in French), each with its own
// head and a readable outline for crawlers. See src/seo/staticPage.ts.
function seoPages(): Plugin {
  return {
    name: 'vex-dojo-seo',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const lang: SeoLang = /[\\/]fr[\\/]index\.html$/.test(ctx.filename) ? 'fr' : 'en'
        return html
          .replace(/<html lang="[a-z]+">/, `<html lang="${lang}">`)
          .replace('<!--seo-head-->', seoHead(lang).trimStart())
          .replace('<!--seo-body-->', seoBody(lang))
      },
    },
  }
}

// The security headers Vercel sends (vercel.json), also sent by `vite preview`
// so a production build can be checked against them locally.
const vercelHeaders: Record<string, string> = Object.fromEntries(
  (JSON.parse(readFileSync(resolve(__dirname, 'vercel.json'), 'utf-8')).headers[0].headers as { key: string; value: string }[])
    .map(h => [h.key, h.value]),
)

export default defineConfig({
  plugins: [react(), seoPages()],
  base: './',  // relative paths — required for Electron file:// loading
  preview: { headers: vercelHeaders },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        fr: resolve(__dirname, 'fr/index.html'),
      },
    },
  },
})
