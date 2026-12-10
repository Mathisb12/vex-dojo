/// <reference types="vite/client" />

declare module 'monaco-editor/esm/vs/editor/editor.api2.js' {
  export * from 'monaco-editor'
}
declare module 'monaco-editor/esm/vs/*'
declare module 'monaco-editor/esm/vs/editor/editor.worker.js?worker' {
  const WorkerCtor: { new (): Worker }
  export default WorkerCtor
}
