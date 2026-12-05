// What search engines read before any JavaScript runs: the head (title,
// description, language alternates, link cards, structured data) and a plain
// HTML version of the course outline inside #root, which React replaces on
// mount. Built from the curriculum and the Codex, so it never drifts from the
// app. Used by the Vite plugin in vite.config.ts, at build and in dev.

import { getLocalizedCurriculum } from '../exercises/curriculum'
import { CODEX } from '../codex/entries'

export type SeoLang = 'en' | 'fr'

export const SITE = 'https://vex-dojo.vercel.app'
export const PATHS: Record<SeoLang, string> = { en: '/', fr: '/fr/' }
const AUTHOR = 'Mathis Balmayer'

const COPY = {
  en: {
    title: 'Learn Houdini VEX: free interactive lessons | VEX Dojo',
    description: 'Learn Houdini VEX from zero: short lessons, real wrangle code and the 3D result live in a Houdini-style viewport. Free, no signup, in English and French.',
    ogTitle: 'VEX Dojo — Learn Houdini VEX',
    ogDescription: 'Short lessons, real VEX code, the 3D result live in a Houdini-style viewport. Free, no signup, EN/FR.',
    ogImage: '/og-en.png?v=1',
    locale: 'en_US',
    h1: 'Learn Houdini VEX',
    intro: 'VEX Dojo teaches VEX, the language of Houdini wrangles, one short lesson at a time. You write real VEX in the browser and see the result straight away on points in a 3D viewport. No Houdini install, no account: progress is saved in your browser.',
    outline: 'What you will learn',
    lessons: 'lessons',
    codexTitle: 'The Codex: a VEX function reference',
    codexIntro: (n: number) => `${n} VEX functions, each with its exact signature, what it does, when to reach for it and a short example. Signatures come from Houdini's own compiler.`,
    faqTitle: 'Questions',
    faq: [
      ['What is VEX?', 'VEX is the language Houdini runs in wrangle nodes. It reads and writes the attributes of points, primitives and volumes: position (@P), colour (@Cd), normals (@N) and any attribute you create.'],
      ['Do I need Houdini?', 'No. Every lesson runs in the browser. What you write is real VEX: paste it into an Attribute Wrangle and it does the same thing in Houdini.'],
      ['Is it free?', 'Yes, entirely, with no signup.'],
      ['Who is it for?', 'Artists who know their way around Houdini nodes but have never written code, and anyone who wants solid VEX basics: attributes, vectors, noise, ramps and parameters.'],
    ] as [string, string][],
    other: 'Version française',
  },
  fr: {
    title: 'Apprendre le VEX de Houdini : cours gratuits | VEX Dojo',
    description: 'Apprends le VEX de Houdini depuis zéro : des cours courts, du vrai code de wrangle et le résultat en 3D en direct dans un viewport Houdini. Gratuit, sans inscription.',
    ogTitle: 'VEX Dojo — Apprends le VEX de Houdini',
    ogDescription: 'Des cours, du vrai code VEX, le résultat en 3D en direct dans un viewport Houdini. Gratuit, sans inscription, FR/EN.',
    ogImage: '/og.png?v=8',
    locale: 'fr_FR',
    h1: 'Apprendre le VEX de Houdini',
    intro: "VEX Dojo enseigne le VEX, le langage des wrangles de Houdini, un cours court à la fois. Tu écris du vrai VEX dans le navigateur et tu vois tout de suite le résultat sur des points, dans un viewport 3D. Pas besoin d'installer Houdini ni de créer un compte : ta progression est gardée dans ton navigateur.",
    outline: 'Ce que tu vas apprendre',
    lessons: 'cours',
    codexTitle: 'Le Codex : la référence des fonctions VEX en français',
    codexIntro: (n: number) => `${n} fonctions VEX, chacune avec sa signature exacte, ce qu'elle fait, quand y penser et un court exemple. Les signatures viennent du compilateur de Houdini lui-même.`,
    faqTitle: 'Questions',
    faq: [
      ["C'est quoi, le VEX ?", "Le VEX est le langage que Houdini exécute dans les wrangles. Il lit et écrit les attributs des points, des primitives et des volumes : la position (@P), la couleur (@Cd), les normales (@N) et tous les attributs que tu crées."],
      ['Faut-il avoir Houdini ?', "Non. Chaque cours tourne dans le navigateur. Ce que tu écris est du vrai VEX : colle-le dans un Attribute Wrangle et il fait la même chose dans Houdini."],
      ["C'est gratuit ?", 'Oui, entièrement, sans inscription.'],
      ["C'est pour qui ?", "Pour les artistes qui connaissent les nodes de Houdini mais n'ont jamais écrit de code, et pour tous ceux qui veulent des bases solides en VEX : attributs, vecteurs, bruit, rampes et paramètres."],
    ] as [string, string][],
    other: 'English version',
  },
}

