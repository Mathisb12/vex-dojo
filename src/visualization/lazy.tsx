// three.js is the heaviest library on the site; the home page and the lessons'
// text steps never need it. These wrappers fetch a viewer the first time one
// is shown, with a placeholder of the same size and colour meanwhile.
import { lazy, Suspense, type ComponentProps } from 'react'
import { VIEWPORT_BG } from './viewportColors'

const PointCloud = lazy(() => import('./PointCloudViewer').then(m => ({ default: m.PointCloudViewer })))
const VectorArrow = lazy(() => import('./VectorArrowViewer').then(m => ({ default: m.VectorArrowViewer })))

type PointCloudProps = ComponentProps<typeof PointCloud>
type VectorArrowProps = ComponentProps<typeof VectorArrow>

const Placeholder = ({ height, fill }: { height?: number; fill?: boolean }) => (
  <div style={{ height: fill ? '100%' : height, width: '100%', background: VIEWPORT_BG }} aria-busy="true" />
)

export function PointCloudViewer(props: PointCloudProps) {
  return <Suspense fallback={<Placeholder height={props.height ?? 320} fill={props.fill} />}><PointCloud {...props} /></Suspense>
}

export function VectorArrowViewer(props: VectorArrowProps) {
  return <Suspense fallback={<Placeholder height={props.height ?? 220} />}><VectorArrow {...props} /></Suspense>
}
