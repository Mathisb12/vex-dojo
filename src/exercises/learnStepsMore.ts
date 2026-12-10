import type { LearnStep } from './learnSteps'

/**
 * Step courses for chapters 2 onwards (see learnSteps.ts for the format).
 * Every line of code and every value in a note was checked in Houdini 22
 * (hython, attribwrangle); the run is in steps_check3.py next to the tests.
 */
export const MORE_STEPS: Record<string, { en: LearnStep[]; fr: LearnStep[] }> = {
  // ─── Floats ───────────────────────────────────────────────────────────────
  'learn-float-1': {
    en: [
      {
        title: 'A float has a decimal point',
        lead: 'Heights, brightness, sizes, time: in 3D almost every number is a float.',
        rules: [
          { code: 'float s = 2.5;', ok: true, note: '2.5' },
          { code: 'float h = .5;', ok: true, note: '0.5: the 0 is optional' },
          { code: 'float n = 2;', ok: true, note: 'the int 2 becomes 2.0' },
        ],
      },
      {
        title: 'Each component is a float',
        lead: 'A position or a colour is three floats. `.x`, `.y` and `.z` read one of them.',
        rules: [
          { code: 'float h = @P.y;', note: 'the height of the point' },
          { code: 'float r = @Cd.x;', note: 'the amount of red' },
        ],
      },
      {
        title: 'Change just one',
        lead: 'Write to a component and the other two stay as they are.',
        rules: [
          { code: '@P.y = 0.5;', note: 'every point at height 0.5: flat' },
          { code: '@P.y += 0.25;', note: 'every point up by 0.25' },
          { code: '@P.y *= 0.5;', note: 'half as tall' },
        ],
      },
      {
        title: 'Divide with a float',
        lead: 'Two ints divide into a whole number, even when you store the result in a float.',
        rules: [
          { code: 'float half = 1 / 2;', ok: false, note: '0' },
          { code: 'float half = 1.0 / 2;', ok: true, note: '0.5' },
        ],
        prod: 'Scale a building’s height, dim a light, slow down time: each is one float multiplied by another.',
      },
    ],
    fr: [
      {
        title: 'Un float a un point décimal',
        lead: 'Hauteurs, luminosité, tailles, temps : en 3D, presque chaque nombre est un float.',
        rules: [
          { code: 'float s = 2.5;', ok: true, note: '2.5' },
          { code: 'float h = .5;', ok: true, note: '0.5 : le 0 est facultatif' },
          { code: 'float n = 2;', ok: true, note: "l'int 2 devient 2.0" },
        ],
      },
      {
        title: 'Chaque composante est un float',
        lead: 'Une position ou une couleur, ce sont trois floats. `.x`, `.y` et `.z` en lisent un.',
        rules: [
          { code: 'float h = @P.y;', note: 'la hauteur du point' },
          { code: 'float r = @Cd.x;', note: 'la quantité de rouge' },
        ],
      },
      {
        title: "N'en changer qu'une",
        lead: 'Écris dans une composante, les deux autres ne bougent pas.',
        rules: [
          { code: '@P.y = 0.5;', note: 'tous les points à la hauteur 0.5 : à plat' },
          { code: '@P.y += 0.25;', note: 'tous les points montent de 0.25' },
          { code: '@P.y *= 0.5;', note: 'deux fois moins haut' },
        ],
      },
      {
        title: 'Diviser avec un float',
        lead: 'Deux int donnent une division entière, même si tu ranges le résultat dans un float.',
        rules: [
          { code: 'float half = 1 / 2;', ok: false, note: '0' },
          { code: 'float half = 1.0 / 2;', ok: true, note: '0.5' },
        ],
        prod: "Régler la hauteur d'un bâtiment, baisser une lumière, ralentir le temps : à chaque fois, un float multiplié par un autre.",
      },
    ],
  },

  // ─── Arithmetic ───────────────────────────────────────────────────────────
  'learn-arith-1': {
    en: [
      {
        title: 'Four operators',
        lead: '`+ - * /` work like a calculator. One trap: two whole numbers divide into a whole number.',
        rules: [
          { code: '7.0 / 2', ok: true, note: '3.5' },
          { code: '7 / 2', ok: false, note: '3, not 3.5: two ints drop the decimals' },
          { code: '1 / 2', ok: false, note: '0' },
        ],
      },
      {
        title: 'A float hits all three',
        lead: 'Between a vector and a float, the operation applies to x, y and z alike.',
        rules: [
          { code: '{1, 2, 3} * 2.0', note: '{2, 4, 6}' },
          { code: '{1, 2, 3} + 1.0', note: '{2, 3, 4}' },
        ],
      },
      {
        title: 'Two vectors: piece by piece',
        lead: 'Between two vectors, x goes with x, y with y, z with z.',
        rules: [
          { code: '{1, 2, 3} + {0, 1, 0}', note: '{1, 3, 3}' },
          { code: '{1, 2, 3} * {1, 0, 2}', note: '{1, 0, 6}' },
        ],
      },
      {
        title: 'The shorthand: += and *=',
        lead: '`x *= 3` means `x = x * 3`. Same for `+=`, `-=` and `/=`.',
        code: 'float x = 2;\nx *= 3;        // x is 6\n@P.y += 0.5;   // every point goes up by 0.5',
        prod: '`@P.y += …` is the line you will type most: it moves points from where they already are instead of overwriting their position.',
      },
    ],
    fr: [
      {
        title: 'Quatre opérateurs',
        lead: "`+ - * /` marchent comme sur une calculatrice. Un piège : deux nombres entiers donnent une division entière.",
        rules: [
          { code: '7.0 / 2', ok: true, note: '3.5' },
          { code: '7 / 2', ok: false, note: '3, pas 3.5 : deux int perdent les décimales' },
          { code: '1 / 2', ok: false, note: '0' },
        ],
      },
      {
        title: 'Un float touche les trois',
        lead: "Entre un vector et un float, l'opération s'applique à x, y et z pareil.",
        rules: [
          { code: '{1, 2, 3} * 2.0', note: '{2, 4, 6}' },
          { code: '{1, 2, 3} + 1.0', note: '{2, 3, 4}' },
        ],
      },
      {
        title: 'Deux vectors : morceau par morceau',
        lead: 'Entre deux vectors, x va avec x, y avec y, z avec z.',
        rules: [
          { code: '{1, 2, 3} + {0, 1, 0}', note: '{1, 3, 3}' },
          { code: '{1, 2, 3} * {1, 0, 2}', note: '{1, 0, 6}' },
        ],
      },
      {
        title: 'Les raccourcis : += et *=',
        lead: '`x *= 3` veut dire `x = x * 3`. Pareil pour `+=`, `-=` et `/=`.',
        code: 'float x = 2;\nx *= 3;        // x vaut 6\n@P.y += 0.5;   // chaque point monte de 0.5',
        prod: "`@P.y += …` est la ligne que tu taperas le plus : elle déplace les points depuis là où ils sont, au lieu d'écraser leur position.",
      },
    ],
  },

  // ─── fit() ────────────────────────────────────────────────────────────────
  'learn-fit-1': {
    en: [
      {
        title: 'From one range to another',
        lead: '`fit(x, omin, omax, nmin, nmax)` takes x in the old range and gives the matching value in the new one.',
        rules: [
          { code: 'fit(0.0, -1, 1, 0, 1)', note: '0.5: the middle stays the middle' },
          { code: 'fit(0.5, 0, 1, 10, 20)', note: '15' },
          { code: 'fit(0.75, 0, 1, 1, 0)', note: '0.25: a reversed range flips it' },
        ],
      },
      {
        title: 'Height into colour',
        lead: 'A position goes from -1 to 1, a colour from 0 to 1. fit() is the bridge.',
        code: 'float t = fit(@P.y, -1, 1, 0, 1);\n@Cd = set(t, 0, 0);   // black at the bottom, red at the top',
      },
      {
        title: 'fit() stops at the edges',
        lead: 'Past the old range, the result stays at the edge of the new one. `efit()` is the version that keeps going.',
        rules: [
          { code: 'fit(2.0, -1, 1, 0, 1)', note: '1, not 1.5' },
          { code: 'fit(-3.0, -1, 1, 0, 1)', note: '0' },
          { code: 'efit(2.0, -1, 1, 0, 1)', note: '1.5: efit does not stop' },
        ],
      },
      {
        title: 'fit01 and fit10',
        lead: 'When the input is already 0 to 1, like noise() or rand(), skip the first range.',
        rules: [
          { code: 'fit01(0.5, 0.2, 0.9)', note: '0.55: same as fit(x, 0, 1, 0.2, 0.9)' },
          { code: 'fit10(0.25, 0, 10)', note: '7.5: the input is flipped first' },
          { code: 'fit01(1.5, 0, 10)', note: '10: stops at the edge too' },
        ],
        prod: '`fit()` is the glue between anything and anything else. Noise comes out 0 to 1, a scale wants 0.5 to 3: one fit() connects them.',
      },
    ],
    fr: [
      {
        title: "D'une plage à une autre",
        lead: "`fit(x, omin, omax, nmin, nmax)` prend x dans l'ancienne plage et donne la valeur correspondante dans la nouvelle.",
        rules: [
          { code: 'fit(0.0, -1, 1, 0, 1)', note: '0.5 : le milieu reste le milieu' },
          { code: 'fit(0.5, 0, 1, 10, 20)', note: '15' },
          { code: 'fit(0.75, 0, 1, 1, 0)', note: "0.25 : une plage à l'envers inverse" },
        ],
      },
      {
        title: 'La hauteur en couleur',
        lead: 'Une position va de -1 à 1, une couleur de 0 à 1. fit() fait le pont.',
        code: 'float t = fit(@P.y, -1, 1, 0, 1);\n@Cd = set(t, 0, 0);   // noir en bas, rouge en haut',
      },
      {
        title: "fit() s'arrête aux bords",
        lead: "Au-delà de l'ancienne plage, le résultat reste collé au bord de la nouvelle. `efit()` est la version qui continue.",
        rules: [
          { code: 'fit(2.0, -1, 1, 0, 1)', note: '1, pas 1.5' },
          { code: 'fit(-3.0, -1, 1, 0, 1)', note: '0' },
          { code: 'efit(2.0, -1, 1, 0, 1)', note: "1.5 : efit ne s'arrête pas" },
        ],
      },
      {
        title: 'fit01 et fit10',
        lead: "Quand l'entrée est déjà entre 0 et 1, comme noise() ou rand(), on saute la première plage.",
        rules: [
          { code: 'fit01(0.5, 0.2, 0.9)', note: '0.55 : pareil que fit(x, 0, 1, 0.2, 0.9)' },
          { code: 'fit10(0.25, 0, 10)', note: "7.5 : l'entrée est d'abord inversée" },
          { code: 'fit01(1.5, 0, 10)', note: "10 : s'arrête au bord aussi" },
        ],
        prod: "`fit()` est la colle entre tout et n'importe quoi. Le bruit sort entre 0 et 1, une échelle veut 0.5 à 3 : un seul fit() les relie.",
      },
    ],
  },

  // ─── length() / distance() ────────────────────────────────────────────────
  'learn-vec-1': {
    en: [
      {
        title: 'length(@P): how far from the centre',
        lead: 'Every point has a position, `@P`. `length(@P)` answers one question: how far is this point from the centre `{0, 0, 0}`? It returns one float, never negative.',
        rules: [
          { code: 'length({3, 0, 0})', note: '3: three units along X' },
          { code: 'length({0, -2, 0})', note: '2: below the centre is still 2 away' },
          { code: 'length({0, 0, 0})', note: '0: the centre itself' },
        ],
      },
      {
        title: 'Diagonally: the straight line',
        lead: 'Off the axes, the distance is the straight line, shorter than going across then up. Houdini does the maths for you.',
        visual: 'distance',
        rules: [
          { code: 'length({3, 4, 0})', note: '5, not 7' },
          { code: 'length({1, 1, 1})', note: '1.73' },
        ],
      },
      {
        title: 'See it on the grid',
        lead: 'Store the distance in a variable, then use it as a grey: black at the centre, brighter farther out. `d` is just a name you choose; the function is `length()`.',
        code: 'float d = length(@P);\n@Cd = set(d, d, d);',
      },
      {
        title: 'distance(): from any point',
        lead: '`length(@P)` always measures from the centre. To measure from somewhere else, give `distance()` the two points.',
        rules: [
          { code: 'distance({1, 0, 0}, {4, 0, 0})', note: '3' },
          { code: 'distance(@P, {0.5, 0, 0.5})', note: 'how far this point is from {0.5, 0, 0.5}' },
          { code: 'distance({0, 0, 0}, @P)', note: 'the same as length(@P)' },
        ],
      },
      {
        title: 'Turn it into an effect',
        lead: '`fit()` turns the distance into a brightness: 1 on the spot, fading to 0 one unit away, and 0 beyond.',
        code: 'float d = distance(@P, {0.5, 0, 0.5});\n@Cd = fit(d, 0, 1, 1, 0);',
        prod: 'Every falloff starts like this: a shockwave fading from its source, a magnet grabbing only nearby points, a glow around a spot.',
      },
    ],
    fr: [
      {
        title: 'length(@P) : à quelle distance du centre',
        lead: 'Chaque point a une position, `@P`. `length(@P)` répond à une seule question : à quelle distance du centre `{0, 0, 0}` est ce point ? Elle renvoie un float, jamais négatif.',
        rules: [
          { code: 'length({3, 0, 0})', note: '3 : trois unités sur X' },
          { code: 'length({0, -2, 0})', note: '2 : sous le centre, on est quand même à 2' },
          { code: 'length({0, 0, 0})', note: '0 : le centre lui-même' },
        ],
      },
      {
        title: 'En diagonale : la ligne droite',
        lead: 'Hors des axes, la distance est la ligne droite, plus courte que d’aller sur le côté puis vers le haut. Houdini fait le calcul pour toi.',
        visual: 'distance',
        rules: [
          { code: 'length({3, 4, 0})', note: '5, pas 7' },
          { code: 'length({1, 1, 1})', note: '1.73' },
        ],
      },
      {
        title: 'Le voir sur la grille',
        lead: 'Range la distance dans une variable, puis sers-t’en comme gris : noir au centre, plus clair en s’éloignant. `d` n’est qu’un nom que tu choisis ; la fonction, c’est `length()`.',
        code: 'float d = length(@P);\n@Cd = set(d, d, d);',
      },
      {
        title: 'distance() : depuis n’importe quel point',
        lead: '`length(@P)` mesure toujours depuis le centre. Pour mesurer depuis ailleurs, donne les deux points à `distance()`.',
        rules: [
          { code: 'distance({1, 0, 0}, {4, 0, 0})', note: '3' },
          { code: 'distance(@P, {0.5, 0, 0.5})', note: 'la distance entre ce point et {0.5, 0, 0.5}' },
          { code: 'distance({0, 0, 0}, @P)', note: 'la même chose que length(@P)' },
        ],
      },
      {
        title: 'En faire un effet',
        lead: '`fit()` transforme la distance en luminosité : 1 sur la tache, un fondu jusqu’à 0 à une unité, et 0 au-delà.',
        code: 'float d = distance(@P, {0.5, 0, 0.5});\n@Cd = fit(d, 0, 1, 1, 0);',
        prod: 'Toute atténuation commence comme ça : une onde de choc qui faiblit loin de sa source, un aimant qui n’attrape que les points proches, une lueur autour d’un point.',
      },
    ],
  },

  // ─── normalize() ──────────────────────────────────────────────────────────
  'learn-norm-1': {
    en: [
      {
        title: 'normalize(): length 1, same direction',
        lead: 'A vector says two things: which way it points, and how long it is. `normalize()` keeps the way and sets the length to exactly 1.',
        rules: [
          { code: 'normalize({0, 0, 9})', note: '{0, 0, 1}: still +Z, now 1 long' },
          { code: 'normalize({3, 4, 0})', note: '{0.6, 0.8, 0}' },
          { code: 'length(normalize({10, 0, 0}))', note: '1, always' },
        ],
      },
      {
        title: 'normalize(@P): the way out',
        lead: '`@P` goes from the centre to the point, so `normalize(@P)` is the direction straight away from the centre, 1 unit long. The centre itself has no direction.',
        rules: [
          { code: 'normalize({0, 0, 0})', note: '{0, 0, 0}: no direction to keep' },
        ],
      },
      {
        title: 'Move every point by the same amount',
        lead: 'Multiply that direction by a distance, and every point moves exactly that much.',
        rules: [
          { code: '@P += @P * 0.2;', ok: false, note: 'far points move more: it scales' },
          { code: '@P += normalize(@P) * 0.2;', ok: true, note: 'every point moves 0.2' },
        ],
        prod: 'Debris pushed outwards at an even speed, a shell grown around a shape: a direction of length 1, times a distance.',
      },
    ],
    fr: [
      {
        title: 'normalize() : longueur 1, même direction',
        lead: 'Un vector dit deux choses : dans quelle direction il pointe, et quelle longueur il a. `normalize()` garde la direction et met la longueur à exactement 1.',
        rules: [
          { code: 'normalize({0, 0, 9})', note: '{0, 0, 1} : toujours vers +Z, maintenant long de 1' },
          { code: 'normalize({3, 4, 0})', note: '{0.6, 0.8, 0}' },
          { code: 'length(normalize({10, 0, 0}))', note: '1, toujours' },
        ],
      },
      {
        title: 'normalize(@P) : la direction vers l’extérieur',
        lead: '`@P` va du centre jusqu’au point, donc `normalize(@P)` est la direction qui s’éloigne tout droit du centre, longue de 1. Le centre lui-même n’a pas de direction.',
        rules: [
          { code: 'normalize({0, 0, 0})', note: '{0, 0, 0} : aucune direction à garder' },
        ],
      },
      {
        title: 'Déplacer chaque point d’autant',
        lead: 'Multiplie cette direction par une distance, et chaque point bouge exactement d’autant.',
        rules: [
          { code: '@P += @P * 0.2;', ok: false, note: 'les points lointains bougent plus : ça agrandit' },
          { code: '@P += normalize(@P) * 0.2;', ok: true, note: 'chaque point bouge de 0.2' },
        ],
        prod: 'Des débris projetés vers l’extérieur à vitesse égale, une coque qui grossit autour d’une forme : une direction de longueur 1, multipliée par une distance.',
      },
    ],
  },

  // ─── clamp() / lerp() ─────────────────────────────────────────────────────
  'learn-clamp-lerp-1': {
    en: [
      {
        title: 'clamp(): stay inside',
        lead: '`clamp(x, min, max)` pulls anything outside the range back to its nearest edge.',
        rules: [
          { code: 'clamp(1.7, 0, 1)', note: '1' },
          { code: 'clamp(-0.2, 0, 1)', note: '0' },
          { code: 'clamp(0.4, 0, 1)', note: '0.4: already inside, untouched' },
        ],
      },
      {
        title: 'lerp(): blend two values',
        lead: '`lerp(a, b, t)`: t = 0 gives a, t = 1 gives b, anything between is a mix.',
        rules: [
          { code: 'lerp(10.0, 20.0, 0)', note: '10' },
          { code: 'lerp(10.0, 20.0, 0.5)', note: '15' },
          { code: 'lerp({0,0,0}, {10,10,10}, 0.25)', note: '{2.5, 2.5, 2.5}: vectors too' },
        ],
      },
      {
        title: 'lerp() does not stop at b',
        lead: 'Unlike fit(), a t past 1 overshoots. Clamp t first if that matters.',
        rules: [
          { code: 'lerp(0.0, 10.0, 1.5)', note: '15: past b' },
          { code: 'lerp(0.0, 10.0, clamp(1.5, 0, 1))', note: '10' },
        ],
      },
      {
        title: 'Blend two colours',
        lead: 'Feed lerp() a 0-to-1 value and two colours: you get a gradient.',
        code: 'float t = fit(@P.y, -1, 1, 0, 1);\n@Cd = lerp({0, 0, 1}, {1, 0.5, 0}, t);   // blue at the bottom, orange at the top',
        prod: '`clamp()` is a safety rail: one noise spike can no longer launch a point into orbit. `lerp()` is every transition: a dissolve, a morph, a wipe.',
      },
    ],
    fr: [
      {
        title: "clamp() : rester à l'intérieur",
        lead: '`clamp(x, min, max)` ramène tout ce qui sort de la plage au bord le plus proche.',
        rules: [
          { code: 'clamp(1.7, 0, 1)', note: '1' },
          { code: 'clamp(-0.2, 0, 1)', note: '0' },
          { code: 'clamp(0.4, 0, 1)', note: '0.4 : déjà dedans, rien ne change' },
        ],
      },
      {
        title: 'lerp() : mélanger deux valeurs',
        lead: "`lerp(a, b, t)` : t = 0 donne a, t = 1 donne b, entre les deux c'est un mélange.",
        rules: [
          { code: 'lerp(10.0, 20.0, 0)', note: '10' },
          { code: 'lerp(10.0, 20.0, 0.5)', note: '15' },
          { code: 'lerp({0,0,0}, {10,10,10}, 0.25)', note: '{2.5, 2.5, 2.5} : les vectors aussi' },
        ],
      },
      {
        title: "lerp() ne s'arrête pas à b",
        lead: "Contrairement à fit(), un t au-delà de 1 dépasse. Passe t dans clamp() d'abord si ça compte.",
        rules: [
          { code: 'lerp(0.0, 10.0, 1.5)', note: '15 : au-delà de b' },
          { code: 'lerp(0.0, 10.0, clamp(1.5, 0, 1))', note: '10' },
        ],
      },
      {
        title: 'Mélanger deux couleurs',
        lead: 'Donne à lerp() une valeur de 0 à 1 et deux couleurs : tu obtiens un dégradé.',
        code: 'float t = fit(@P.y, -1, 1, 0, 1);\n@Cd = lerp({0, 0, 1}, {1, 0.5, 0}, t);   // bleu en bas, orange en haut',
        prod: "`clamp()` est un garde-fou : un pic de bruit ne peut plus envoyer un point en orbite. `lerp()` est derrière chaque transition : un fondu, un morph, un balayage.",
      },
    ],
  },

  // ─── dot() / cross() ──────────────────────────────────────────────────────
  'learn-dot-cross-1': {
    en: [
      {
        title: 'dot(): are they aligned?',
        lead: 'For two directions of length 1: 1 means the same way, 0 perpendicular, -1 opposite.',
        rules: [
          { code: 'dot({1,0,0}, {1,0,0})', note: '1' },
          { code: 'dot({1,0,0}, {0,1,0})', note: '0' },
          { code: 'dot({1,0,0}, {-1,0,0})', note: '-1' },
        ],
      },
      {
        title: 'Everything in between',
        lead: 'The closer the directions, the closer to 1. Normalize first, or the lengths get multiplied in.',
        rules: [
          { code: 'dot({1,0,0}, normalize({1,1,0}))', ok: true, note: '0.707: 45° apart' },
          { code: 'dot({2,0,0}, {3,0,0})', ok: false, note: '6: not normalised, not a 1-to-1 scale' },
        ],
      },
      {
        title: 'Which way does it face?',
        lead: 'Compare each point’s outward direction with straight up.',
        code: '// 1 on top of the sphere, 0 at the equator, -1 underneath\nfloat up = dot(normalize(@P), {0, 1, 0});\n@Cd = set(fit(up, -1, 1, 0, 1), 0, 0);',
      },
      {
        title: 'cross(): the third direction',
        lead: '`cross(a, b)` gives a vector perpendicular to both. Order matters.',
        rules: [
          { code: 'cross({1,0,0}, {0,1,0})', note: '{0, 0, 1}' },
          { code: 'cross({0,1,0}, {1,0,0})', note: '{0, 0, -1}: swapped, it flips' },
          { code: 'cross({1,0,0}, {1,0,0})', note: '{0, 0, 0}: parallel, no answer' },
        ],
        prod: '`dot()` against a light direction is the base of every diffuse shader. `cross()` builds the sideways axis you need to spin things around.',
      },
    ],
    fr: [
      {
        title: 'dot() : sont-ils alignés ?',
        lead: 'Pour deux directions de longueur 1 : 1 veut dire même sens, 0 perpendiculaires, -1 opposées.',
        rules: [
          { code: 'dot({1,0,0}, {1,0,0})', note: '1' },
          { code: 'dot({1,0,0}, {0,1,0})', note: '0' },
          { code: 'dot({1,0,0}, {-1,0,0})', note: '-1' },
        ],
      },
      {
        title: 'Tout ce qu’il y a entre',
        lead: "Plus les directions sont proches, plus on approche de 1. Normalise d'abord, sinon les longueurs s'en mêlent.",
        rules: [
          { code: 'dot({1,0,0}, normalize({1,1,0}))', ok: true, note: "0.707 : 45° d'écart" },
          { code: 'dot({2,0,0}, {3,0,0})', ok: false, note: '6 : pas normalisés, plus sur une échelle de -1 à 1' },
        ],
      },
      {
        title: 'De quel côté il regarde ?',
        lead: "Compare la direction de chaque point vers l'extérieur avec le haut.",
        code: "// 1 en haut de la sphère, 0 à l'équateur, -1 en dessous\nfloat up = dot(normalize(@P), {0, 1, 0});\n@Cd = set(fit(up, -1, 1, 0, 1), 0, 0);",
      },
      {
        title: 'cross() : la troisième direction',
        lead: "`cross(a, b)` donne un vector perpendiculaire aux deux. L'ordre compte.",
        rules: [
          { code: 'cross({1,0,0}, {0,1,0})', note: '{0, 0, 1}' },
          { code: 'cross({0,1,0}, {1,0,0})', note: "{0, 0, -1} : inversés, ça s'inverse" },
          { code: 'cross({1,0,0}, {1,0,0})', note: '{0, 0, 0} : parallèles, pas de réponse' },
        ],
        prod: "`dot()` avec la direction d'une lumière est la base de tout shader diffus. `cross()` construit l'axe de côté dont tu as besoin pour faire tourner les choses.",
      },
    ],
  },

  // ─── if / else ────────────────────────────────────────────────────────────
  'learn-if-1': {
    en: [
      {
        title: 'if / else',
        lead: 'The condition goes in parentheses, the code to run in braces.',
        code: 'if (@P.y > 0) {\n    @Cd = {1, 1, 0};   // top: yellow\n} else {\n    @Cd = {0, 0, 1};   // bottom: blue\n}',
      },
      {
        title: 'Comparing',
        lead: '`<  >  <=  >=  ==  !=`. To compare, two equals signs.',
        rules: [
          { code: 'if (a == 1)', ok: true, note: 'is a equal to 1?' },
          { code: 'if (a = 1)', ok: false, note: 'sets a to 1: always true' },
          { code: 'if (a != 1)', ok: true, note: 'is a different from 1?' },
        ],
      },
      {
        title: 'And, or',
        lead: '`&&` needs both sides true, `||` needs at least one.',
        rules: [
          { code: '@P.y > 0 && @P.x > 0', note: 'top right only' },
          { code: '@P.y > 0 || @P.x > 0', note: 'top, or right, or both' },
        ],
      },
      {
        title: 'More than two cases: else if',
        lead: 'Checked in order; the first true branch runs and the rest are skipped.',
        code: 'if (@P.y > 0.3) {\n    @Cd = {1, 1, 0};   // top\n} else if (@P.y < -0.3) {\n    @Cd = {0, 0, 1};   // bottom\n} else {\n    @Cd = {1, 1, 1};   // middle\n}',
        prod: 'One wrangle, many rules: points under the waterline turn blue, chunks far from the impact stay still, every third building gets another roof.',
      },
    ],
    fr: [
      {
        title: 'if / else',
        lead: 'La condition va entre parenthèses, le code à exécuter entre accolades.',
        code: 'if (@P.y > 0) {\n    @Cd = {1, 1, 0};   // en haut : jaune\n} else {\n    @Cd = {0, 0, 1};   // en bas : bleu\n}',
      },
      {
        title: 'Comparer',
        lead: '`<  >  <=  >=  ==  !=`. Pour comparer, deux signes égal.',
        rules: [
          { code: 'if (a == 1)', ok: true, note: 'a est-il égal à 1 ?' },
          { code: 'if (a = 1)', ok: false, note: 'met a à 1 : toujours vrai' },
          { code: 'if (a != 1)', ok: true, note: 'a est-il différent de 1 ?' },
        ],
      },
      {
        title: 'Et, ou',
        lead: "`&&` veut les deux côtés vrais, `||` au moins un.",
        rules: [
          { code: '@P.y > 0 && @P.x > 0', note: 'seulement en haut à droite' },
          { code: '@P.y > 0 || @P.x > 0', note: 'en haut, ou à droite, ou les deux' },
        ],
      },
      {
        title: 'Plus de deux cas : else if',
        lead: 'Testé dans l’ordre : la première branche vraie s’exécute, les autres sont sautées.',
        code: 'if (@P.y > 0.3) {\n    @Cd = {1, 1, 0};   // en haut\n} else if (@P.y < -0.3) {\n    @Cd = {0, 0, 1};   // en bas\n} else {\n    @Cd = {1, 1, 1};   // au milieu\n}',
        prod: "Un seul wrangle, plein de règles : les points sous la ligne d'eau deviennent bleus, les morceaux loin de l'impact ne bougent pas, un immeuble sur trois reçoit un autre toit.",
      },
    ],
  },

  // ─── for ──────────────────────────────────────────────────────────────────
  'learn-loop-1': {
    en: [
      {
        title: 'for: repeat a set number of times',
        lead: 'The code in braces runs once per turn.',
        code: 'for (int i = 0; i < 5; i++) {\n    // runs with i = 0, 1, 2, 3, then 4\n}',
      },
      {
        title: 'Three parts',
        lead: 'Separated by semicolons inside the parentheses.',
        rules: [
          { code: 'int i = 0', note: 'start: runs once' },
          { code: 'i < 5', note: 'keep going while this is true' },
          { code: 'i++', note: 'after each turn: i goes up by 1' },
        ],
      },
      {
        title: 'Adding up',
        lead: 'A variable declared before the loop keeps its value from turn to turn.',
        code: 'float total = 0;\nfor (int i = 0; i < 5; i++) {\n    total += i;\n}\n// total = 0 + 1 + 2 + 3 + 4 = 10',
        prod: 'Loops reach what the wrangle is not running over: the points of a curve to measure it, a point’s neighbours to blur a value, octaves of noise stacked into one.',
      },
    ],
    fr: [
      {
        title: 'for : répéter un nombre de fois donné',
        lead: "Le code entre accolades s'exécute une fois par tour.",
        code: 'for (int i = 0; i < 5; i++) {\n    // tourne avec i = 0, 1, 2, 3, puis 4\n}',
      },
      {
        title: 'Trois parties',
        lead: 'Séparées par des points-virgules dans les parenthèses.',
        rules: [
          { code: 'int i = 0', note: 'départ : une seule fois' },
          { code: 'i < 5', note: 'continue tant que c’est vrai' },
          { code: 'i++', note: 'après chaque tour : i augmente de 1' },
        ],
      },
      {
        title: 'Additionner',
        lead: "Une variable déclarée avant la boucle garde sa valeur d'un tour à l'autre.",
        code: 'float total = 0;\nfor (int i = 0; i < 5; i++) {\n    total += i;\n}\n// total = 0 + 1 + 2 + 3 + 4 = 10',
        prod: "Les boucles atteignent ce que le wrangle ne parcourt pas : les points d'une courbe pour la mesurer, les voisins d'un point pour flouter une valeur, des octaves de bruit empilées.",
      },
    ],
  },

  // ─── sin() waves ──────────────────────────────────────────────────────────
  'learn-loop-2': {
    en: [
      {
        title: 'sin() goes up and down',
        lead: 'As its input grows, sin() swings between -1 and 1, forever.',
        rules: [
          { code: 'sin(0)', note: '0' },
          { code: 'sin(M_PI / 2)', note: '1: the top' },
          { code: 'sin(M_PI * 1.5)', note: '-1: the bottom' },
        ],
      },
      {
        title: 'Radians, not degrees',
        lead: 'A full turn is 2π (about 6.28), not 360.',
        rules: [
          { code: 'sin(90)', ok: false, note: '0.89: that is 90 radians' },
          { code: 'sin(radians(90))', ok: true, note: '1' },
        ],
      },
      {
        title: 'Frequency and height',
        lead: 'Multiply inside to pack in more waves, outside to make them taller.',
        code: '// 4.0 inside: more waves. 0.3 outside: their height\n@P.y += sin(@P.x * 4.0) * 0.3;',
      },
      {
        title: 'Ripples',
        lead: 'Feed it the distance to the centre instead and the waves form rings.',
        code: 'float d = length(@P);\n@P.y += sin(d * 8.0) * 0.2;',
        prod: 'Ripples on water, a flag flapping, a glow that pulses: there is a sin() in there somewhere.',
      },
    ],
    fr: [
      {
        title: 'sin() monte et descend',
        lead: 'Quand son entrée grandit, sin() oscille entre -1 et 1, sans fin.',
        rules: [
          { code: 'sin(0)', note: '0' },
          { code: 'sin(M_PI / 2)', note: '1 : le haut' },
          { code: 'sin(M_PI * 1.5)', note: '-1 : le bas' },
        ],
      },
      {
        title: 'En radians, pas en degrés',
        lead: 'Un tour complet vaut 2π (environ 6.28), pas 360.',
        rules: [
          { code: 'sin(90)', ok: false, note: '0.89 : ça, ce sont 90 radians' },
          { code: 'sin(radians(90))', ok: true, note: '1' },
        ],
      },
      {
        title: 'Fréquence et hauteur',
        lead: "Multiplie à l'intérieur pour serrer les vagues, à l'extérieur pour les grandir.",
        code: '// 4.0 dedans : plus de vagues. 0.3 dehors : leur hauteur\n@P.y += sin(@P.x * 4.0) * 0.3;',
      },
      {
        title: 'Des ronds dans l’eau',
        lead: 'Donne-lui plutôt la distance au centre, et les vagues forment des anneaux.',
        code: 'float d = length(@P);\n@P.y += sin(d * 8.0) * 0.2;',
        prod: "Des vaguelettes sur l'eau, un drapeau qui claque, une lueur qui pulse : il y a un sin() quelque part.",
      },
    ],
  },

  // ─── while ────────────────────────────────────────────────────────────────
  'learn-loop-3': {
    en: [
      {
        title: 'while: as long as it is true',
        lead: 'No counter built in. You change the variable yourself, inside the loop.',
        code: 'float v = 100;\nint steps = 0;\nwhile (v > 0.01) {\n    v *= 0.5;\n    steps++;\n}\n// steps = 14',
      },
      {
        title: 'Make it end',
        lead: 'If nothing inside changes the condition, the loop never stops and Houdini hangs.',
        rules: [
          { code: 'while (v > 0.01) { v *= 0.5; }', ok: true, note: 'v shrinks, the loop ends' },
          { code: 'while (v > 0.01) { steps++; }', ok: false, note: 'v never changes: endless' },
        ],
      },
      {
        title: 'for or while?',
        lead: 'Both repeat code. Pick the one that says what you mean.',
        rules: [
          { code: 'for', note: 'you know how many turns' },
          { code: 'while', note: 'you stop when something happens' },
        ],
        prod: '`while` fits searches with no known length: step along a direction until you hit a surface, halve a value until it is small enough.',
      },
    ],
    fr: [
      {
        title: 'while : tant que c’est vrai',
        lead: 'Pas de compteur intégré. Tu changes la variable toi-même, dans la boucle.',
        code: 'float v = 100;\nint steps = 0;\nwhile (v > 0.01) {\n    v *= 0.5;\n    steps++;\n}\n// steps = 14',
      },
      {
        title: 'Faire en sorte que ça s’arrête',
        lead: "Si rien à l'intérieur ne change la condition, la boucle ne s'arrête jamais et Houdini se fige.",
        rules: [
          { code: 'while (v > 0.01) { v *= 0.5; }', ok: true, note: 'v diminue, la boucle finit' },
          { code: 'while (v > 0.01) { steps++; }', ok: false, note: 'v ne change jamais : sans fin' },
        ],
      },
      {
        title: 'for ou while ?',
        lead: 'Les deux répètent du code. Prends celui qui dit ce que tu veux.',
        rules: [
          { code: 'for', note: 'tu sais combien de tours' },
          { code: 'while', note: 'tu t’arrêtes quand quelque chose arrive' },
        ],
        prod: "`while` convient aux recherches sans longueur connue : avancer dans une direction jusqu'à toucher une surface, diviser une valeur jusqu'à ce qu'elle soit assez petite.",
      },
    ],
  },

  // ─── break / continue ─────────────────────────────────────────────────────
  'learn-loop-4': {
    en: [
      {
        title: 'break: leave now',
        lead: 'The loop ends on the spot, even if its condition is still true.',
        code: 'int firstOdd = -1;\nfor (int i = 0; i < 10; i++) {\n    if (i % 2 != 0) {\n        firstOdd = i;\n        break;\n    }\n}\n// firstOdd = 1: the loop stopped at the first odd number',
      },
      {
        title: 'continue: skip this turn',
        lead: 'The rest of this turn is skipped; the loop carries on with the next one.',
        code: 'float total = 0;\nfor (int i = 0; i < 6; i++) {\n    if (i % 2 == 0) continue;\n    total += i;\n}\n// total = 1 + 3 + 5 = 9',
      },
      {
        title: 'In short',
        lead: 'Both work the same in for and while.',
        rules: [
          { code: 'break', note: 'leaves the loop' },
          { code: 'continue', note: 'jumps to the next turn' },
        ],
        prod: '`break` is how a search stops as soon as it finds what it wants, instead of checking all ten thousand points.',
      },
    ],
    fr: [
      {
        title: 'break : sortir tout de suite',
        lead: 'La boucle se termine sur-le-champ, même si sa condition est encore vraie.',
        code: 'int firstOdd = -1;\nfor (int i = 0; i < 10; i++) {\n    if (i % 2 != 0) {\n        firstOdd = i;\n        break;\n    }\n}\n// firstOdd = 1 : la boucle s’est arrêtée au premier impair',
      },
      {
        title: 'continue : passer ce tour',
        lead: 'La fin de ce tour est sautée ; la boucle continue avec le suivant.',
        code: 'float total = 0;\nfor (int i = 0; i < 6; i++) {\n    if (i % 2 == 0) continue;\n    total += i;\n}\n// total = 1 + 3 + 5 = 9',
      },
      {
        title: 'En bref',
        lead: 'Les deux marchent pareil dans for et while.',
        rules: [
          { code: 'break', note: 'sort de la boucle' },
          { code: 'continue', note: 'saute au tour suivant' },
        ],
        prod: "`break`, c'est ce qui arrête une recherche dès qu'elle a trouvé, au lieu de vérifier les dix mille points.",
      },
    ],
  },

  // ─── rand() ───────────────────────────────────────────────────────────────
  'learn-noise-1': {
    en: [
      {
        title: 'rand(): a number from 0 to 1',
        lead: 'Give it a seed, get back a number that looks random.',
        rules: [
          { code: 'rand(5)', note: 'some number between 0 and 1' },
          { code: 'rand(5)', note: 'the very same number again' },
          { code: 'rand(6)', note: 'another seed, another number' },
        ],
      },
      {
        title: 'One per point',
        lead: '@ptnum is a different seed on every point.',
        code: 'float r = rand(@ptnum);\n@Cd = set(r, r, r);   // a random grey on each point',
      },
      {
        title: 'Into the range you want',
        lead: 'rand() gives 0 to 1. Multiply to widen it, subtract to centre it.',
        rules: [
          { code: 'rand(@ptnum) * 0.5', note: '0 to 0.5' },
          { code: 'rand(@ptnum) * 0.5 - 0.25', note: '-0.25 to 0.25' },
          { code: 'fit01(rand(@ptnum), 0.5, 2)', note: '0.5 to 2' },
        ],
        prod: 'Same seed, same number: tomorrow’s render matches today’s. That is why `rand(@ptnum)` sizes every rock and offsets every crowd walk cycle.',
      },
    ],
    fr: [
      {
        title: 'rand() : un nombre de 0 à 1',
        lead: "Donne-lui une graine, il te rend un nombre qui a l'air aléatoire.",
        rules: [
          { code: 'rand(5)', note: 'un nombre entre 0 et 1' },
          { code: 'rand(5)', note: 'exactement le même nombre' },
          { code: 'rand(6)', note: 'autre graine, autre nombre' },
        ],
      },
      {
        title: 'Un par point',
        lead: '@ptnum est une graine différente sur chaque point.',
        code: 'float r = rand(@ptnum);\n@Cd = set(r, r, r);   // un gris au hasard sur chaque point',
      },
      {
        title: 'Dans la plage que tu veux',
        lead: 'rand() donne 0 à 1. Multiplie pour élargir, soustrais pour centrer.',
        rules: [
          { code: 'rand(@ptnum) * 0.5', note: '0 à 0.5' },
          { code: 'rand(@ptnum) * 0.5 - 0.25', note: '-0.25 à 0.25' },
          { code: 'fit01(rand(@ptnum), 0.5, 2)', note: '0.5 à 2' },
        ],
        prod: "Même graine, même nombre : le rendu de demain colle à celui d'aujourd'hui. C'est pour ça que `rand(@ptnum)` donne sa taille à chaque rocher et décale chaque cycle de marche d'une foule.",
      },
    ],
  },

  // ─── noise() ──────────────────────────────────────────────────────────────
  'learn-noise-2': {
    en: [
      {
        title: 'noise(): smooth random',
        lead: 'Close inputs give close results, so neighbours look alike.',
        rules: [
          { code: 'rand(@ptnum)', note: 'each point unrelated to the next: speckles' },
          { code: 'noise(@P)', note: 'neighbours alike: soft patches' },
        ],
      },
      {
        title: 'Centred on 0.5',
        lead: 'noise() mostly lands between 0 and 1, close to 0.5. Subtract 0.5 to move points both up and down.',
        code: 'float n = noise(@P);\n@P.y += (n - 0.5) * 0.6;',
      },
      {
        title: 'Colour from noise',
        lead: 'The same value can drive several channels.',
        code: 'float n = noise(@P * 3.0);\n@Cd = set(n, n * 0.3, 1 - n);',
        prod: 'Terrain, rust, clouds, the crackle on a fireball: nearly all the same noise, read at different scales.',
      },
    ],
    fr: [
      {
        title: 'noise() : du hasard tout doux',
        lead: 'Des entrées proches donnent des résultats proches : les voisins se ressemblent.',
        rules: [
          { code: 'rand(@ptnum)', note: 'chaque point sans lien avec le suivant : des mouchetures' },
          { code: 'noise(@P)', note: 'les voisins se ressemblent : des taches douces' },
        ],
      },
      {
        title: 'Centré sur 0.5',
        lead: 'noise() tombe surtout entre 0 et 1, près de 0.5. Soustrais 0.5 pour déplacer les points vers le haut et vers le bas.',
        code: 'float n = noise(@P);\n@P.y += (n - 0.5) * 0.6;',
      },
      {
        title: 'De la couleur avec du bruit',
        lead: 'La même valeur peut piloter plusieurs canaux.',
        code: 'float n = noise(@P * 3.0);\n@Cd = set(n, n * 0.3, 1 - n);',
        prod: "Un terrain, de la rouille, des nuages, le crépitement d'une boule de feu : presque toujours le même bruit, lu à différentes échelles.",
      },
    ],
  },

  'learn-noise-3': {
    en: [
      {
        title: 'Frequency: scale the input',
        lead: 'Multiply @P before noise() to change the size of the patches.',
        rules: [
          { code: 'noise(@P * 0.5)', note: 'big, soft patches' },
          { code: 'noise(@P * 5.0)', note: 'small, fine detail' },
        ],
      },
      {
        title: 'Contrast: stretch the middle',
        lead: 'Raw noise sits around 0.5 and looks flat grey. fit() spreads the middle out into real darks and brights.',
        code: 'float n = noise(@P * 5.0);\nfloat c = fit(n, 0.3, 0.7, 0, 1);   // under 0.3: black, over 0.7: white\n@Cd = set(c, c, c);',
        prod: 'Frequency and contrast are the two dials you will turn most. Low frequency is rolling hills, high is gravel; push the contrast and soft smoke becomes hard cloud banks.',
      },
    ],
    fr: [
      {
        title: "Fréquence : changer l'échelle de l'entrée",
        lead: 'Multiplie @P avant noise() pour changer la taille des taches.',
        rules: [
          { code: 'noise(@P * 0.5)', note: 'grandes taches douces' },
          { code: 'noise(@P * 5.0)', note: 'petits détails fins' },
        ],
      },
      {
        title: 'Contraste : étirer le milieu',
        lead: "Le bruit brut tourne autour de 0.5 et paraît gris et plat. fit() étale le milieu en vrais noirs et vrais blancs.",
        code: 'float n = noise(@P * 5.0);\nfloat c = fit(n, 0.3, 0.7, 0, 1);   // sous 0.3 : noir, au-dessus de 0.7 : blanc\n@Cd = set(c, c, c);',
        prod: "Fréquence et contraste sont les deux boutons que tu tourneras le plus. Basse fréquence : des collines ; haute : du gravier. Pousse le contraste et une fumée douce devient des nuages aux bords nets.",
      },
    ],
  },

  // ─── @Time ────────────────────────────────────────────────────────────────
  'learn-anim-1': {
    en: [
      {
        title: '@Time: the clock',
        lead: 'Playback time in seconds. It changes every frame, so any code that reads it changes too.',
        rules: [
          { code: '@Time', note: 'seconds: 0 on frame 1, 1 on frame 25 (at 24 fps)' },
          { code: '@Frame', note: 'the same clock, in frames' },
        ],
      },
      {
        title: 'A wave that moves',
        lead: 'Add @Time inside sin() and the wave travels.',
        code: '@P.y += sin(@P.x * 2.0 + @Time * 3.0) * 0.3;',
      },
      {
        title: 'Noise that drifts',
        lead: 'Add @Time to the position you read and the pattern scrolls.',
        code: 'float n = noise(@P * 2.0 + @Time);\n@Cd = set(n, n, n);',
      },
      {
        title: 'Faster, slower',
        lead: 'Multiply @Time to change the speed of everything at once.',
        rules: [
          { code: '@Time * 0.2', note: 'five times slower' },
          { code: '@Time * 3.0', note: 'three times faster' },
        ],
        prod: 'Every effect that is not keyframed runs on `@Time`: drifting clouds, a pulsing shield, noise crawling over a surface.',
      },
    ],
    fr: [
      {
        title: "@Time : l'horloge",
        lead: "Le temps de lecture en secondes. Il change à chaque frame, donc tout code qui le lit change aussi.",
        rules: [
          { code: '@Time', note: 'secondes : 0 à la frame 1, 1 à la frame 25 (à 24 i/s)' },
          { code: '@Frame', note: 'la même horloge, en frames' },
        ],
      },
      {
        title: 'Une vague qui avance',
        lead: 'Ajoute @Time dans sin() et la vague se déplace.',
        code: '@P.y += sin(@P.x * 2.0 + @Time * 3.0) * 0.3;',
      },
      {
        title: 'Un bruit qui dérive',
        lead: 'Ajoute @Time à la position lue et le motif défile.',
        code: 'float n = noise(@P * 2.0 + @Time);\n@Cd = set(n, n, n);',
      },
      {
        title: 'Plus vite, plus lentement',
        lead: 'Multiplie @Time pour changer la vitesse de tout d’un coup.',
        rules: [
          { code: '@Time * 0.2', note: 'cinq fois plus lent' },
          { code: '@Time * 3.0', note: 'trois fois plus rapide' },
        ],
        prod: "Tout effet qui n'est pas animé à la main tourne sur `@Time` : des nuages qui dérivent, un bouclier qui pulse, un bruit qui rampe sur une surface.",
      },
    ],
  },

  // ─── relbbox() ────────────────────────────────────────────────────────────
  'learn-relbbox-1': {
    en: [
      {
        title: 'Hardcoded bounds break',
        lead: 'fit(@P.y, -1, 1, …) assumes the object goes from -1 to 1. Scale it and the gradient is wrong.',
        rules: [
          { code: 'fit(@P.y, -1, 1, 0, 1)', ok: false, note: 'only right for one size' },
          { code: 'relbbox(0, @P).y', ok: true, note: 'right at any size' },
        ],
      },
      {
        title: '0 at the bottom, 1 at the top',
        lead: '`relbbox(0, @P)` is the position inside the bounding box: {0,0,0} at one corner, {1,1,1} at the opposite one.',
        code: 'vector rel = relbbox(0, @P);\n@Cd = set(rel.y, rel.y, rel.y);   // black at the base, white at the top',
      },
      {
        title: 'Along x and z too',
        lead: 'Each component is its own 0-to-1 gradient.',
        rules: [
          { code: 'relbbox(0, @P).x', note: 'left to right' },
          { code: 'relbbox(0, @P).z', note: 'back to front' },
        ],
        prod: 'This is what makes a setup reusable: the same gradient works on a teacup and on a skyscraper.',
      },
    ],
    fr: [
      {
        title: 'Les bornes en dur cassent',
        lead: "fit(@P.y, -1, 1, …) suppose que l'objet va de -1 à 1. Change sa taille et le dégradé est faux.",
        rules: [
          { code: 'fit(@P.y, -1, 1, 0, 1)', ok: false, note: 'juste pour une seule taille' },
          { code: 'relbbox(0, @P).y', ok: true, note: "juste à n'importe quelle taille" },
        ],
      },
      {
        title: '0 en bas, 1 en haut',
        lead: '`relbbox(0, @P)` est la position dans la boîte englobante : {0,0,0} à un coin, {1,1,1} au coin opposé.',
        code: 'vector rel = relbbox(0, @P);\n@Cd = set(rel.y, rel.y, rel.y);   // noir à la base, blanc au sommet',
      },
      {
        title: 'Sur x et z aussi',
        lead: 'Chaque composante est son propre dégradé de 0 à 1.',
        rules: [
          { code: 'relbbox(0, @P).x', note: 'de gauche à droite' },
          { code: 'relbbox(0, @P).z', note: "de l'arrière vers l'avant" },
        ],
        prod: "C'est ce qui rend un setup réutilisable : le même dégradé marche sur une tasse comme sur un gratte-ciel.",
      },
    ],
  },

  // ─── chramp() ─────────────────────────────────────────────────────────────
  'learn-params-2': {
    en: [
      {
        title: 'A curve instead of a number',
        lead: 'A ramp parameter lets you draw how a value changes from 0 to 1, instead of typing one number.',
        visual: 'ramp',
      },
      {
        title: 'chramp(name, position)',
        lead: 'The name picks the ramp, the position (0 to 1) picks where to read it. You get one value back.',
        rules: [
          { code: 'chramp("falloff", 0.0)', note: 'the curve at its start' },
          { code: 'chramp("falloff", 0.5)', note: 'halfway along' },
          { code: 'chramp("falloff", 1.0)', note: 'at its end' },
        ],
      },
      {
        title: 'Read it at the height',
        lead: 'Pass a 0-to-1 gradient as the position and the curve shapes the gradient.',
        code: 'float t = relbbox(0, @P).y;\n@Cd = set(chramp("falloff", t), 0, 0);',
        prod: 'You write chramp() once; whoever uses the setup shapes the falloff by dragging points on a curve, without touching the code.',
      },
    ],
    fr: [
      {
        title: "Une courbe plutôt qu'un nombre",
        lead: "Un paramètre ramp te laisse dessiner comment une valeur évolue de 0 à 1, au lieu de taper un seul nombre.",
        visual: 'ramp',
      },
      {
        title: 'chramp(nom, position)',
        lead: 'Le nom choisit la ramp, la position (0 à 1) choisit où la lire. Tu récupères une seule valeur.',
        rules: [
          { code: 'chramp("falloff", 0.0)', note: 'la courbe à son début' },
          { code: 'chramp("falloff", 0.5)', note: 'à mi-chemin' },
          { code: 'chramp("falloff", 1.0)', note: 'à sa fin' },
        ],
      },
      {
        title: 'La lire selon la hauteur',
        lead: 'Passe un dégradé de 0 à 1 comme position, et la courbe façonne le dégradé.',
        code: 'float t = relbbox(0, @P).y;\n@Cd = set(chramp("falloff", t), 0, 0);',
        prod: "Tu écris chramp() une fois ; celui qui utilise le setup règle l'atténuation en déplaçant des points sur une courbe, sans toucher au code.",
      },
    ],
  },

  // ─── Circles ──────────────────────────────────────────────────────────────
  'learn-circ-1': {
    en: [
      {
        title: 'cos() and sin() draw a circle',
        lead: 'For an angle in radians, cos gives x and sin gives z of a point on a circle of radius 1.',
        rules: [
          { code: 'cos(0), sin(0)', note: '1, 0: on the right' },
          { code: 'cos(M_PI / 2), sin(M_PI / 2)', note: '0, 1: a quarter turn' },
          { code: 'cos(M_PI), sin(M_PI)', note: '-1, 0: on the left' },
        ],
      },
      {
        title: 'From 0 to 1 around the circle',
        lead: 'Divide @ptnum by the point count. Make one side a float, or the division is a whole number.',
        rules: [
          { code: '@ptnum / float(@numpt)', ok: true, note: '0 up to almost 1' },
          { code: '@ptnum / @numpt', ok: false, note: '0 on every point: two ints' },
        ],
      },
      {
        title: 'Place the points',
        lead: 'A full turn is 2π. Multiply by the radius you want.',
        code: 'float t = @ptnum / float(@numpt);\nfloat angle = t * 2 * M_PI;\n@P = set(cos(angle), 0, sin(angle)) * 1.5;',
        prod: 'Circular placement without animating anything: orbiting sparks, a ring of pillars, the swirl around a tornado core.',
      },
    ],
    fr: [
      {
        title: 'cos() et sin() dessinent un cercle',
        lead: "Pour un angle en radians, cos donne x et sin donne z d'un point sur un cercle de rayon 1.",
        rules: [
          { code: 'cos(0), sin(0)', note: '1, 0 : à droite' },
          { code: 'cos(M_PI / 2), sin(M_PI / 2)', note: "0, 1 : un quart de tour" },
          { code: 'cos(M_PI), sin(M_PI)', note: '-1, 0 : à gauche' },
        ],
      },
      {
        title: 'De 0 à 1 autour du cercle',
        lead: "Divise @ptnum par le nombre de points. Mets un des deux en float, sinon la division est entière.",
        rules: [
          { code: '@ptnum / float(@numpt)', ok: true, note: "de 0 jusqu'à presque 1" },
          { code: '@ptnum / @numpt', ok: false, note: '0 sur tous les points : deux int' },
        ],
      },
      {
        title: 'Placer les points',
        lead: 'Un tour complet vaut 2π. Multiplie par le rayon voulu.',
        code: 'float t = @ptnum / float(@numpt);\nfloat angle = t * 2 * M_PI;\n@P = set(cos(angle), 0, sin(angle)) * 1.5;',
        prod: "Placer en cercle sans rien animer : des étincelles en orbite, un anneau de piliers, le tourbillon autour d'une tornade.",
      },
    ],
  },

  'learn-circ-2': {
    en: [
      {
        title: 'Helix: climb while turning',
        lead: 'The same circle, with a height that grows with t.',
        code: 'float t = @ptnum / float(@numpt);\nfloat angle = t * 2 * M_PI * 2;   // 2 turns\n@P = set(cos(angle), t * 2.0, sin(angle));   // rises from 0 to 2',
      },
      {
        title: 'Spiral: grow the radius',
        lead: 'Multiply the circle by t: it starts at the centre and widens.',
        code: 'float t = @ptnum / float(@numpt);\nfloat angle = t * 2 * M_PI * 3;   // 3 turns\n@P = set(cos(angle), 0, sin(angle)) * t;',
      },
      {
        title: 'How many turns',
        lead: 'Multiply the angle by the number of turns you want.',
        rules: [
          { code: 't * 2 * M_PI', note: '1 turn' },
          { code: 't * 2 * M_PI * 5', note: '5 turns' },
        ],
        prod: 'Spiral staircases, springs, galaxy arms, a vine climbing a pole: all a circle with one more term.',
      },
    ],
    fr: [
      {
        title: 'Hélice : monter en tournant',
        lead: 'Le même cercle, avec une hauteur qui grandit avec t.',
        code: 'float t = @ptnum / float(@numpt);\nfloat angle = t * 2 * M_PI * 2;   // 2 tours\n@P = set(cos(angle), t * 2.0, sin(angle));   // monte de 0 à 2',
      },
      {
        title: 'Spirale : agrandir le rayon',
        lead: "Multiplie le cercle par t : il part du centre et s'élargit.",
        code: 'float t = @ptnum / float(@numpt);\nfloat angle = t * 2 * M_PI * 3;   // 3 tours\n@P = set(cos(angle), 0, sin(angle)) * t;',
      },
      {
        title: 'Combien de tours',
        lead: "Multiplie l'angle par le nombre de tours voulu.",
        rules: [
          { code: 't * 2 * M_PI', note: '1 tour' },
          { code: 't * 2 * M_PI * 5', note: '5 tours' },
        ],
        prod: "Escaliers en colimaçon, ressorts, bras de galaxie, une liane qui grimpe à un poteau : toujours un cercle avec un terme de plus.",
      },
    ],
  },

  // ─── Modulo patterns ──────────────────────────────────────────────────────
  'learn-mod-1': {
    en: [
      {
        title: 'int() drops the decimals',
        lead: 'It cuts towards zero, it does not round.',
        rules: [
          { code: 'int(2.7)', note: '2' },
          { code: 'int(-2.7)', note: '-2' },
        ],
      },
      {
        title: 'Bands, then stripes',
        lead: 'int(@P.x * 3) stays the same across a slice of space. Add % 2 and the slices alternate.',
        rules: [
          { code: 'int(@P.x * 3)', note: 'a new band every third of a unit' },
          { code: 'int(@P.x * 3) % 2', note: '0, 1, 0, 1: alternating stripes' },
        ],
      },
      {
        title: 'Careful around 0',
        lead: 'int(-0.9) and int(0.9) are both 0, so the stripe at the centre is twice as wide. floor() fixes it.',
        rules: [
          { code: 'int(@P.x * 3) % 2', ok: false, note: 'double-width stripe at x = 0' },
          { code: 'int(floor(@P.x * 3)) % 2', ok: true, note: 'every stripe the same width' },
          { code: 'int(@P.x * 3 + 10) % 2', ok: true, note: 'also fine: shifts everything past 0' },
        ],
      },
      {
        title: 'Colour the stripes',
        lead: 'Use the 0 or 1 to pick a colour.',
        code: 'int stripe = int(floor(@P.x * 3)) % 2;\nif (stripe == 0) {\n    @Cd = {1, 0.5, 0};     // orange\n} else {\n    @Cd = {0.1, 0.1, 0.2}; // dark\n}',
        prod: 'Floor tiles, brick offsets, runway markings, "every fourth point gets a light": that is modulo.',
      },
    ],
    fr: [
      {
        title: 'int() enlève les décimales',
        lead: "Il coupe vers zéro, il n'arrondit pas.",
        rules: [
          { code: 'int(2.7)', note: '2' },
          { code: 'int(-2.7)', note: '-2' },
        ],
      },
      {
        title: 'Des bandes, puis des rayures',
        lead: "int(@P.x * 3) reste le même sur une tranche d'espace. Ajoute % 2 et les tranches alternent.",
        rules: [
          { code: 'int(@P.x * 3)', note: "une nouvelle bande tous les tiers d'unité" },
          { code: 'int(@P.x * 3) % 2', note: '0, 1, 0, 1 : des rayures alternées' },
        ],
      },
      {
        title: 'Attention autour de 0',
        lead: "int(-0.9) et int(0.9) valent tous les deux 0 : la rayure du centre est deux fois plus large. floor() corrige ça.",
        rules: [
          { code: 'int(@P.x * 3) % 2', ok: false, note: 'rayure double en x = 0' },
          { code: 'int(floor(@P.x * 3)) % 2', ok: true, note: 'toutes les rayures de même largeur' },
          { code: 'int(@P.x * 3 + 10) % 2', ok: true, note: 'marche aussi : décale tout au-delà de 0' },
        ],
      },
      {
        title: 'Colorer les rayures',
        lead: 'Sers-toi du 0 ou du 1 pour choisir une couleur.',
        code: 'int stripe = int(floor(@P.x * 3)) % 2;\nif (stripe == 0) {\n    @Cd = {1, 0.5, 0};     // orange\n} else {\n    @Cd = {0.1, 0.1, 0.2}; // sombre\n}',
        prod: "Du carrelage, des briques décalées, le marquage d'une piste, « un point sur quatre reçoit une lampe » : c'est du modulo.",
      },
    ],
  },

  'learn-mod-2': {
    en: [
      {
        title: 'length(@P) is a radius',
        lead: 'The distance to the centre is the same all the way round a circle.',
        rules: [
          { code: 'length(@P)', note: '0 at the centre, growing outwards' },
        ],
      },
      {
        title: 'Rings',
        lead: 'Slice that distance into bands and alternate them. It is never negative, so int() is safe here.',
        code: 'int ring = int(length(@P) * 4.0) % 2;\nif (ring == 0) {\n    @Cd = {0.9, 0.6, 0.1};   // gold\n} else {\n    @Cd = {0.1, 0.1, 0.3};   // dark blue\n}',
      },
      {
        title: 'A checkerboard',
        lead: 'Stripes along x plus stripes along z, then % 2 again.',
        code: 'int cx = int(floor(@P.x * 4)) % 2;\nint cz = int(floor(@P.z * 4)) % 2;\nint check = (cx + cz) % 2;\n@Cd = set(check, check, check);',
        prod: 'Rings on a target, ripples frozen in place, a chessboard floor, a test pattern to check UVs: modulo on a distance or on two axes.',
      },
    ],
    fr: [
      {
        title: 'length(@P) est un rayon',
        lead: 'La distance au centre est la même tout autour d’un cercle.',
        rules: [
          { code: 'length(@P)', note: "0 au centre, grandit vers l'extérieur" },
        ],
      },
      {
        title: 'Des anneaux',
        lead: "Découpe cette distance en bandes et fais-les alterner. Elle n'est jamais négative, int() ne pose donc pas de souci ici.",
        code: 'int ring = int(length(@P) * 4.0) % 2;\nif (ring == 0) {\n    @Cd = {0.9, 0.6, 0.1};   // doré\n} else {\n    @Cd = {0.1, 0.1, 0.3};   // bleu nuit\n}',
      },
      {
        title: 'Un damier',
        lead: 'Des rayures sur x plus des rayures sur z, puis encore % 2.',
        code: 'int cx = int(floor(@P.x * 4)) % 2;\nint cz = int(floor(@P.z * 4)) % 2;\nint check = (cx + cz) % 2;\n@Cd = set(check, check, check);',
        prod: "Les anneaux d'une cible, des ondes figées, un sol en échiquier, une mire pour vérifier des UV : du modulo sur une distance ou sur deux axes.",
      },
    ],
  },

  // ─── Custom attributes ────────────────────────────────────────────────────
  'learn-ca-1': {
    en: [
      {
        title: 'Write it and it exists',
        lead: 'Any name you write to becomes a new attribute, kept after the wrangle.',
        code: '@mask = noise(@P * 2.0);   // a new float attribute called "mask"',
      },
      {
        title: 'The letter gives the type',
        lead: 'Put it before the @. Without one, a new attribute is a float.',
        rules: [
          { code: 'f@mask', note: 'float (same as a bare @mask)' },
          { code: 'v@dir', note: 'vector' },
          { code: 'i@id', note: 'int' },
          { code: 's@name', note: 'string' },
        ],
      },
      {
        title: 'A new vector needs v@',
        lead: 'Only the names Houdini already knows (P, Cd, N, v…) are vectors without it.',
        rules: [
          { code: 'v@mycolor = {1, 0.5, 0.2};', ok: true, note: 'three values kept' },
          { code: '@mycolor = {1, 0.5, 0.2};', ok: false, note: 'a float: only the 1 is kept' },
          { code: '@Cd = {1, 0.5, 0.2};', ok: true, note: 'Cd is known: no v@ needed' },
        ],
      },
      {
        title: 'Read it back',
        lead: 'Once written, it reads like any other attribute, here or in the next node.',
        code: '@mask = noise(@P * 2.0);\n@P.y += @mask * 0.8;',
        prod: 'Compute a value once, store it, use it three nodes later: that is how a big setup stays readable.',
      },
    ],
    fr: [
      {
        title: 'Écris-le et il existe',
        lead: "N'importe quel nom auquel tu écris devient un nouvel attribut, conservé après le wrangle.",
        code: '@mask = noise(@P * 2.0);   // un nouvel attribut float nommé "mask"',
      },
      {
        title: 'La lettre donne le type',
        lead: "Mets-la devant le @. Sans lettre, un nouvel attribut est un float.",
        rules: [
          { code: 'f@mask', note: 'float (pareil que @mask tout seul)' },
          { code: 'v@dir', note: 'vector' },
          { code: 'i@id', note: 'int' },
          { code: 's@name', note: 'string (texte)' },
        ],
      },
      {
        title: 'Un nouveau vector demande v@',
        lead: 'Seuls les noms que Houdini connaît déjà (P, Cd, N, v…) sont des vectors sans lui.',
        rules: [
          { code: 'v@mycolor = {1, 0.5, 0.2};', ok: true, note: 'les trois valeurs sont gardées' },
          { code: '@mycolor = {1, 0.5, 0.2};', ok: false, note: 'un float : seul le 1 est gardé' },
          { code: '@Cd = {1, 0.5, 0.2};', ok: true, note: 'Cd est connu : pas besoin de v@' },
        ],
      },
      {
        title: 'Le relire',
        lead: "Une fois écrit, il se lit comme n'importe quel attribut, ici ou dans le node suivant.",
        code: '@mask = noise(@P * 2.0);\n@P.y += @mask * 0.8;',
        prod: "Calculer une valeur une fois, la stocker, s'en servir trois nodes plus loin : c'est comme ça qu'un gros setup reste lisible.",
      },
    ],
  },

  'learn-ca-2': {
    en: [
      {
        title: 'A mask is a dial from 0 to 1',
        lead: 'Multiply an effect by it: 1 is the full effect, 0 is none, in between is a blend.',
        code: '@mask = noise(@P * 3.0);\n@P.y += @mask * 0.6;',
      },
      {
        title: 'Soft or hard',
        lead: 'Multiplying blends smoothly. An if switches on or off.',
        rules: [
          { code: '@P.y += @mask * 0.6;', note: 'soft: every point moves a bit' },
          { code: 'if (@mask > 0.5) @P.y += 0.6;', note: 'hard: all or nothing' },
        ],
      },
      {
        title: 'Shape the mask',
        lead: 'Change the mask, and every effect that uses it follows.',
        rules: [
          { code: 'fit(@mask, 0.4, 0.6, 0, 1)', note: 'a sharper edge' },
          { code: '1 - @mask', note: 'inverted' },
          { code: '@mask * @mask', note: 'pushes the low values down' },
        ],
        prod: 'Compute a 0-to-1 mask once and multiply every effect by it: the erosion only bites the cliff face, the wind only shakes the outer leaves.',
      },
    ],
    fr: [
      {
        title: 'Un masque est un bouton de 0 à 1',
        lead: "Multiplie un effet par lui : 1 donne l'effet entier, 0 rien, entre les deux un mélange.",
        code: '@mask = noise(@P * 3.0);\n@P.y += @mask * 0.6;',
      },
      {
        title: 'Doux ou net',
        lead: 'Multiplier mélange en douceur. Un if allume ou éteint.',
        rules: [
          { code: '@P.y += @mask * 0.6;', note: 'doux : chaque point bouge un peu' },
          { code: 'if (@mask > 0.5) @P.y += 0.6;', note: 'net : tout ou rien' },
        ],
      },
      {
        title: 'Façonner le masque',
        lead: 'Change le masque, et tous les effets qui l’utilisent suivent.',
        rules: [
          { code: 'fit(@mask, 0.4, 0.6, 0, 1)', note: 'un bord plus net' },
          { code: '1 - @mask', note: 'inversé' },
          { code: '@mask * @mask', note: 'écrase les valeurs basses' },
        ],
        prod: "Calcule un masque de 0 à 1 une fois et multiplie chaque effet par lui : l'érosion ne mord que la falaise, le vent ne secoue que les feuilles du bord.",
      },
    ],
  },

  // ─── Combined techniques ──────────────────────────────────────────────────
  'learn-comb-1': {
    en: [
      {
        title: 'One small step per line',
        lead: 'A real effect is a few simple lines in a row: measure, mask, move, colour.',
        rules: [
          { code: 'float d = length(@P);', note: 'measure' },
          { code: 'float n = noise(@P * 3.0);', note: 'mask' },
          { code: '@P += normalize(@P) * (n - 0.5) * 0.3;', note: 'move' },
          { code: '@Cd = set(n, n, n);', note: 'colour' },
        ],
      },
      {
        title: 'Latitude on a sphere',
        lead: '@P.y divided by the distance to the centre: 1 at the north pole, 0 at the equator, -1 at the south pole.',
        code: 'float lat = @P.y / length(@P);',
      },
      {
        title: 'A small planet',
        lead: 'Put the steps together.',
        code: 'float n = noise(@P * 3.0);\nfloat lat = @P.y / length(@P);\n@P += normalize(@P) * (n - 0.5) * 0.3;\nif (lat > 0.6) {\n    @Cd = {0.9, 0.9, 1.0};   // ice at the pole\n} else {\n    @Cd = lerp({0.1, 0.4, 0.9}, {0.2, 0.7, 0.3}, n);   // sea to land\n}',
        prod: 'Real setups look like this: ten readable lines, each one a step you can comment out to see what it does.',
      },
    ],
    fr: [
      {
        title: 'Une petite étape par ligne',
        lead: 'Un vrai effet, ce sont quelques lignes simples à la suite : mesurer, masquer, déplacer, colorer.',
        rules: [
          { code: 'float d = length(@P);', note: 'mesurer' },
          { code: 'float n = noise(@P * 3.0);', note: 'masquer' },
          { code: '@P += normalize(@P) * (n - 0.5) * 0.3;', note: 'déplacer' },
          { code: '@Cd = set(n, n, n);', note: 'colorer' },
        ],
      },
      {
        title: 'La latitude sur une sphère',
        lead: "@P.y divisé par la distance au centre : 1 au pôle nord, 0 à l'équateur, -1 au pôle sud.",
        code: 'float lat = @P.y / length(@P);',
      },
      {
        title: 'Une petite planète',
        lead: 'On assemble les étapes.',
        code: 'float n = noise(@P * 3.0);\nfloat lat = @P.y / length(@P);\n@P += normalize(@P) * (n - 0.5) * 0.3;\nif (lat > 0.6) {\n    @Cd = {0.9, 0.9, 1.0};   // de la glace au pôle\n} else {\n    @Cd = lerp({0.1, 0.4, 0.9}, {0.2, 0.7, 0.3}, n);   // de la mer à la terre\n}',
        prod: "Les vrais setups ressemblent à ça : dix lignes lisibles, chacune une étape que tu peux commenter pour voir ce qu'elle fait.",
      },
    ],
  },

  'learn-comb-2': {
    en: [
      {
        title: 'One layer of noise looks flat',
        lead: 'Real surfaces have big shapes and small details at the same time.',
        rules: [
          { code: 'noise(@P)', note: 'the big shapes' },
          { code: 'noise(@P * 2) * 0.5', note: 'twice as fine, half as strong' },
          { code: 'noise(@P * 4) * 0.25', note: 'finer and fainter still' },
        ],
      },
      {
        title: 'A loop stacks the layers',
        lead: 'Each turn doubles the frequency and halves the strength. Each layer is called an octave.',
        code: 'float fbm = 0;\nfloat amp = 0.5;\nvector p = @P;\nfor (int i = 0; i < 4; i++) {\n    fbm += noise(p) * amp;\n    p *= 2.0;     // finer\n    amp *= 0.5;   // fainter\n}\n@P += normalize(@P) * (fbm - 0.5) * 0.5;',
        prod: 'Stacked octaves, called FBM, are how terrain, cloud and planet-surface detail is built. Four to six octaves is typical.',
      },
    ],
    fr: [
      {
        title: 'Une seule couche de bruit paraît plate',
        lead: 'Les vraies surfaces ont de grandes formes et de petits détails en même temps.',
        rules: [
          { code: 'noise(@P)', note: 'les grandes formes' },
          { code: 'noise(@P * 2) * 0.5', note: 'deux fois plus fin, moitié moins fort' },
          { code: 'noise(@P * 4) * 0.25', note: 'encore plus fin et plus discret' },
        ],
      },
      {
        title: 'Une boucle empile les couches',
        lead: 'Chaque tour double la fréquence et divise la force par deux. Chaque couche s’appelle une octave.',
        code: 'float fbm = 0;\nfloat amp = 0.5;\nvector p = @P;\nfor (int i = 0; i < 4; i++) {\n    fbm += noise(p) * amp;\n    p *= 2.0;     // plus fin\n    amp *= 0.5;   // plus discret\n}\n@P += normalize(@P) * (fbm - 0.5) * 0.5;',
        prod: "Des octaves empilées, appelées FBM : c'est comme ça qu'on construit le détail des terrains, des nuages et des surfaces de planètes. Quatre à six octaves, c'est courant.",
      },
    ],
  },
}
