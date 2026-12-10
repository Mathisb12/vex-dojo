import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { useLang } from '../i18n/LanguageContext'
import { AxisGizmo, VIEWPORT_BG, makeFloorGrid, makeSky, placeHoudiniCamera, updateGizmo } from './houdiniViewport'

interface Props {
  // Raw text the player typed for each component — kept as strings so we
  // can show "?" for blanks that haven't been filled in yet.
  xRaw: string
  yRaw: string
  zRaw: string
  height?: number
}

const AXIS_LEN = 2
const MAX_DISPLAY_LEN = 2.4

function parseComponent(raw: string): number {
  const n = parseFloat(raw.trim())
  return Number.isNaN(n) ? 0 : n
}

export function VectorArrowViewer({ xRaw, yRaw, zRaw, height = 220 }: Props) {
  const { t } = useLang()
  const mountRef = useRef<HTMLDivElement>(null)
  const gizmoRef = useRef<SVGSVGElement>(null)
  const stateRef = useRef<{
    renderer: THREE.WebGLRenderer
    camera: THREE.PerspectiveCamera
    controls: OrbitControls
    arrow: THREE.ArrowHelper
    animId: number
  } | null>(null)

  // Init scene once
  useEffect(() => {
    const el = mountRef.current
    if (!el) return

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(el.clientWidth, height)
    renderer.setClearColor(0x000000, 0)
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(50, el.clientWidth / height, 0.01, 200)
    const target = placeHoudiniCamera(camera, new THREE.Vector3(0, 0.3, 0))

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.minDistance = 1
    controls.maxDistance = 12
    controls.target.copy(target)

    // Each grid cell is exactly 1 unit, so the vector can be read off the floor.
    const sky = makeSky()
    scene.add(sky)
    const grid = makeFloorGrid()
    scene.add(grid)

    // Reference X/Y/Z axes from the origin: here they are the lesson, not
    // decoration, so they stay (the corner gizmo shows the view's orientation).
    const mkAxis = (dir: THREE.Vector3, color: number) =>
      new THREE.ArrowHelper(dir, new THREE.Vector3(0, 0, 0), AXIS_LEN, color, 0.12, 0.06)
    scene.add(mkAxis(new THREE.Vector3(1, 0, 0), 0xFF453A))
    scene.add(mkAxis(new THREE.Vector3(0, 1, 0), 0x32D74B))
    scene.add(mkAxis(new THREE.Vector3(0, 0, 1), 0x0A84FF))

    // The vector being typed — updated live in the second effect
    const arrow = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 0), 0.001, 0xE8C547, 0.18, 0.09)
    arrow.visible = false
    scene.add(arrow)

    scene.add(new THREE.AmbientLight(0xffffff, 0.7))

    let animId = 0
    const animate = () => {
      animId = requestAnimationFrame(animate)
      controls.update()
      updateGizmo(gizmoRef.current, camera)
      renderer.render(scene, camera)
    }
    animate()

    const handleResize = () => {
      const w = el.clientWidth
      camera.aspect = w / height
      camera.updateProjectionMatrix()
      renderer.setSize(w, height)
    }
    const ro = new ResizeObserver(handleResize)
    ro.observe(el)

    stateRef.current = { renderer, camera, controls, arrow, animId }

    return () => {
      cancelAnimationFrame(animId)
      ro.disconnect()
      controls.dispose()
      sky.geometry.dispose()
      ;(sky.material as THREE.Material).dispose()
      grid.geometry.dispose()
      ;(grid.material as THREE.Material).dispose()
      renderer.dispose()
      el.removeChild(renderer.domElement)
      stateRef.current = null
    }
  }, [height])

  // Update the arrow when the typed components change
  useEffect(() => {
    const state = stateRef.current
    if (!state) return
    const v = new THREE.Vector3(parseComponent(xRaw), parseComponent(yRaw), parseComponent(zRaw))
    const len = v.length()
    if (len < 1e-4) {
      state.arrow.visible = false
      return
    }
    state.arrow.visible = true
    const shown = Math.min(len, MAX_DISPLAY_LEN)
    state.arrow.setDirection(v.normalize())
    state.arrow.setLength(shown, Math.min(0.18, shown * 0.3), Math.min(0.09, shown * 0.18))
  // height rebuilds the scene (and a hidden arrow), so re-apply after it.
  }, [xRaw, yRaw, zRaw, height])

  const fmt = (raw: string) => (raw.trim() === '' ? '?' : raw.trim())

  return (
    <div className="relative rounded overflow-hidden" style={{ background: VIEWPORT_BG }}>
      <div ref={mountRef} role="img" aria-label={t('a11y.viewport')} style={{ width: '100%', height }} />
      <AxisGizmo svgRef={gizmoRef} />
      <div className="absolute bottom-2 right-3 text-vex-muted-2 text-xs font-mono pointer-events-none">
        {t('fill.vectorLabel')} {`{${fmt(xRaw)}, ${fmt(yRaw)}, ${fmt(zRaw)}}`}
      </div>
    </div>
  )
}