export const seoTitle = (lang: SeoLang) => COPY[lang].title

const esc = (s: string) => s
  .replace(/`/g, '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const url = (lang: SeoLang) => SITE + PATHS[lang]

export function seoHead(lang: SeoLang): string {
  const c = COPY[lang]
  const modules = getLocalizedCurriculum(lang)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE}/#website`,
        name: 'VEX Dojo',
        url: url(lang),
        inLanguage: lang,
      },
      {
        '@type': 'Course',
        name: c.h1,
        description: c.description,
        url: url(lang),
        inLanguage: lang,
        isAccessibleForFree: true,
        educationalLevel: 'Beginner',
        teaches: modules.map(m => m.title),
        about: { '@type': 'Thing', name: 'Houdini VEX' },
        provider: { '@type': 'Person', name: AUTHOR, url: SITE },
        offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR', category: 'Free' },
        hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online' },
      },
    ],
  }
  return [
    `<title>${esc(c.title)}</title>`,
    `<meta name="description" content="${esc(c.description)}" />`,
    `<meta name="author" content="${AUTHOR}" />`,
    `<link rel="canonical" href="${url(lang)}" />`,
    `<link rel="alternate" hreflang="en" href="${url('en')}" />`,
    `<link rel="alternate" hreflang="fr" href="${url('fr')}" />`,
    `<link rel="alternate" hreflang="x-default" href="${url('en')}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="VEX Dojo" />`,
    `<meta property="og:title" content="${esc(c.ogTitle)}" />`,
    `<meta property="og:description" content="${esc(c.ogDescription)}" />`,
    `<meta property="og:url" content="${url(lang)}" />`,
    `<meta property="og:image" content="${SITE}${c.ogImage}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:locale" content="${c.locale}" />`,
    `<meta property="og:locale:alternate" content="${COPY[lang === 'en' ? 'fr' : 'en'].locale}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(c.ogTitle)}" />`,
    `<meta name="twitter:description" content="${esc(c.ogDescription)}" />`,
    `<meta name="twitter:image" content="${SITE}${c.ogImage}" />`,
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`,
  ].map(l => '    ' + l).join('\n')
}

export function seoBody(lang: SeoLang): string {
  const c = COPY[lang]
  const other: SeoLang = lang === 'en' ? 'fr' : 'en'
  const modules = getLocalizedCurriculum(lang)
  const outline = modules.map(m => [
    `<h3>${esc(m.title)} <small>· ${m.lessons.length} ${c.lessons}</small></h3>`,
    '<ul>',
    ...m.lessons.map(l => `<li><strong>${esc(l.title)}</strong> — ${esc(l.description)}</li>`),
    '</ul>',
  ].join('\n')).join('\n')
  const fns = CODEX.map(f => `<code>${esc(f.name)}</code>`).join(', ')
  const faq = c.faq.map(([q, a]) => `<h3>${esc(q)}</h3>\n<p>${esc(a)}</p>`).join('\n')
  return `<main class="seo-static">
<h1>${esc(c.h1)}</h1>
<p>${esc(c.intro)}</p>
<h2>${esc(c.outline)}</h2>
${outline}
<h2>${esc(c.codexTitle)}</h2>
<p>${esc(c.codexIntro(CODEX.length))}</p>
<p>${fns}</p>
<h2>${esc(c.faqTitle)}</h2>
${faq}
<p><a href="${PATHS[other]}" hreflang="${other}">${c.other}</a></p>
</main>`
}
