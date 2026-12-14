// One optional boss per section: a single wrangle that needs every notion the
// section just taught, and nothing from the sections after it. Every
// solution here was compiled and run in Houdini (hython), and every check was
// tried against other valid solutions and against incomplete ones.
import type { CodeCheck, CodeExercise, ChParamSpec, PointShape } from '../exercises/types'

type Lang = 'en' | 'fr'
type Pts = Parameters<CodeCheck['test']>[0]
type Pt = Pts[number]

interface BossCheck { en: string; fr: string; test: CodeCheck['test'] }
export interface Boss {
  id: string
  moduleId: string
  title: Record<Lang, string>
  prompt: Record<Lang, string>
  solution: string
  explanation: Record<Lang, string>
  checks: BossCheck[]
  shape: PointShape
  count: number
  chParams?: ChParamSpec[]
  /** A mid-section boss comes right after this lesson; otherwise it closes its section. */
  afterLesson?: string
  /** The last boss: the whole course at once. */
  final?: boolean
}

// ─── helpers for the checks ────────────────────────────────────────────────
const r3 = (p: Pt) => Math.hypot(p.P.x, p.P.y, p.P.z)
const rxz = (p: Pt) => Math.hypot(p.P.x, p.P.z)
const lum = (p: Pt) => p.Cd.x + p.Cd.y + p.Cd.z
const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / Math.max(1, a.length)
const near = (p: Pt, c: [number, number, number], tol = 0.06) =>
  Math.abs(p.Cd.x - c[0]) < tol && Math.abs(p.Cd.y - c[1]) < tol && Math.abs(p.Cd.z - c[2]) < tol
function corr(a: number[], b: number[]) {
  const ma = mean(a), mb = mean(b)
  let sab = 0, saa = 0, sbb = 0
  for (let i = 0; i < a.length; i++) { sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) ** 2; sbb += (b[i] - mb) ** 2 }
  return saa && sbb ? sab / Math.sqrt(saa * sbb) : 0
}
/** Points in one row of the grid (same z as the first point). */
const firstRow = (pts: Pts) => pts.filter(p => Math.abs(p.P.z - pts[0].P.z) < 1e-6)
const SLIDER = /\bch[fi]?\s*\(\s*["'][^"']+["']\s*\)/

