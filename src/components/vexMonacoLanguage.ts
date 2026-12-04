import { VEX_SIGNATURES, VEX_FUNCTION_NAMES } from '../interpreter/signatures'

type MonacoNamespace = typeof import('monaco-editor')

let registered = false

export const VEX = 'vex'

/**
 * Where you are typing has to be obvious: a 3px blinking caret, a current
 * line you can actually see, and no white cursor mark in the right-hand ruler
 * (it read as a second caret).
 */
export const CARET_OPTIONS = {
  cursorWidth: 3,
  cursorBlinking: 'phase',
  cursorSmoothCaretAnimation: 'on',
  renderLineHighlight: 'line',
  overviewRulerLanes: 0,
  overviewRulerBorder: false,
  hideCursorInOverviewRuler: true,
} as const

const ATTRS = [
  { name: '@P', doc: 'Position (vector).' },
  { name: '@Cd', doc: 'Diffuse color (vector) — X=red, Y=green, Z=blue.' },
  { name: '@N', doc: 'Surface normal (vector).' },
  { name: '@ptnum', doc: 'Current point index (int, read-only).' },
  { name: '@numpt', doc: 'Total point count (int, read-only).' },
]

const KEYWORDS = ['int', 'float', 'vector', 'string', 'if', 'else', 'for', 'while']

// Finds the function call the cursor is currently inside, scanning backward
// through the text and tracking paren depth (ignores nested calls).
function findActiveCall(text: string): { name: string; argIndex: number } | null {
  let depth = 0
  let argIndex = 0
  for (let i = text.length - 1; i >= 0; i--) {
    const ch = text[i]
    if (ch === ')') {
      depth++
    } else if (ch === '(') {
      if (depth === 0) {
        let j = i - 1
        while (j >= 0 && /\s/.test(text[j])) j--
        const end = j + 1
        while (j >= 0 && /[a-zA-Z0-9_]/.test(text[j])) j--
        const name = text.slice(j + 1, end)
        return name ? { name, argIndex } : null
      }
      depth--
    } else if (ch === ',' && depth === 0) {
      argIndex++
    }
  }
  return null
}

