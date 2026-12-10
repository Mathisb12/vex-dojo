import { lazy, Suspense } from 'react'
import type { EditorProps } from '@monaco-editor/react'

const LazyEditor = lazy(() => import('./monacoLocal'))

/** The code editor, fetched the first time one is shown. Same props as @monaco-editor/react. */
export function VexEditor(props: EditorProps) {
  return (
    <Suspense fallback={<div style={{ height: props.height, background: '#100F0F' }} aria-busy="true" />}>
      <LazyEditor {...props} />
    </Suspense>
  )
}
