import type { LearnCard } from './types'
import { MORE_STEPS } from './learnStepsMore'

/**
 * Lessons told one idea at a time. A card listed here is replaced by its
 * steps: a caps title, one or two sentences, and at most a handful of code
 * lines marked right (✓), wrong (✗) or just labelled (no mark).
 *
 * Every line of code below was compiled in Houdini 22 (hython, attribwrangle)
 * and the ✓/✗ marks match what it did, not what we expected it to do.
 */

export interface LearnRule {
  code: string
  /** true = ✓, false = ✗, absent = a plain label (no verdict). */
  ok?: boolean
  note: string
}

export interface LearnStep {
  title: string
  lead: string
  code?: string
  rules?: LearnRule[]
  visual?: LearnCard['visual']
  prod?: string
}

type Steps = { en: LearnStep[]; fr: LearnStep[] }

export const LEARN_STEPS: Record<string, Steps> = {
  // ─── What is VEX? ─────────────────────────────────────────────────────────
  'learn-intro-1': {
    en: [
      {
        title: "VEX is Houdini's language",
        lead: 'It is built into Houdini and works directly on geometry: positions, colours, normals, any attribute.',
        code: '// runs on every point: they all turn orange\n@Cd = {1, 0.4, 0};',
        prod: 'Nearly every Houdini effect hides a wrangle somewhere: debris scattered on a wall, a crowd jittered so no two people match.',
      },
      {
        title: 'A syntax close to C',
        lead: 'Braces, semicolons, typed variables. If you have written C or GLSL, you will feel at home.',
        rules: [
          { code: 'float s = 2.0;', ok: true, note: 'type, name, semicolon' },
          { code: 'float s = 2.0', ok: false, note: 'missing ;' },
          { code: 's = 2.0;', ok: false, note: 's was never declared' },
        ],
      },
    ],
    fr: [
      {
        title: 'VEX, le langage de Houdini',
        lead: "Il est intégré à Houdini et agit directement sur la géométrie : positions, couleurs, normales, n'importe quel attribut.",
        code: '// tourne sur chaque point : tous deviennent orange\n@Cd = {1, 0.4, 0};',
        prod: "Presque chaque effet Houdini cache un wrangle quelque part : des débris éparpillés sur un mur, une foule où personne ne bouge pareil.",
      },
      {
        title: 'Une syntaxe proche du C',
        lead: 'Accolades, points-virgules, variables typées. Si tu as déjà écrit du C ou du GLSL, tu es chez toi.',
        rules: [
          { code: 'float s = 2.0;', ok: true, note: 'type, nom, point-virgule' },
          { code: 'float s = 2.0', ok: false, note: 'il manque le ;' },
          { code: 's = 2.0;', ok: false, note: "s n'a jamais été déclaré" },
        ],
      },
    ],
  },

  'learn-intro-2': {
    en: [
      {
        title: 'The wrangle is the loop',
        lead: 'Your code runs once per point. You never write the loop yourself.',
        rules: [
          { code: '@ptnum', note: 'the current point, 0 to @numpt - 1' },
          { code: '@numpt', note: 'how many points there are' },
        ],
      },
      {
        title: 'Run Over picks what you loop over',
        lead: 'Points by default. Detail is the special case: it runs once for the whole geometry.',
        rules: [
          { code: 'Points', note: 'once per point (default)' },
          { code: 'Primitives', note: 'once per face' },
          { code: 'Vertices', note: 'once per face corner' },
          { code: 'Detail', note: 'once, for one global value' },
        ],
      },
      {
        title: 'A new attribute lands where you loop',
        lead: 'The same line creates a point attribute in Points mode and a primitive attribute in Primitives mode.',
        rules: [
          { code: 'f@mask = 1;', note: 'Points → on each point' },
          { code: 'f@mask = 1;', note: 'Primitives → on each face' },
        ],
      },
    ],
    fr: [
      {
        title: 'Le wrangle est la boucle',
        lead: "Ton code tourne une fois par point. Tu n'écris jamais la boucle toi-même.",
        rules: [
          { code: '@ptnum', note: 'le point courant, de 0 à @numpt - 1' },
          { code: '@numpt', note: 'le nombre de points' },
        ],
      },
      {
        title: 'Run Over choisit sur quoi boucler',
        lead: 'Points par défaut. Detail est le cas à part : il tourne une seule fois pour toute la géométrie.',
        rules: [
          { code: 'Points', note: 'une fois par point (défaut)' },
          { code: 'Primitives', note: 'une fois par face' },
          { code: 'Vertices', note: 'une fois par coin de face' },
          { code: 'Detail', note: 'une fois, pour une valeur globale' },
        ],
      },
      {
        title: 'Un nouvel attribut va là où tu boucles',
        lead: 'La même ligne crée un attribut de point en mode Points, et un attribut de primitive en mode Primitives.',
        rules: [
          { code: 'f@mask = 1;', note: 'Points → sur chaque point' },
          { code: 'f@mask = 1;', note: 'Primitives → sur chaque face' },
        ],
      },
    ],
  },

  // ─── Variables ────────────────────────────────────────────────────────────
  'learn-var-1': {
    en: [
      {
        title: 'Every variable has a type',
        lead: 'The type comes before the name. Three types cover plain values.',
        rules: [
          { code: 'int count = 10;', ok: true, note: 'whole number' },
          { code: 'float scale = 2.5;', ok: true, note: 'decimal' },
          { code: 'string name = "pt";', ok: true, note: 'text' },
        ],
      },
      {
        title: 'An int drops the decimals',
        lead: 'Put a decimal into an int and it is cut off. Houdini warns you, then does it anyway.',
        rules: [
          { code: 'int n = 0.9;', ok: false, note: 'n is 0, not 0.9' },
          { code: 'float n = 0.9;', ok: true, note: 'keeps 0.9' },
        ],
        prod: 'Most "why is my attribute wrong?" bugs start with the type. Pick it first.',
      },
    ],
    fr: [
      {
        title: 'Chaque variable a un type',
        lead: 'Le type vient avant le nom. Trois types suffisent pour les valeurs simples.',
        rules: [
          { code: 'int count = 10;', ok: true, note: 'nombre entier' },
          { code: 'float scale = 2.5;', ok: true, note: 'nombre décimal' },
          { code: 'string name = "pt";', ok: true, note: 'texte' },
        ],
      },
      {
        title: 'Un int perd les décimales',
        lead: 'Mets un décimal dans un int et il est tronqué. Houdini te prévient, puis le fait quand même.',
        rules: [
          { code: 'int n = 0.9;', ok: false, note: 'n vaut 0, pas 0.9' },
          { code: 'float n = 0.9;', ok: true, note: 'garde 0.9' },
        ],
        prod: "La plupart des bugs « pourquoi mon attribut est faux ? » viennent du type. Choisis-le d'abord.",
      },
    ],
  },

  // ─── Vectors ──────────────────────────────────────────────────────────────
  'learn-var-2': {
    en: [
      {
        title: 'A vector is three floats',
        lead: 'Positions, colours, directions, normals: in 3D nearly everything is a vector.',
        rules: [
          { code: 'vector p = {1, 2, 3};', ok: true, note: 'x, y, z' },
          { code: 'float h = p.y;', ok: true, note: 'h is 2' },
        ],
      },
      {
        title: 'Colours are vectors too',
        lead: 'In @Cd, x is red, y is green and z is blue, from 0 to 1.',
        rules: [
          { code: '@Cd = {1, 0, 0};', ok: true, note: 'red' },
          { code: '@Cd.y = 1;', ok: true, note: 'turns up green only' },
        ],
      },
      {
        title: 'One number fills all three',
        lead: 'Assign a single number to a vector and it is copied into x, y and z.',
        rules: [
          { code: 'vector v = 1;', ok: true, note: '{1, 1, 1}' },
          { code: '@Cd = 0.5;', ok: true, note: 'mid grey' },
        ],
      },
    ],
    fr: [
      {
        title: 'Un vector, ce sont trois floats',
        lead: 'Positions, couleurs, directions, normales : en 3D, presque tout est un vector.',
        rules: [
          { code: 'vector p = {1, 2, 3};', ok: true, note: 'x, y, z' },
          { code: 'float h = p.y;', ok: true, note: 'h vaut 2' },
        ],
      },
      {
        title: 'Les couleurs aussi',
        lead: 'Dans @Cd, x est le rouge, y le vert et z le bleu, de 0 à 1.',
        rules: [
          { code: '@Cd = {1, 0, 0};', ok: true, note: 'rouge' },
          { code: '@Cd.y = 1;', ok: true, note: 'monte le vert seul' },
        ],
      },
      {
        title: 'Un seul nombre remplit les trois',
        lead: 'Donne un seul nombre à un vector : il est copié dans x, y et z.',
        rules: [
          { code: 'vector v = 1;', ok: true, note: '{1, 1, 1}' },
          { code: '@Cd = 0.5;', ok: true, note: 'gris moyen' },
        ],
      },
    ],
  },

  'learn-vec-set': {
    en: [
      {
        title: 'Constants in braces, variables in set()',
        lead: 'Braces only take numbers typed out by hand. As soon as a variable is involved, use set().',
        rules: [
          { code: 'vector c = {1, 0, 0};', ok: true, note: 'constants' },
          { code: 'vector c = {-1, 0, 0};', ok: true, note: 'negatives too' },
          { code: 'vector c = {t, 0, 0};', ok: false, note: 'syntax error: t is a variable' },
          { code: 'vector c = set(t, 0, 0);', ok: true, note: 'takes anything' },
        ],
        prod: 'The first error almost everyone hits in a wrangle. The fix is always the same: set().',
      },
    ],
    fr: [
      {
        title: 'Constantes entre accolades, variables dans set()',
        lead: "Les accolades n'acceptent que des nombres écrits en dur. Dès qu'une variable s'en mêle, passe par set().",
        rules: [
          { code: 'vector c = {1, 0, 0};', ok: true, note: 'constantes' },
          { code: 'vector c = {-1, 0, 0};', ok: true, note: 'négatifs compris' },
          { code: 'vector c = {t, 0, 0};', ok: false, note: 'erreur de syntaxe : t est une variable' },
          { code: 'vector c = set(t, 0, 0);', ok: true, note: 'accepte tout' },
        ],
        prod: 'La première erreur de presque tout le monde dans un wrangle. Le remède est toujours le même : set().',
      },
    ],
  },

  // ─── Attributes ───────────────────────────────────────────────────────────
  'learn-attr-1': {
    en: [
      {
        title: '@ reads and writes an attribute',
        lead: 'An attribute is a value stored on the geometry. Every point has its own.',
        rules: [
          { code: 'vector p = @P;', ok: true, note: 'reads the position' },
          { code: '@Cd = {1, 0, 0};', ok: true, note: 'writes the colour' },
          { code: '@P.y += 0.5;', ok: true, note: 'lifts the point' },
        ],
      },
      {
        title: 'Attributes stay, variables vanish',
        lead: 'Anything with an @ is saved on the geometry. A variable without one is gone when the wrangle ends.',
        rules: [
          { code: 'f@speed = 2.5;', ok: true, note: 'stays on the geometry' },
          { code: 'float speed = 2.5;', note: 'gone after this node' },
        ],
      },
      {
        title: 'The prefix sets the type',
        lead: 'A bare @name is a float. For any other type, write the prefix. Built-ins like @P and @Cd already know theirs.',
        rules: [
          { code: 'v@col = {1, 0, 0};', ok: true, note: 'vector' },
          { code: 'i@id = 3;', ok: true, note: 'int' },
          { code: '@col = {1, 0, 0};', ok: false, note: 'a float: keeps only the 1' },
        ],
        prod: 'Attributes are how departments hand work over: layout writes @pscale on trees, FX reads it to size the debris.',
      },
    ],
    fr: [
      {
        title: '@ lit et écrit un attribut',
        lead: 'Un attribut est une valeur rangée sur la géométrie. Chaque point a la sienne.',
        rules: [
          { code: 'vector p = @P;', ok: true, note: 'lit la position' },
          { code: '@Cd = {1, 0, 0};', ok: true, note: 'écrit la couleur' },
          { code: '@P.y += 0.5;', ok: true, note: 'remonte le point' },
        ],
      },
      {
        title: 'Les attributs restent, les variables disparaissent',
        lead: "Tout ce qui porte un @ est enregistré sur la géométrie. Une variable sans @ disparaît à la fin du wrangle.",
        rules: [
          { code: 'f@speed = 2.5;', ok: true, note: 'reste sur la géométrie' },
          { code: 'float speed = 2.5;', note: 'disparaît après ce nœud' },
        ],
      },
      {
        title: 'Le préfixe donne le type',
        lead: "Un @nom sans préfixe est un float. Pour tout autre type, écris le préfixe. @P ou @Cd connaissent déjà le leur.",
        rules: [
          { code: 'v@col = {1, 0, 0};', ok: true, note: 'vector' },
          { code: 'i@id = 3;', ok: true, note: 'int' },
          { code: '@col = {1, 0, 0};', ok: false, note: 'un float : ne garde que le 1' },
        ],
        prod: "Les attributs, c'est ce que les départements se passent : le layout écrit @pscale sur les arbres, la FX le lit pour dimensionner les débris.",
      },
    ],
  },

  'learn-attr-2': {
    en: [
      {
        title: 'The ones already there',
        lead: 'Houdini gives you these for free. You will use @P and @Cd in almost every wrangle.',
        rules: [
          { code: '@P', note: 'position · vector' },
          { code: '@Cd', note: 'colour, 0 to 1 · vector' },
          { code: '@N', note: 'normal · vector' },
          { code: '@ptnum', note: 'point number · int' },
          { code: '@numpt', note: 'point count · int' },
        ],
      },
      {
        title: '@N comes from a surface',
        lead: 'A mesh works out its normals from its faces. Loose points have none, unless a node upstream creates them.',
      },
    ],
    fr: [
      {
        title: 'Ceux qui existent déjà',
        lead: 'Houdini te les donne. Tu utiliseras @P et @Cd dans presque chaque wrangle.',
        rules: [
          { code: '@P', note: 'position · vector' },
          { code: '@Cd', note: 'couleur, de 0 à 1 · vector' },
          { code: '@N', note: 'normale · vector' },
          { code: '@ptnum', note: 'numéro du point · int' },
          { code: '@numpt', note: 'nombre de points · int' },
        ],
      },
      {
        title: '@N vient d\'une surface',
        lead: "Un maillage calcule ses normales à partir de ses faces. Des points isolés n'en ont pas, sauf si un nœud en amont les crée.",
      },
    ],
  },

  // ─── Parameters ───────────────────────────────────────────────────────────
  'learn-params-1': {
    en: [
      {
        title: 'chf() reads a parameter',
        lead: 'chf("name") returns the value of the node parameter called "name". If it does not exist yet, you get 0.',
        rules: [
          { code: 'float amp = 0.4;', note: 'hard-coded: edit the code to tweak' },
          { code: 'float amp = chf("amp");', ok: true, note: 'driven by a slider' },
        ],
      },
      {
        title: 'A button makes the slider',
        lead: 'Next to the editor, "Create spare parameters" adds a slider for every chf() in your code. chf() reads, the button creates.',
        visual: 'wrangle-params',
      },
      {
        title: 'Say the type',
        lead: 'ch() leaves the type vague. The docs recommend the typed forms.',
        rules: [
          { code: 'chf("amp")', ok: true, note: 'float' },
          { code: 'chi("count")', ok: true, note: 'int' },
          { code: 'chv("dir")', ok: true, note: 'vector' },
        ],
        prod: 'Wrap the wrangle in an HDA, promote the sliders, and a colleague can tune the effect without opening the code.',
      },
    ],
    fr: [
      {
        title: 'chf() lit un paramètre',
        lead: 'chf("nom") renvoie la valeur du paramètre « nom » du nœud. S\'il n\'existe pas encore, tu obtiens 0.',
        rules: [
          { code: 'float amp = 0.4;', note: 'en dur : il faut éditer le code' },
          { code: 'float amp = chf("amp");', ok: true, note: 'piloté par un slider' },
        ],
      },
      {
        title: 'Un bouton crée le slider',
        lead: "À côté de l'éditeur, « Create spare parameters » ajoute un slider pour chaque chf() de ton code. chf() lit, le bouton crée.",
        visual: 'wrangle-params',
      },
      {
        title: 'Annonce le type',
        lead: 'ch() laisse le type flou. La doc recommande les formes typées.',
        rules: [
          { code: 'chf("amp")', ok: true, note: 'float' },
          { code: 'chi("count")', ok: true, note: 'int' },
          { code: 'chv("dir")', ok: true, note: 'vector' },
        ],
        prod: "Mets le wrangle dans un HDA, remonte les sliders, et un collègue règle l'effet sans jamais ouvrir le code.",
      },
    ],
  },

  // ─── Modulo ───────────────────────────────────────────────────────────────
  'learn-mod-op': {
    en: [
      {
        title: 'The remainder of a division',
        lead: '`%` gives what is left after dividing in whole times. 3 fits into 7 twice (6), so 1 is left.',
        rules: [
          { code: '7 % 3', note: '1: 3 × 2 = 6, 1 left' },
          { code: '9 % 3', note: '0: the division is exact' },
          { code: '2 % 3', note: '2: 3 does not fit, all of it is left' },
          { code: '5.5 % 2.0', note: '1.5: works on decimals too' },
        ],
      },
      {
        title: 'It goes round in a loop',
        lead: 'As the number climbs, the remainder starts again at 0 every few steps. That is what makes things repeat.',
        code: '// @ptnum:      0 1 2 3 4 5 6\n// @ptnum % 3:  0 1 2 0 1 2 0\nint group = @ptnum % 3;',
      },
      {
        title: 'Even or odd',
        lead: '`% 2` is 0 on even numbers and 1 on odd ones: one point in two.',
        code: '// red on odd points, black on even ones\n@Cd = set(@ptnum % 2, 0, 0);',
        prod: 'Stripes, checkerboards, keeping one point in ten: they all start with a `%`.',
      },
    ],
    fr: [
      {
        title: "Le reste d'une division",
        lead: "`%` donne ce qui reste après une division en nombre entier de fois. 3 rentre deux fois dans 7 (6), il reste donc 1.",
        rules: [
          { code: '7 % 3', note: '1 : 3 × 2 = 6, il reste 1' },
          { code: '9 % 3', note: '0 : la division tombe juste' },
          { code: '2 % 3', note: '2 : 3 ne rentre pas, tout reste' },
          { code: '5.5 % 2.0', note: '1.5 : marche aussi avec les décimaux' },
        ],
      },
      {
        title: 'Ça tourne en boucle',
        lead: 'Quand le nombre monte, le reste repart à 0 à intervalles réguliers. C\'est ce qui fait que les choses se répètent.',
        code: '// @ptnum :      0 1 2 3 4 5 6\n// @ptnum % 3 :  0 1 2 0 1 2 0\nint group = @ptnum % 3;',
      },
      {
        title: 'Pair ou impair',
        lead: '`% 2` vaut 0 sur les nombres pairs et 1 sur les impairs : un point sur deux.',
        code: '// rouge sur les points impairs, noir sur les pairs\n@Cd = set(@ptnum % 2, 0, 0);',
        prod: 'Des rayures, un damier, ne garder qu\'un point sur dix : tout ça commence par un `%`.',
      },
    ],
  },
}

Object.assign(LEARN_STEPS, MORE_STEPS)

/** Replace each card that has steps with one card per step. */
export function expandLearnCards(cards: LearnCard[] | undefined, lang: 'en' | 'fr'): LearnCard[] | undefined {
  if (!cards) return cards
  return cards.flatMap(card => {
    const steps = LEARN_STEPS[card.id]?.[lang]
    if (!steps) return [card]
    return steps.map((s, i): LearnCard => ({
      kind: 'learn',
      id: `${card.id}-s${i + 1}`,
      title: s.title,
      body: '',
      lead: s.lead,
      codeExample: s.code,
      rules: s.rules,
      visual: s.visual,
      inProduction: s.prod,
    }))
  })
}