export const BOSSES: Boss[] = [
  // ─── 1a. Basics, after "Vectors": floats, components, vectors, set() ─────
  // No attributes lesson yet, no sliders: only @P, @Cd, @ptnum and @numpt,
  // which the lessons up to Vectors already use.
  {
    id: 'boss-basics-mid',
    moduleId: 'basics',
    afterLesson: 'vector-intro',
    title: { en: 'The pebble', fr: 'Le galet' },
    prompt: {
      en: 'Turn the sphere into a pebble:\n\n- **Flatten**: half as tall, twice as wide along X. Z does not change.\n- **Place**: its centre at height 1.\n- **Colour**: from blue `{0, 0, 1}` on the first point to red `{1, 0, 0}` on the last, following `@ptnum`, with `set()`.\n\nCareful: `@ptnum / @numpt` gives 0 on every point, because both are ints. Store one of them in a `float` first.',
      fr: 'Transforme la sphère en galet :\n\n- **Aplatis** : deux fois moins haut, deux fois plus large en X. Z ne change pas.\n- **Pose** : son centre à la hauteur 1.\n- **Colore** : du bleu `{0, 0, 1}` sur le premier point au rouge `{1, 0, 0}` sur le dernier, en suivant `@ptnum`, avec `set()`.\n\nAttention : `@ptnum / @numpt` donne 0 sur tous les points, car ce sont deux int. Range d’abord l’un des deux dans un `float`.',
    },
    solution: '@P.x *= 2;\n@P.y *= 0.5;\n@P.y += 1;\nfloat total = @numpt;\nfloat t = @ptnum / total;\n@Cd = set(t, 0, 1 - t);\n',
    explanation: {
      en: 'Each component is a float you can scale on its own. The centre moves after the squash, so it lands at 1. `@ptnum / @numpt` divides two ints and gives 0 everywhere: storing the count in a `float` first makes it a float division.',
      fr: 'Chaque composante est un float qu’on peut multiplier à part. Le centre monte après l’aplatissement, donc il arrive à 1. `@ptnum / @numpt` divise deux int et donne 0 partout : ranger le nombre de points dans un `float` d’abord en fait une division de floats.',
    },
    checks: [
      {
        en: 'Half as tall, twice as wide along X, Z unchanged', fr: 'Deux fois moins haut, deux fois plus large en X, Z inchangé',
        test: pts => {
          const ys = pts.map(p => p.P.y), mid = (Math.max(...ys) + Math.min(...ys)) / 2
          return pts.every(p => Math.abs((p.P.x / 2) ** 2 + ((p.P.y - mid) / 0.5) ** 2 + p.P.z ** 2 - 1) < 0.03)
        },
      },
      {
        en: 'Its centre is at height 1', fr: 'Son centre est à la hauteur 1',
        test: pts => { const ys = pts.map(p => p.P.y); return Math.abs((Math.max(...ys) + Math.min(...ys)) / 2 - 1) < 0.03 },
      },
      {
        en: 'Blue on the first point, red on the last, in between along @ptnum', fr: 'Bleu au premier point, rouge au dernier, entre les deux selon @ptnum',
        test: pts => pts.every(p => Math.abs(p.Cd.x - p.ptnum / p.numpt) < 0.02 && p.Cd.y < 0.02 && Math.abs(p.Cd.z - (1 - p.Cd.x)) < 0.02),
      },
    ],
    shape: 'sphere', count: 300,
  },

  // ─── 1b. Basics: variables, floats, vectors, attributes, sliders ─────────
  {
    id: 'boss-basics',
    moduleId: 'basics',
    title: { en: 'The totem', fr: 'Le totem' },
    prompt: {
      en: 'Turn the sphere into a totem:\n\n- **Stretch**: twice as tall, exactly as wide as before.\n- **Lift**: a slider of yours moves it up and down.\n- **Paint**: every point orange, `{1, 0.5, 0}`.\n- **Remember**: a float attribute `height` holds each point’s final height, for the next node.',
      fr: 'Transforme la sphère en totem :\n\n- **Étire** : deux fois plus haute, exactement aussi large qu’avant.\n- **Soulève** : un slider à toi la monte et la descend.\n- **Peins** : chaque point en orange, `{1, 0.5, 0}`.\n- **Retiens** : un attribut float `height` garde la hauteur finale de chaque point, pour le nœud suivant.',
    },
    solution: '@P.y *= 2;\n@P.y += chf("lift");\n@Cd = {1, 0.5, 0};\nf@height = @P.y;\n',
    explanation: {
      en: 'One component at a time: `@P.y *= 2` stretches without touching X and Z, `+= chf("lift")` makes a slider, and the attribute is written last so it stores the final height.',
      fr: 'Une composante à la fois : `@P.y *= 2` étire sans toucher X et Z, `+= chf("lift")` crée un slider, et l’attribut s’écrit en dernier pour garder la hauteur finale.',
    },
    checks: [
      {
        en: 'Twice as tall, exactly as wide as before', fr: 'Deux fois plus haute, exactement aussi large',
        test: pts => {
          const ys = pts.map(p => p.P.y), mid = (Math.max(...ys) + Math.min(...ys)) / 2
          return Math.abs(Math.max(...ys) - Math.min(...ys) - 4) < 0.08
            && pts.every(p => Math.abs(rxz(p) - Math.sqrt(Math.max(0, 1 - ((p.P.y - mid) / 2) ** 2))) < 0.03)
        },
      },
      {
        en: 'A slider sets how high it sits', fr: 'Un slider règle sa hauteur',
        test: (pts, _o, code, ch) => {
          if (!SLIDER.test(code)) return false
          const ys = pts.map(p => p.P.y)
          return Math.abs((Math.max(...ys) + Math.min(...ys)) / 2 - (ch?.lift ?? 0)) < 0.05
        },
      },
      { en: 'Every point is orange {1, 0.5, 0}', fr: 'Chaque point est orange {1, 0.5, 0}', test: pts => pts.every(p => near(p, [1, 0.5, 0])) },
      {
        en: 'A float attribute height holds the final height', fr: 'Un attribut float height garde la hauteur finale',
        test: pts => pts.every(p => typeof p.height === 'number' && Math.abs((p.height as number) - p.P.y) < 0.01),
      },
    ],
    shape: 'sphere', count: 300,
    chParams: [{ name: 'lift', label: 'lift', min: 0, max: 2, default: 0.5, step: 0.01 }],
  },

  // ─── 2a. Math, after length() & normalize(): arithmetic, %, fit, length ──
  {
    id: 'boss-math-mid',
    moduleId: 'math',
    afterLesson: 'vectors',
    title: { en: 'The volcano', fr: 'Le volcan' },
    prompt: {
      en: 'Raise a volcano on this flat grid:\n\n- **Cone**: each point rises to 1 at the centre, down to 0 at a distance of 1, in a straight line. Further out it stays at 0: `length()` and `fit()`.\n- **Colour**: orange `{1, 0.5, 0}` times the height: bright on top, black on the floor.\n- **Grain**: one point in two (`%`) is half as bright.',
      fr: 'Monte un volcan sur cette grille plate :\n\n- **Cône** : chaque point monte à 1 au centre et redescend à 0 à une distance de 1, en ligne droite. Plus loin, il reste à 0 : `length()` et `fit()`.\n- **Couleur** : l’orange `{1, 0.5, 0}` multiplié par la hauteur : clair en haut, noir au sol.\n- **Grain** : un point sur deux (`%`) est deux fois plus sombre.',
    },
    solution: 'float d = length(@P);\n@P.y = fit(d, 0, 1, 1, 0);\n@Cd = {1, 0.5, 0} * @P.y;\n@Cd *= 1 - 0.5 * (@ptnum % 2);\n',
    explanation: {
      en: '`length(@P)` is the distance to the centre. `fit(d, 0, 1, 1, 0)` turns 0–1 into 1–0 and stops at the edges, so the floor stays flat. `@ptnum % 2` is 0, 1, 0, 1…, so `1 - 0.5 * (@ptnum % 2)` is 1, 0.5, 1, 0.5…',
      fr: '`length(@P)` est la distance au centre. `fit(d, 0, 1, 1, 0)` change 0–1 en 1–0 et s’arrête aux bords, donc le sol reste plat. `@ptnum % 2` vaut 0, 1, 0, 1…, donc `1 - 0.5 * (@ptnum % 2)` vaut 1, 0.5, 1, 0.5…',
    },
    checks: [
      {
        en: '1 at the centre, 0 from a distance of 1, straight in between', fr: '1 au centre, 0 à partir d’une distance de 1, en ligne droite entre les deux',
        test: pts => pts.every(p => Math.abs(p.P.y - Math.min(1, Math.max(0, 1 - rxz(p)))) < 0.01) && pts.some(p => p.P.y > 0.9),
      },
      {
        en: 'Orange times the height', fr: 'L’orange multiplié par la hauteur',
        test: pts => pts.every(p => p.Cd.z < 0.01 && Math.abs(p.Cd.y - 0.5 * p.Cd.x) < 0.01
          && (Math.abs(p.Cd.x - p.P.y) < 0.01 || Math.abs(p.Cd.x - p.P.y / 2) < 0.01)),
      },
      {
        en: 'One point in two is half as bright', fr: 'Un point sur deux est deux fois plus sombre',
        test: pts => {
          const lit = pts.filter(p => p.P.y > 0.05)
          const dim = (p: Pt) => Math.abs(p.Cd.x - p.P.y / 2) < 0.01
          return lit.some(dim) && lit.some(p => !dim(p)) && lit.every(p => dim(p) === dim(lit[0]) === (p.ptnum % 2 === lit[0].ptnum % 2))
        },
      },
    ],
    shape: 'grid', count: 900,
  },

  // ─── 2b. Math: arithmetic, fit, normalize, lerp, clamp, dot ─────────────
  {
    id: 'boss-math',
    moduleId: 'math',
    title: { en: 'The lit moon', fr: 'La lune éclairée' },
    prompt: {
      en: 'Make a moon lit from one side:\n\n- **Size**: every point exactly 1.5 from the centre.\n- **Colour**: blue at the bottom, orange at the top, blended with `fit()` and `lerp()`.\n- **Light**: it comes from `{1, 1, 0}`. Points facing it keep their colour, the others get darker, but never below 20 % of it (`dot()`, `clamp()`).',
      fr: 'Fais une lune éclairée d’un côté :\n\n- **Taille** : chaque point exactement à 1.5 du centre.\n- **Couleur** : bleu en bas, orange en haut, mélangés avec `fit()` et `lerp()`.\n- **Lumière** : elle vient de `{1, 1, 0}`. Les points tournés vers elle gardent leur couleur, les autres s’assombrissent, mais jamais sous 20 % (`dot()`, `clamp()`).',
    },
    solution: '@P = normalize(@P) * 1.5;\nfloat t = fit(@P.y, -1.5, 1.5, 0, 1);\n@Cd = lerp({0.1, 0.2, 0.8}, {1.0, 0.5, 0.1}, t);\nfloat light = dot(normalize(@P), normalize({1, 1, 0}));\n@Cd *= clamp(light, 0.2, 1);\n',
    explanation: {
      en: '`normalize()` then `* 1.5` sets the radius. `fit()` turns the height into 0–1 for `lerp()`. `dot()` of two unit vectors says how much a point faces the light, and `clamp(…, 0.2, 1)` keeps the dark side from going black.',
      fr: '`normalize()` puis `* 1.5` fixe le rayon. `fit()` change la hauteur en 0–1 pour `lerp()`. Le `dot()` de deux vecteurs unitaires dit à quel point un point fait face à la lumière, et `clamp(…, 0.2, 1)` empêche la face sombre de devenir noire.',
    },
    checks: [
      { en: 'Every point is 1.5 from the centre', fr: 'Chaque point est à 1.5 du centre', test: pts => pts.every(p => Math.abs(r3(p) - 1.5) < 0.02) },
      {
        en: 'Blue at the bottom, orange at the top', fr: 'Bleu en bas, orange en haut',
        test: pts => {
          const top = pts.filter(p => p.P.y > 1.2), bot = pts.filter(p => p.P.y < -1.2)
          return top.length > 3 && bot.length > 3 && top.every(p => p.Cd.x > p.Cd.z) && bot.every(p => p.Cd.z > p.Cd.x)
        },
      },
      {
        en: 'The side facing the light is brighter', fr: 'Le côté tourné vers la lumière est plus clair',
        test: pts => {
          const eq = pts.filter(p => Math.abs(p.P.y) < 0.3)
          const lit = eq.filter(p => p.P.x > 1.2), dark = eq.filter(p => p.P.x < -1.2)
          return lit.length > 2 && dark.length > 2 && mean(lit.map(lum)) > 2 * mean(dark.map(lum))
        },
      },
      { en: 'The dark side is never black', fr: 'La face sombre n’est jamais noire', test: pts => pts.every(p => Math.max(p.Cd.x, p.Cd.y, p.Cd.z) > 0.08) },
    ],
    shape: 'sphere', count: 400,
  },

  // ─── 3. Control: if/else, loops, sin ─────────────────────────────────────
  {
    id: 'boss-control',
    moduleId: 'control',
    title: { en: 'The rough sea', fr: 'La mer agitée' },
    prompt: {
      en: 'Make waves on this grid:\n\n- **Waves**: a loop adds up three sine waves along X, each finer than the last, and lifts the points by the total.\n- **Calm shores**: points with `@P.x` beyond 0.8 on either side stay flat.\n- **Colour**: crests (above 0) orange, troughs blue, with `if` / `else`.',
      fr: 'Fais des vagues sur cette grille :\n\n- **Vagues** : une boucle additionne trois sinus le long de X, chacun plus fin que le précédent, et soulève les points du total.\n- **Rivages calmes** : les points dont `@P.x` dépasse 0.8, d’un côté ou de l’autre, restent à plat.\n- **Couleur** : les crêtes (au-dessus de 0) en orange, les creux en bleu, avec `if` / `else`.',
    },
    solution: 'float wave = 0;\nfor (int i = 1; i <= 3; i++) {\n    wave += sin(@P.x * 4.0 * i) / i;\n}\nif (@P.x > 0.8 || @P.x < -0.8) {\n    wave = 0;\n}\n@P.y += wave * 0.2;\nif (@P.y > 0) {\n    @Cd = {1.0, 0.5, 0.1};\n} else {\n    @Cd = {0.1, 0.3, 0.9};\n}\n',
    explanation: {
      en: 'The loop builds one number, `wave`, before anything moves. An `if` zeroes it near the shores, then the colour is decided from the final height, so it always matches the shape.',
      fr: 'La boucle construit un seul nombre, `wave`, avant de bouger quoi que ce soit. Un `if` le met à zéro près des rivages, puis la couleur se décide sur la hauteur finale : elle colle toujours à la forme.',
    },
    checks: [
      { en: 'A loop adds the waves up', fr: 'Une boucle additionne les vagues', test: (_p, _o, code) => /\b(for|while)\s*\(/.test(code) && /\bsin\s*\(/.test(code) },
      {
        en: 'The grid rises and falls along each row', fr: 'La grille monte et descend le long de chaque rangée',
        test: pts => { const ys = firstRow(pts).map(p => p.P.y); return Math.max(...ys) - Math.min(...ys) > 0.15 },
      },
      { en: 'The shores (|x| > 0.8) stay flat', fr: 'Les rivages (|x| > 0.8) restent plats', test: pts => pts.filter(p => Math.abs(p.P.x) > 0.81).every(p => Math.abs(p.P.y) < 0.001) },
      {
        en: 'Crests orange, troughs blue', fr: 'Crêtes orange, creux bleus',
        test: pts => {
          const up = pts.filter(p => p.P.y > 0.01), down = pts.filter(p => p.P.y < -0.01)
          return up.length > 0 && down.length > 0 && up.every(p => p.Cd.x > p.Cd.z) && down.every(p => p.Cd.z > p.Cd.x)
        },
      },
    ],
    shape: 'grid', count: 900,
  },

  // ─── 4. Noise: rand and noise ────────────────────────────────────────────
  {
    id: 'boss-noise',
    moduleId: 'noise',
    title: { en: 'The asteroid', fr: 'L’astéroïde' },
    prompt: {
      en: 'Turn the sphere into an asteroid:\n\n- **Relief**: smooth bumps from `noise()`, pushed along `@N`. It stays between 0.6 and 1.4 from the centre.\n- **Rock**: colour from the same noise value, so high ground is lighter.\n- **Lava**: about one point in ten, picked with `rand()`, glows red `{1, 0.2, 0}`.',
      fr: 'Transforme la sphère en astéroïde :\n\n- **Relief** : des bosses douces avec `noise()`, poussées le long de `@N`. Il reste entre 0.6 et 1.4 du centre.\n- **Roche** : la couleur vient de la même valeur de bruit, donc les hauteurs sont plus claires.\n- **Lave** : environ un point sur dix, choisi avec `rand()`, brille en rouge `{1, 0.2, 0}`.',
    },
    solution: 'float n = noise(@P * 3.0);\n@P += @N * (n - 0.5) * 0.6;\n@Cd = set(n, n * 0.8, n * 0.6);\nif (rand(@ptnum) < 0.1) {\n    @Cd = {1, 0.2, 0};\n}\n',
    explanation: {
      en: 'One noise value drives both the relief and the colour, so they agree. `rand(@ptnum)` gives each point its own fixed number from 0 to 1: below 0.1 is one point in ten.',
      fr: 'Une seule valeur de bruit pilote le relief et la couleur, donc ils s’accordent. `rand(@ptnum)` donne à chaque point son propre nombre fixe de 0 à 1 : sous 0.1, c’est un point sur dix.',
    },
    checks: [
      {
        en: 'Bumpy, between 0.6 and 1.4 from the centre', fr: 'Bosselé, entre 0.6 et 1.4 du centre',
        test: (pts, _o, code) => {
          const r = pts.map(r3)
          return /\bnoise\s*\(/.test(code) && Math.max(...r) - Math.min(...r) > 0.1 && r.every(v => v > 0.6 && v < 1.4)
        },
      },
      {
        en: 'High ground is lighter', fr: 'Les hauteurs sont plus claires',
        test: pts => { const rock = pts.filter(p => !near(p, [1, 0.2, 0], 0.1)); return corr(rock.map(r3), rock.map(lum)) > 0.6 },
      },
      {
        en: 'About one point in ten is lava, picked with rand()', fr: 'Environ un point sur dix est de la lave, choisi avec rand()',
        test: (pts, _o, code) => {
          const f = pts.filter(p => near(p, [1, 0.2, 0], 0.1)).length / pts.length
          return /\brand\s*\(/.test(code) && f > 0.05 && f < 0.2
        },
      },
    ],
    shape: 'sphere', count: 600,
  },

  // ─── 5. Time & gradients: @Time, relbbox ─────────────────────────────────
  {
    id: 'boss-bridge',
    moduleId: 'bridge',
    title: { en: 'The flame', fr: 'La flamme' },
    prompt: {
      en: 'Make the sphere burn:\n\n- **Colour**: dark red at the base, yellow at the tip, from `relbbox()`. No hard-coded bounds.\n- **Flicker**: push the points along `@N` with a `noise()` that drifts with `@Time`. Press ▶ to see it.\n- **Steady base**: the lower a point, the less it moves. The very bottom stays still.',
      fr: 'Fais brûler la sphère :\n\n- **Couleur** : rouge sombre à la base, jaune à la pointe, avec `relbbox()`. Aucune borne écrite en dur.\n- **Flamme** : pousse les points le long de `@N` avec un `noise()` qui dérive avec `@Time`. Appuie sur ▶ pour la voir.\n- **Base stable** : plus un point est bas, moins il bouge. Tout en bas, rien ne bouge.',
    },
    solution: 'vector rel = relbbox(0, @P);\n@Cd = lerp({0.6, 0.0, 0.0}, {1.0, 0.9, 0.2}, rel.y);\nfloat n = noise(@P * 3.0 - @Time);\n@P += @N * (n - 0.5) * 0.8 * rel.y;\n',
    explanation: {
      en: '`rel.y` is 0 at the base and 1 at the tip whatever the size: it drives the colour, and multiplying the push by it pins the base. Subtracting `@Time` from the noise input makes the pattern drift.',
      fr: '`rel.y` vaut 0 à la base et 1 à la pointe, quelle que soit la taille : il pilote la couleur, et multiplier la poussée par lui fixe la base. Retirer `@Time` à l’entrée du bruit fait dériver le motif.',
    },
    checks: [
      {
        en: 'Red at the base, yellow at the tip, from relbbox()', fr: 'Rouge à la base, jaune à la pointe, avec relbbox()',
        test: (pts, _o, code) => {
          if (!/\brelbbox\s*\(/.test(code) || /fit\s*\(\s*@P\.y/.test(code)) return false
          const top = pts.filter(p => p.P.y > 0.8), bot = pts.filter(p => p.P.y < -0.8)
          return mean(top.map(p => p.Cd.y)) > mean(bot.map(p => p.Cd.y)) + 0.4 && bot.every(p => p.Cd.x > 0.3 && p.Cd.x > p.Cd.y)
        },
      },
      {
        en: 'A noise() drifting with @Time pushes the points', fr: 'Un noise() qui dérive avec @Time pousse les points',
        test: (pts, _o, code) => {
          const r = pts.filter(p => p.P.y > 0.3).map(r3)
          return /\bnoise\s*\(/.test(code) && /@Time\b/.test(code) && Math.max(...r) - Math.min(...r) > 0.05
        },
      },
      { en: 'The very bottom stays still', fr: 'Tout en bas, rien ne bouge', test: pts => pts.filter(p => p.P.y < -0.9).every(p => Math.abs(r3(p) - 1) < 0.03) },
    ],
    shape: 'sphere', count: 500,
  },

  // ─── 6. Patterns: circles, spirals, int and % ────────────────────────────
  {
    id: 'boss-patterns',
    moduleId: 'patterns',
    title: { en: 'The spring', fr: 'Le ressort' },
    prompt: {
      en: 'Rebuild these points into a spring:\n\n- **Coil**: a helix of radius 1 around the Y axis, 4 full turns, rising from 0 to 2.\n- **Stripes**: the turns alternate between two colours, one colour per turn (`int()`, `%`).',
      fr: 'Reconstruis ces points en ressort :\n\n- **Spirale** : une hélice de rayon 1 autour de l’axe Y, 4 tours complets, qui monte de 0 à 2.\n- **Rayures** : les tours alternent entre deux couleurs, une couleur par tour (`int()`, `%`).',
    },
    solution: 'float t = @ptnum / float(@numpt);\nfloat angle = t * 4 * 2 * M_PI;\n@P = set(cos(angle), t * 2, sin(angle));\nint turn = int(t * 4);\nif (turn % 2 == 0) {\n    @Cd = {1, 0.4, 0.1};\n} else {\n    @Cd = {0.2, 0.5, 1};\n}\n',
    explanation: {
      en: '`t` runs from 0 to 1 over the points: times 4 turns of 2π for the angle, times 2 for the height. `int(t * 4)` is the turn number, and `% 2` makes it alternate.',
      fr: '`t` va de 0 à 1 sur les points : fois 4 tours de 2π pour l’angle, fois 2 pour la hauteur. `int(t * 4)` est le numéro du tour, et `% 2` le fait alterner.',
    },
    checks: [
      { en: 'Radius 1 around the Y axis', fr: 'Rayon 1 autour de l’axe Y', test: pts => pts.every(p => Math.abs(rxz(p) - 1) < 0.03) },
      {
        en: 'It rises steadily from 0 to 2', fr: 'Elle monte régulièrement de 0 à 2',
        test: pts => pts.every((p, i) => i === 0 || p.P.y >= pts[i - 1].P.y - 1e-6) && pts[0].P.y < 0.05 && pts[pts.length - 1].P.y > 1.9,
      },
      {
        en: '4 full turns', fr: '4 tours complets',
        test: pts => {
          let total = 0
          for (let i = 1; i < pts.length; i++) {
            let d = Math.atan2(pts[i].P.z, pts[i].P.x) - Math.atan2(pts[i - 1].P.z, pts[i - 1].P.x)
            if (d > Math.PI) d -= 2 * Math.PI
            if (d < -Math.PI) d += 2 * Math.PI
            total += d
          }
          return Math.abs(Math.abs(total) - 8 * Math.PI) < 0.6
        },
      },
      {
        en: 'One colour per turn, alternating', fr: 'Une couleur par tour, en alternance',
        test: pts => {
          const key = (p: Pt) => `${p.Cd.x.toFixed(2)},${p.Cd.y.toFixed(2)},${p.Cd.z.toFixed(2)}`
          let changes = 0
          for (let i = 1; i < pts.length; i++) if (key(pts[i]) !== key(pts[i - 1])) changes++
          return new Set(pts.map(key)).size === 2 && changes === 3
        },
      },
    ],
    shape: 'random', count: 240,
  },

  // ─── 7. Custom attributes ────────────────────────────────────────────────
  {
    id: 'boss-attrs',
    moduleId: 'custom-attrs',
    title: { en: 'The height map', fr: 'La carte des hauteurs' },
    prompt: {
      en: 'Store your work in attributes, then use them:\n\n- **mask**: a float attribute, noise stretched to fill the whole 0–1 range.\n- **dir**: a vector attribute, the direction from the centre to the point, length 1.\n- **Push**: move each point out along `dir` by `mask * 0.3`.\n- **Colour**: the higher the mask, the lighter the point.',
      fr: 'Range ton travail dans des attributs, puis sers-t’en :\n\n- **mask** : un attribut float, du bruit étiré pour remplir toute la plage 0–1.\n- **dir** : un attribut vecteur, la direction du centre vers le point, de longueur 1.\n- **Pousse** : déplace chaque point vers l’extérieur le long de `dir`, de `mask * 0.3`.\n- **Couleur** : plus le mask est haut, plus le point est clair.',
    },
    solution: 'f@mask = fit(noise(@P * 2.0), 0.3, 0.7, 0, 1);\nv@dir = normalize(@P);\n@P += v@dir * @mask * 0.3;\n@Cd = lerp({0.1, 0.3, 0.1}, {0.9, 0.9, 0.9}, @mask);\n',
    explanation: {
      en: 'Raw noise stays around 0.3–0.7, so `fit()` stretches it to 0–1. `dir` needs `v@`: without it, a new attribute is a float. Once written, both attributes read back like any other.',
      fr: 'Le bruit brut reste vers 0.3–0.7, alors `fit()` l’étire en 0–1. `dir` demande `v@` : sans lui, un nouvel attribut est un float. Une fois écrits, les deux attributs se relisent comme les autres.',
    },
    checks: [
      {
        en: 'mask is a float from 0 to 1 that fills the range', fr: 'mask est un float de 0 à 1 qui remplit la plage',
        test: pts => {
          if (!pts.every(p => typeof p.mask === 'number')) return false
          const m = pts.map(p => p.mask as number)
          return m.every(v => v >= -1e-6 && v <= 1 + 1e-6) && Math.min(...m) < 0.1 && Math.max(...m) > 0.9
        },
      },
      {
        en: 'dir is a vector of length 1 pointing out from the centre', fr: 'dir est un vecteur de longueur 1 qui part du centre',
        test: pts => pts.every(p => {
          const d = p.dir as { x: number; y: number; z: number } | undefined
          if (!d || typeof d !== 'object') return false
          const len = Math.hypot(d.x, d.y, d.z)
          return Math.abs(len - 1) < 0.01 && (d.x * p.P.x + d.y * p.P.y + d.z * p.P.z) / r3(p) > 0.999
        }),
      },
      { en: 'Each point moved out by mask * 0.3', fr: 'Chaque point s’est éloigné de mask * 0.3', test: pts => pts.every(p => typeof p.mask === 'number' && Math.abs(r3(p) - (1 + 0.3 * (p.mask as number))) < 0.02) },
      { en: 'A higher mask is lighter', fr: 'Un mask plus haut est plus clair', test: pts => corr(pts.map(p => (p.mask as number) ?? 0), pts.map(lum)) > 0.8 },
    ],
    shape: 'sphere', count: 400,
  },

  // ─── 8. Combined: everything, FBM included ───────────────────────────────
  {
    id: 'boss-combined',
    moduleId: 'combined',
    final: true,
    title: { en: 'The striped planet', fr: 'La planète rayée' },
    prompt: {
      en: 'Everything at once, on this sphere:\n\n- **Relief**: FBM, built with a loop, pushes each point in or out along its direction.\n- **Bands**: colour it in bands by latitude, alternating two colours with `%`.\n- **Ice caps**: everything near the poles (latitude beyond 0.85, north and south) turns white.',
      fr: 'Tout à la fois, sur cette sphère :\n\n- **Relief** : un FBM, construit avec une boucle, pousse chaque point vers l’extérieur ou l’intérieur le long de sa direction.\n- **Bandes** : colore par bandes selon la latitude, en alternant deux couleurs avec `%`.\n- **Calottes** : tout ce qui est près des pôles (latitude au-delà de 0.85, au nord et au sud) devient blanc.',
    },
    solution: 'float fbm = 0;\nfloat amp = 0.5;\nvector pos = @P * 2.0;\nfor (int i = 0; i < 4; i++) {\n    fbm += noise(pos) * amp;\n    pos *= 2.0;\n    amp *= 0.5;\n}\n@P += normalize(@P) * (fbm - 0.5) * 0.6;\nfloat lat = @P.y / length(@P);\nint band = int(floor(lat * 4)) % 2;\nif (band == 0) {\n    @Cd = {0.9, 0.5, 0.1};\n} else {\n    @Cd = {0.1, 0.3, 0.8};\n}\nif (lat > 0.85 || lat < -0.85) {\n    @Cd = {1, 1, 1};\n}\n',
    explanation: {
      en: 'Three steps in a row: the FBM loop for the relief, `int(floor(lat * 4)) % 2` for the bands, an `if (lat > 0.85 || lat < -0.85)` last for both poles. Order matters: the ice comes last so it covers the bands.',
      fr: 'Trois étapes à la suite : la boucle FBM pour le relief, `int(floor(lat * 4)) % 2` pour les bandes, un `if (lat > 0.85 || lat < -0.85)` à la fin pour les deux pôles. L’ordre compte : la glace passe en dernier pour recouvrir les bandes.',
    },
    checks: [
      {
        en: 'FBM relief from a loop, the sphere keeps its size', fr: 'Relief FBM fait avec une boucle, la sphère garde sa taille',
        test: (pts, _o, code) => {
          const r = pts.map(r3)
          return /\b(for|while)\s*\(/.test(code) && /\bnoise\s*\(/.test(code) && Math.max(...r) - Math.min(...r) > 0.1 && mean(r) > 0.8 && mean(r) < 1.25
        },
      },
      {
        en: 'Bands: % alternates the colour from top to bottom', fr: 'Bandes : % fait alterner la couleur du haut vers le bas',
        test: (pts, _o, code) => {
          if (!/%/.test(code)) return false
          const lat = (p: Pt) => p.P.y / r3(p)
          const body = pts.filter(p => Math.abs(lat(p)) < 0.8).sort((a, b) => lat(b) - lat(a))
          const key = (p: Pt) => `${p.Cd.x.toFixed(2)},${p.Cd.y.toFixed(2)},${p.Cd.z.toFixed(2)}`
          let flips = 0
          for (let i = 1; i < body.length; i++) if (key(body[i]) !== key(body[i - 1])) flips++
          return flips >= 4
        },
      },
      {
        en: 'Ice caps: both poles are white', fr: 'Calottes : les deux pôles sont blancs',
        test: pts => {
          const caps = pts.filter(p => Math.abs(p.P.y / r3(p)) > 0.88)
          return caps.some(p => p.P.y > 0) && caps.some(p => p.P.y < 0) && caps.every(p => p.Cd.x > 0.9 && p.Cd.y > 0.9 && p.Cd.z > 0.9)
        },
      },
    ],
    shape: 'sphere', count: 800,
  },
]

/** A boss in the shape the lesson's code step expects. */
export function bossExercise(boss: Boss, lang: Lang): CodeExercise {
  const [head, ...rest] = boss.prompt[lang].split('\n\n')
  return {
    kind: 'code',
    id: boss.id,
    title: boss.title[lang],
    prompt: [head, ...rest].join('\n\n'),
    starterCode: lang === 'fr' ? '// À toi.\n' : '// Your turn.\n',
    startWithStarter: true,
    solutionCode: boss.solution,
    explanation: boss.explanation[lang],
    checks: boss.checks.map(c => ({ description: c[lang], test: c.test })),
    xp: 100,
    pointShape: boss.shape,
    pointCount: boss.count,
    chParams: boss.chParams,
  }
}