export function registerVexEditorFeatures(monaco: MonacoNamespace) {
  if (registered) return
  registered = true

  // VEX gets its own tokenizer rather than borrowing C++'s: C++ has no idea
  // that @Cd is an attribute or that vector is a type, so it coloured them
  // like numbers and plain words.
  monaco.languages.register({ id: VEX })
  monaco.languages.setLanguageConfiguration(VEX, {
    comments: { lineComment: '//', blockComment: ['/*', '*/'] },
    brackets: [['{', '}'], ['[', ']'], ['(', ')']],
    autoClosingPairs: [
      { open: '{', close: '}' }, { open: '[', close: ']' }, { open: '(', close: ')' },
      { open: '"', close: '"', notIn: ['string'] },
    ],
  })
  monaco.languages.setMonarchTokensProvider(VEX, {
    tokenizer: {
      root: [
        [/\/\/.*$/, 'comment'],
        [/\/\*/, 'comment', '@comment'],
        [/"([^"\\]|\\.)*"/, 'string'],
        [/[a-z0-9]?@[A-Za-z_]\w*/, 'variable'],
        [/\b(int|float|vector|vector2|vector4|matrix|matrix2|matrix3|string|void|dict)\b/, 'type'],
        [/\b(if|else|for|foreach|while|do|return|break|continue|export|const|function)\b/, 'keyword'],
        [/[A-Za-z_]\w*(?=\s*\()/, 'function'],
        [/[A-Za-z_]\w*/, 'identifier'],
        [/\d*\.\d+([eE][-+]?\d+)?|\d+\.?\d*([eE][-+]?\d+)?/, 'number'],
      ],
      comment: [
        [/[^/*]+/, 'comment'],
        [/\*\//, 'comment', '@pop'],
        [/[/*]/, 'comment'],
      ],
    },
  })

  // Houdini's own editor colours, by role.
  monaco.editor.defineTheme('vex-houdini', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: '', foreground: 'C2C4C9' },
      { token: 'identifier', foreground: 'C2C4C9' },
      { token: 'comment', foreground: '7E8188' },
      { token: 'string', foreground: '7FAE7E' },
      { token: 'variable', foreground: 'C895CC' },
      { token: 'type', foreground: '96D2EA' },
      { token: 'keyword', foreground: '6A9CC4' },
      { token: 'function', foreground: '8E8EC8' },
      { token: 'number', foreground: 'EBBE55' },
    ],
    colors: {
      'editor.background': '#1B1919',
      'editor.foreground': '#C2C4C9',
      'editorLineNumber.foreground': '#5A5858',
      'editorLineNumber.activeForeground': '#9A9898',
      'editor.lineHighlightBackground': '#292626',
      'editor.lineHighlightBorder': '#00000000',
      'editor.selectionBackground': '#5C1A2066',
      'editorCursor.foreground': '#FFFFFF',
      'editorBracketMatch.background': '#00000000',
      'editorBracketMatch.border': '#5A5858',
      'editorIndentGuide.background': '#2B2828',
      'editorWidget.background': '#1E1B1C',
      'editorWidget.border': '#353031',
      'editorSuggestWidget.background': '#1E1B1C',
      'editorSuggestWidget.border': '#353031',
      'editorSuggestWidget.selectedBackground': '#2E2A2B',
      'editorHoverWidget.background': '#1E1B1C',
      'editorHoverWidget.border': '#353031',
      'editorError.foreground': '#E14640',
    },
  })

  monaco.languages.registerSignatureHelpProvider(VEX, {
    signatureHelpTriggerCharacters: ['(', ','],
    signatureHelpRetriggerCharacters: [')'],
    provideSignatureHelp(model, position) {
      const textUntilPosition = model.getValueInRange({
        startLineNumber: 1,
        startColumn: 1,
        endLineNumber: position.lineNumber,
        endColumn: position.column,
      })
      const active = findActiveCall(textUntilPosition)
      if (!active) return null
      const sig = VEX_SIGNATURES[active.name]
      if (!sig) return null

      return {
        value: {
          signatures: [
            {
              label: sig.label,
              documentation: sig.doc,
              parameters: sig.params.map(p => ({ label: p.label, documentation: p.doc })),
            },
          ],
          activeSignature: 0,
          activeParameter: Math.min(active.argIndex, sig.params.length - 1),
        },
        dispose: () => {},
      }
    },
  })

  monaco.languages.registerCompletionItemProvider(VEX, {
    triggerCharacters: ['@'],
    provideCompletionItems(model, position) {
      const word = model.getWordUntilPosition(position)
      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn,
      }

      const fnItems = VEX_FUNCTION_NAMES.map(name => ({
        label: name,
        kind: monaco.languages.CompletionItemKind.Function,
        detail: VEX_SIGNATURES[name].label,
        documentation: VEX_SIGNATURES[name].doc,
        insertText: `${name}($0)`,
        insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
        range,
      }))

      const attrItems = ATTRS.map(a => ({
        label: a.name,
        kind: monaco.languages.CompletionItemKind.Property,
        detail: 'VEX attribute',
        documentation: a.doc,
        insertText: a.name.slice(1), // word range already excludes the leading @
        range,
      }))

      const keywordItems = KEYWORDS.map(k => ({
        label: k,
        kind: monaco.languages.CompletionItemKind.Keyword,
        insertText: k,
        range,
      }))

      return { suggestions: [...fnItems, ...attrItems, ...keywordItems] }
    },
  })

  monaco.languages.registerHoverProvider(VEX, {
    provideHover(model, position) {
      const word = model.getWordAtPosition(position)
      if (!word) return null
      const sig = VEX_SIGNATURES[word.word]
      if (!sig) return null
      return {
        range: new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn),
        contents: [{ value: `**${sig.label}**` }, { value: sig.doc }],
      }
    },
  })
}
