import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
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

export default defineConfig({
  plugins: [react(), seoPages()],
  base: './',  // relative paths — required for Electron file:// loading
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        fr: resolve(__dirname, 'fr/index.html'),
      },
    },
  },
})
