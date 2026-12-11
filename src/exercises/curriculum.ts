import type { Module, Lesson, Exercise, LearnCard } from './types'
import { FR_MODULES, FR_LESSONS, FR_LEARN_CARDS, FR_EXERCISES, FR_CODE_COMMENTS } from './curriculum.fr'
import { expandLearnCards } from './learnSteps'

export const CURRICULUM: Module[] = [
  // ══════════════════════════════════════════════════════════════════════════
  // MODULE 1 — VEX Basics
  // ══════════════════════════════════════════════════════════════════════════
  {
    id: 'basics',
    title: 'VEX Basics',
    icon: '⚡',
    tier: 1,
    lessons: [
      // ── Lesson 1: What is VEX ──────────────────────────────────────────────
      {
        id: 'intro',
        title: 'What is VEX?',
        icon: '📖',
        description: 'Understand where VEX fits in Houdini',
        learnCards: [
          {
            kind: 'learn',
            id: 'learn-intro-1',
            title: 'What is VEX?',
            inProduction: 'Almost every Houdini effect you have seen has a wrangle somewhere inside it — scattering debris across a shattered wall, jittering a crowd so no two people move alike, colouring an ocean by wave height. It is the shortest path from an idea in your head to something on screen.',
            body: 'VEX is the **expression language at the heart of Houdini**. It lets you write custom logic that runs directly on geometry — changing positions, colors, normals, and any other attribute you can imagine.\n\nVEX is **C-like** in syntax: curly braces, semicolons, typed variables. If you\'ve written C, C++, or GLSL, you\'ll feel at home.',
            codeExample: '// This VEX code runs once per point\n// and paints every point orange\n@Cd = {1.0, 0.4, 0.0};',
            keyPoints: [
              'VEX = Houdini\'s built-in expression language',
              'C-like syntax (braces, semicolons, types)',
              'Runs once per point by default in a wrangle',
            ],
          },
          {
            kind: 'learn',
            id: 'learn-intro-2',
            title: 'The Geometry Wrangle',
            body: 'In Houdini, you write VEX inside a **Geometry Wrangle** node. Its **Run Over** setting picks what your code loops over: Points (the default), Primitives, Vertices, or Detail.\n\nSwitching modes doesn\'t lock you out of anything — `@ptnum`, `@numpt`, and friends stay readable everywhere, they just adapt to whatever you\'re looping over.\n\n**Detail** is the special case: it runs your code **once for the whole geometry** — perfect for a single value that isn\'t really "per point," like a global counter.\n\nOne thing Run Over *does* change: where a brand-new attribute lands. `f@mask = 1;` creates a **point** attribute in Points mode, but a **primitive** attribute in Primitives mode.',
            codeExample: '// Run Over = Points (this lesson)\n// Point 0 → @ptnum is 0\n// Point 1 → @ptnum is 1\n// ...\n// Last point → @ptnum is @numpt - 1',
            keyPoints: [
              'Run Over picks what you loop over: Points, Primitives, Vertices, Detail',
              '@ptnum, @numpt and friends stay readable in every mode',
              'Detail mode runs once for the whole geometry — for one global value',
              'A new attribute (f@name = ...) lands on whichever component type you\'re looping over',
            ],
          },
        ],
        exercises: [
          {
            kind: 'mcq',
            id: 'intro-1',
            title: 'What is VEX, fundamentally?',
            explanation: 'VEX is Houdini\'s built-in **expression language** for processing geometry — it isn\'t a separate plugin, a file format, or a shading-only tool. It runs your code directly on points, primitives, vertices, or the whole detail.',
            choices: [
              { text: 'A built-in expression language for processing geometry', correct: true },
              { text: 'A third-party plugin you install into Houdini', correct: false },
              { text: 'A 3D file format for exporting geometry', correct: false },
              { text: 'A renderer used only for shading, not geometry', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'mcq',
            id: 'intro-2',
            title: 'A sphere has 200 points. Your wrangle holds one line: `@Cd = {1, 0, 0};` How many times does that line run?',
            explanation: '200 times — once for every point. This is the thing to hold on to: you never write a loop over the points, the wrangle already is one. `@ptnum` tells you which point you are on (0 to 199) and `@numpt` is how many there are (200).',
            choices: [
              { text: '200 times — once per point', correct: true },
              { text: 'Once — the line is written once', correct: false, explanation: 'Writing it once is not running it once. The wrangle runs your whole snippet again for every point.' },
              { text: 'Once per frame', correct: false, explanation: 'Frames are not what a wrangle loops over — it loops over the geometry it is given.' },
              { text: 'Once per polygon face', correct: false, explanation: 'That is what Run Over: Primitives would do. The default is Points.' },
            ],
            xp: 10,
          },
          {
            kind: 'mcq',
            id: 'intro-3',
            title: 'Which built-in gives you the current point\'s index?',
            explanation: '`@ptnum` is the index of the point currently being processed. It starts at 0 and goes up to `@numpt - 1`.',
            choices: [
              { text: '@ptnum', correct: true },
              { text: '@index', correct: false },
              { text: '@id', correct: false },
              { text: 'pointnum()', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'mcq',
            id: 'intro-4',
            title: 'A wrangle runs on a grid of 50 points. What is `@numpt` for every single point?',
            explanation: '`@numpt` is the same for every point — the total count never changes during the loop. Only `@ptnum` changes, from 0 to 49.',
            choices: [
              { text: '50', correct: true },
              { text: '49', correct: false },
              { text: '0', correct: false },
              { text: 'It varies per point', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'mcq',
            id: 'intro-5',
            title: 'You set a wrangle\'s Run Over to Primitives. What happens to `@ptnum` and `@numpt`?',
            explanation: '`@ptnum` and `@numpt` stay fully available — they don\'t disappear just because you switched modes. `@ptnum` now means "the point of this primitive\'s first vertex" instead of "the current point," and `@numpt` still tells you the geometry\'s total point count, exactly as before.',
            choices: [
              { text: 'Still readable — @ptnum just adapts its meaning', correct: true },
              { text: 'Both become unavailable until you switch back', correct: false },
              { text: 'The code now runs once per frame, not per cook', correct: false },
              { text: 'VEX syntax becomes a primitive-only dialect', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'mcq',
            id: 'intro-6',
            title: 'You write `@mask = 1;` while Run Over is set to Primitives. What happens?',
            explanation: 'Run Over doesn\'t just change which loop runs — it changes WHERE new data gets stored. The new attribute is created on whatever component type the wrangle is currently looping over: primitives here. The exact same line of code in Points mode would create a point attribute instead.',
            choices: [
              { text: '"mask" is now a primitive attribute', correct: true },
              { text: '"mask" is always a point attribute', correct: false },
              { text: '"mask" lands on points AND primitives', correct: false },
              { text: 'Error — can\'t create attributes in this mode', correct: false },
            ],
            xp: 10,
          },
        ],
      },

      // ── Lesson 2: Variables & Types ────────────────────────────────────────
      {
        id: 'variables',
        title: 'Numbers & Text',
        icon: '🔢',
        description: 'Declare int, float and string variables',
        learnCards: [
          {
            kind: 'learn',
            id: 'learn-var-1',
            title: 'The basic types',
            inProduction: 'Types are where most “why is my attribute wrong?” bugs come from. An `int` silently drops the decimals, so `0.9` becomes `0`; a `float` assigned into a vector slot fills all three channels at once. Choosing the right type up front saves an afternoon of debugging.',
            body: 'VEX requires you to declare the **type** of every variable. Here are the three you\'ll use for plain values:\n\n- `int` — whole numbers: `0`, `-3`, `42`\n- `float` — decimal numbers: `0.5`, `3.14`, `-1.0`\n- `string` — text: `"hello"`\n\nThe type keyword always comes **before** the variable name. (There\'s a fourth type, `vector`, for 3D values like positions and colors — it gets its own lesson right after this one.)',
            codeExample: 'int    count = 10;\nfloat  scale = 2.5;\nstring name  = "my_point";',
            keyPoints: [
              'Always declare the type: int, float, string (vector is next lesson)',
              'The type keyword comes before the variable name',
              'Every statement ends with a semicolon ;',
            ],
          },
        ],
        exercises: [
          {
            kind: 'mcq',
            id: 'var-1',
            title: 'Which declaration is valid VEX?',
            explanation: 'VEX requires an explicit type keyword before the variable name: `float myVar = 3.14;`',
            choices: [
              { text: 'float myVar = 3.14;', correct: true },
              { text: 'var myVar = 3.14;', correct: false },
              { text: 'myVar: float = 3.14;', correct: false },
              { text: 'let myVar = 3.14;', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'var-2',
            title: 'Declare an integer',
            codeLines: [
              '// Declare an integer named "count" with value 42',
              '___ = ___;',
            ],
            answers: [['int count'], '42'],
            // i@count is real VEX and really does declare an integer called
            // count — it just makes an attribute instead of a local variable.
            // Rejecting it would punish the learner who already knows more.
            altAnswers: [{
              answers: [['i@count'], '42'],
              note: 'That works too — but `i@count` creates an integer **attribute** on the geometry, which stays on the points and is readable by every node downstream. `int count` is a local variable: it exists only while this wrangle runs on this point, then disappears. Note there is no space after `i@` — `i@ count` is a syntax error.',
            }],
            hints: ['Type keyword for whole numbers, then the name', 'The value'],
            explanation: '`int count = 42;` — the type keyword `int` comes first, then the name, then the value.',
            xp: 15,
          },
          {
            kind: 'fill',
            id: 'var-8',
            title: 'Declare a string',
            codeLines: [
              '// Declare a string named "label" with the text "tip"',
              '___ = ___;',
            ],
            answers: [['string label'], '"tip"'],
            altAnswers: [{
              answers: [['s@label'], '"tip"'],
              note: 'Also valid: `s@label` makes a string **attribute** on the geometry instead of a local variable. Note the `s@` prefix: a bare `@label` would be a float, so strings always have to say their type.',
            }],
            hints: ['Type keyword for text, then the name', 'The text value — don\'t forget the double quotes'],
            explanation: '`string label = "tip";` — strings hold text and must be wrapped in double quotes `"..."`.',
            xp: 15,
          },
          {
            kind: 'fill',
            id: 'var-5',
            title: 'Declare a float',
            codeLines: [
              '// Declare a float named "speed" with value 2.5',
              '___ = ___;',
            ],
            answers: [['float speed'], '2.5'],
            altAnswers: [{
              answers: [['f@speed'], '2.5'],
              note: 'Valid VEX " — " but `f@speed` writes a float **attribute** onto the geometry, which survives this node and can be read downstream. `float speed` is a local variable that vanishes when the wrangle finishes with this point.',
            }],
            hints: ['Type keyword for decimal numbers, then the name', 'The value'],
            explanation: '`float speed = 2.5;` — `float` is the type for decimal numbers, just like `int` is for whole numbers.',
            xp: 15,
          },
          {
            kind: 'mcq',
            id: 'var-11',
            title: 'What does `int x = 3.9;` actually store in `x`?',
            explanation: 'Assigning a float to an `int` truncates (cuts off) the decimal part — it does not round. `int x = 3.9;` gives `x = 3`, and `int x = -3.9;` gives `x = -3`.',
            choices: [
              { text: '3 — the decimal part is truncated', correct: true },
              { text: '4 — it rounds to the nearest int', correct: false },
              { text: '3.9 — int can hold decimals too', correct: false },
              { text: 'A compile error', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'var-7',
            title: 'Save built-in values into your own variables',
            codeLines: [
              '// Copy the point number and the point count into your own variables',
              'int idx   = ___;',
              'int total = ___;',
            ],
            answers: ['@ptnum', '@numpt'],
            hints: ['The number of the point being processed', 'How many points there are in total'],
            explanation: '`int idx = @ptnum;` copies the value of `@ptnum` into a plain local variable you named yourself. Local variables (no `@`) only exist while the wrangle runs on that point — unlike attributes, they\'re never saved to the geometry.',
            xp: 15,
          },
        ],
      },
      {
        id: 'floats',
        title: 'Floats',
        icon: '½',
        description: 'Decimal numbers: heights, colours, sizes',
        learnCards: [
          {
            kind: 'learn',
            id: 'learn-float-1',
            title: 'Floats: the numbers of 3D',
            body: 'A float is a number with decimals. Every component of a position or a colour is a float: `@P.y` is a height, `@Cd.x` is an amount of red. Read one with `.x`, `.y` or `.z`, change it with `=`, `+=` or `*=`. Divide with at least one float, or the decimals are lost: `1 / 2` is 0, `1.0 / 2` is 0.5.',
          },
        ],
        exercises: [
          {
            kind: 'mcq',
            id: 'flt-1',
            title: 'Which of these values is NOT a float?',
            explanation: '`3` has no decimal point: it is an int. `3.0`, `.5` (0.5) and `0.0` are all floats. Write the decimal point when you mean a float.',
            choices: [
              { text: '3', correct: true },
              { text: '3.0', correct: false },
              { text: '.5', correct: false },
              { text: '0.0', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'flt-2',
            title: 'Read the height of a point',
            codeLines: [
              '// the height is the Y component of the position',
              'float h = @P.___;',
            ],
            answers: [['y']],
            altAnswers: [{ answers: [['[1]']], note: '`@P[1]` reads the same component by its index. `.y` is the spelling you will see everywhere.' }],
            hints: ['Up is the Y axis'],
            explanation: '`@P.y` is the height of the point, a float. `.x` and `.z` give the other two components.',
            xp: 15,
          },
          {
            kind: 'mcq',
            id: 'flt-3',
            title: '`@P.y += 0.25;` What happens to the points?',
            explanation: '`+=` adds to what is already there: every point goes up by 0.25 and keeps its shape. `@P.y = 0.25;` would put every point at the same height and flatten the shape.',
            choices: [
              { text: 'They all move up by 0.25', correct: true },
              { text: 'They all go to height 0.25', correct: false },
              { text: 'Only the points above 0.25 move', correct: false },
              { text: 'They get 0.25 closer to the centre', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'flt-4',
            title: 'Set only the red',
            codeLines: [
              '// keep green and blue as they are, set red to 1',
              '@Cd.___ = ___;',
            ],
            answers: [['x', 'r'], ['1']],
            altAnswers: [{ answers: [['[0]'], ['1']], note: '`@Cd[0]` writes the same component by its index. `.x` (or `.r`) is the usual spelling.' }],
            hints: ['The first component', 'Full red'],
            explanation: '`@Cd.x` (or `@Cd.r`, the same component) is the red of the colour. Writing to one component leaves the other two alone.',
            xp: 15,
          },
          {
            kind: 'mcq',
            id: 'flt-5',
            title: 'What does `float half = 1 / 2;` store?',
            explanation: '`1` and `2` are both ints, so the division is a whole number: 0. Storing it in a float does not bring the decimals back. Write `1.0 / 2` to get 0.5.',
            choices: [
              { text: '0', correct: true },
              { text: '0.5', correct: false },
              { text: '1', correct: false },
              { text: 'An error: it needs a decimal point', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'code',
            id: 'flt-6',
            title: 'Squash the sphere',
            prompt: 'Make the sphere half as tall: every point keeps its X and Z, and its height is halved.',
            starterCode: '// @P.y is the height of each point.\n',
            solutionCode: '@P.y *= 0.5;\n',
            explanation: '`@P.y *= 0.5` multiplies each height by 0.5: the top goes from 1 to 0.5, the bottom from -1 to -0.5, and X and Z stay put. `@P.y /= 2;` or `@P.y = @P.y * 0.5;` do the same.',
            checks: [
              {
                description: 'The sphere is half as tall (heights from -0.5 to 0.5)',
                test: (pts) => {
                  const ys = pts.map(p => p.P.y)
                  return Math.abs(Math.max(...ys) - 0.5) < 0.03 && Math.abs(Math.min(...ys) + 0.5) < 0.03
                },
              },
              {
                description: 'X and Z are unchanged, so it is squashed, not shrunk',
                test: (pts) => pts.every(p => Math.abs(Math.hypot(p.P.x, p.P.z) - Math.sqrt(Math.max(0, 1 - (2 * p.P.y) ** 2))) < 0.02),
              },
            ],
            xp: 25,
            pointShape: 'sphere',
            pointCount: 300,
          },
        ],
      },

      // ── Lesson 3: Vectors ───────────────────────────────────────────────────
      {
        id: 'vector-intro',
        title: 'Vectors',
        icon: '📐',
        description: 'Declare and manipulate vector values',
        learnCards: [
          {
            kind: 'learn',
            id: 'learn-var-2',
            title: 'Vectors are everywhere',
            body: 'In 3D, almost everything is a vector: positions, colors, directions, normals.\n\nA `vector` packs **three floats** together: `{x, y, z}`. You can access each component with a **dot**: `v.x`, `v.y`, `v.z`.\n\nColors use the same type — red is `.x`, green is `.y`, blue is `.z`.\n\nThere\'s a second way to build a vector: the `set(x, y, z)` function. It does exactly the same thing as `{x, y, z}` — pick whichever reads better in context.\n\nOne handy shortcut: assigning a **single number** to a vector fills all three components — `vector v = 1;` becomes `{1, 1, 1}`. It\'s why `@Cd = 0.5;` gives mid-grey.',
            codeExample: 'vector pos = {1.0, 2.0, 3.0};\nfloat  h   = pos.y;   // h = 2.0\n\nvector red = {1.0, 0.0, 0.0};\n\n// set() does the same job, and also works with variables\nvector same_as_red = set(1.0, 0.0, 0.0);\n\n// A single number broadcasts to all 3 components\nvector grey = 0.5;   // {0.5, 0.5, 0.5}\n@Cd = 0.5;           // mid-grey, same idea',
            keyPoints: [
              'vector packs 3 floats: {x, y, z}',
              'Vectors have .x .y .z components',
              'Colors are vectors too: .x=R, .y=G, .z=B',
              'set(x, y, z) builds a vector from variables — {} cannot',
              'A single number fills all 3: vector v = 1 → {1, 1, 1}',
            ],
          },
          {
            kind: 'learn',
            id: 'learn-vec-set',
            title: 'Constants go in braces, variables go in set()',
            inProduction: 'This is the first error almost everyone hits in a wrangle. You compute a value, try to push it into a colour with braces, Houdini refuses — and the fix is always the same: swap the braces for `set()`.',
            body: 'A vector is **three floats** either way. But the two ways of writing one are not interchangeable.\n\n`{1.0, 0.0, 0.0}` is a **literal**: Houdini resolves it while compiling, so everything inside has to be a plain number. Put a variable in there and it stops compiling — it is a syntax error, not a warning.\n\n`set()` builds a vector out of **anything**: variables, attributes, function results, arithmetic.\n\nIn practice nearly every vector you **compute** goes through `set()`, and `{}` is for the handful you type out by hand.',
            codeExample: 'float t = fit(@P.y, -1.0, 1.0, 0.0, 1.0);\n\n// vector c = {t, 0.0, 0.0};   <- syntax error: t is a variable\nvector c = set(t, 0.0, 0.0);    // this one compiles\n\n@Cd = c;\n\n// Braces are fine when every slot is a constant\nvector red = {1.0, 0.0, 0.0};',
            keyPoints: [
              '{} accepts constant numbers only — negatives included',
              'set(a, b, c) takes variables, attributes, anything',
              'A variable inside {} is a syntax error, not a warning',
              'Three floats either way — only the spelling changes',
            ],
          },
        ],
        exercises: [
          {
            kind: 'fill',
            id: 'var-3',
            title: 'Declare a vector pointing up',
            codeLines: [
              '// The Y axis points up in 3D space.',
              '// Declare a vector named "up" that points in the +Y direction.',
              'vector up = {___, ___, ___};',
            ],
            answers: ['0', '1', '0'],
            // {0, 2, 0} points up just as well; it is only longer. Marking it
            // wrong would be marking a correct answer wrong.
            altAnswers: [{
              answers: ['0', { min: 1e-6, max: 1e9 }, '0'],
              note: 'That points up too: any positive Y does. Its length is not 1, though. `{0, 1, 0}` is the length-1 version, the one you want when all you need is a direction (an up vector, a normal).',
            }],
            hints: ['X axis value', 'Y axis value — this is the "up" direction', 'Z axis value'],
            explanation: 'In 3D, the Y axis is "up". A unit vector pointing up is `{0, 1, 0}` — zero on X and Z, one on Y.',
            vectorPreview: true,
            xp: 20,
          },
          {
            kind: 'fill',
            id: 'var-9',
            title: 'Declare a vector with custom values',
            codeLines: [
              '// Declare a vector named "velocity": moving right (x=1.5),',
              '// slightly down (y=-0.5), and not at all on z.',
              'vector velocity = {___, ___, ___};',
            ],
            answers: ['1.5', '-0.5', '0'],
            hints: ['X component', 'Y component — negative means downward', 'Z component'],
            explanation: '`vector velocity = {1.5, -0.5, 0};` — vectors can hold any float values, including negatives and zero, not just 0s and 1s.',
            vectorPreview: true,
            xp: 20,
          },
          {
            kind: 'mcq',
            id: 'vec-set-1',
            title: 'A wrangle computes `float n = @P.y * 2;`. Which line runs without an error?',
            explanation: 'Only `set()` accepts a variable. `{}` is a constant literal that Houdini resolves at compile time, so `{n, 0, 0}` and `{@P.y, 0, 0}` are both syntax errors, not warnings. Checked against Houdini 22.',
            choices: [
              { text: '@Cd = set(n, 0, 0);', correct: true },
              { text: '@Cd = {n, 0, 0};', correct: false, explanation: 'n is a variable, and braces only take constants — this is a syntax error.' },
              { text: '@Cd = {@P.y, 0, 0};', correct: false, explanation: 'An attribute is not a constant either. Same syntax error.' },
              { text: 'Both the first and the second', correct: false, explanation: 'Only set() works — the braces version does not compile.' },
            ],
            xp: 15,
          },
          {
            kind: 'fill',
            id: 'vec-set-2',
            title: 'Colour the sphere by the height of its points',
            codeLines: [
              '// height is a variable, so braces will not compile here.',
              'float height = @P.y * 0.5 + 0.5; // 0 at the bottom, 1 at the top',
              '@Cd = ___(___, 0.0, 1.0 - height);',
            ],
            answers: ['set', 'height'],
            hints: ['The function that builds a vector from variables', 'The red channel: the height computed on the line above'],
            explanation: '`set(height, 0.0, 1.0 - height)` — the first and third slots hold a variable and an expression, so braces are out. Low points come out blue, high points come out red.',
            pointShape: 'sphere',
            pointCount: 300,
            xp: 20,
          },
          {
            kind: 'mcq',
            id: 'var-4',
            title: 'How do you access the Y component of a vector `v`?',
            explanation: 'Three of these work: `v.y`, `v[1]` and `getcomp(v, 1)` all read the Y component (checked on Houdini 22). `v.y` is the one you will see everywhere, including on attributes like `@P.y`. Only `v->y` is a syntax error.',
            choices: [
              { text: 'v.y', correct: true },
              { text: 'v[1]', correct: true },
              { text: 'v->y', correct: false, explanation: '-> does not exist in VEX: it is a syntax error.' },
              { text: 'getcomp(v, 1)', correct: true },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'var-10',
            title: 'Set this vector\'s first component to 1',
            codeLines: [
              '// You already declared this vector — now set only its first component to 1',
              'vector col = {0.2, 0.4, 0.6};',
              'col.___ = ___;',
            ],
            answers: [['x', 'r'], '1'],
            hints: ['The first component', 'The new value'],
            explanation: '`col.x = 1;` overwrites just the X component via dot notation — the same trick works on any vector, not just `@Cd`.',
            xp: 15,
          },
          {
            kind: 'mcq',
            id: 'var-6',
            title: 'What does `vector pos = 1.0;` create?',
            explanation: 'Assigning a single number to a vector is perfectly valid VEX — the value **broadcasts** to all three components, so `pos` becomes `{1, 1, 1}`. It\'s the same shortcut that makes `@Cd = 0.5;` mid-grey (0.5 fills R, G and B).',
            choices: [
              { text: '{1, 1, 1} — the value fills all three components', correct: true },
              { text: 'A compile error — a vector needs 3 values in braces', correct: false },
              { text: '{1, 0, 0} — only the first component is set', correct: false },
              { text: '{0, 0, 0} — the assignment is ignored', correct: false },
            ],
            xp: 10,
          },
        ],
      },

      // ── Lesson 4: Attributes ───────────────────────────────────────────────
      {
        id: 'attributes',
        title: 'Attributes',
        icon: '@',
        description: 'Read and write point attributes with @',
        learnCards: [
          {
            kind: 'learn',
            id: 'learn-attr-1',
            title: 'Attributes: the @ prefix',
            inProduction: 'Attributes are how departments hand work to each other. Layout writes `@pscale` on scattered trees, FX reads it to size the destruction chunks, lighting reads `@Cd` to vary the shader — and nobody has to open anybody else\'s scene file.',
            body: 'An **attribute** is a named value stored on geometry — every point can have its own position, color, normal, etc.\n\nIn VEX, you read and write attributes with the `@` prefix. Reading `@P` gives you the current point\'s position. Writing `@Cd = ...` sets its color.\n\nAttributes (anything with `@`) persist after the wrangle — they\'re part of the geometry data. This is different from the local variables from the previous lesson: `float myVar = 2;` (no `@`) is just scratch space for this wrangle — it\'s gone as soon as the next node runs. Only `@`-prefixed names actually get saved onto the geometry.\n\nWhen creating a brand-new attribute, spell out its type right before the `@`: `f@name` (float), `i@name` (int), `v@name` (vector), `s@name` (string).\n\n**Important:** a bare `@name` with no prefix defaults to **float**. For a float that\'s fine (`f@` is optional), but for anything else you *must* use the prefix — `v@col = {1,0,0}` is a vector, while a bare `@col = {1,0,0}` would be misread as a float and give wrong results. Houdini already knows the type of built-ins like `@P`, `@Cd`, `@N`, so those never need a prefix.',
            codeExample: '// Reading an attribute\nvector myPos = @P;\nfloat  height = @P.y;\n\n// Writing an attribute — persists on the geometry\n@Cd = {1.0, 0.0, 0.0};  // paint red (@Cd is a known vector)\n@P.y += 0.5;             // lift up\n\n// New custom attributes: prefix by type\nf@speed    = 2.5;             // bare @speed would also be float\nv@velocity = {1.0, 0.0, 0.0}; // MUST be v@ — bare @ would break it\n\n// This does NOT persist — it\'s a local variable, not an attribute\nfloat scratch = 2.0;',
            keyPoints: [
              '@ reads or writes a geometry attribute',
              'Attributes (with @) persist on the geometry after the wrangle',
              'Local variables (no @, e.g. float x = 2;) do NOT persist',
              'A bare @name defaults to float — use v@/i@/s@ for other types',
              'f@/i@/v@/s@ explicitly type a new attribute (float/int/vector/string)',
            ],
          },
          {
            kind: 'learn',
            id: 'learn-attr-2',
            title: 'The built-in attributes',
            body: 'Houdini has several attributes that already exist on geometry:\n\n- `@P` *(vector)* — position in 3D space\n- `@Cd` *(vector)* — diffuse color, where X=R, Y=G, Z=B (0–1)\n- `@N` *(vector)* — surface normal (unit vector pointing "outward")\n- `@ptnum` *(int, read-only)* — index of the current point\n- `@numpt` *(int, read-only)* — total number of points\n\nYou\'ll use `@P` and `@Cd` in almost every wrangle.\n\nOne catch with `@N`: it only really means something **relative to a surface**. A polygon mesh (like a sphere SOP) computes it for you from how the faces connect. A bare, disconnected point cloud has no faces to compute it from — it won\'t have a meaningful `@N` unless something upstream (like a Point Cloud Normal node) explicitly creates one.',
            codeExample: '// Use @ptnum to make every other point red/blue\nif (@ptnum % 2 == 0) {\n    @Cd = {1.0, 0.0, 0.0}; // even: red\n} else {\n    @Cd = {0.0, 0.3, 1.0}; // odd: blue\n}',
            keyPoints: [
              '@P = position (vector)',
              '@Cd = color, X=red Y=green Z=blue',
              '@N = normal (unit direction vector)',
              '@N comes from a surface (e.g. a mesh) — a bare point cloud has none by default',
              '@ptnum / @numpt = index / count (read-only)',
            ],
          },
        ],
        exercises: [
          {
            kind: 'mcq',
            id: 'attr-1',
            title: 'What does @Cd represent?',
            explanation: '`@Cd` is the **diffuse color** attribute. It\'s a `vector` where X=red, Y=green, Z=blue. Values from 0 to 1.',
            choices: [
              { text: 'Diffuse color (RGB)', correct: true },
              { text: 'Camera direction', correct: false },
              { text: 'Current density', correct: false },
              { text: 'Curve data', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'code',
            id: 'attr-2',
            title: 'Paint it red',
            prompt: 'Set every point\'s color to pure red.\n\nRemember: `@Cd` is a vector where X=red, Y=green, Z=blue. Use values between 0 and 1.',
            starterCode: '// Set @Cd to red\n// Hint: pure red = full red, no green, no blue\n@Cd = {___, ___, ___};\n',
            solutionCode: '@Cd = {1, 0, 0};\n',
            checks: [
              {
                description: 'All points are red (Cd.x ≈ 1, Cd.y ≈ 0, Cd.z ≈ 0)',
                test: (pts) => pts.every(p =>
                  Math.abs(p.Cd.x - 1) < 0.05 &&
                  p.Cd.y < 0.05 &&
                  p.Cd.z < 0.05
                ),
              },
            ],
            pointShape: 'sphere',
            pointCount: 200,
            explanation: '`@Cd = {1, 0, 0};` sets red=1, green=0, blue=0 — pure red. The vector literal `{r, g, b}` syntax creates an inline vector.',
            xp: 20,
          },
          {
            kind: 'fill',
            id: 'attr-3',
            title: 'Read a component',
            codeLines: [
              '// Store only the height (Y) of the current point',
              'float h = @___.y;',
            ],
            answers: ['P'],
            hints: ['The position attribute'],
            explanation: '`@P.y` reads the Y component of the position. You can do the same for `.x` and `.z`.',
            xp: 15,
          },
          {
            kind: 'code',
            id: 'attr-4',
            title: 'Shift every point upward',
            prompt: 'Add exactly **1.0** to the Y position of every point. The sphere should visibly move up.',
            starterCode: '// Add to the Y position\n@P.___ += ___;\n',
            solutionCode: '@P.y += 1.0;\n',
            checks: [
              {
                // `@P.y = 1.0` puts every point at the same height, which has
                // the same average as a real shift — so the average alone
                // cannot tell a move from a flattening. The sphere's vertical
                // extent can: moving keeps it, assigning destroys it.
                description: 'The sphere kept its shape — it moved, it was not flattened',
                test: (pts) => {
                  const ys = pts.map(p => p.P.y)
                  return Math.max(...ys) - Math.min(...ys) > 1.5
                },
              },
              {
                description: 'It moved up by about 1.0',
                test: (pts) => {
                  const avgY = pts.reduce((s, p) => s + p.P.y, 0) / pts.length
                  return avgY > 0.8 && avgY < 1.2
                },
              },
            ],
            pointShape: 'sphere',
            pointCount: 200,
            explanation: '`@P.y += 1.0;` adds 1 to each point\'s Y component. `+=` is shorthand for `@P.y = @P.y + 1.0`.',
            xp: 20,
          },
          {
            kind: 'mcq',
            id: 'attr-5',
            title: 'Which of these attributes is read-only?',
            explanation: '`@ptnum` and `@numpt` are read-only — they just describe the loop itself. `@P`, `@Cd` and `@N` can all be written to.',
            choices: [
              { text: '@ptnum', correct: true },
              { text: '@P', correct: false },
              { text: '@Cd', correct: false },
              { text: '@N', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'attr-6',
            title: 'A vector attribute',
            codeLines: [
              '// Keep a colour in a NEW attribute called "tint".',
              '// It holds three values, so it needs the vector prefix.',
              '___@tint = {1, 0.5, 0};',
            ],
            answers: ['v'],
            hints: ['The prefix for a vector attribute'],
            explanation: '`v@tint` creates a vector attribute on every point. Without the `v`, `@tint` is a float: Houdini keeps only the first value, 1, and warns "Implicit cast from vector to float".',
            xp: 15,
          },
          {
            kind: 'fill',
            id: 'attr-7',
            title: 'Make a value actually persist',
            codeLines: [
              '// "scratch" is a local variable — it disappears once this wrangle ends.',
              'float scratch = 2.0;',
              '// Make "result" an explicit float ATTRIBUTE instead, so it persists.',
              '___result = 2.0;',
            ],
            answers: ['f@'],
            altAnswers: [{
              answers: ['@'],
              note: 'That also creates a float attribute " — " a bare `@` defaults to **float** in VEX. `f@` says so out loud, which matters the moment someone reads your code and has to guess whether `@result` is a float, an int or a vector.',
            }],
            hints: ['Type-prefix + @ — same letter as the float keyword'],
            explanation: '`f@result = 2.0;` explicitly declares `result` as a **float attribute**. Unlike `float scratch = 2.0;` (a local variable, gone after this wrangle), an attribute is written onto the geometry and still exists downstream. The bare `@result = 2.0;` form would do the same thing here — `f@` is just the explicit version, useful when you want to be clear about the type you\'re creating.',
            xp: 20,
          },
          {
            kind: 'code',
            id: 'attr-8',
            title: 'Make it survive the wrangle',
            prompt: 'This code should colour the sphere from bottom to top. Run it: it comes out **black**.\n\nLine 3 stores the value in `float height`. Line 5 reads `@height` for the colour. Those are not the same thing.\n\nFix line 3.',
            starterCode: '// The sphere is BLACK — the height value never reaches @height.\n// float height (local) and @height (attribute) are NOT the same.\n// Change ONE token on the line below so they line up.\nfloat height = @P.y * 0.5 + 0.5;\n\n@Cd = set(@height, @height, @height);\n',
            solutionCode: 'f@height = @P.y * 0.5 + 0.5;\n\n@Cd = set(@height, @height, @height);\n',
            checks: [
              {
                description: 'A "height" attribute exists on the geometry (f@height, not float height)',
                test: (pts) => pts.every(p => typeof p.height === 'number'),
              },
              {
                description: 'height goes 0 at the bottom → 1 at the top',
                test: (pts) => {
                  const bot = pts.filter(p => p.P.y < -0.8)
                  const top = pts.filter(p => p.P.y > 0.8)
                  if (!bot.length || !top.length) return false
                  return bot.every(p => (p.height as number) < 0.2) && top.every(p => (p.height as number) > 0.8)
                },
              },
              {
                description: 'Points are shaded grayscale by height (dark bottom, bright top)',
                test: (pts) => {
                  const bot = pts.filter(p => p.P.y < -0.5)
                  const top = pts.filter(p => p.P.y > 0.5)
                  if (!bot.length || !top.length) return false
                  const avg = (arr: typeof pts) => arr.reduce((s, p) => s + p.Cd.x, 0) / arr.length
                  const grayscale = pts.every(p => Math.abs(p.Cd.x - p.Cd.y) < 0.05 && Math.abs(p.Cd.y - p.Cd.z) < 0.05)
                  return grayscale && avg(top) > avg(bot) + 0.3
                },
              },
            ],
            pointShape: 'sphere',
            pointCount: 200,
            startWithStarter: true,
            explanation: 'One token was the whole difference. `float height` lives only inside this single wrangle run; `f@height` is written onto every point and travels downstream with the geometry — another wrangle, a Color node, or a render can all read it later. Mixing these two up is probably the most common beginner mistake in VEX.',
            xp: 25,
          },
        ],
      },

      // ── Lesson 5: Parameters & Sliders ─────────────────────────────────────
      {
        id: 'params',
        title: 'Parameters & Sliders',
        icon: '🎚️',
        description: 'Drive a wrangle live with ch(), chf() and chramp()',
        learnCards: [
          {
            kind: 'learn',
            id: 'learn-params-1',
            title: 'ch() and chf() — reading parameters',
            inProduction: 'This is the moment your code stops being yours and becomes a tool. Wrap the wrangle in an HDA, promote the `ch()` sliders onto its interface, and a colleague can dial the effect in without ever opening the code.',
            visual: 'wrangle-params',
            body: 'In real Houdini, a wrangle node has its own parameter interface — sliders an artist can drag without touching the code. `chf("name")` **reads** the current value of a parameter called "name" (it returns 0 if that parameter doesn\'t exist yet).\n\nCreating the actual slider is a separate step: a button next to the code editor ("Create spare parameter for each ch()") scans your code and adds a real, draggable parameter for every `chf()`/`ch()` call it finds. So `chf()` itself only reads — the button is what creates.\n\n`ch()` is ambiguous about the value\'s type, so real VEX docs recommend the explicit typed forms instead: `chf("name")` for a float, `chi("name")` for an int.',
            codeExample: '// Hardcoded — works, but an artist has to edit code to tweak it\nfloat amp = 0.4;\n\n// Same idea, but driven by a node parameter\nfloat amp = chf("amplitude");\n// -> click "Create spare parameter" and a slider named\n//    "amplitude" appears on the node, ready to drag',
            keyPoints: [
              'chf("name") reads a node parameter by name (0 if it doesn\'t exist yet)',
              'chf("name") is the explicit float form — recommended over the ambiguous ch()',
              'A separate button creates the actual slider for any chf()/ch() in your code',
              'Dragging that slider re-runs the wrangle with the new value — no code edits needed',
            ],
          },
        ],
        exercises: [
          {
            kind: 'code',
            id: 'params-s1',
            title: 'Make your first slider',
            prompt: 'Replace the blank with `chf()` and a name of your choice, `chf("red")` for instance: a slider with that name appears beside the viewport. Drag it and watch the sphere.',
            starterCode: '// Writing chf() with a name of your own makes the slider.\n@Cd = set(___, 0, 0);\n',
            solutionCode: '@Cd = set(chf("red"), 0, 0);\n',
            checks: [
              {
                description: 'The code calls chf(), so the slider exists',
                test: (_pts, _out, code) => /\bchf?\s*\(\s*["'][^"']+["']\s*\)/.test(code),
              },
              {
                description: 'The red channel follows the slider, and only red is lit',
                test: (pts, _out, code, chValues) => {
                  if (!/\bchf?\s*\(\s*["'][^"']+["']\s*\)/.test(code)) return false
                  const want = chValues?.red ?? 0
                  return pts.every(p => Math.abs(p.Cd.x - want) < 0.05 && p.Cd.y < 0.05 && p.Cd.z < 0.05)
                },
              },
            ],
            pointShape: 'sphere',
            pointCount: 200,
            startWithStarter: true,
            chParams: [{ name: 'red', label: 'red', min: 0, max: 1, default: 0.75 }],
            explanation: 'A `chf("name")` call is a request for a parameter. In Houdini, the button beside the code field creates the slider; here it appears as you type. Your code then reads whatever the artist leaves it on, with no editing the VEX.',
            xp: 20,
          },
          {
            kind: 'code',
            id: 'params-s2',
            title: 'A slider that lifts the sphere',
            prompt: 'Make a slider (name it as you like) and add it to the Y of every point. The sphere should rise and fall without changing shape.',
            starterCode: '// Make a slider and add it to Y.\n@P.y += ___;\n',
            solutionCode: '@P.y += chf("lift");\n',
            checks: [
              {
                description: 'The code calls chf()',
                test: (_pts, _out, code) => /\bchf?\s*\(\s*["'][^"']+["']\s*\)/.test(code),
              },
              {
                description: 'The sphere moved, it was not flattened',
                test: (pts) => {
                  const ys = pts.map(p => p.P.y)
                  return Math.max(...ys) - Math.min(...ys) > 1.5
                },
              },
              {
                description: 'How far it moved matches the slider',
                test: (pts, _out, code, chValues) => {
                  if (!/\bchf?\s*\(\s*["'][^"']+["']\s*\)/.test(code)) return false
                  const want = chValues?.lift ?? 0
                  const avg = pts.reduce((s, p) => s + p.P.y, 0) / pts.length
                  return Math.abs(avg - want) < 0.15
                },
              },
            ],
            pointShape: 'sphere',
            pointCount: 200,
            startWithStarter: true,
            chParams: [{ name: 'lift', label: 'lift', min: -2, max: 2, default: 0.8 }],
            explanation: 'Exactly the same move as the colour one. A parameter is just a number your code asks for instead of hardcoding — it can drive anything.',
            xp: 20,
          },
          {
            kind: 'code',
            id: 'params-s3',
            title: 'A slider that controls a gradient',
            prompt: 'Multiply `t` by a slider (name it as you like). At 0 the sphere is black, at 1 the top is fully red.',
            starterCode: '// t is 0 at the bottom, 1 at the top.\nfloat t = @P.y * 0.5 + 0.5;\n\n@Cd = set(t * ___, 0, 0);\n',
            solutionCode: 'float t = @P.y * 0.5 + 0.5;\n@Cd = set(t * chf("strength"), 0, 0);\n',
            checks: [
              {
                description: 'The code calls chf()',
                test: (_pts, _out, code) => /\bchf?\s*\(\s*["'][^"']+["']\s*\)/.test(code),
              },
              {
                description: 'The top is redder than the bottom',
                test: (pts) => {
                  const top = pts.filter(p => p.P.y > 0.5)
                  const bot = pts.filter(p => p.P.y < -0.5)
                  if (!top.length || !bot.length) return false
                  const avg = (a: typeof pts) => a.reduce((s, p) => s + p.Cd.x, 0) / a.length
                  return avg(top) - avg(bot) > 0.2
                },
              },
              {
                description: 'The strongest red matches the slider, so the knob really drives it',
                test: (pts, _out, code, chValues) => {
                  if (!/\bchf?\s*\(\s*["'][^"']+["']\s*\)/.test(code)) return false
                  const want = chValues?.strength ?? 0
                  return Math.abs(Math.max(...pts.map(p => p.Cd.x)) - want) < 0.12
                },
              },
            ],
            pointShape: 'sphere',
            pointCount: 300,
            startWithStarter: true,
            chParams: [{ name: 'strength', label: 'strength', min: 0, max: 1, default: 0.9 }],
            explanation: 'This is the shape most production tools take: the code decides the *pattern*, a handful of sliders decide *how much*. Wrap it in an HDA and a colleague never has to read the VEX.',
            xp: 25,
          },
          {
            kind: 'mcq',
            id: 'params-1',
            title: 'What does dragging a spare slider created from `chf("amplitude")` actually do?',
            explanation: 'Houdini re-cooks the wrangle with the new value plugged into every `chf("amplitude")` call in the code — exactly as if you\'d edited the number yourself, but live and without touching the VEX.',
            choices: [
              { text: 'Changes the "amplitude" value everywhere it\'s used in the code', correct: true },
              { text: 'Only changes the value shown in the viewport, not the actual code', correct: false },
              { text: 'Renames the channel everywhere it\'s used', correct: false },
              { text: 'Has no effect until you manually re-type the code', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'params-2',
            title: 'Read a float parameter',
            codeLines: [
              '// Read a "frequency" parameter instead of hardcoding a number',
              'float freq = ___("frequency");',
            ],
            answers: ['chf'],
            altAnswers: [{
              answers: ['ch'],
              note: '`ch()` compiles here too. The difference is that `chf()` commits to returning a **float**, while `ch()` leaves the type to be worked out from context " — " which is fine on this line, but bites you the day the parameter is a vector or an int.',
            }],
            hints: ['The explicit, recommended float-reading function'],
            explanation: '`chf("frequency")` reads the current value of the "frequency" parameter — it returns 0 if no such parameter exists yet. The plain `ch()` would also read it, but real VEX docs recommend the typed form since `ch()` doesn\'t make clear whether you want a float, int, vector, or string. (Actually creating the slider itself is a separate step — see the previous theory card.)',
            xp: 15,
          },
          {
            kind: 'mcq',
            id: 'params-3',
            title: 'Why do SideFX\'s own docs recommend chf()/chi()/chv() over the plain ch()?',
            explanation: '`ch()` has several overloads and Houdini has to guess which one you mean from context. `chf()`, `chi()` and `chv()` each commit to one specific type (float, int, vector) instead, so there\'s no guessing involved.',
            choices: [
              { text: 'ch() doesn\'t say what type it returns; chf()/chi()/chv() each commit to one specific type', correct: true },
              { text: 'ch() is deprecated and will be removed in a future Houdini version', correct: false },
              { text: 'ch() only works inside SOPs, not wrangles', correct: false },
              { text: 'ch() can only read int values, never floats', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'code',
            id: 'params-6',
            title: 'Live brightness slider',
            prompt: 'Color every point with a flat grayscale brightness, driven by a **live parameter** instead of a hardcoded number.\n\nThe `chf("brightness")` call is already there for you — just use `b` to set `@Cd`. Drag the slider on the right and watch the color change live.',
            starterCode: '// "brightness" is a live slider — drag it on the right!\nfloat b = chf("brightness");\n@Cd = ___;\n',
            solutionCode: 'float b = chf("brightness");\n@Cd = set(b, b, b);\n',
            checks: [
              {
                description: 'Reads a slider with chf()',
                test: (_pts, _out, code) => /\bchf?\s*\(\s*["'][^"']+["']\s*\)/.test(code),
              },
              {
                description: 'Color is grayscale and matches the slider value',
                test: (pts, _out, code, chValues) => {
                  if (!/\bchf?\s*\(\s*["'][^"']+["']\s*\)/.test(code)) return false
                  const expected = chValues?.brightness ?? 0
                  return pts.every(p =>
                    Math.abs(p.Cd.x - p.Cd.y) < 0.05 &&
                    Math.abs(p.Cd.y - p.Cd.z) < 0.05 &&
                    Math.abs(p.Cd.x - expected) < 0.05
                  )
                },
              },
            ],
            pointShape: 'sphere',
            pointCount: 200,
            startWithStarter: true,
            chParams: [{ name: 'brightness', label: 'Brightness', min: 0, max: 1, default: 0.6 }],
            explanation: 'Dragging the slider changes what `chf("brightness")` returns, which changes `b`, which changes the color every point gets — live, without editing the code. That\'s the whole point of exposing a value as a parameter instead of hardcoding it.',
            xp: 25,
          },
        ],
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════════
  // MODULE 2 — Math & Vectors
  // ══════════════════════════════════════════════════════════════════════════
  {
    id: 'math',
    title: 'Math & Vectors',
    icon: '📐',
    tier: 1,
    lessons: [
      // ── Lesson 1: Arithmetic ───────────────────────────────────────────────
      {
        id: 'arithmetic',
        title: 'Arithmetic',
        icon: '➕',
        description: 'Do maths on whole vectors',
        learnCards: [
          {
            kind: 'learn',
            id: 'learn-arith-1',
            title: 'Math operators in VEX',
            body: 'VEX supports the standard arithmetic operators: `+`, `-`, `*`, `/`. The remainder, `%`, gets its own lesson next.\n\n**Vectors and scalars mix naturally.** Any of these operators between a vector and a float applies to **all three components** — multiplying, adding, whatever. Adding two vectors adds component-by-component.',
            codeExample: 'float a = 3.0;\nfloat b = a * 2.0;    // b = 6.0\n\nvector v = {1, 2, 3};\nvector w = v * 2.0;   // {2, 4, 6}\nvector u = v + 1.0;   // {2, 3, 4} — scalar broadcasts to all 3\nvector s = v + {0, 1, 0}; // {1, 3, 3}',
            keyPoints: [
              'Operators: + - * /',
              'vector op float applies to all 3 components',
              'vector + vector adds component-by-component',
              '+= -= *= /= are shorthand assignment operators',
            ],
          },
        ],
        exercises: [
          {
            kind: 'mcq',
            id: 'arith-1',
            title: 'What is the result of `{1, 0, 0} * 3.0`?',
            explanation: 'Multiplying a vector by a scalar multiplies **every component**: `{1*3, 0*3, 0*3}` = `{3, 0, 0}`.',
            choices: [
              { text: '{3, 0, 0}', correct: true },
              { text: '3.0', correct: false },
              { text: '{1, 0, 0}', correct: false },
              { text: 'Error — can\'t mix vector and float', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'mcq',
            id: 'arith-5',
            title: 'What is the result of `{1, 2, 3} + 1.0`?',
            explanation: 'A float added to a vector **broadcasts** to all three components: `{1+1, 2+1, 3+1}` = `{2, 3, 4}`. Same rule as `*` — it\'s not just multiplication that broadcasts.',
            choices: [
              { text: '{2, 3, 4}', correct: true },
              { text: '{1, 2, 4}', correct: false, explanation: 'This would only add to the last component — the scalar applies to all three.' },
              { text: '{2, 2, 2}', correct: false },
              { text: 'Error — can\'t add vector and float', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'arith-2',
            title: 'Double every position — use the `*=` shorthand operator (not `= @P *`)',
            codeLines: [
              '// Multiply @P by 2 — scale the geometry up',
              '@P ___ 2.0;',
            ],
            answers: ['*='],
            hints: ['Multiply-and-assign operator: write *= , not = @P *'],
            explanation: '`@P *= 2.0;` multiplies each component of position by 2, doubling the scale of the geometry.',
            pointShape: 'sphere',
            pointCount: 150,
            xp: 15,
          },
          {
            kind: 'fill',
            id: 'arith-7',
            title: 'Stretch along X only',
            codeLines: [
              '// One multiply: X doubles, Y and Z stay as they are',
              '@P *= {___, ___, ___};',
            ],
            answers: ['2', '1', '1'],
            hints: ['How much X is multiplied by', 'Times 1 changes nothing', 'Times 1 changes nothing'],
            explanation: 'Between two vectors, x goes with x: `{2, 1, 1}` doubles X and leaves Y and Z alone, since times 1 changes nothing.',
            pointShape: 'sphere',
            pointCount: 300,
            xp: 15,
          },
          {
            kind: 'code',
            id: 'arith-9',
            title: 'Scale and lift',
            prompt: 'Combine two operators on this sphere: double its size, then shift every point up by 0.5.\n\nUse the shorthand assignment operators you just practiced.',
            starterCode: '// Double the size (scale @P), then shift up\n',
            solutionCode: '@P *= 2.0;\n@P.y += 0.5;\n',
            checks: [
              {
                description: 'Points are scaled up (average distance from center increased)',
                test: (pts) => {
                  const avgDist = pts.reduce((s, p) => s + Math.sqrt(p.P.x ** 2 + (p.P.y - 0.5) ** 2 + p.P.z ** 2), 0) / pts.length
                  return avgDist > 1.5
                },
              },
              {
                description: 'Points are shifted up by about 0.5',
                test: (pts) => {
                  const avgY = pts.reduce((s, p) => s + p.P.y, 0) / pts.length
                  return avgY > 0.3 && avgY < 0.7
                },
              },
              {
                // Same trap as attr-4: `@P.y = 0.5` has the right average and
                // the wrong shape.
                description: 'The shape survived the shift (not flattened onto one height)',
                test: (pts) => {
                  const ys = pts.map(p => p.P.y)
                  return Math.max(...ys) - Math.min(...ys) > 2.0
                },
              },
            ],
            pointShape: 'sphere',
            pointCount: 200,
            explanation: '`@P *= 2.0;` scales every point away from the origin (doubling the sphere\'s radius), then `@P.y += 0.5;` shifts the whole result upward.',
            xp: 25,
          },
        ],
      },

      // ── Lesson 2: modulo ─────────────────────────────────────────────────────
      {
        id: 'modulo',
        title: 'Modulo (%)',
        icon: '%',
        description: 'The remainder of a division, and why it repeats',
        learnCards: [
          {
            kind: 'learn',
            id: 'learn-mod-op',
            title: 'Modulo',
            body: '`%` gives the remainder of a division. As the number climbs, the remainder starts again at 0, which is what makes patterns repeat.',
            codeExample: 'int r = 7 % 3;        // 1\n@Cd = set(@ptnum % 2, 0, 0);  // one point in two',
          },
        ],
        exercises: [
          {
            kind: 'fill',
            id: 'modop-1',
            title: 'Compute the remainder',
            codeLines: [
              '// 4 goes into 10 twice (8). What is left?',
              'int r = 10 % 4;  // r = ___',
            ],
            answers: ['2'],
            hints: ['10 minus 8'],
            explanation: '`10 % 4 = 2`: 4 × 2 = 8, and 10 − 8 leaves 2.',
            xp: 10,
          },
          {
            kind: 'mcq',
            id: 'arith-8',
            title: 'What does `5 % 2` evaluate to?',
            explanation: '5 divided by 2 is 2 with a remainder of 1 (2×2=4, 5-4=1). Modulo always gives you that leftover remainder.',
            choices: [
              { text: '1', correct: true },
              { text: '2.5', correct: false },
              { text: '0', correct: false },
              { text: '10', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'modop-2',
            title: 'Two remainders',
            codeLines: [
              'int a = 9 % 3;  // a = ___',
              'int b = 2 % 3;  // b = ___',
            ],
            answers: ['0', '2'],
            hints: ['3 goes into 9 exactly', '3 does not go into 2 at all'],
            explanation: '`9 % 3 = 0`: the division is exact, nothing is left. `2 % 3 = 2`: 3 does not fit into 2, so all of it is left.',
            xp: 15,
          },
          {
            kind: 'fill',
            id: 'arith-6',
            title: 'Use the modulo operator, and compute its result',
            codeLines: [
              '// Fill in the operator that computes a remainder,',
              '// then the value it produces for 7 and 3.',
              'float r = 7.0 ___ 3.0;  // r = ___',
            ],
            answers: ['%', '1'],
            hints: ['The remainder operator (not the result)', 'The remainder of 7 divided by 3'],
            explanation: '`7 % 3 = 1` — 3 goes into 7 twice (6), leaving a remainder of 1. Modulo is very useful for repeating patterns, which you\'ll use a lot later.',
            xp: 15,
          },
          {
            kind: 'mcq',
            id: 'modop-3',
            title: 'Points 0 to 6 run `@ptnum % 3`. Which values come out?',
            explanation: 'The remainder climbs 0, 1, 2, then starts again at 0: every 3 points the same value comes back. That is the whole trick behind repeating patterns.',
            choices: [
              { text: '0 1 2 0 1 2 0', correct: true },
              { text: '0 1 2 3 4 5 6', correct: false, explanation: 'That is @ptnum itself. % 3 brings it back to 0 every 3 points.' },
              { text: '0 0 0 1 1 1 2', correct: false, explanation: 'That is the whole-number division @ptnum / 3, not the remainder.' },
              { text: '1 2 3 1 2 3 1', correct: false, explanation: 'A remainder of a division by 3 never reaches 3: it stays between 0 and 2.' },
            ],
            xp: 10,
          },
          {
            kind: 'mcq',
            id: 'modop-4',
            title: 'A grid has 100 points. How many different values can `@ptnum % 4` take?',
            explanation: 'A remainder by 4 is always 0, 1, 2 or 3: four values, however many points there are. Each one comes back 25 times.',
            choices: [
              { text: '4', correct: true },
              { text: '100', correct: false, explanation: 'The remainder never reaches 4, so it cannot take 100 values.' },
              { text: '25', correct: false, explanation: '25 is how many times each value comes back.' },
              { text: '3', correct: false, explanation: 'Do not forget 0: the values are 0, 1, 2 and 3.' },
            ],
            xp: 10,
          },
          {
            kind: 'code',
            id: 'modop-5',
            title: 'One point in two',
            prompt: 'Light every other point red, using `%` on `@ptnum`.',
            starterCode: '// @ptnum % 2 is 0, 1, 0, 1…\n@Cd = set(___, 0, 0);\n',
            solutionCode: '@Cd = set(@ptnum % 2, 0, 0);\n',
            checks: [
              {
                description: 'The code uses %',
                test: (_pts, _out, code) => /%/.test(code),
              },
              {
                // Either parity is right: odd points lit or even points lit.
                description: 'Every other point is red, the ones between are not',
                test: (pts) => pts.length > 2 && pts.every((p, i) => i === 0 || (p.Cd.x > 0.5) !== (pts[i - 1].Cd.x > 0.5)),
              },
            ],
            pointShape: 'grid',
            pointCount: 100,
            startWithStarter: true,
            explanation: '`@ptnum % 2` is 0 on even points and 1 on odd ones, so the red channel switches on every other point. `1 - @ptnum % 2` lights the other half.',
            xp: 20,
          },
        ],
      },

      // ── Lesson 3: fit() — remapping ranges ──────────────────────────────────
      {
        id: 'fit-remap',
        title: 'fit() — remapping ranges',
        icon: '🎯',
        description: 'Turn any range of values into another range',
        learnCards: [
          {
            kind: 'learn',
            id: 'learn-fit-1',
            title: 'Remapping values with fit()',
            inProduction: '`fit()` is the glue between anything and anything else. Noise comes out −1 to 1, opacity wants 0 to 1, a scale wants 0.5 to 3 — `fit()` is the single line that connects them, and it is probably the function you will type most often.',
            body: '`fit(x, omin, omax, nmin, nmax)` is one of the most useful VEX functions.\n\nIt **remaps** a value from one range into another. If `x` is in `[omin, omax]`, the result is in `[nmin, nmax]`.\n\nExample: Y position goes from -1 to 1. You want to use it as a color (0 to 1). `fit(@P.y, -1, 1, 0, 1)` does exactly that.\n\nTwo shortcuts exist for the common case where the input is already 0–1: `fit01(x, nmin, nmax)` is exactly `fit(x, 0, 1, nmin, nmax)`, `fit10(x, nmin, nmax)` is the same but with the input direction reversed. **All three clamp**: an `x` outside the range they assume gives the nearest edge of `[nmin, nmax]`. `efit()` is the version that keeps going past it.',
            codeExample: '// Map Y height (-1..1) to a 0..1 range\nfloat t = fit(@P.y, -1.0, 1.0, 0.0, 1.0);\n\n// t = 0 at the bottom, 1 at the top\n@Cd = set(t, 0.0, 0.0); // dark red → bright red\n\n// fit01: input already 0..1, remap to a custom range\nfloat brightness = fit01(t, 0.2, 0.9);',
            keyPoints: [
              'fit(x, omin, omax, nmin, nmax) remaps a range',
              'Useful for turning positions into color values',
              'fit01(x, nmin, nmax) is exactly fit(x, 0, 1, nmin, nmax)',
              'fit/fit01/fit10 clamp to the new range — efit() does not',
            ],
          },
        ],
        exercises: [
          {
            kind: 'mcq',
            id: 'fit-1',
            title: 'What does `fit(5, 0, 10, 0, 100)` return?',
            explanation: '5 is exactly halfway between 0 and 10. Halfway in the new range `[0, 100]` is **50**.',
            choices: [
              { text: '50', correct: true },
              { text: '5', correct: false },
              { text: '100', correct: false },
              { text: '10', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'code',
            id: 'fit-2',
            title: 'Height gradient',
            prompt: 'Color the points based on their height (Y position).\n\nYou need a gradient from black to red: the bottom should be dark, the top bright red.\n\nWatch out: the sphere is centered, so its Y values range from about -1 to +1 — not 0 to 1.',
            starterCode: '// Use fit() to remap @P.y from (-1..1) to (0..1)\n// Then assign the result to @Cd.x\n// Set @Cd.y and @Cd.z to 0\n',
            solutionCode: 'float t = fit(@P.y, -1.0, 1.0, 0.0, 1.0);\n@Cd = set(t, 0.0, 0.0);\n',
            checks: [
              {
                description: 'Green and blue channels are near zero — a pure red gradient',
                test: (pts) => pts.every(p => p.Cd.y < 0.1 && p.Cd.z < 0.1),
              },
              {
                description: 'Red channel stays within 0–1 (fit() correctly remaps -1..1)',
                test: (pts) => pts.every(p => p.Cd.x >= -0.05 && p.Cd.x <= 1.05),
              },
              {
                description: 'Top points have a brighter red than bottom points',
                test: (pts) => {
                  const top = pts.filter(p => p.P.y > 0.6)
                  const bot = pts.filter(p => p.P.y < -0.6)
                  if (top.length < 3 || bot.length < 3) return false
                  const avgTopR = top.reduce((s, p) => s + p.Cd.x, 0) / top.length
                  const avgBotR = bot.reduce((s, p) => s + p.Cd.x, 0) / bot.length
                  return avgTopR > avgBotR + 0.3
                },
              },
            ],
            pointShape: 'sphere',
            pointCount: 200,
            explanation: '`fit(@P.y, -1, 1, 0, 1)` maps -1→0 and +1→1. Assigning to `@Cd.x` alone (with @Cd.y and @Cd.z at 0) makes it a red gradient from black (bottom) to red (top).',
            xp: 25,
          },
          {
            kind: 'mcq',
            id: 'fit-6',
            title: 'Which function is shorthand for `fit(x, 0, 1, nmin, nmax)`?',
            explanation: '`fit01(x, nmin, nmax)` exists specifically for the very common case where your input is already known to be 0–1 (most noise and mask values are) — it saves you typing the `0, 1` every time.',
            choices: [
              { text: 'fit01(x, nmin, nmax)', correct: true },
              { text: 'fit10(x, nmin, nmax)', correct: false, explanation: 'That one is the reversed version — 1→nmin, 0→nmax.' },
              { text: 'clamp(x, nmin, nmax)', correct: false },
              { text: 'lerp(x, nmin, nmax)', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'fit-3',
            title: 'Remap a value that\'s already 0–1',
            codeLines: [
              '// n is already 0-1: 0 at the bottom, 1 at the top. Remap it',
              '// to 0.2-0.9 so no point is fully black, nor fully white.',
              'float n = @P.y * 0.5 + 0.5;',
              'float c = ___(n, 0.2, 0.9);',
              '@Cd = set(c, c, c);',
            ],
            answers: ['fit01'],
            hints: ['The fit variant for inputs that are already 0–1'],
            explanation: '`fit01(n, nmin, nmax)` is shorthand for `fit(n, 0, 1, nmin, nmax)` — use it whenever the input is already known to be 0–1. In the preview, no point is ever pure black or pure white: the whole gradient lives inside 0.2–0.9.',
            xp: 15,
            pointShape: 'sphere',
            pointCount: 200,
          },
          {
            kind: 'mcq',
            id: 'fit-4',
            title: 'What does `fit01(1.5, 0, 10)` return?',
            explanation: '`fit01()` clamps: an input past 1 counts as 1, so the result stops at the top of the range, 10. `fit()` and `fit10()` do the same. If you want it to keep going (15 here), use `efit(1.5, 0, 1, 0, 10)`: the one remap function that does not clamp.',
            choices: [
              { text: '15 — fit01 keeps going past the target range', correct: false },
              { text: '10 — fit01 clamps x to 1 first', correct: true },
              { text: '0 — fit01 clamps x to 0 first', correct: false },
              { text: 'A runtime error, since x is outside 0–1', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'code',
            id: 'fit-5',
            title: 'Side-to-side gradient',
            prompt: 'Color the points based on their X position this time, not Y.\n\nThe sphere\'s X values range from about -1 to +1. Blend from blue (left, X=-1) to yellow (right, X=+1). Yellow is red plus green, so `set()` can build it from your 0–1 value.',
            starterCode: '// Remap @P.x from (-1..1) to (0..1), then build the colour with set()\n',
            solutionCode: 'float t = fit(@P.x, -1.0, 1.0, 0.0, 1.0);\n@Cd = set(t, t, 1 - t);\n',
            checks: [
              {
                description: 'Left points (X < -0.6) and right points (X > 0.6) have different colors',
                test: (pts) => {
                  const left = pts.filter(p => p.P.x < -0.6)
                  const right = pts.filter(p => p.P.x > 0.6)
                  if (left.length < 3 || right.length < 3) return false
                  const avg = (arr: typeof pts, c: 'x' | 'y' | 'z') => arr.reduce((s, p) => s + p.Cd[c], 0) / arr.length
                  const dx = avg(left, 'x') - avg(right, 'x')
                  const dy = avg(left, 'y') - avg(right, 'y')
                  const dz = avg(left, 'z') - avg(right, 'z')
                  return Math.sqrt(dx * dx + dy * dy + dz * dz) > 0.3
                },
              },
            ],
            pointShape: 'sphere',
            pointCount: 200,
            explanation: 'Same recipe as the height gradient, just driven by `@P.x` instead of `@P.y`: `fit()` works the same on any axis. `set(t, t, 1 - t)` is blue on the left and red plus green, yellow, on the right.',
            xp: 25,
          },
        ],
      },

      // ── Lesson 3: length() & distance() ──────────────────────────────────────
      {
        id: 'vectors',
        title: 'length() & distance()',
        icon: '📏',
        description: 'Measure how far a point is',
        learnCards: [
          {
            kind: 'learn',
            id: 'learn-vec-1',
            title: 'Measuring a distance',
            inProduction: 'Distance is the base of every falloff: a shockwave that fades away from its source, a magnet that only grabs nearby points, a glow around a spot.',
            body: '`length(@P)` returns how far the point is from the centre `{0, 0, 0}`: one float, never negative. Off-axis it is the straight line, so `length({3, 4, 0})` is 5, not 7.\n\n`distance(a, b)` measures from any point you choose: `distance(@P, {0.5, 0, 0.5})`.\n\nStore it in a variable and turn it into a colour or a height with `fit()`.',
            codeExample: 'float d = distance(@P, {0.5, 0, 0.5});\n@Cd = fit(d, 0, 1, 1, 0);',
            keyPoints: [
              'length(@P) = how far from the centre',
              'distance(a, b) = how far apart two points are',
              'Both return one float, never negative',
              'd is just a variable name: the functions are length() and distance()',
            ],
          },
        ],
        exercises: [
          {
            kind: 'mcq',
            id: 'vec-9',
            title: 'What does `length({0, -2, 0})` return?',
            explanation: '`{0, -2, 0}` is 2 units below the centre. A distance says how far, never which way, so it is **2**.',
            choices: [
              { text: '2', correct: true },
              { text: '-2', correct: false, explanation: 'A distance is never negative: below the centre is still 2 away.' },
              { text: '0', correct: false },
              { text: '4', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'mcq',
            id: 'vec-1',
            title: 'What does `length({0, 3, 4})` return?',
            explanation: '3 along one axis and 4 along another: the straight line back to the centre is **5** long. Houdini computes √(3² + 4²) = √25 for you.',
            choices: [
              { text: '5.0', correct: true },
              { text: '7.0', correct: false, explanation: '7 is going 3 then 4 along the edges. The straight line is shorter.' },
              { text: '3.5', correct: false },
              { text: '25.0', correct: false, explanation: '25 is before the square root: √25 = 5.' },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'vec-3',
            title: 'Grey by distance',
            codeLines: [
              '// How far is this point from the centre?',
              'float d = ___(@P);',
              '// d as a grey level: black at the centre, brighter farther out',
              '@Cd = set(___, d, d);',
            ],
            answers: ['length', 'd'],
            hints: ['The function that measures from the centre', 'The variable we just computed'],
            explanation: '`length(@P)` gives the distance from the centre. The same value on all three channels is a grey: black at the centre, brighter farther out, in rings.',
            xp: 15,
            pointShape: 'grid',
            pointCount: 900,
          },
          {
            kind: 'mcq',
            id: 'vec-8',
            title: 'Which line measures how far each point is from `{0, 1, 0}`?',
            explanation: '`distance()` takes the two points and returns how far apart they are. `length(@P)` always measures from the centre `{0, 0, 0}`.',
            choices: [
              { text: 'distance(@P, {0, 1, 0})', correct: true },
              { text: 'length(@P)', correct: false, explanation: 'That measures from the centre {0, 0, 0}, not from {0, 1, 0}.' },
              { text: 'length({0, 1, 0})', correct: false, explanation: 'That is the length of {0, 1, 0} itself: 1, for every point.' },
              { text: 'distance(@P)', correct: false, explanation: 'distance() needs two points: from where, to where.' },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'vec-6',
            title: 'A spot of light',
            codeLines: [
              '// How far is each point from {0.5, 0, 0.5}?',
              'float d = ___(@P, {0.5, 0, 0.5});',
              '// 1 on that point, 0 from one unit away',
              '@Cd = fit(d, 0, 1, 1, 0);',
            ],
            answers: ['distance'],
            hints: ['The function that takes two points'],
            explanation: '`distance(@P, {0.5, 0, 0.5})` is 0 on that point and grows around it. `fit(d, 0, 1, 1, 0)` turns it into a brightness: white on the spot, black from one unit away.',
            xp: 15,
            pointShape: 'grid',
            pointCount: 900,
          },
          {
            kind: 'code',
            id: 'vec-10',
            title: 'Light a spot',
            prompt: 'Light the grid around the point `{-0.5, 0, 0.5}`:\n\n- **White** on that point\n- **Fading** in a straight line to black one unit away\n- **Black** everywhere farther than that',
            starterCode: '// The spot is at {-0.5, 0, 0.5}.\n',
            solutionCode: 'float d = distance(@P, {-0.5, 0, 0.5});\n@Cd = fit(d, 0, 1, 1, 0);\n',
            explanation: '`distance()` measures from the spot, and `fit(d, 0, 1, 1, 0)` turns 0–1 into 1–0 and stops at the edges, so everything past one unit stays black. `length(@P - {-0.5, 0, 0.5})` measures the same distance.',
            checks: [
              {
                description: 'The point {-0.5, 0, 0.5} is white',
                test: (pts) => {
                  const dd = (p: { P: { x: number; y: number; z: number } }) => Math.hypot(p.P.x + 0.5, p.P.y, p.P.z - 0.5)
                  const c = pts.reduce((a, p) => (dd(p) < dd(a) ? p : a), pts[0])
                  return c.Cd.x > 0.9 && c.Cd.y > 0.9 && c.Cd.z > 0.9
                },
              },
              {
                description: 'It fades in a straight line, from white to black at a distance of 1',
                test: (pts) => pts.every(p => {
                  const e = Math.max(0, 1 - Math.hypot(p.P.x + 0.5, p.P.y, p.P.z - 0.5))
                  return Math.abs(p.Cd.x - e) < 0.02 && Math.abs(p.Cd.y - e) < 0.02 && Math.abs(p.Cd.z - e) < 0.02
                }),
              },
              {
                description: 'Points farther than 1 stay black',
                test: (pts) => pts.filter(p => Math.hypot(p.P.x + 0.5, p.P.y, p.P.z - 0.5) > 1.02).every(p => Math.abs(p.Cd.x) + Math.abs(p.Cd.y) + Math.abs(p.Cd.z) < 0.03),
              },
            ],
            xp: 25,
            pointShape: 'grid',
            pointCount: 900,
          },
        ],
      },

      // ── Lesson 4: normalize() ─────────────────────────────────────────────────
      {
        id: 'normalize',
        title: 'normalize()',
        icon: '↗️',
        description: 'Keep the direction, drop the length',
        learnCards: [
          {
            kind: 'learn',
            id: 'learn-norm-1',
            title: 'normalize(): direction only',
            inProduction: 'Debris pushed outwards at an even speed, a shell grown around a shape, a point nudged along its normal: each is a direction of length 1 times a distance.',
            body: 'A vector says which way it points and how long it is. `normalize(v)` keeps the way and sets the length to exactly 1.\n\n`normalize(@P)` is the direction straight away from the centre. Multiply it by a distance and every point moves exactly that much: `@P += normalize(@P) * 0.2;`.\n\n`normalize({0, 0, 0})` returns `{0, 0, 0}`: there is no direction to keep.',
            codeExample: '// every point moves 0.2 away from the centre\n@P += normalize(@P) * 0.2;',
            keyPoints: [
              'normalize(v) = same direction, length 1',
              'normalize(@P) = straight away from the centre',
              'direction * distance = a move of exactly that distance',
              'normalize({0, 0, 0}) = {0, 0, 0}',
            ],
          },
        ],
        exercises: [
          {
            kind: 'mcq',
            id: 'vec-2',
            title: 'What does `normalize({0, 0, 9})` return?',
            explanation: '`normalize` keeps the direction but forces length = 1. `{0, 0, 9}` points in +Z, so normalized → `{0, 0, 1}`.',
            choices: [
              { text: '{0, 0, 1}', correct: true },
              { text: '{0, 0, 9}', correct: false },
              { text: '{0, 0, 0.5}', correct: false },
              { text: '9.0', correct: false, explanation: 'That is its length. normalize() returns a vector.' },
            ],
            xp: 10,
          },
          {
            kind: 'mcq',
            id: 'vec-7',
            title: 'Why does `normalize({0, 0, 0})` return `{0, 0, 0}` instead of crashing?',
            explanation: 'The zero vector has no direction to preserve, so dividing by its (zero) length would be undefined. VEX plays it safe and just returns the zero vector instead of erroring.',
            choices: [
              { text: 'The zero vector has no direction, so VEX safely returns zero instead of dividing by zero', correct: true },
              { text: 'It throws a runtime error', correct: false },
              { text: 'It returns {1, 1, 1}', correct: false },
              { text: 'It returns a random direction', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'mcq',
            id: 'norm-2',
            title: 'Which line moves every point exactly 0.3 away from the centre?',
            explanation: '`normalize(@P)` is the direction away from the centre, 1 unit long. Times 0.3, it is a step of exactly 0.3 in that direction, the same for every point.',
            choices: [
              { text: '@P += normalize(@P) * 0.3;', correct: true },
              { text: '@P += @P * 0.3;', correct: false, explanation: 'Points far from the centre move more than points near it: that scales the shape.' },
              { text: '@P = normalize(@P) * 0.3;', correct: false, explanation: 'That puts every point at 0.3 from the centre: they all land on one small circle.' },
              { text: '@P *= 0.3;', correct: false, explanation: 'That shrinks the shape to 30%.' },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'norm-3',
            title: 'Grow the grid evenly',
            codeLines: [
              '// Push every point 0.3 away from the centre',
              '@P += ___(@P) * 0.3;',
            ],
            answers: ['normalize'],
            hints: ['The function that keeps the direction and sets the length to 1'],
            explanation: 'Every point steps 0.3 outwards, so the grid grows by the same margin all around. The point at the very centre has no direction and stays put.',
            xp: 15,
            pointShape: 'grid',
            pointCount: 900,
          },
        ],
      },

      // ── Lesson 5: clamp() & lerp() ────────────────────────────────────────────
      {
        id: 'clamp-lerp',
        title: 'clamp() & lerp()',
        icon: '🔀',
        description: 'Constrain a range, then blend across it',
        learnCards: [
          {
            kind: 'learn',
            id: 'learn-clamp-lerp-1',
            title: 'clamp() and lerp()',
            inProduction: '`clamp()` is a safety rail: it stops one noise spike from launching a point into orbit. `lerp()` is how anything transitions — a dissolve, a morph, a wipe are all a 0-to-1 blend between two states.',
            body: '`clamp(x, min, max)` forces a value to stay inside a range — anything below `min` becomes `min`, anything above `max` becomes `max`. It\'s the easiest way to squeeze a distance (or anything unbounded) into a clean 0–1 range before using it as a color.\n\n`lerp(a, b, t)` **interpolates** between two values. At `t=0` you get `a`, at `t=1` you get `b`, in between you get a smooth mix. Works on floats and vectors alike. Unlike `fit()`, `lerp()` does **not** clamp `t` — if you pass `t=1.5`, it overshoots past `b`.',
            codeExample: 'float dist = length(@P);\nfloat t = clamp(dist, 0.0, 1.0); // force into 0..1\n\nfloat  midway = lerp(10.0, 20.0, 0.5);          // 15.0\nvector mix    = lerp({0,0,0}, {10,10,10}, 0.25); // {2.5, 2.5, 2.5}\n\n// lerp does NOT clamp t — this overshoots past b\nfloat over = lerp(0.0, 10.0, 1.5); // 15.0, past b!',
            keyPoints: [
              'clamp(x, min, max) keeps a value inside [min, max]',
              'lerp(a, b, t) → interpolates between a and b',
              'lerp works on both floats and vectors',
              'lerp does not clamp t — combine with clamp() if needed',
            ],
          },
        ],
        exercises: [
          {
            kind: 'mcq',
            id: 'cl-1',
            title: 'What does `clamp(15, 0, 10)` return?',
            explanation: '15 is above the max of 10, so it gets clamped down to **10**.',
            choices: [
              { text: '10', correct: true },
              { text: '15', correct: false },
              { text: '0', correct: false },
              { text: '5', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'cl-2',
            title: 'Keep a value inside a range',
            codeLines: [
              '// raw overshoots way past 1 near the top — clamp it',
              '// into 0..1 before using it as a color channel.',
              'float raw  = @P.y * 2.0;',
              'float safe = ___(raw, 0.0, 1.0);',
              '@Cd = set(safe, 0.1, 0.2);',
            ],
            answers: ['clamp'],
            hints: ['Forces a value to stay inside [min, max]'],
            explanation: '`clamp(raw, 0.0, 1.0)` is the standard way to keep any computed value inside a safe range. Look at the preview: red ramps up the sphere, then **saturates** — the whole upper region is equally red because everything past 1.0 got clamped down to exactly 1.0.',
            xp: 15,
            pointShape: 'sphere',
            pointCount: 200,
          },
          {
            kind: 'mcq',
            id: 'cl-3',
            title: 'What does `lerp(10, 20, 0.5)` return?',
            explanation: '`t=0.5` is exactly halfway between 10 and 20 — that\'s **15**.',
            choices: [
              { text: '15', correct: true },
              { text: '10', correct: false },
              { text: '20', correct: false },
              { text: '30', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'mcq',
            id: 'cl-4',
            title: 'What does `lerp({0,0,0}, {10,10,10}, 0.25)` return?',
            explanation: '`lerp` interpolates each component the same way: `0 + (10-0)*0.25 = 2.5` for every axis.',
            choices: [
              { text: '{2.5, 2.5, 2.5}', correct: true },
              { text: '{0, 0, 0}', correct: false },
              { text: '{10, 10, 10}', correct: false },
              { text: '{0.25, 0.25, 0.25}', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'mcq',
            id: 'cl-5',
            title: 'Does `lerp(a, b, 1.5)` automatically clamp t to stay between a and b?',
            explanation: 'No — `lerp()` always applies the math as-is. `t=1.5` overshoots past `b`. If you need the result to stay within `[a, b]`, `clamp()` t yourself. Careful: `fit()` is different, it does clamp.',
            choices: [
              { text: 'No — it overshoots past b. Combine with clamp() if you need to stay in range', correct: true },
              { text: 'Yes — t is always clamped to 0–1 automatically', correct: false },
              { text: 'It throws a runtime error', correct: false },
              { text: 'It silently returns a unchanged', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'cl-6',
            title: 'Blend two colors',
            codeLines: [
              '// Blend from blue (bottom) to yellow (top) based on height',
              'float t = fit(@P.y, -1.0, 1.0, 0.0, 1.0);',
              '@Cd = ___({0, 0, 1}, {1, 1, 0}, t);',
            ],
            answers: ['lerp'],
            hints: ['Interpolates between two colors based on t'],
            explanation: '`lerp(a, b, t)` is the standard way to blend between two colors — it works exactly the same on vectors as on floats, interpolating each channel. The preview shows the result: pure blue at t=0, pure yellow at t=1, every mix in between.',
            xp: 15,
            pointShape: 'sphere',
            pointCount: 200,
          },
        ],
      },

      // ── Lesson 5: dot() & cross() ─────────────────────────────────────────────
      {
        id: 'dot-cross',
        title: 'dot() & cross()',
        icon: '✳️',
        description: 'Measure alignment and find perpendicular directions',
        learnCards: [
          {
            kind: 'learn',
            id: 'learn-dot-cross-1',
            title: 'dot() and cross()',
            inProduction: '`dot()` against a light direction is the basis of every diffuse shader; `dot()` against the camera direction is how you find rim-lit edges or hide backfacing points. `cross()` builds the perpendicular axis you need to spin points around an arbitrary axis.',
            body: '`dot(a, b)` returns a single float: the **dot product**. It measures how aligned two vectors are. If both are unit vectors, `dot(a, b)` ranges from **-1** (opposite directions) to **+1** (same direction), with **0** meaning perpendicular.\n\n`cross(a, b)` returns a **vector** that is perpendicular to both `a` and `b` — useful for finding "the direction sideways" relative to two other directions (like building a local coordinate frame).',
            codeExample: 'vector a = {1, 0, 0};\nvector b = {0, 1, 0};\nfloat  d = dot(a, b);    // 0.0 (perpendicular)\nfloat  d2 = dot(a, a);   // 1.0 (same direction as itself)\n\nvector c = cross(a, b);  // {0, 0, 1} — perpendicular to both a and b',
            keyPoints: [
              'dot(a, b) → float: measures alignment (-1 to 1)',
              'dot(a, b) = 0 means a and b are perpendicular',
              'cross(a, b) → vector: perpendicular to both a and b',
            ],
          },
        ],
        exercises: [
          {
            kind: 'mcq',
            id: 'dc-1',
            title: 'What does `dot({1, 0, 0}, {0, 1, 0})` return?',
            explanation: 'These two vectors are perpendicular (one points along X, the other along Y), so their dot product is **0**.',
            choices: [
              { text: '0.0', correct: true },
              { text: '1.0', correct: false },
              { text: '-1.0', correct: false },
              { text: '{0, 0, 0}', correct: false, explanation: 'dot() always returns a float, never a vector — that\'s cross()\'s job.' },
            ],
            xp: 10,
          },
          {
            kind: 'mcq',
            id: 'dc-2',
            title: 'What does `dot({1, 0, 0}, {-1, 0, 0})` return?',
            explanation: 'These two unit vectors point in exactly **opposite** directions, so their dot product is **-1**.',
            choices: [
              { text: '-1.0', correct: true },
              { text: '0.0', correct: false },
              { text: '1.0', correct: false },
              { text: '2.0', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'dc-3',
            title: 'Measure alignment with "up"',
            codeLines: [
              '// Check how aligned the normal is with the world "up" direction',
              'vector up = {0, 1, 0};',
              'float alignment = ___(@N, up);',
            ],
            answers: ['dot'],
            hints: ['Returns -1 to 1 based on how aligned two vectors are'],
            explanation: '`dot(@N, up)` is exactly how you\'d measure "is this surface facing up, down, or sideways" — a very common VEX pattern.',
            xp: 15,
          },
          {
            kind: 'mcq',
            id: 'dc-4',
            title: 'What does `cross({1, 0, 0}, {0, 1, 0})` return?',
            explanation: '`cross()` returns a vector perpendicular to both inputs. X crossed with Y gives Z: `{0, 0, 1}`.',
            choices: [
              { text: '{0, 0, 1}', correct: true },
              { text: '0.0', correct: false, explanation: 'That\'s dot()\'s return type — cross() always returns a vector.' },
              { text: '{1, 1, 0}', correct: false },
              { text: '{1, 0, 0}', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'code',
            id: 'dc-5',
            title: 'Shade by upward-facing normal',
            prompt: 'Color each point based on how much its surface normal points "up" (the +Y direction).\n\nUse `dot()` to measure the alignment between `@N` and `{0,1,0}` — that gives you a value from -1 to 1. Remap it to 0–1 with `fit()`, then use it as a grayscale color (same value on all 3 channels).',
            starterCode: '// 1. dot(@N, up) → alignment from -1 to 1\n// 2. fit() that into 0..1\n// 3. @Cd = set(t, t, t)\n',
            solutionCode: 'float align = dot(@N, {0.0, 1.0, 0.0});\nfloat t = fit(align, -1.0, 1.0, 0.0, 1.0);\n@Cd = set(t, t, t);\n',
            checks: [
              {
                description: 'Top points (facing up) are brighter than bottom points (facing down)',
                test: (pts) => {
                  const top = pts.filter(p => p.N.y > 0.6)
                  const bot = pts.filter(p => p.N.y < -0.6)
                  if (top.length < 3 || bot.length < 3) return false
                  const avgTop = top.reduce((s, p) => s + p.Cd.x, 0) / top.length
                  const avgBot = bot.reduce((s, p) => s + p.Cd.x, 0) / bot.length
                  return avgTop > avgBot + 0.3
                },
              },
              {
                description: 'Color stays grayscale (R, G and B channels match)',
                test: (pts) => pts.every(p => Math.abs(p.Cd.x - p.Cd.y) < 0.05 && Math.abs(p.Cd.y - p.Cd.z) < 0.05),
              },
            ],
            pointShape: 'sphere',
            pointCount: 200,
            showSurface: true,
            explanation: 'On this sphere, the normal `@N` points straight outward, so `dot(@N, up)` is highest at the top pole and lowest at the bottom — `fit()` turns that into a clean 0–1 brightness value. The translucent shell is there to show WHY: a normal only means something relative to a surface — a bare, disconnected point cloud in real Houdini wouldn\'t have one unless it actually came from a surface like this.',
            xp: 30,
          },
        ],
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════════
  // MODULE 3 — Control Flow
  // ══════════════════════════════════════════════════════════════════════════
  {
    id: 'control',
    title: 'Control Flow',
    icon: '🔀',
    tier: 1,
    lessons: [
      {
        id: 'conditionals',
        title: 'If / Else',
        icon: '❓',
        description: 'Branch logic based on conditions',
        learnCards: [
          {
            kind: 'learn',
            id: 'learn-if-1',
            title: 'Conditional logic in VEX',
            inProduction: 'Conditionals let one wrangle handle a whole shot: points below the waterline turn blue, chunks more than 5 units from the impact stay still, every third building gets a different roof. One node, many rules.',
            body: 'VEX uses the same `if/else` syntax as C. The condition goes in parentheses; the body in curly braces.\n\nYou can compare:\n- Numbers: `<`, `>`, `<=`, `>=`, `==`, `!=`\n- The `%` (modulo) operator is useful for patterns: `@ptnum % 2 == 0` is true for every other point.\n\nConditions can be combined with `&&` (and) and `||` (or).\n\nFor more than two outcomes, chain with `else if`: it checks the first condition, then only checks the next one if the first was false, and so on — only one branch ever runs.',
            codeExample: '// Branch based on position\nif (@P.y > 0.0) {\n    @Cd = {1, 1, 0}; // top: yellow\n} else {\n    @Cd = {0, 0, 1}; // bottom: blue\n}\n\n// Checkerboard pattern\nif (@ptnum % 2 == 0) {\n    @Cd = {1, 1, 1};\n}\n\n// Three-way split with else if\nif (@P.y > 0.3) {\n    @Cd = {1, 1, 0};   // top\n} else if (@P.y < -0.3) {\n    @Cd = {0, 0, 1};   // bottom\n} else {\n    @Cd = {1, 1, 1};   // middle\n}',
            keyPoints: [
              'if (condition) { ... } else { ... }',
              'Comparison: == != < > <= >=',
              'Combine: && (and), || (or)',
              'else if chains more than two outcomes',
              '% modulo: useful for alternating patterns',
            ],
          },
        ],
        exercises: [
          {
            kind: 'mcq',
            id: 'if-1',
            title: 'Which is valid VEX syntax for an if statement?',
            explanation: 'VEX uses C-style if: condition in parentheses, body in curly braces, semicolon on the inner statement.',
            choices: [
              { text: 'if (@P.y > 0) { @Cd = {1,1,0}; }', correct: true },
              { text: 'if @P.y > 0: @Cd = {1,1,0}', correct: false },
              { text: 'when (@P.y > 0) { @Cd = {1,1,0}; }', correct: false },
              { text: '@P.y > 0 then @Cd = {1,1,0}', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'if-fill',
            title: 'Write a condition',
            codeLines: [
              '// Color even-indexed points orange, odd points purple',
              'if (@ptnum ___ 2 ___ 0) {',
              '    @Cd = {1.0, 0.4, 0.0};',
              '} else {',
              '    @Cd = {0.5, 0.0, 1.0};',
              '}',
            ],
            answers: ['%', '=='],
            hints: ['Modulo operator', 'Equality comparison'],
            explanation: '`@ptnum % 2 == 0` is true for even indices (0, 2, 4…). This creates an alternating pattern across all points.',
            xp: 15,
            pointShape: 'sphere',
            pointCount: 150,
          },
          {
            kind: 'mcq',
            id: 'if-3',
            title: 'What does `@P.y > 0 && @ptnum % 2 == 0` check for?',
            explanation: '`&&` requires **both** sides to be true. This is true only for points that are in the upper half AND have an even index — not either one alone.',
            choices: [
              { text: 'The point is in the upper half AND has an even index', correct: true },
              { text: 'The point is in the upper half OR has an even index', correct: false },
              { text: 'Only the upper-half condition matters', correct: false },
              { text: 'Only the even-index condition matters', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'if-4',
            title: 'Combine two conditions with AND',
            codeLines: [
              '// Paint white only if the point is in the top half AND has an even index',
              'if (@P.y > 0 ___ @ptnum % 2 == 0) {',
              '    @Cd = {1.0, 1.0, 1.0};',
              '}',
            ],
            answers: ['&&'],
            hints: ['Both conditions must be true'],
            explanation: '`&&` (AND) only lets the branch run when every condition on either side is true.',
            xp: 15,
            pointShape: 'sphere',
            pointCount: 150,
          },
          {
            kind: 'mcq',
            id: 'if-5',
            title: 'What does `@P.y > 0.3 || @P.y < -0.3` check for?',
            explanation: '`||` only needs **one** side to be true. This matches points that are either well above the middle OR well below it — the middle band is excluded.',
            choices: [
              { text: 'The point is far from the middle (above 0.3 OR below -0.3)', correct: true },
              { text: 'The point is exactly in the middle band', correct: false },
              { text: 'Both conditions must be true at once', correct: false },
              { text: 'Neither condition can ever be true', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'if-6',
            title: 'Chain a third branch with else if',
            codeLines: [
              '// Three-way split: top = yellow, bottom = blue, middle = white',
              'if (@P.y > 0.3) {',
              '    @Cd = {1.0, 1.0, 0.0};',
              '} ___ (@P.y < -0.3) {',
              '    @Cd = {0.0, 0.0, 1.0};',
              '} else {',
              '    @Cd = {1.0, 1.0, 1.0};',
              '}',
            ],
            answers: ['else if'],
            hints: ['Keyword pair for "otherwise, if this other condition is true"'],
            explanation: '`else if` is checked only when the first `if` was false — chaining several lets you split into more than two outcomes, and only one branch ever runs.',
            xp: 20,
            pointShape: 'sphere',
            pointCount: 200,
          },
          {
            kind: 'mcq',
            id: 'if-7',
            title: 'Why doesn\'t `0 < @P.y < 1` correctly check whether @P.y is between 0 and 1?',
            explanation: 'VEX (like C) evaluates this left to right in two separate steps: first `0 < @P.y` produces `0` or `1` (a boolean-as-int), then **that result** gets compared to `1`. So `5 < @P.y < 1` doesn\'t mean "@P.y is between 0 and 1" at all — it silently does something else. Use `@P.y > 0 && @P.y < 1` instead.',
            choices: [
              { text: 'It\'s evaluated as `(0 < @P.y) < 1`, not "between 0 and 1" — use && instead', correct: true },
              { text: 'It\'s a syntax error in VEX', correct: false },
              { text: 'It works correctly — this is a valid way to check a range', correct: false },
              { text: 'It only checks the first comparison and ignores the second', correct: false },
            ],
            xp: 15,
          },
          {
            kind: 'code',
            id: 'if-2',
            title: 'Top / Bottom split',
            prompt: 'Color the **top half** of the sphere yellow (`{1, 1, 0}`) and the **bottom half** cyan (`{0, 1, 1}`).\n\nYou decide the threshold — but make sure no points are left with the default grey.',
            starterCode: '// Use @P.y to distinguish top from bottom\nif (___) {\n    @Cd = ___; // top color\n} else {\n    @Cd = ___; // bottom color\n}\n',
            solutionCode: 'if (@P.y > 0) {\n    @Cd = {1, 1, 0};\n} else {\n    @Cd = {0, 1, 1};\n}\n',
            checks: [
              {
                description: 'No point has the default color {0.4, 0.8, 1.0}',
                test: (pts) => !pts.some(p =>
                  Math.abs(p.Cd.x - 0.4) < 0.05 &&
                  Math.abs(p.Cd.y - 0.8) < 0.05 &&
                  Math.abs(p.Cd.z - 1.0) < 0.05
                ),
              },
              {
                description: 'At least two distinct colors are used',
                test: (pts) => {
                  const first = pts[0]
                  return pts.slice(1).some(p =>
                    Math.abs(p.Cd.x - first.Cd.x) > 0.1 ||
                    Math.abs(p.Cd.y - first.Cd.y) > 0.1 ||
                    Math.abs(p.Cd.z - first.Cd.z) > 0.1
                  )
                },
              },
              {
                description: 'Top and bottom halves have different colors',
                test: (pts) => {
                  const top = pts.filter(p => p.P.y > 0.3)
                  const bot = pts.filter(p => p.P.y < -0.3)
                  if (!top.length || !bot.length) return false
                  // Compare colors as vectors, not summed channels — yellow {1,1,0}
                  // and cyan {0,1,1} both sum to 2 despite being clearly different.
                  const avg = (arr: typeof pts, c: 'x' | 'y' | 'z') => arr.reduce((s, p) => s + p.Cd[c], 0) / arr.length
                  const dx = avg(top, 'x') - avg(bot, 'x')
                  const dy = avg(top, 'y') - avg(bot, 'y')
                  const dz = avg(top, 'z') - avg(bot, 'z')
                  return Math.sqrt(dx * dx + dy * dy + dz * dz) > 0.3
                },
              },
              {
                description: 'Uses an if/else statement',
                test: (_pts, _out, code) => /\bif\s*\(/.test(code),
              },
            ],
            pointShape: 'sphere',
            pointCount: 200,
            explanation: 'Conditional logic lets you apply different effects to different parts of geometry. `@P.y > 0` selects the upper hemisphere.',
            xp: 25,
          },
        ],
      },

      {
        id: 'loops',
        title: 'The for loop',
        icon: '🔁',
        description: 'Repeat code a set number of times',
        learnCards: [
          {
            kind: 'learn',
            id: 'learn-loop-1',
            title: 'The for loop',
            inProduction: 'Loops are how you reach things the wrangle is not running over — walking every point of a curve to measure its length, averaging a point\'s neighbours to blur an attribute, or stacking several octaves of noise into one detailed result.',
            body: 'A `for` loop repeats code a fixed number of times. It has three parts in the parentheses:\n1. **Init** — runs once before the loop (`int i = 0`)\n2. **Condition** — checked before each iteration; stop when false (`i < 10`)\n3. **Increment** — runs after each body (`i++`)\n\n`i++` is shorthand for `i += 1`.',
            codeExample: '// Accumulate a sum: 0+1+2+3+4 = 10\nfloat total = 0;\nfor (int i = 0; i < 5; i++) {\n    total += i;\n}\n// total is now 10\n\n// Count down\nfor (int i = 10; i > 0; i--) {\n    printf("%d\\n", i);\n}',
            keyPoints: [
              'for (init; condition; increment) { body }',
              'i++ is shorthand for i += 1',
              'Loop variable is local to the for block',
              'Avoid infinite loops — always have a termination condition',
            ],
          },
        ],
        exercises: [
          {
            kind: 'mcq',
            id: 'loop-1',
            title: 'How many times does this loop run?  `for (int i = 0; i < 4; i++)`',
            explanation: 'i = 0, 1, 2, 3 — the condition `i < 4` becomes false when i reaches 4, so the loop runs **4 times**.',
            choices: [
              { text: '4 times', correct: true },
              { text: '3 times', correct: false },
              { text: '5 times', correct: false },
              { text: '0 times', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'loop-2',
            title: 'Complete the for loop',
            codeLines: [
              'float sum = 0;',
              '___ (int i = 1; i <= 5; ___) {',
              '    sum += i;',
              '}',
              '// sum should be 1+2+3+4+5 = 15',
            ],
            answers: ['for', ['i++', '++i', 'i += 1', 'i = i + 1']],
            hints: ['Loop keyword', 'Increment the counter by 1'],
            explanation: '`for (int i = 1; i <= 5; i++)` iterates i = 1, 2, 3, 4, 5. Each iteration adds i to sum.',
            xp: 15,
          },
          {
            kind: 'mcq',
            id: 'for-3',
            title: 'How many times does this loop run?  `for (int i = 2; i < 8; i += 2)`',
            explanation: 'i starts at 2 and goes up by 2: it takes 2, 4 and 6. At 8, `i < 8` is false and the loop stops. Three turns.',
            choices: [
              { text: '3 (i = 2, 4, 6)', correct: true },
              { text: '4 (i = 2, 4, 6, 8)', correct: false },
              { text: '6', correct: false },
              { text: '8', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'for-4',
            title: 'Count down',
            codeLines: [
              '// adds 5 + 4 + 3 + 2 + 1',
              'float total = 0;',
              'for (int i = 5; i ___ 0; i___) {',
              '    total += i;',
              '}',
            ],
            answers: [['>', '!='], ['--', '-=1', '-= 1']],
            hints: ['Keep going while i is above 0', 'Take 1 away from i after each turn'],
            explanation: '`i > 0` keeps the loop going down to 1, and `i--` takes 1 away from i after each turn: total ends at 15. `i >= 0` would run one more turn, with i = 0.',
            xp: 15,
          },
          {
            kind: 'mcq',
            id: 'for-5',
            title: 'What is `n` after this loop?  `int n = 0; for (int i = 0; i < 3; i++) { n += 2; }`',
            explanation: 'The loop runs 3 times (i = 0, 1, 2) and adds 2 each time: 2 + 2 + 2 = 6. n was declared before the loop, so it keeps its value from turn to turn.',
            choices: [
              { text: '6', correct: true },
              { text: '3', correct: false },
              { text: '2 — n is reset every turn', correct: false },
              { text: '8', correct: false },
            ],
            xp: 10,
          },
        ],
      },
      {
        id: 'while-loops',
        title: 'while, break & continue',
        icon: '🔂',
        description: 'Loop until something happens',
        learnCards: [
          {
            kind: 'learn',
            id: 'learn-loop-3',
            title: 'The while loop',
            body: 'A `while` loop repeats its body as long as a condition stays true. Unlike `for`, it has no built-in init or increment — you manage the loop variable yourself, inside the body.\n\nUse `while` when you don\'t know in advance how many iterations you\'ll need.',
            codeExample: '// Halve a value until it drops below 0.01\nfloat v = 100;\nint steps = 0;\nwhile (v > 0.01) {\n    v *= 0.5;\n    steps++;\n}\n// steps now holds how many halvings it took',
            keyPoints: [
              'while (condition) { body } — runs as long as condition is true',
              'You must update the loop variable yourself, inside the body',
              'Forgetting to update it causes an infinite loop',
              'Use while when the iteration count isn\'t known ahead of time',
            ],
          },
          {
            kind: 'learn',
            id: 'learn-loop-4',
            title: 'break and continue',
            body: '`break` immediately exits the loop entirely — no further iterations run, even if the condition is still true.\n\n`continue` skips straight to the next iteration — the rest of the current iteration\'s body is skipped, but the loop keeps going.\n\nBoth work the same way in `for` and `while` loops.',
            codeExample: '// break: stop as soon as we find an odd index\nint firstOdd = -1;\nfor (int i = 0; i < 10; i++) {\n    if (i % 2 != 0) {\n        firstOdd = i;\n        break;\n    }\n}\n// firstOdd is 1 — the loop stopped immediately\n\n// continue: skip the rest of the body for even i\nfloat total = 0;\nfor (int i = 0; i < 6; i++) {\n    if (i % 2 == 0) continue;\n    total += i;\n}\n// total is 1 + 3 + 5 = 9',
            keyPoints: [
              'break exits the loop immediately, skipping remaining iterations',
              'continue skips the rest of the current iteration; the loop keeps going',
              'Both work in for and while loops',
              'break is useful for "stop as soon as found" searches',
            ],
          },
        ],
        exercises: [
          {
            kind: 'mcq',
            id: 'loop-5',
            title: 'How many times does this loop run?  `int i = 0; while (i < 3) { i += 1; }`',
            explanation: 'i starts at 0 and gains 1 each iteration: i = 0, 1, 2 — three iterations. Once i becomes 3, `i < 3` is false and the loop stops.',
            choices: [
              { text: '3 times', correct: true },
              { text: '2 times', correct: false },
              { text: '4 times', correct: false },
              { text: 'Forever — this is an infinite loop', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'loop-6',
            title: 'Write a while loop',
            codeLines: [
              '// Sum 1 through 5, using a while loop instead of a for loop',
              'float sum = 0;',
              'int i = 1;',
              '___ (i <= 5) {',
              '    sum += i;',
              '    ___;',
              '}',
              '// sum should be 1+2+3+4+5 = 15',
            ],
            answers: ['while', ['i++', '++i', 'i += 1', 'i = i + 1']],
            hints: ['Loop keyword for condition-only loops', 'Update the counter, or this never ends'],
            explanation: '`while (i <= 5)` keeps looping as long as `i` is at most 5. Without `i++`, the condition would never become false — a while loop\'s counter must be updated inside its own body.',
            xp: 15,
          },
          {
            kind: 'mcq',
            id: 'loop-7',
            title: 'What\'s wrong with this loop?  `int i = 0; while (i < 5) { @Cd = {1, 0, 0}; }`',
            explanation: '`i` is declared but never updated inside the loop body, so `i < 5` is always true — this is an infinite loop. Every `while` loop needs something inside its body that eventually makes the condition false.',
            choices: [
              { text: 'i is never updated inside the loop, so it runs forever', correct: true },
              { text: 'Nothing is wrong — it colors 5 points red', correct: false },
              { text: 'while loops cannot set @Cd', correct: false },
              { text: 'The condition should be i <= 5', correct: false },
            ],
            xp: 15,
          },
          {
            kind: 'fill',
            id: 'loop-8',
            title: 'Stop early with break',
            codeLines: [
              '// Find the FIRST multiple of 7 between 1 and 50',
              'int found = -1;',
              'for (int i = 1; i <= 50; i++) {',
              '    if (i % 7 == 0) {',
              '        found = i;',
              '        ___;',
              '    }',
              '}',
              '// found should be 7 — the smallest multiple, not the largest',
            ],
            answers: ['break'],
            hints: ['Exit the loop immediately'],
            explanation: '`break` stops the loop the instant the first multiple of 7 (which is 7 itself) is found. Without it, the loop keeps overwriting `found` with every later multiple, ending at 49 — the LAST one under 50, not the first.',
            xp: 20,
          },
          {
            kind: 'mcq',
            id: 'loop-9',
            title: 'What does `total` equal after this loop?  `float total = 0; for (int i = 0; i < 6; i++) { if (i % 2 == 0) continue; total += i; }`',
            explanation: '`continue` skips `total += i;` whenever `i` is even (0, 2, 4) — but the loop keeps running. Only the odd values 1, 3, 5 reach the `total += i;` line, so total = 1 + 3 + 5 = 9.',
            choices: [
              { text: '9', correct: true },
              { text: '15', correct: false },
              { text: '0 — the loop stops at the first even i', correct: false },
              { text: '6', correct: false },
            ],
            xp: 15,
          },
        ],
      },
      {
        id: 'sin-waves',
        title: 'Waves with sin()',
        icon: '〰️',
        description: 'Make points rise and fall',
        learnCards: [
          {
            kind: 'learn',
            id: 'learn-loop-2',
            title: 'sin() for wave patterns',
            body: '`sin(x)` oscillates between -1 and +1 as `x` increases. This is perfect for creating wave patterns.\n\nBy using `@ptnum` as the input to `sin()`, each point gets a different phase of the wave. Multiplying by a small number (like 0.3) controls the **frequency** of the wave. Multiplying the result (like `* 0.3`) controls the **amplitude**.',
            codeExample: '// Wave displacement — run on a grid\n@P.y += sin(@ptnum * 0.4) * 0.5;\n\n// Ripple from center\nfloat dist = length(@P);\n@P.y += sin(dist * 8.0) * 0.2;',
            keyPoints: [
              'sin(x) oscillates between -1 and +1',
              'Multiply the input to change wave frequency',
              'Multiply the result to change wave amplitude',
              '@ptnum as input creates per-point variation',
            ],
          },
        ],
        exercises: [
          {
            kind: 'mcq',
            id: 'sin-1',
            title: 'In `@P.y += sin(@P.x * 4.0) * 0.3;`, what does the 0.3 control?',
            explanation: 'sin() swings between -1 and 1. Multiplying the result by 0.3 makes it swing between -0.3 and 0.3: the height of the waves. The 4.0 inside controls how many waves there are.',
            choices: [
              { text: 'The height of the waves', correct: true },
              { text: 'How many waves there are', correct: false },
              { text: 'Where the first wave starts', correct: false },
              { text: 'Nothing: sin() always stays between -1 and 1', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'sin-2',
            title: 'Degrees into radians',
            codeLines: [
              '// sin() wants radians: convert 90 degrees first',
              'float s = sin(___(90));',
              '// s is 1',
            ],
            answers: [['radians']],
            hints: ['The function that turns degrees into radians'],
            explanation: '`radians(90)` is π/2, and `sin(π/2)` is 1. Writing `sin(90)` gives about 0.89: Houdini reads it as 90 radians.',
            xp: 15,
          },
          {
            kind: 'code',
            id: 'loop-3',
            title: 'Wave surface',
            prompt: 'Create a wave effect on the grid by displacing each point\'s Y position using `sin()`.\n\n- The displacement should vary per point (use `@ptnum` or `@P.x`)\n- The wave should have visible peaks and troughs\n- Give the points a nice color too',
            starterCode: '// Displace Y with a sine wave\n// Tip: sin(@ptnum * frequency) * amplitude\n@P.y += ___;\n@Cd = {0.3, 0.8, 1.0};\n',
            solutionCode: '@P.y += sin(@ptnum * 0.3) * 0.4;\n@Cd = {0.3, 0.8, 1.0};\n',
            checks: [
              {
                // On a flat grid `@P.y = wave` and `@P.y += wave` look the same,
                // so the operator has to be read from the code.
                description: 'The wave is added to Y, not written over it',
                test: (_pts, _out, code) => /\+=|=\s*@P(\.y)?\s*\+/.test(code),
              },
              {
                // Compare points within a single row: only a real per-point
                // displacement (not a no-op or uniform shift) splits them apart.
                description: 'Y displacement varies per point (a real wave, not a no-op or uniform shift)',
                test: (pts) => {
                  const side = Math.ceil(Math.sqrt(pts.length))
                  const row = pts.slice(0, side)
                  const range = Math.max(...row.map(p => p.P.y)) - Math.min(...row.map(p => p.P.y))
                  return range > 0.15
                },
              },
              {
                description: 'Color was changed from the default grey',
                test: (pts) => pts.every(p =>
                  Math.abs(p.Cd.x - 0.4) > 0.05 || Math.abs(p.Cd.y - 0.8) > 0.05 || Math.abs(p.Cd.z - 1.0) > 0.05
                ),
              },
            ],
            pointShape: 'grid',
            pointCount: 400,
            explanation: '`sin(@ptnum * 0.3) * 0.4` — frequency 0.3 controls how tight the wave is, amplitude 0.4 controls height. A grid shows waves best.',
            xp: 25,
          },
          {
            kind: 'mcq',
            id: 'sin-3',
            title: 'Which line makes ripples that spread out from the centre?',
            explanation: '`length(@P)` is the distance to the centre, the same all the way round a circle, so the waves form rings. `sin(@P.x …)` makes straight waves along x.',
            choices: [
              { text: '`@P.y += sin(length(@P) * 8.0) * 0.2;`', correct: true },
              { text: '`@P.y += sin(@P.x * 8.0) * 0.2;`', correct: false },
              { text: '`@P.y += length(@P) * 0.2;`', correct: false },
              { text: '`@P.y += sin(8.0) * 0.2;`', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'code',
            id: 'loop-4',
            title: 'Layer waves with a for loop',
            prompt: 'Use an actual `for` loop this time: add together 3 sine waves of increasing frequency (multiply the frequency by the loop counter `i`), then use the total to displace `@P.y`.',
            starterCode: '// Sum 3 sine waves of increasing frequency with a for loop\nfloat wave = 0;\nfor (int i = 1; i <= 3; i++) {\n    wave += sin(@ptnum * 0.15 * ___);\n}\n@P.y += wave * ___;\n@Cd = {0.3, 0.6, 1.0};\n',
            solutionCode: 'float wave = 0;\nfor (int i = 1; i <= 3; i++) {\n    wave += sin(@ptnum * 0.15 * i);\n}\n@P.y += wave * 0.15;\n@Cd = {0.3, 0.6, 1.0};\n',
            checks: [
              {
                // Accumulation is the lesson here. Inside a loop `x = v` and
                // `x += v` both vary per point, so the result cannot tell them
                // apart — the operator has to be read from the code.
                description: 'The value accumulates across the loop (+=), it is not overwritten each pass',
                test: (_pts, _out, code) => /\+=|=\s*wave\s*\+/.test(code),
              },
              {
                description: 'Uses a for loop',
                test: (_pts, _out, code) => /\bfor\s*\(/.test(code),
              },
              {
                // Same trap as loop-3: the grid's rows already span Y from -1 to 1 before any
                // code runs, so a whole-grid range check passes even on an empty loop body.
                // Points within a single row all start at the same Y, so only a real per-point
                // displacement can split them apart.
                description: 'Y displacement varies per point within the grid (a real layered wave, not a no-op)',
                test: (pts) => {
                  const side = Math.ceil(Math.sqrt(pts.length))
                  const row = pts.slice(0, side)
                  const range = Math.max(...row.map(p => p.P.y)) - Math.min(...row.map(p => p.P.y))
                  return range > 0.15
                },
              },
            ],
            pointShape: 'grid',
            pointCount: 400,
            explanation: 'The `for` loop runs 3 times, each time adding a sine wave with a higher frequency (`0.15 * i`). Summing waves like this is the basis of more complex effects like FBM noise, which you\'ll see later.',
            xp: 25,
          },
        ],
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════════
  // MODULE 4 — Noise & Patterns
  // ══════════════════════════════════════════════════════════════════════════
  {
    id: 'noise',
    title: 'Noise & Patterns',
    icon: '🌊',
    tier: 1,
    lessons: [
      {
        id: 'noise-basics',
        title: 'rand(): controlled randomness',
        icon: '🎲',
        description: 'A stable random value for every point',
        learnCards: [
          {
            kind: 'learn',
            id: 'learn-noise-1',
            title: 'rand() — controlled randomness',
            inProduction: '`rand(@ptnum)` is the workhorse of variation: a different size for every scattered rock, a different start frame for every crowd walk cycle, a different tint for every leaf. And because it is deterministic, tomorrow\'s render still matches today\'s playblast.',
            body: '`rand(seed)` returns a **pseudo-random float between 0 and 1**. It\'s deterministic: the same seed always gives the same result, so your geometry is stable across renders.\n\nUsing `@ptnum` as the seed gives each point a unique but stable random value. Perfect for per-point variation.',
            codeExample: '// Each point gets a unique random value\nfloat r = rand(@ptnum);\n@Cd = set(r, r, r); // random greyscale\n\n// Random height offset\n@P.y += rand(@ptnum) * 0.5 - 0.25;',
            keyPoints: [
              'rand(seed) → float 0..1',
              'Same seed → always same result (deterministic)',
              'Use @ptnum as seed for per-point variation',
              'rand(@ptnum * 3 + 0/1/2) for independent channels',
            ],
          },
        ],
        exercises: [
          {
            kind: 'fill',
            id: 'noise-fill',
            title: 'Per-point random color',
            codeLines: [
              '// Give each point a random value using its index',
              'float r = ___(@ptnum);',
              '// Use it as a green multiplier to get a warm red→orange tone',
              '@Cd = set(r, r * ___, 0.0);',
            ],
            answers: ['rand', { min: 0, max: 1 }],
            hints: ['Random function name', 'A float multiplier between 0 and 1 — watch the 3D preview, you want orange, not yellow or pure red'],
            explanation: '`rand(@ptnum)` gives each point a stable unique value. Multiplying the green channel by something between 0 and 1 (try 0.5) keeps it warm — red and a bit of green makes orange.',
            xp: 15,
            pointShape: 'sphere',
            pointCount: 150,
          },
          {
            kind: 'mcq',
            id: 'noise-4',
            title: 'You re-cook the same wrangle twice with `rand(@ptnum)`. Do the colors change?',
            explanation: '`rand()` is seeded — the same seed always returns the same value, and `@ptnum` doesn\'t change between cooks. Every point keeps exactly the same color, forever. That determinism is what makes rand() safe for renders: frame 1 and frame 400 agree.',
            choices: [
              { text: 'No — same seed, same result, every time', correct: true },
              { text: 'Yes — rand() gives new values each cook', correct: false },
              { text: 'Only on the first cook after loading the scene', correct: false },
              { text: 'It alternates between two patterns', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'code',
            id: 'noise-2',
            title: 'Random scatter',
            prompt: 'Give each point a **random grayscale color** and a **random Y displacement** (±0.3 units).\n\nEach channel and each axis should vary independently per point — use different seeds for each.',
            starterCode: '// Unique random value per point\nfloat r = rand(@ptnum);\n// Random Y displacement: range -0.3 to +0.3\n// Hint: rand() returns 0..1, so (rand() - 0.5) * 0.6 gives -0.3..0.3\n',
            solutionCode: 'float r = rand(@ptnum);\n@Cd = set(r, r, r);\n@P.y += (rand(@ptnum * 7 + 13) - 0.5) * 0.6;\n',
            checks: [
              {
                description: 'Colors vary between points',
                test: (pts) => {
                  const first = pts[0]?.Cd.x ?? 0
                  return pts.slice(1, 20).some(p => Math.abs(p.Cd.x - first) > 0.1)
                },
              },
              {
                // A sphere already spans about 2 units of Y, so a threshold of
                // 0.5 was met by `@P.y = rand(...)`, which throws the sphere
                // away and leaves a flat band of noise. The displacement has to
                // sit ON the sphere, so the full extent must still be there.
                description: 'The jitter sits on the sphere (its shape is still there)',
                test: (pts) => {
                  const ys = pts.map(p => p.P.y)
                  return Math.max(...ys) - Math.min(...ys) > 1.8
                },
              },
            ],
            pointShape: 'sphere',
            pointCount: 200,
            explanation: 'To get independent values for color and displacement, use different seeds: `rand(@ptnum)` and `rand(@ptnum * 7 + 13)`. Same base seed but different salt.',
            xp: 20,
          },
          {
            kind: 'mcq',
            id: 'rand-1',
            title: 'Between which values is `rand(@ptnum) * 0.5 - 0.25`?',
            explanation: 'rand() gives 0 to 1. Times 0.5: 0 to 0.5. Minus 0.25: -0.25 to 0.25, centred on 0, so points move both ways.',
            choices: [
              { text: '-0.25 and 0.25', correct: true },
              { text: '0 and 0.5', correct: false },
              { text: '-0.5 and 0.5', correct: false },
              { text: '0 and 0.25', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'rand-2',
            title: 'A random size from 0.5 to 2',
            codeLines: [
              '// rand() gives 0 to 1: remap it to 0.5 to 2',
              'f@pscale = fit01(rand(@ptnum), ___, ___);',
            ],
            answers: [['0.5'], ['2']],
            hints: ['The smallest size', 'The largest size'],
            explanation: '`fit01(x, 0.5, 2)` turns 0 into 0.5 and 1 into 2. Every point gets its own size, the same one at every render.',
            xp: 15,
          },
        ],
      },
      {
        id: 'noise-smooth',
        title: 'noise(): organic variation',
        icon: '🌫️',
        description: 'Smooth randomness, frequency and contrast',
        learnCards: [
          {
            kind: 'learn',
            id: 'learn-noise-2',
            title: 'noise() — organic variation',
            inProduction: '`noise()` is where things stop looking computer-generated. Terrain, rust, clouds, muscle wobble, the crackle on a fireball — they are nearly all the same noise field, read at different scales.',
            body: '`noise(position)` is **smooth random**. Unlike `rand()`, neighboring inputs give neighboring outputs — the noise is continuous. This creates organic, flowing variation instead of spiky random.\n\nPassing `@P` (the point\'s 3D position) as input means nearby points in space get similar noise values, which looks natural.',
            codeExample: '// Organic displacement\nfloat n = noise(@P);        // 0..1\n@P.y  += (n - 0.5) * 0.6;  // offset from center\n@Cd    = set(n, n * 0.3, 1 - n);',
            keyPoints: [
              'noise(pos) → float 0..1 (median 0.5), smooth between neighbors',
              'Pass @P for spatially coherent variation',
              'Multiply input to control frequency',
              'Use noise() for organic, natural-looking effects',
            ],
          },
          {
            kind: 'learn',
            id: 'learn-noise-3',
            title: 'Shaping noise: frequency & contrast',
            inProduction: 'Frequency and contrast are the two dials you will actually spend your time on. The same noise at low frequency is rolling hills and at high frequency is gravel; push the contrast and soft smoke becomes hard-edged cloud banks.',
            body: 'Two knobs you\'ll use constantly:\n\n- **Frequency** — scale the input: `noise(@P * 5)` packs more variation into the same space (finer detail). `noise(@P * 0.5)` stretches it out.\n- **Contrast** — noise is 0–1 but its **median is 0.5**: most values crowd the middle, so raw noise looks flat grey. Stretch the middle out with `fit(n, 0.3, 0.7, 0, 1)` to get real darks and brights.',
            codeExample: 'float n = noise(@P * 5.0);            // finer detail\nfloat c = fit(n, 0.3, 0.7, 0.0, 1.0); // punchier contrast\n@Cd = set(c, c, c);',
            keyPoints: [
              'noise(@P * f) — bigger f = finer detail',
              'Raw noise crowds around 0.5 — flat by default',
              'fit(n, 0.3, 0.7, 0, 1) stretches the middle into the full range',
            ],
          },
        ],
        exercises: [
          {
            kind: 'mcq',
            id: 'noise-1',
            title: 'What is the key difference between rand() and noise()?',
            explanation: '`rand()` gives **independent** random values — neighboring seeds give unrelated results. `noise()` is **smooth** — nearby positions give similar values, creating continuous organic variation.',
            choices: [
              { text: 'noise() is smooth/continuous; rand() is fully random', correct: true },
              { text: 'rand() is faster', correct: false },
              { text: 'noise() returns integers', correct: false },
              { text: 'They are the same function', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'mcq',
            id: 'noise-5',
            title: 'Compared to `noise(@P)`, what does `noise(@P * 8)` look like?',
            explanation: 'Multiplying the input position compresses space: the pattern that used to span 8 units now fits into 1. Same noise, sampled 8× "faster" — much finer, busier detail. The output range doesn\'t change at all, only how quickly values vary between neighboring points.',
            choices: [
              { text: 'Much finer, busier detail in the same space', correct: true },
              { text: '8× brighter values', correct: false },
              { text: 'The same pattern, just slower to compute', correct: false },
              { text: 'A perfectly smooth top-to-bottom gradient', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'noise-6',
            title: 'Finer detail + more contrast',
            codeLines: [
              '// Higher input scale = finer noise detail',
              'float n = noise(@P * ___);   // try 5.0',
              '// Raw noise hugs 0.5 — stretch the middle for contrast',
              'float c = fit(n, 0.3, 0.7, 0.0, 1.0);',
              '@Cd = set(c, c, c);',
            ],
            answers: [{ min: 2, max: 20 }],
            hints: ['Any scale from ~2 to 20 — watch the preview get busier as it grows'],
            explanation: 'Scaling the input packs more variation into the same sphere — that\'s the frequency knob. The `fit()` line then stretches the crowded 0.3–0.7 middle across the full 0–1 range, turning flat grey into real darks and brights.',
            xp: 15,
            pointShape: 'sphere',
            pointCount: 200,
          },
          {
            kind: 'mcq',
            id: 'noise-7',
            title: 'You color points with raw `noise(@P)` and everything looks flat, samey grey. Why?',
            explanation: 'Straight from the docs: noise output "is in the range 0-1 with a median of 0.5". Most values crowd the middle; true darks and brights are rare. Remap the middle outward — `fit(n, 0.3, 0.7, 0, 1)` — and the contrast comes back.',
            choices: [
              { text: 'Noise crowds around 0.5 — remap it for contrast', correct: true },
              { text: 'noise() only works on grids, not spheres', correct: false },
              { text: '@P must be normalized before calling noise()', correct: false },
              { text: 'The viewport is ignoring your colors', correct: false },
            ],
            xp: 15,
          },
          {
            kind: 'code',
            id: 'noise-3',
            title: 'Organic surface',
            prompt: 'Use `noise(@P)` to create an organic displacement on the sphere.\n\n- Displace `@P` in some direction using noise\n- Color the points based on the noise value\n- The result should look bumpy and organic, not flat',
            starterCode: '// Get smooth noise at this point\'s position\nfloat n = noise(@P);\n// Displace and color...\n',
            solutionCode: 'float n = noise(@P);\n@P += @N * (n - 0.5) * 0.5;\n@Cd = set(n, n * 0.4, 1.0 - n);\n',
            checks: [
              {
                description: 'Points are displaced: the sphere is no longer perfectly round',
                test: (pts) => pts.some(p => Math.abs(Math.hypot(p.P.x, p.P.y, p.P.z) - 1) > 0.05),
              },
              {
                description: 'Colors vary between points',
                test: (pts) => {
                  const first = pts[0]
                  return pts.slice(1, 20).some(p =>
                    Math.abs(p.Cd.x - first.Cd.x) > 0.05 ||
                    Math.abs(p.Cd.y - first.Cd.y) > 0.05 ||
                    Math.abs(p.Cd.z - first.Cd.z) > 0.05
                  )
                },
              },
            ],
            pointShape: 'sphere',
            pointCount: 300,
            explanation: '`noise(@P)` gives spatially coherent values — nearby points get similar noise. Displacing along `@N` (normal) pushes points outward/inward for a bumpy look.',
            xp: 30,
          },
        ],
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════════
  // TIER 2 — MODULE 5: Time & Gradients (the bridge into real-Houdini idioms)
  // ══════════════════════════════════════════════════════════════════════════
  {
    id: 'bridge',
    title: 'Time & Gradients',
    icon: '🎬',
    tier: 2,
    lessons: [
      {
        id: 'animation',
        title: 'Animate with @Time',
        icon: '▶️',
        description: 'Make your wrangles move',
        learnCards: [
          {
            kind: 'learn',
            id: 'learn-anim-1',
            title: '@Time — the playback clock',
            inProduction: 'Every animated effect that is not keyframed runs on `@Time` — drifting clouds, a pulsing energy shield, noise crawling across a surface. Swap `@Time` for `@Time * 0.2` and the whole thing slows down without touching a single key.',
            body: 'Everything you\'ve written so far is frozen. `@Time` unfreezes it: it\'s the playback time in **seconds**, and it changes every frame — so any code that reads it produces a different result every frame. That\'s all animation is in VEX.\n\nTwo patterns cover most cases:\n- `sin(@Time)` — smooth oscillation, back and forth forever\n- `noise(@P + @Time)` — the noise pattern **scrolls** through space over time\n\n(`@Frame` is the same clock counted in frames instead of seconds. At Houdini\'s default 24 fps they line up as `frame = time × 24 + 1` — frame **1** is time 0, frame 25 is time 1s.)',
            codeExample: '// A wave that actually waves\n@P.y += sin(@P.x * 2.0 + @Time * 3.0) * 0.3;\n\n// Living noise — the pattern drifts\nfloat n = noise(@P * 2.0 + @Time);\n@Cd = set(n, n, n);',
            keyPoints: [
              '@Time = playback time in seconds — changes every frame',
              'sin(@Time) → smooth endless oscillation',
              'noise(@P + @Time) → the pattern scrolls over time',
              '@Frame = @Time × fps + 1 (frame 1 = time 0, at 24 fps)',
            ],
          },
        ],
        exercises: [
          {
            kind: 'mcq',
            id: 'anim-1',
            title: 'What does `@Time` contain?',
            explanation: '`@Time` is the playback time in **seconds** (0.0 at the start of the timeline). Since it changes every frame, any code that reads it re-evaluates to something new each frame — that\'s what makes wrangles animate.',
            choices: [
              { text: 'The playback time in seconds', correct: true },
              { text: 'The current frame number', correct: false },
              { text: 'How long the wrangle took to cook', correct: false },
              { text: 'A random value that changes each cook', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'anim-2',
            title: 'Un-freeze a wave',
            codeLines: [
              '// This wave is frozen. Add the clock to its phase so it moves.',
              '@P.y += sin(@P.x * 2.0 + ___) * 0.3;',
            ],
            answers: ['@Time'],
            hints: ['The playback clock, in seconds'],
            explanation: 'Adding `@Time` to the sine\'s phase shifts the whole wave sideways a little more every frame — press play in the next exercise to actually watch it.',
            xp: 15,
          },
          {
            kind: 'code',
            id: 'anim-3',
            title: 'Your first animation',
            prompt: 'Make this grid **wave over time**: displace `@P.y` with a sine whose phase includes `@Time`, and give the points a color.\n\nThen press **▶ next to @Time** and watch it move — that\'s your code running once per point, every frame.',
            starterCode: '// Phase = space + time. Try sin(@P.x * 2.0 + @Time * 3.0)\n@P.y += ___;\n@Cd = {0.3, 0.8, 1.0};\n',
            solutionCode: '@P.y += sin(@P.x * 2.0 + @Time * 3.0) * 0.3;\n@Cd = {0.3, 0.8, 1.0};\n',
            checks: [
              {
                // Accumulation is the lesson here. Inside a loop `x = v` and
                // `x += v` both vary per point, so the result cannot tell them
                // apart — the operator has to be read from the code.
                description: 'The wave is added to Y (+=), not written over it',
                test: (_pts, _out, code) => /\+=/.test(code),
              },
              {
                description: 'The displacement reads @Time (otherwise nothing can move)',
                test: (_pts, _out, code) => /@Time\b/.test(code),
              },
              {
                description: 'Y displacement varies across the grid (a real wave)',
                test: (pts) => {
                  const side = Math.ceil(Math.sqrt(pts.length))
                  const row = pts.slice(0, side)
                  const range = Math.max(...row.map(p => p.P.y)) - Math.min(...row.map(p => p.P.y))
                  return range > 0.15
                },
              },
            ],
            pointShape: 'grid',
            pointCount: 400,
            explanation: 'The phase `@P.x * 2.0 + @Time * 3.0` mixes space and time: the `@P.x` part shapes the wave, the `@Time` part slides it. Scrub or play the @Time control — in real Houdini this is just pressing play on the timeline.',
            xp: 25,
          },
          {
            kind: 'code',
            id: 'anim-4',
            title: 'Living noise',
            prompt: 'Make the noise **drift**: color the sphere with `noise()`, but offset the position input by `@Time` so the pattern scrolls when you press play.\n\nBonus: displace along `@N` with the same value for a breathing, organic surface.',
            starterCode: '// noise(@P * frequency + @Time) drifts over time\nfloat n = noise(___);\n@Cd = set(n, n * 0.5, 1.0 - n);\n@P += @N * (n - 0.5) * 0.4;\n',
            solutionCode: 'float n = noise(@P * 2.0 + @Time);\n@Cd = set(n, n * 0.5, 1.0 - n);\n@P += @N * (n - 0.5) * 0.4;\n',
            checks: [
              {
                description: 'The noise input includes @Time (so the pattern can drift)',
                test: (_pts, _out, code) => /\bnoise\s*\(/.test(code) && /@Time\b/.test(code),
              },
              {
                description: 'Colors vary between points (noise is driving them)',
                test: (pts) => {
                  const first = pts[0]
                  return pts.slice(1, 30).some(p => Math.abs(p.Cd.x - first.Cd.x) > 0.1)
                },
              },
              {
                // `@P = @N * ...` collapses the sphere into a speck at the
                // origin. Displacing ALONG the normal keeps the points near
                // the radius they started at.
                description: 'The points still form the sphere, pushed along their normals',
                test: (pts) => {
                  const d = pts.map(p => Math.sqrt(p.P.x ** 2 + p.P.y ** 2 + p.P.z ** 2))
                  const avg = d.reduce((s, x) => s + x, 0) / d.length
                  return avg > 0.7 && avg < 1.4
                },
              },
            ],
            pointShape: 'sphere',
            pointCount: 300,
            explanation: 'Adding `@Time` to the noise\'s input position slides the sampling point through the noise field — the pattern appears to flow across the surface. This one trick powers a huge share of "living surface" effects in production.',
            xp: 25,
          },
          {
            kind: 'mcq',
            id: 'anim-5',
            title: 'At 24 frames per second, what is `@Time` on frame 25?',
            explanation: 'Frame 1 is time 0. Twenty-four frames later, one second has passed: on frame 25, `@Time` is 1.',
            choices: [
              { text: '1', correct: true },
              { text: '25', correct: false },
              { text: '24', correct: false },
              { text: '0', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'anim-6',
            title: 'Five times slower',
            codeLines: [
              '// noise that drifts five times slower than with @Time alone',
              'float n = noise(@P * 2.0 + @Time * ___);',
              '@Cd = set(n, n, n);',
            ],
            answers: [['0.2', '1.0/5', '1.0 / 5', '1/5.0', '1 / 5.0', '1.0/5.0']],
            hints: ['One fifth, written as a decimal'],
            explanation: '`@Time * 0.2` advances at a fifth of the speed. Careful: `1/5` would be 0 in VEX, two ints divide into a whole number, and the noise would stop moving.',
            xp: 15,
            pointShape: 'sphere',
            pointCount: 300,
          },
        ],
      },

      {
        id: 'relbbox-gradients',
        title: 'relbbox() — clean gradients',
        icon: '🌡️',
        description: 'Size-proof 0–1 gradients along any object',
        learnCards: [
          {
            kind: 'learn',
            id: 'learn-relbbox-1',
            title: 'Stop hardcoding your gradients',
            inProduction: 'This is what makes a setup reusable. Hardcode `@P.y / 5` and your effect breaks the moment someone hands you a bigger model; `relbbox()` means the same gradient works on a teacup and on a skyscraper.',
            body: 'Until now we\'ve built height gradients with `fit(@P.y, -1, 1, 0, 1)` — which silently assumes the object is exactly 2 units tall and centered. Scale the geometry and the gradient breaks.\n\n`relbbox(0, @P)` fixes that: it returns your position **relative to the geometry\'s bounding box** — `{0,0,0}` at the min corner, `{1,1,1}` at the max, whatever the size. `.y` is a ready-made bottom-to-top gradient for *any* object.',
            codeExample: '// Works on a 2-unit sphere, a 300-unit building, anything:\nvector rel = relbbox(0, @P);\n@Cd = set(rel.y, rel.y, rel.y);  // black at the base, white at the top\n\n// Pairs beautifully with chramp:\nfloat g = chramp("falloff", rel.y);',
            keyPoints: [
              'relbbox(0, @P) → position relative to the bbox, 0..1 per axis',
              '{0,0,0} at the min corner, {1,1,1} at the max — any size',
              '.y = instant bottom-to-top gradient, .x and .z work too',
              'The size-proof replacement for fit(@P.y, min, max, 0, 1)',
            ],
          },
          {
            kind: 'learn',
            id: 'learn-params-2',
            title: 'chramp() — sampling a ramp',
            visual: 'ramp',
            body: 'A **ramp parameter** lets an artist draw a curve instead of setting one number — useful when a value should change smoothly across a range, like a gradient or an easing curve.\n\n`chramp("name", pos)` takes two separate arguments:\n- `"name"` — WHICH ramp to sample (just like the string in `chf("name")`)\n- `pos` — WHERE along that ramp\'s curve to sample, from 0 (the very start) to 1 (the very end)\n\n`chramp()` always returns a **single value at that one position** — never a range. `chramp("falloff", 0.0)` samples the curve\'s value right at its start, `chramp("falloff", 1.0)` samples it right at its end, and any `pos` in between samples whatever the curve does there.',
            codeExample: '// Sample the "falloff" ramp at this point\'s height\n// (0 = bottom of the shape, 1 = top)\nfloat t = fit(@P.y, -1.0, 1.0, 0.0, 1.0);\nfloat brightness = chramp("falloff", t);',
            keyPoints: [
              'chramp("name", pos) — "name" picks the ramp, pos picks where on it (0..1)',
              'A ramp is a curve an artist draws in the UI — more expressive than one slider',
              'pos is automatically clamped to 0..1',
            ],
          },
        ],
        exercises: [
          {
            kind: 'mcq',
            id: 'rb-1',
            title: 'What does `relbbox(0, @P)` return for a point at the very bottom corner of the geometry?',
            explanation: '`relbbox` normalizes the position against the bounding box: the min corner maps to `{0,0,0}` and the max corner to `{1,1,1}`, no matter how big the object is.',
            choices: [
              { text: '{0, 0, 0}', correct: true },
              { text: '{1, 1, 1}', correct: false },
              { text: 'The point\'s world position, unchanged', correct: false },
              { text: '-1', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'rb-2',
            title: 'A gradient that survives any scale',
            codeLines: [
              '// 0 at the bottom of the bbox, 1 at the top — whatever the size',
              'vector rel = ___(0, @P);',
              '@Cd = set(rel.y, rel.y, rel.y);',
            ],
            answers: ['relbbox'],
            hints: ['Relative position inside the bounding box'],
            explanation: '`relbbox(0, @P).y` is the idiomatic Houdini height gradient — zero hardcoded numbers, so it keeps working when the geometry changes size.',
            xp: 15,
            pointShape: 'sphere',
            pointCount: 200,
          },
          {
            kind: 'fill',
            id: 'params-4',
            title: 'Sample a ramp parameter',
            codeLines: [
              '// "gradient" = which ramp, t = where along it (0 to 1)',
              'float t = fit(@P.y, -1.0, 1.0, 0.0, 1.0);',
              'float val = ___("gradient", t);',
            ],
            answers: ['chramp'],
            hints: ['Samples a ramp parameter at a 0..1 position'],
            explanation: '`chramp("gradient", t)` samples the "gradient" ramp parameter at position `t` — a smoothly varying value across the range, driven by a curve instead of a single number.',
            xp: 15,
          },
          {
            kind: 'code',
            id: 'params-5',
            title: 'Color a sphere with a ramp',
            prompt: 'See what `chramp()` actually produces. `t` goes from 0 at the bottom of this sphere to 1 at the top — use `chramp("falloff", t)` to turn that into a brightness value, then blend between two colors with `lerp()`.',
            starterCode: '// t = 0 at the bottom of the sphere, 1 at the top\nfloat t = fit(@P.y, -1.0, 1.0, 0.0, 1.0);\nfloat g = chramp("falloff", t);\n@Cd = lerp({0.1, 0.2, 0.6}, {1.0, 0.6, 0.1}, ___);\n',
            solutionCode: 'float t = fit(@P.y, -1.0, 1.0, 0.0, 1.0);\nfloat g = chramp("falloff", t);\n@Cd = lerp({0.1, 0.2, 0.6}, {1.0, 0.6, 0.1}, g);\n',
            checks: [
              {
                description: 'Uses chramp() to sample the ramp',
                test: (_pts, _out, code) => /chramp\s*\(\s*["'][^"']+["']\s*,/.test(code),
              },
              {
                description: 'Top of the sphere is warmer than the bottom (the ramp\'s shape shows)',
                test: (pts) => {
                  const top = pts.filter(p => p.P.y > 0.5)
                  const bot = pts.filter(p => p.P.y < -0.5)
                  if (!top.length || !bot.length) return false
                  const avg = (arr: typeof pts, c: 'x' | 'y' | 'z') => arr.reduce((s, p) => s + p.Cd[c], 0) / arr.length
                  return avg(top, 'x') > avg(bot, 'x') + 0.15
                },
              },
              {
                // The ramp stays near 0 until t=0.3, so this band (t ~0.1-0.2)
                // should be noticeably darker than a plain linear "t" blend
                // would give — catches calling chramp() but not actually
                // using its result.
                description: 'Colors follow the ramp\'s curve, not a plain linear blend',
                test: (pts) => {
                  const band = pts.filter(p => p.P.y > -0.8 && p.P.y < -0.6)
                  if (!band.length) return false
                  const avgX = band.reduce((s, p) => s + p.Cd.x, 0) / band.length
                  return avgX < 0.2
                },
              },
            ],
            pointShape: 'sphere',
            pointCount: 200,
            startWithStarter: true,
            chRamps: [{ name: 'falloff', stops: [{ pos: 0, value: 0 }, { pos: 0.3, value: 0.1 }, { pos: 1, value: 1 }] }],
            explanation: '`chramp("falloff", t)` turns height into a brightness value that follows the ramp\'s actual shape, not just a straight blend — this ramp stays dark for the first third before rising, so the bottom of the sphere reads noticeably darker than a simple linear fade would give you.',
            xp: 25,
          },
          {
            kind: 'mcq',
            id: 'rb-3',
            title: 'Your `fit(@P.y, -1, 1, 0, 1)` gradient broke after the model was scaled up 10×. Why?',
            explanation: 'The `-1` and `1` were the *old* object\'s bounds — hardcoded. After scaling, @P.y spans -10..10, so the fit saturates almost immediately. `relbbox(0, @P).y` measures against the actual bounding box, so it never goes stale.',
            choices: [
              { text: 'The hardcoded -1..1 no longer matches the object — use relbbox instead', correct: true },
              { text: 'fit() stops working on objects larger than 2 units', correct: false },
              { text: '@P.y becomes read-only after a scale', correct: false },
              { text: 'The gradient is fine — the viewport is wrong', correct: false },
            ],
            xp: 15,
          },
          {
            kind: 'code',
            id: 'rb-4',
            title: 'Heat-map any object',
            prompt: 'Color the sphere like a heat map — cold blue at the base, hot orange at the top — using `relbbox` so it would work on **any** geometry, and `lerp()` for the blend.\n\nRule of the exercise: no hardcoded bounds (no `fit(@P.y, -1, 1, …)`).',
            starterCode: '// 1. rel = relbbox(0, @P)\n// 2. @Cd = lerp(cold, hot, rel.y)\n',
            solutionCode: 'vector rel = relbbox(0, @P);\n@Cd = lerp({0.1, 0.2, 0.7}, {1.0, 0.5, 0.1}, rel.y);\n',
            checks: [
              {
                description: 'Uses relbbox (no hardcoded bounds)',
                test: (_pts, _out, code) => /\brelbbox\s*\(/.test(code) && !/fit\s*\(\s*@P\.y/.test(code),
              },
              {
                description: 'Top of the sphere is warmer than the bottom',
                test: (pts) => {
                  const top = pts.filter(p => p.P.y > 0.5)
                  const bot = pts.filter(p => p.P.y < -0.5)
                  if (!top.length || !bot.length) return false
                  const avg = (arr: typeof pts, c: 'x' | 'z') => arr.reduce((s, p) => s + p.Cd[c], 0) / arr.length
                  return avg(top, 'x') > avg(bot, 'x') + 0.3 && avg(bot, 'z') > avg(top, 'z') + 0.3
                },
              },
            ],
            pointShape: 'sphere',
            pointCount: 250,
            explanation: '`lerp(cold, hot, relbbox(0, @P).y)` is a production-grade height gradient in one line: resize the object, and it just keeps working. This is the exact pattern behind most "gradient along an object" setups.',
            xp: 30,
          },
        ],
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════════
  // TIER 2 — MODULE 6: Procedural Patterns
  // ══════════════════════════════════════════════════════════════════════════
  {
    id: 'patterns',
    title: 'Procedural Patterns',
    icon: '🔵',
    tier: 2,
    lessons: [
      {
        id: 'circles',
        title: 'Circles & Spirals',
        icon: '⭕',
        description: 'Arrange points with cos/sin',
        learnCards: [
          {
            kind: 'learn',
            id: 'learn-circ-1',
            title: 'Circular motion with cos() and sin()',
            inProduction: 'This is circular motion without animating anything: orbiting sparks, a spiral of points climbing a staircase, the swirl around a tornado core, the ripples crossing a water surface.',
            body: '`cos(angle)` and `sin(angle)` are the key to placing things on a circle. Given an **angle in radians**, they return the X and Z coordinates of a point on a unit circle.\n\nTo place `@numpt` points evenly around a circle:\n1. Compute each point\'s angle: `t * 2 * 3.14159` where `t` is 0 to 1\n2. Set `@P.x = cos(angle) * radius`\n3. Set `@P.z = sin(angle) * radius`',
            codeExample: 'float t     = @ptnum / float(@numpt); // 0..1\nfloat angle = t * 2.0 * 3.14159;     // 0..2PI\nfloat radius = 1.5;\n\n@P.x = cos(angle) * radius;\n@P.y = 0.0;\n@P.z = sin(angle) * radius;',
            keyPoints: [
              'cos(angle) → X, sin(angle) → Z places on a circle',
              'Divide @ptnum by float(@numpt) to get 0..1',
              'Multiply by 2*PI (6.28318) for a full revolution',
              'Vary the radius or add @P.y to get spirals',
            ],
          },
          {
            kind: 'learn',
            id: 'learn-circ-2',
            title: 'Spirals and helices',
            body: 'A **spiral** is a circle where the radius grows with the angle. A **helix** is a circle that moves along the Y axis as it turns.\n\nBoth are variations on the same circle formula — just change what you multiply the radius by, or add a Y offset.',
            codeExample: '// Helix: circle + vertical lift\nfloat t     = @ptnum / float(@numpt);\nfloat angle = t * 4.0 * 3.14159;  // 2 full turns\nfloat radius = 1.2;\n\n@P.x = cos(angle) * radius;\n@P.z = sin(angle) * radius;\n@P.y = t * 2.0;   // climb from 0 to 2\n\n// Spiral: growing radius\n// @P.x = cos(angle) * t * 2.0;\n// @P.z = sin(angle) * t * 2.0;',
            keyPoints: [
              'Helix: add @P.y = t * height for vertical rise',
              'Spiral: use t as the radius (grows from 0 to max)',
              'Control turns by multiplying t by number_of_turns * 2 * PI',
            ],
          },
        ],
        exercises: [
          {
            kind: 'mcq',
            id: 'circ-1',
            title: 'What is `cos(0)` and `sin(0)`?',
            explanation: 'At angle 0: `cos(0) = 1` and `sin(0) = 0`. So the starting point of a circle is always at `(radius, 0)` — the rightmost point.',
            choices: [
              { text: 'cos(0)=1,  sin(0)=0', correct: true },
              { text: 'cos(0)=0,  sin(0)=1', correct: false },
              { text: 'cos(0)=1,  sin(0)=1', correct: false },
              { text: 'cos(0)=0,  sin(0)=0', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'circ-fill-1',
            title: 'Complete the circle formula',
            codeLines: [
              'float t     = @ptnum / float(@numpt);',
              'float angle = t * 2.0 * ___;    // full circle in radians',
              'float r     = 1.5;',
              '',
              '@P.x = ___(angle) * r;',
              '@P.y = 0.0;',
              '@P.z = ___(angle) * r;',
            ],
            answers: [{ min: 3.13, max: 3.15, also: ['PI', 'M_PI'] }, 'cos', 'sin'],
            hints: ['Pi — the half-circle constant (~3.14159)', 'Returns X component of a unit circle', 'Returns Z component of a unit circle'],
            explanation: 'Full circle = 2π radians. `cos(angle)` → X, `sin(angle)` → Z. Together they trace a perfect circle.',
            pointShape: 'random',
            pointCount: 150,
            xp: 20,
          },
          {
            kind: 'code',
            id: 'circ-code-1',
            title: 'Arrange points in a circle',
            prompt: 'Rearrange all points into a perfect circle of radius **1.5** in the XZ plane (Y=0).\n\nAll points should be equally spaced. Color them based on their angle (use `t` to drive `@Cd.x`).',
            starterCode: '// t = 0..1 across all points\nfloat t     = @ptnum / float(@numpt);\nfloat angle = ___;\n\n@P.x = ___;\n@P.y = 0.0;\n@P.z = ___;\n\n@Cd = set(t, 0.3, 1.0 - t);\n',
            solutionCode: 'float t     = @ptnum / float(@numpt);\nfloat angle = t * 2.0 * 3.14159;\n\n@P.x = cos(angle) * 1.5;\n@P.y = 0.0;\n@P.z = sin(angle) * 1.5;\n\n@Cd = set(t, 0.3, 1.0 - t);\n',
            checks: [
              {
                description: 'All points roughly the same distance from origin (~1.5)',
                test: (pts) => {
                  const dists = pts.map(p => Math.sqrt(p.P.x*p.P.x + p.P.z*p.P.z))
                  const avg = dists.reduce((a, b) => a + b, 0) / dists.length
                  const variance = dists.reduce((s, d) => s + Math.abs(d - avg), 0) / dists.length
                  return Math.abs(avg - 1.5) < 0.3 && variance < 0.15
                },
              },
              {
                description: 'Points are in the XZ plane (Y near 0)',
                test: (pts) => pts.every(p => Math.abs(p.P.y) < 0.1),
              },
            ],
            pointShape: 'random',
            pointCount: 120,
            explanation: '`float(@numpt)` casts to float to avoid integer division. Multiplying by 2π gives a full revolution. cos/sin place points on the circle.',
            xp: 30,
          },
          {
            kind: 'code',
            id: 'circ-code-2',
            title: 'Build a helix',
            prompt: 'Transform the points into a **3D helix** — a circle that rises along Y.\n\n- 3 full rotations (`t * 6 * 3.14159`)\n- Radius: 1.0\n- Y rises from 0 to 2.0\n- Color based on height',
            starterCode: 'float t     = @ptnum / float(@numpt);\nfloat angle = ___;\n\n@P.x = cos(angle) * 1.0;\n@P.z = sin(angle) * 1.0;\n@P.y = ___;\n\n@Cd = set(t, 1.0 - t, 0.5);\n',
            solutionCode: 'float t     = @ptnum / float(@numpt);\nfloat angle = t * 6.0 * 3.14159;\n\n@P.x = cos(angle) * 1.0;\n@P.z = sin(angle) * 1.0;\n@P.y = t * 2.0;\n\n@Cd = set(t, 1.0 - t, 0.5);\n',
            checks: [
              {
                description: 'Points form a circle in XZ (radius ~1.0)',
                test: (pts) => {
                  const dists = pts.map(p => Math.sqrt(p.P.x*p.P.x + p.P.z*p.P.z))
                  const avg = dists.reduce((a,b)=>a+b,0)/dists.length
                  return Math.abs(avg - 1.0) < 0.2
                },
              },
              {
                description: 'Y varies from near 0 to near 2 (helix rises)',
                test: (pts) => {
                  const ys = pts.map(p => p.P.y)
                  return Math.min(...ys) < 0.2 && Math.max(...ys) > 1.5
                },
              },
            ],
            pointShape: 'random',
            pointCount: 200,
            explanation: 'Multiply angle by 6π for 3 full turns. Set Y = t * height for the vertical rise. The result is a DNA-like double-helix shape.',
            xp: 35,
          },
          {
            kind: 'mcq',
            id: 'circ-3',
            title: 'On 100 points, what does `@ptnum / @numpt` give?',
            explanation: '@ptnum and @numpt are both ints, so the division is a whole number: 0 on every point (99 / 100 is 0). Write `@ptnum / float(@numpt)` to get 0 up to 0.99.',
            choices: [
              { text: '0 on every point: both are ints', correct: true },
              { text: '0 up to 0.99', correct: false },
              { text: '0 up to 1', correct: false },
              { text: '1 on every point', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'circ-4',
            title: 'A spiral with three turns',
            codeLines: [
              'float t = @ptnum / float(@numpt);',
              'float angle = t * 2 * M_PI * ___;   // 3 full turns',
              '@P = set(cos(angle), 0, sin(angle)) * t;',
            ],
            answers: [['3']],
            hints: ['How many turns?'],
            explanation: '`t * 2 * M_PI` is one turn as t goes from 0 to 1. Multiply by 3 for three turns. Multiplying the circle by t makes the radius grow: a spiral.',
            xp: 15,
            pointShape: 'grid',
            pointCount: 300,
          },
        ],
      },

      {
        id: 'modulo-patterns',
        title: 'Repeating Patterns',
        icon: '♟️',
        description: 'Stripes, rings, and checkerboards',
        learnCards: [
          {
            kind: 'learn',
            id: 'learn-mod-1',
            title: 'Modulo and int() for patterns',
            inProduction: 'Modulo is the pattern maker: floor tiles, brick offsets, runway stripes, “every 4th point gets a light”. Paired with `rand()` it is also how you split a crowd into groups that each behave differently.',
            body: 'Two functions unlock almost all repeating patterns:\n\n- `%` (modulo) gives the **remainder** after division: `7 % 3 = 1`. Use it to create periodicity.\n- `int(x)` truncates a float to an integer. Combining `int(@P.x * scale) % n` creates **quantized stripes**.\n\nThe trick: multiply by a scale to control stripe frequency, then modulo by 2 for alternation.',
            codeExample: '// Alternating stripes along X (scale=3)\nint stripe = int(@P.x * 3.0 + 10.0) % 2;\n// stripe = 0 or 1, alternates every 1/3 unit\n\nif (stripe == 0) {\n    @Cd = {1.0, 0.5, 0.0}; // orange\n} else {\n    @Cd = {0.1, 0.1, 0.2}; // dark\n}',
            keyPoints: [
              'x % n → remainder, cycles 0, 1, 2 … n-1',
              'int(@P.x * scale) quantizes space into bands',
              'Adding a large number (+10) avoids negative modulo issues',
              '% 2 → alternating: 0, 1, 0, 1…',
            ],
          },
          {
            kind: 'learn',
            id: 'learn-mod-2',
            title: 'Distance-based rings',
            body: 'For **rings** (concentric circles), use `length(@P)` as input to a modulo pattern.\n\n`length(@P)` is the distance from the origin — it\'s already a radial coordinate. Quantize it with `int(dist * scale) % 2` to get alternating rings.',
            codeExample: '// Concentric rings\nfloat dist  = length(@P);\nint   ring  = int(dist * 4.0) % 2;\n\nif (ring == 0) {\n    @Cd = {0.9, 0.6, 0.1}; // gold\n} else {\n    @Cd = {0.1, 0.1, 0.3}; // dark blue\n}\n\n// The 4.0 controls ring spacing (higher = tighter rings)',
            keyPoints: [
              'length(@P) = radial distance from origin',
              'int(length(@P) * freq) % 2 creates rings',
              'Combine X and Z stripes for checkerboard',
              'Offset with + 10.0 to keep int() positive',
            ],
          },
        ],
        exercises: [
          {
            kind: 'mcq',
            id: 'mod-1',
            title: 'What does `int(2.9)` return?',
            explanation: '`int()` **truncates** toward zero — it drops the decimal part. So `int(2.9) = 2`, `int(-1.7) = -1`.',
            choices: [
              { text: '2', correct: true },
              { text: '3', correct: false },
              { text: '2.9', correct: false },
              { text: '0', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'mcq',
            id: 'mod-2',
            title: 'Which expression gives 0 for even indices, 1 for odd?',
            explanation: '`@ptnum % 2` cycles 0, 1, 0, 1… — exactly 0 for even, 1 for odd indices.',
            choices: [
              { text: '@ptnum % 2', correct: true },
              { text: '@ptnum / 2', correct: false },
              { text: '@ptnum * 2', correct: false },
              { text: 'int(@ptnum * 0.5)', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'mod-fill-1',
            title: 'Stripes along X axis',
            codeLines: [
              '// Create alternating stripes along X',
              '// Scale = 2.0 means stripes every 0.5 units',
              'int stripe = int(@P.x * 2.0 + 10.0) ___ ___;',
              '',
              'if (stripe == 0) {',
              '    @Cd = {1.0, 0.3, 0.0};',
              '} else {',
              '    @Cd = {0.1, 0.1, 0.3};',
              '}',
            ],
            answers: ['%', '2'],
            hints: ['Modulo operator', 'Two alternating values (0 and 1)'],
            explanation: '`% 2` creates a cycle of 0 and 1. Combined with `int(@P.x * scale)`, this quantizes space into stripes.',
            xp: 20,
            pointShape: 'grid',
            pointCount: 200,
          },
          {
            kind: 'code',
            id: 'mod-code-1',
            title: 'Checkerboard',
            prompt: 'Create a **checkerboard pattern** — alternating dark and bright squares across the XZ plane.\n\nHint: combine X stripes and Z stripes. If both are 0 or both are 1 → bright. Otherwise → dark.\n`int(@P.x * 3 + 10) % 2` gives the stripe index for X.',
            starterCode: 'int sx = int(@P.x * 3.0 + 10.0) % 2;\nint sz = int(@P.z * 3.0 + 10.0) % 2;\n\n// XOR: bright when (sx + sz) is even\nint check = ___;\n\nif (check == 0) {\n    @Cd = {0.95, 0.9, 0.8};\n} else {\n    @Cd = {0.1, 0.08, 0.12};\n}\n',
            solutionCode: 'int sx = int(@P.x * 3.0 + 10.0) % 2;\nint sz = int(@P.z * 3.0 + 10.0) % 2;\n\nint check = (sx + sz) % 2;\n\nif (check == 0) {\n    @Cd = {0.95, 0.9, 0.8};\n} else {\n    @Cd = {0.1, 0.08, 0.12};\n}\n',
            checks: [
              {
                description: 'At least two distinct colors used',
                test: (pts) => {
                  const first = pts[0]
                  return pts.some(p => Math.abs(p.Cd.x - first.Cd.x) > 0.3)
                },
              },
              {
                description: 'Squares, not stripes: the colour changes along X and along Z',
                test: (pts) => {
                  const differs = (a: typeof pts) => a.some(p => Math.abs(p.Cd.x - a[0].Cd.x) > 0.3)
                  const row = pts.filter(p => Math.abs(p.P.z - pts[0].P.z) < 1e-6)
                  const col = pts.filter(p => Math.abs(p.P.x - pts[0].P.x) < 1e-6)
                  return differs(row) && differs(col)
                },
              },
              {
                description: 'Roughly equal number of light and dark points',
                test: (pts) => {
                  const bright = pts.filter(p => p.Cd.x > 0.5).length
                  const dark   = pts.filter(p => p.Cd.x < 0.3).length
                  const ratio  = bright / (dark + 1)
                  return ratio > 0.5 && ratio < 2.0
                },
              },
            ],
            pointShape: 'grid',
            pointCount: 400,
            explanation: '`(sx + sz) % 2` is XOR: 0+0=0 (even→bright), 0+1=1 (odd→dark), 1+1=2%2=0 (even→bright). Classic checkerboard.',
            xp: 30,
          },
          {
            kind: 'code',
            id: 'mod-code-2',
            title: 'Concentric rings',
            prompt: 'Create **concentric colored rings** on this flat grid. `length(@P)` is each point\'s distance from the centre — quantize it into bands.\n\n- Several visible rings (control with the scale factor)\n- Alternate between two contrasting colors\n\n(Rings need a shape where the distance *varies* — a flat grid is perfect. On a sphere every point sits at the same distance from the centre, so this trick would show nothing.)',
            starterCode: 'float dist = length(@P);\nint   ring = int(dist * ___) % 2;\n\nif (ring == 0) {\n    @Cd = ___;\n} else {\n    @Cd = ___;\n}\n',
            solutionCode: 'float dist = length(@P);\nint   ring = int(dist * 5.0) % 2;\n\nif (ring == 0) {\n    @Cd = {0.9, 0.7, 0.1};\n} else {\n    @Cd = {0.1, 0.15, 0.4};\n}\n',
            checks: [
              {
                description: 'At least 2 distinct color bands visible',
                test: (pts) => {
                  const bright = pts.filter(p => p.Cd.x + p.Cd.y + p.Cd.z > 1.5).length
                  const dark   = pts.filter(p => p.Cd.x + p.Cd.y + p.Cd.z < 0.8).length
                  return bright > 20 && dark > 20
                },
              },
              {
                description: 'Colors not all the same (rings visible)',
                test: (pts) => {
                  const first = pts[0]
                  return pts.slice(1, 40).some(p =>
                    Math.abs(p.Cd.x - first.Cd.x) > 0.2 ||
                    Math.abs(p.Cd.y - first.Cd.y) > 0.2
                  )
                },
              },
            ],
            pointShape: 'grid',
            pointCount: 400,
            explanation: '`length(@P)` on the grid grows from 0 at the centre to ~1.4 at the corners. `int(dist * 5)` slices that into integer bands, and `% 2` alternates their colour — concentric rings. Crank the scale for tighter rings. (This is exactly why a sphere wouldn\'t work: there, every point is distance ~1 from the centre, so there\'s nothing to band.)',
            xp: 30,
          },
        ],
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════════
  // TIER 2 — MODULE 6: Custom Attributes
  // ══════════════════════════════════════════════════════════════════════════
  {
    id: 'custom-attrs',
    title: 'Custom Attributes',
    icon: '🏷️',
    tier: 2,
    lessons: [
      {
        id: 'attr-creation',
        title: 'Creating Attributes',
        icon: '✏️',
        description: 'Export your own data with @myAttr',
        learnCards: [
          {
            kind: 'learn',
            id: 'learn-ca-1',
            title: 'Custom attributes — storing your own data',
            body: 'You\'re not limited to `@P`, `@Cd` and `@N`. You can **create any attribute** by writing to it — Houdini creates it automatically on the first write.\n\nCustom attributes are useful for:\n- **Masking** downstream operations (e.g. a `@mask` float 0–1)\n- **Passing data** between nodes (compute in one wrangle, use in another)\n- **Controlling effects** non-destructively\n\nName it by type: a bare `@mask` is a **float** (so `@mask` and `f@mask` are the same). But a custom **vector** must use `v@` — `v@customColor = {1,0,0}`. Skip the `v@` and Houdini treats it as a float and mangles your vector.',
            codeExample: '// Float attribute "mask" — bare @ is float, so this is fine\nfloat n = noise(@P * 2.0);\n@mask = n;\n\n// Custom VECTOR attribute — MUST use v@\nv@mycolor = set(rand(@ptnum), 0.5, 1.0 - rand(@ptnum));\n\n// Use @mask to control displacement\n@P.y += @mask * 0.8;  // read it back',
            keyPoints: [
              'Write @myattr = value to create a custom attribute',
              'A bare @ attribute is a float — use v@ for a custom vector, i@ for int, s@ for string',
              'Custom attributes persist after the wrangle — use them downstream',
              'Common pattern: compute a mask, use it later',
            ],
          },
          {
            kind: 'learn',
            id: 'learn-ca-2',
            title: 'Attribute masking',
            inProduction: 'Masks are how big setups stay controllable. You paint or compute a 0-to-1 `@mask`, then every downstream effect multiplies by it — so the erosion only bites into the cliff face and the wind only shakes the outer leaves.',
            body: 'A **mask** is a float attribute with values 0 to 1 that controls the **intensity** of an effect. Instead of a hard if/else, multiply by the mask for smooth, blended results.\n\n`@P.y += @mask * strength` — points with `@mask = 1` get full displacement, `@mask = 0` get none.\n\nMasks are the professional way to blend effects.',
            codeExample: '// Noise-based mask — smooth 0..1 per point\n@mask = noise(@P * 3.0);\n\n// Soft displacement using the mask\n@P.y    += @mask * 0.6;\n\n// Color: white where displaced, dark where not\n@Cd = set(@mask, @mask * 0.8, 1.0 - @mask);\n\n// Hard mask (threshold)\nif (@mask > 0.5) {\n    @Cd = {1.0, 0.4, 0.0};\n}',
            keyPoints: [
              'Mask = float 0..1 controlling effect intensity',
              '@P.y += @mask * strength → smooth displacement',
              'Threshold with if (@mask > 0.5) for hard edges',
              'noise() is perfect for organic masks',
            ],
          },
        ],
        exercises: [
          {
            kind: 'mcq',
            id: 'ca-1',
            title: 'You write `@speed = 3.5;` in a wrangle. What type is created?',
            explanation: 'A bare `@name` defaults to **float**, and `3.5` is a float — so you get a `float` attribute named `speed`. Watch out: `@speed = {1,0,0}` would NOT give you a vector — a bare `@` is always float, so you\'d get wrong results. Use `v@speed` when you want a vector.',
            choices: [
              { text: 'float', correct: true },
              { text: 'int', correct: false },
              { text: 'vector', correct: false },
              { text: 'string', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'ca-fill-1',
            title: 'Store noise as a mask attribute',
            codeLines: [
              '// Create a float attribute "mask" from noise',
              '@___ = noise(@P * 2.0);',
              '',
              '// Use the mask: only displace where mask > 0.4',
              'if (@mask ___ 0.4) {',
              '    @P.y += 0.5;',
              '}',
            ],
            answers: ['mask', '>'],
            hints: ['Attribute name', 'Greater than comparison'],
            explanation: '`@mask = noise(@P * 2.0)` creates a per-point float attribute with noise values. The condition then uses it to selectively displace points.',
            xp: 20,
            pointShape: 'sphere',
            pointCount: 200,
          },
          {
            kind: 'code',
            id: 'ca-code-1',
            title: 'Noise mask attribute',
            prompt: 'Create a **noise-based mask** attribute and use it to control both displacement and color.\n\n1. Compute `@mask = noise(@P * 2.5)` — smooth 0..1 per point\n2. Displace `@P.y` by `(@mask - 0.5) * 0.8`\n3. Color: blend between two colors based on `@mask`\n\nThe result should look organic — bumpy and colorful.',
            starterCode: '// Step 1: compute the mask\n@mask = ___;\n\n// Step 2: displace Y\n@P.y += ___;\n\n// Step 3: color based on mask\n@Cd = lerp({0.0, 0.2, 0.8}, {1.0, 0.5, 0.0}, @mask);\n',
            solutionCode: '@mask = noise(@P * 2.5);\n@P.y += (@mask - 0.5) * 0.8;\n@Cd = lerp({0.0, 0.2, 0.8}, {1.0, 0.5, 0.0}, @mask);\n',
            checks: [
              {
                // Accumulation is the lesson here. Inside a loop `x = v` and
                // `x += v` both vary per point, so the result cannot tell them
                // apart — the operator has to be read from the code.
                description: 'The displacement is added to Y, not written over it',
                test: (_pts, _out, code) => /\+=|=\s*@P(\.y)?\s*\+/.test(code),
              },
              {
                description: 'Points are displaced: the sphere is no longer perfectly round',
                test: (pts) => pts.some(p => Math.abs(Math.hypot(p.P.x, p.P.y, p.P.z) - 1) > 0.05),
              },
              {
                description: 'Colors vary between points',
                test: (pts) => {
                  const first = pts[0]
                  return pts.slice(1, 30).some(p =>
                    Math.abs(p.Cd.x - first.Cd.x) > 0.1 || Math.abs(p.Cd.z - first.Cd.z) > 0.1
                  )
                },
              },
            ],
            pointShape: 'sphere',
            pointCount: 300,
            explanation: '`(@mask - 0.5) * 0.8` centers the noise around 0 so points go up AND down. `lerp()` with `@mask` as t blends smoothly between the two colors.',
            xp: 35,
          },
          {
            kind: 'code',
            id: 'ca-code-2',
            title: 'Two-attribute layering',
            prompt: 'Use **two separate attributes** to create a layered effect:\n\n1. `@largeMask = noise(@P * 1.0)` — large-scale variation\n2. `@detailMask = noise(@P * 5.0)` — fine detail\n3. Combine them: `@P.y += (@largeMask * 0.6) + (@detailMask * 0.15)`\n4. Color: use `@largeMask` for hue, `@detailMask` for brightness',
            starterCode: '// Large-scale noise\n@largeMask = noise(@P * 1.0);\n\n// Fine detail noise\n@detailMask = noise(@P * ___);\n\n// Layered displacement\n@P.y += (@largeMask * 0.6) + (____ * 0.15);\n\n// Color\n@Cd = set(____, @largeMask * @detailMask, 1.0 - @largeMask);\n',
            solutionCode: '@largeMask = noise(@P * 1.0);\n@detailMask = noise(@P * 5.0);\n\n@P.y += (@largeMask * 0.6) + (@detailMask * 0.15);\n\n@Cd = set(@largeMask, @largeMask * @detailMask, 1.0 - @largeMask);\n',
            checks: [
              {
                // Accumulation is the lesson here. Inside a loop `x = v` and
                // `x += v` both vary per point, so the result cannot tell them
                // apart — the operator has to be read from the code.
                description: 'The displacement is added to Y, not written over it',
                test: (_pts, _out, code) => /\+=|=\s*@P(\.y)?\s*\+/.test(code),
              },
              {
                description: 'Points are displaced: the sphere is no longer perfectly round',
                test: (pts) => pts.some(p => Math.abs(Math.hypot(p.P.x, p.P.y, p.P.z) - 1) > 0.05),
              },
              {
                description: 'Rich color variation',
                test: (pts) => {
                  const first = pts[0]
                  const varying = pts.slice(1, 40).filter(p =>
                    Math.abs(p.Cd.x - first.Cd.x) > 0.05 || Math.abs(p.Cd.z - first.Cd.z) > 0.05
                  )
                  return varying.length > 10
                },
              },
            ],
            pointShape: 'sphere',
            pointCount: 300,
            explanation: 'Layering noise at different frequencies creates "fractal detail" — a common technique in VFX. The large noise handles overall shape, the fine noise adds texture.',
            xp: 40,
          },
          {
            kind: 'mcq',
            id: 'ca-2',
            title: '`@mycolor = {1, 0.5, 0.2};` What ends up in the mycolor attribute?',
            explanation: 'Without a letter, a new attribute is a float, so Houdini keeps only the first value, 1, and warns about an implicit cast from vector to float. Write `v@mycolor` to keep all three.',
            choices: [
              { text: 'A float: 1', correct: true },
              { text: 'A vector: {1, 0.5, 0.2}', correct: false },
              { text: 'Nothing: the wrangle errors and stops', correct: false },
              { text: 'Three float attributes', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'fill',
            id: 'ca-fill-2',
            title: 'Store a direction',
            codeLines: [
              '// a new vector attribute: one letter before the @',
              '___@dir = normalize(@P);',
            ],
            answers: [['v']],
            hints: ['The letter for vector'],
            explanation: '`v@dir` makes a vector attribute. Without the v, dir would be a float and keep only the x of the direction.',
            xp: 15,
          },
        ],
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════════
  // TIER 2 — MODULE 7: Combined Techniques
  // ══════════════════════════════════════════════════════════════════════════
  {
    id: 'combined',
    title: 'Combined Techniques',
    icon: '🎯',
    tier: 2,
    lessons: [
      {
        id: 'multi-step',
        title: 'Multi-step Effects',
        icon: '🧩',
        description: 'Combine loops, noise, conditions and math',
        learnCards: [
          {
            kind: 'learn',
            id: 'learn-comb-1',
            title: 'Building complex effects step by step',
            body: 'Real VEX effects are built by **layering simple operations**. There\'s no single magic function — just a sequence of small, readable steps.\n\nA good workflow:\n1. **Compute coordinates** — normalize positions, compute distances\n2. **Generate masks** — noise, distance, angle-based\n3. **Apply displacement** — modulate with masks\n4. **Set color** — make it readable/beautiful\n\nEach step uses things you already know. The power comes from combining them.',
            codeExample: '// Full "planet surface" effect in ~10 lines\nfloat dist   = length(@P);          // 1. distance\nfloat lat    = @P.y / dist;         // 2. latitude (-1 to 1)\nfloat n      = noise(@P * 3.0);     // 3. noise mask\n\n// 4. displace\n@P += normalize(@P) * (n - 0.5) * 0.3;\n\n// 5. color zones\nif (lat > 0.6) {\n    @Cd = {0.9, 0.9, 1.0}; // poles: ice\n} else {\n    @Cd = lerp({0.1, 0.4, 0.9}, {0.2, 0.7, 0.3}, n);\n}',
            keyPoints: [
              'Break complex effects into readable steps',
              'normalize(@P) gives the outward direction for sphere displacement',
              'Latitude = @P.y / length(@P) — ranges -1 to 1',
              'Combine noise masks with conditional zones',
            ],
          },
          {
            kind: 'learn',
            id: 'learn-comb-2',
            title: 'For loops for accumulated effects',
            inProduction: 'Stacking octaves in a loop is literally how FBM terrain, cloud and planet-surface shaders are built. One loop and a handful of lines give you detail at every scale instead of one flat layer of noise.',
            body: 'Loops unlock **fbm (fractal brownian motion)** — layering noise at increasing frequencies and decreasing amplitudes. This creates highly detailed, natural-looking surfaces.\n\nEach "octave" adds a finer layer of detail. The classic formula:\n```\nnoise(pos) + 0.5 * noise(pos*2) + 0.25 * noise(pos*4) + ...\n```\n\nThis is how terrain, clouds, and organic surfaces are made in production VFX.',
            codeExample: '// FBM: 4 octaves of noise\nfloat fbm    = 0;\nfloat amp    = 0.5;\nvector freq  = @P;\n\nfor (int i = 0; i < 4; i++) {\n    fbm  += noise(freq) * amp;\n    freq *= 2.0;   // double frequency\n    amp  *= 0.5;   // halve amplitude\n}\n\n@P += normalize(@P) * (fbm - 0.5) * 0.5;\n@Cd = set(fbm, fbm * 0.6, 1.0 - fbm);',
            keyPoints: [
              'FBM = sum of noise at increasing frequencies',
              'Each octave: freq *= 2, amp *= 0.5',
              '4-6 octaves is typical for production work',
              'normalize(@P) displaces outward — perfect for spheres',
            ],
          },
        ],
        exercises: [
          {
            kind: 'mcq',
            id: 'comb-1',
            title: 'What does `normalize(@P)` give you on a sphere?',
            explanation: 'On a sphere, `@P` already points away from the origin. `normalize(@P)` gives a **unit vector pointing radially outward**. Displacing along it pushes points away from the center.',
            choices: [
              { text: 'A unit vector pointing radially outward from the center', correct: true },
              { text: 'The position normalized to 0..1', correct: false },
              { text: 'A vector pointing toward the center', correct: false },
              { text: 'The distance from the point to the center', correct: false, explanation: 'That is `length(@P)`, a float. `normalize()` keeps the direction and sets the length to 1.' },
            ],
            xp: 15,
          },
          {
            kind: 'fill',
            id: 'comb-fill-1',
            title: 'FBM loop structure',
            codeLines: [
              'float fbm   = 0;',
              'float amp   = 0.5;',
              'vector freq = @P;',
              '',
              'for (int i = 0; i < ___; i++) {',
              '    fbm  += noise(freq) * ___;',
              '    freq *= 2.0;',
              '    amp  *= 0.5;',
              '}',
            ],
            answers: [{ min: 1, max: 16 }, 'amp'],
            hints: ['Number of octaves (4-6 is typical)', 'Current amplitude variable'],
            explanation: '4-6 octaves is a good balance. Each octave doubles the frequency and halves the amplitude, creating self-similar detail at multiple scales.',
            xp: 20,
          },
          {
            kind: 'code',
            id: 'comb-code-1',
            title: 'FBM displacement',
            prompt: 'Implement **FBM (Fractal Brownian Motion)** to create a detailed organic surface.\n\nUse 4 octaves of noise. After the loop, displace `@P` outward (`+= normalize(@P) * (fbm - 0.5) * 0.6`) and color based on the fbm value.',
            starterCode: 'float fbm  = 0;\nfloat amp  = 0.5;\nvector pos = @P;\n\nfor (int i = 0; i < 4; i++) {\n    fbm += noise(pos) * ___;\n    pos *= ___;\n    amp *= 0.5;\n}\n\n@P += normalize(@P) * (fbm - 0.5) * 0.6;\n@Cd = lerp({0.05, 0.3, 0.8}, {0.9, 0.6, 0.1}, fit(fbm, 0.35, 0.65, 0, 1));\n',
            solutionCode: 'float fbm  = 0;\nfloat amp  = 0.5;\nvector pos = @P;\n\nfor (int i = 0; i < 4; i++) {\n    fbm += noise(pos) * amp;\n    pos *= 2.0;\n    amp *= 0.5;\n}\n\n@P += normalize(@P) * (fbm - 0.5) * 0.6;\n@Cd = lerp({0.05, 0.3, 0.8}, {0.9, 0.6, 0.1}, fit(fbm, 0.35, 0.65, 0, 1));\n',
            checks: [
              {
                description: 'Points are displaced: the sphere is no longer perfectly round',
                test: (pts) => pts.some(p => Math.abs(Math.hypot(p.P.x, p.P.y, p.P.z) - 1) > 0.05),
              },
              {
                description: 'Rich color variation',
                test: (pts) => {
                  const xs = pts.map(p => p.Cd.x)
                  return Math.max(...xs) - Math.min(...xs) > 0.3
                },
              },
            ],
            pointShape: 'sphere',
            pointCount: 400,
            explanation: 'FBM accumulates noise at multiple scales. Multiplying pos by 2 each iteration zooms into finer detail. The result has large shapes AND fine texture, like real terrain.',
            xp: 45,
          },
          {
            kind: 'code',
            id: 'comb-code-2',
            title: '🏔️ Planet surface',
            prompt: 'No hints. Build a **planet surface** from scratch.\n\nRequirements:\n- FBM displacement outward\n- At least 3 distinct color zones based on latitude or noise value (e.g. poles = white, mountains = grey, lowlands = colored)\n- Smooth, organic look\n\nThis is an open challenge — express yourself.',
            starterCode: '// Your planet, your rules.\n// Latitude hint: float lat = @P.y / length(@P); // -1 (south) to 1 (north)\n',
            solutionCode: '// FBM\nfloat fbm = 0;\nfloat amp = 0.5;\nvector pos = @P;\nfor (int i = 0; i < 5; i++) {\n    fbm += noise(pos) * amp;\n    pos *= 2.2;\n    amp *= 0.5;\n}\n\n// Displacement\n@P += normalize(@P) * (fbm - 0.5) * 0.5;\n\n// Latitude\nfloat lat = @P.y / length(@P);\n\n// Color zones\nif (lat > 0.75 || lat < -0.75) {\n    @Cd = {0.92, 0.94, 1.0}; // poles: ice\n} else if (fbm > 0.55) {\n    @Cd = lerp({0.4, 0.35, 0.3}, {0.7, 0.6, 0.5}, fbm); // mountains\n} else {\n    @Cd = lerp({0.1, 0.35, 0.6}, {0.15, 0.55, 0.3}, fbm); // ocean/land\n}\n',
            checks: [
              {
                description: 'Points are displaced: the sphere is no longer perfectly round',
                test: (pts) => pts.some(p => Math.abs(Math.hypot(p.P.x, p.P.y, p.P.z) - 1) > 0.05),
              },
              {
                description: 'At least 3 distinct color regions',
                test: (pts) => {
                  // Colours rounded to fifths: a zone is a colour more than 5 points share.
                  const zones = new Map<string, number>()
                  for (const p of pts) {
                    const k = [p.Cd.x, p.Cd.y, p.Cd.z].map(c => Math.round(c * 5)).join()
                    zones.set(k, (zones.get(k) ?? 0) + 1)
                  }
                  return [...zones.values()].filter(n => n > 5).length >= 3
                },
              },
            ],
            pointShape: 'sphere',
            pointCount: 500,
            explanation: 'A real planet shader combines FBM displacement, latitude-based zones, and noise-driven color transitions. This is the kind of effect you\'d build in a Houdini production pipeline.',
            xp: 60,
          },
          {
            kind: 'mcq',
            id: 'comb-2',
            title: 'On a sphere centred on the origin, what is `@P.y / length(@P)` at the equator?',
            explanation: 'At the equator @P.y is 0, so the whole thing is 0. It is 1 at the north pole and -1 at the south pole, whatever the radius.',
            choices: [
              { text: '0', correct: true },
              { text: '1', correct: false },
              { text: '-1', correct: false },
              { text: 'It depends on the radius', correct: false },
            ],
            xp: 10,
          },
          {
            kind: 'mcq',
            id: 'comb-3',
            title: 'In the FBM loop, what does `amp *= 0.5;` do?',
            explanation: 'amp is how strong each layer is. Halving it every turn makes each octave half as strong as the one before: the fine detail adds texture without drowning the big shapes. The `pos *= 2.0` line is what makes each layer finer.',
            choices: [
              { text: 'Each octave is half as strong as the one before', correct: true },
              { text: 'Each octave is twice as fine', correct: false },
              { text: 'The shape gets half as big', correct: false },
              { text: 'The loop stops halfway', correct: false },
            ],
            xp: 10,
          },
        ],
      },
    ],
  },
]

function localizeLearnCard(card: LearnCard): LearnCard {
  const t = FR_LEARN_CARDS[card.id]
  if (!t) return card
  return { ...card, title: t.title ?? card.title, body: t.body ?? card.body, keyPoints: t.keyPoints ?? card.keyPoints, inProduction: t.inProduction ?? card.inProduction }
}

function localizeExercise(ex: Exercise): Exercise {
  const t = FR_EXERCISES[ex.id]
  if (!t) return ex

  if (ex.kind === 'mcq') {
    return {
      ...ex,
      title: t.title ?? ex.title,
      explanation: t.explanation ?? ex.explanation,
      choices: ex.choices.map((c, i) => ({
        ...c,
        text: t.choices?.[i] ?? c.text,
        explanation: t.choiceExplanations?.[i] ?? c.explanation,
      })),
    }
  }
  if (ex.kind === 'fill') {
    return {
      ...ex,
      title: t.title ?? ex.title,
      codeLines: t.codeLines ?? ex.codeLines,
      hints: t.hints ?? ex.hints,
      explanation: t.explanation ?? ex.explanation,
      altAnswers: ex.altAnswers?.map((a, i) => ({ ...a, note: t.altNotes?.[i] ?? a.note })),
    }
  }
  // code exercise
  return {
    ...ex,
    title: t.title ?? ex.title,
    prompt: t.prompt ?? ex.prompt,
    explanation: t.explanation ?? ex.explanation,
    checks: ex.checks.map((c, i) => ({ ...c, description: t.checks?.[i] ?? c.description })),
    starterCode: translateComments(ex.starterCode),
    solutionCode: translateComments(ex.solutionCode),
  }
}

/** Swap each `// comment` in a code sample for its French version, if there is one. */
function translateComments(code: string): string {
  return code.split('\n').map(line => {
    const at = line.indexOf('//')
    if (at < 0) return line
    const fr = FR_CODE_COMMENTS[line.slice(at)]
    return fr ? line.slice(0, at) + fr : line
  }).join('\n')
}

function localizeLesson(lesson: Lesson): Lesson {
  const t = FR_LESSONS[lesson.id]
  return {
    ...lesson,
    title: t?.title ?? lesson.title,
    description: t?.description ?? lesson.description,
    learnCards: lesson.learnCards?.map(localizeLearnCard),
    exercises: lesson.exercises.map(localizeExercise),
  }
}

export function getLocalizedCurriculum(lang: 'en' | 'fr'): Module[] {
  const mods = lang === 'en' ? CURRICULUM : CURRICULUM.map(mod => ({
    ...mod,
    title: FR_MODULES[mod.id]?.title ?? mod.title,
    lessons: mod.lessons.map(localizeLesson),
  }))
  // Cards rewritten as short steps replace their long form, in either language.
  return mods.map(mod => ({
    ...mod,
    lessons: mod.lessons.map(l => ({ ...l, learnCards: expandLearnCards(l.learnCards, lang) })),
  }))
}

export function getAllLessons() {
  return CURRICULUM.flatMap(m => m.lessons.map(l => ({ ...l, moduleId: m.id, moduleTitle: m.title })))
}

export function getAllExercises() {
  return getAllLessons().flatMap(l => l.exercises)
}

export function getAllItems() {
  return getAllLessons().flatMap(l => [
    ...(l.learnCards ?? []),
    ...l.exercises,
  ])
}

export function getTotalXP() {
  return getAllExercises().reduce((sum, ex) => sum + ex.xp, 0)
}
