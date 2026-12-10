// Monaco served from this site instead of a CDN: the editor core and its
// contributions (suggest, hover, brackets...), without the 80 bundled
// languages we never use. Loaded only when an editor first appears.
import Editor, { loader } from '@monaco-editor/react'
import * as monaco from './monacoCore'
import EditorWorker from 'monaco-editor/esm/vs/editor/editor.worker.js?worker'

self.MonacoEnvironment = { getWorker: () => new EditorWorker() }
loader.config({ monaco })

export default Editor
