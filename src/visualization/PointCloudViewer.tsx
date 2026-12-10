import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { ConvexGeometry } from 'three/examples/jsm/geometries/ConvexGeometry.js'
import type { PointAttrs } from '../interpreter/evaluator'
import { useLang } from '../i18n/LanguageContext'
import { AxisGizmo, VIEWPORT_BG, makeFloorGrid, makeSky, placeHoudiniCamera, updateGizmo } from './houdiniViewport'

interface Props {
  points: PointAttrs[]
  height?: number
  /**
   * Fill the parent instead of taking a fixed height, and drop the card
   * chrome — for the lesson screen, where the viewport IS the page and the
   * editor floats over it.
   */
  fill?: boolean
  // Draws a translucent unit sphere under the points — for exercises about
  // @N, so it's visually clear the points sit on a real surface (normals come
  // from that surface's geometry) rather than floating in empty space.
  showSurface?: boolean
  /**
   * Shift the rendered image right by this many pixels — when a panel covers
   * the left of the viewport, the object stays centred in what is visible.
   */
  shiftX?: number
  /** Move the rendered image down by this many pixels (the link card). */
  shiftY?: number
  /** No point count or controls hint, gizmo bottom right: for still images (the link card). */
  bare?: boolean
}

// Round points, like Houdini's, instead of the default squares.
function makeDotTexture(): THREE.Texture {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  g.fillStyle = '#fff'
  g.beginPath()
  g.arc(32, 32, 30, 0, Math.PI * 2)
  g.fill()
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function PointCloudViewer({ points, height = 320, showSurface = false, fill = false, shiftX = 0, shiftY = 0, bare = false }: Props) {
  const { t } = useLang()
  const mountRef = useRef<HTMLDivElement>(null)
  const gizmoRef = useRef<SVGSVGElement>(null)
  const stateRef = useRef<{
    renderer: THREE.WebGLRenderer
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    controls: OrbitControls
    geometry: THREE.BufferGeometry
    pointsMesh: THREE.Points
    surfaceMesh: THREE.Mesh | null
    surfaceWireframe: THREE.LineSegments | null
    animId: number
  } | null>(null)

  // Init scene once
  useEffect(() => {
    const el = mountRef.current
    if (!el) return

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    const sizeOf = () => fill
      ? [el.clientWidth, el.clientHeight || height] as const
      : [el.clientWidth, height] as const
    renderer.setSize(...sizeOf())
    // Transparent clear: the wrapper paints Houdini's viewport gradient behind it.
    renderer.setClearColor(0x000000, 0)
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()

    const camera = new THREE.PerspectiveCamera(50, sizeOf()[0] / sizeOf()[1], 0.01, 200)
    const target = placeHoudiniCamera(camera)
    const applyShift = (w: number, h: number) => {
      const x = shiftX > 0 && w > shiftX * 2 ? -shiftX / 2 : 0
      if (x || shiftY) camera.setViewOffset(w, h, x, -shiftY, w, h)
      else camera.clearViewOffset()
    }
    applyShift(...sizeOf())

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.minDistance = 0.5
    controls.maxDistance = 20
    controls.target.copy(target)

    // Floor at y=0, the true world origin, fading out towards the horizon.
    const sky = makeSky()
    scene.add(sky)
    const grid = makeFloorGrid()
    scene.add(grid)

    // Points
    const geometry = new THREE.BufferGeometry()
    const dot = makeDotTexture()
    const pointsMaterial = new THREE.PointsMaterial({
      size: 0.06,
      vertexColors: true,
      sizeAttenuation: true,
      map: dot,
      alphaTest: 0.5,
      transparent: false,
    })
    const pointsMesh = new THREE.Points(geometry, pointsMaterial)
    scene.add(pointsMesh)

    // Ambient + directional light (also lights the optional surface mesh)
    scene.add(new THREE.AmbientLight(0xffffff, 0.4))
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8)
    dirLight.position.set(5, 10, 7.5)
    scene.add(dirLight)

    // Optional translucent surface — shows the shape the points actually sit
    // on, so @N (surface normal) reads as "perpendicular to this shell" rather
    // than a mysterious property of disconnected dots. Built as a convex hull
    // of the real points (in the points-update effect below) rather than an
    // idealized sphere, so the wireframe's vertices are the actual points —
    // not a mismatched, independently-parameterized mesh floating nearby.
    let surfaceMesh: THREE.Mesh | null = null
    let surfaceWireframe: THREE.LineSegments | null = null
    if (showSurface) {
      const surfaceMat = new THREE.MeshStandardMaterial({
        color: 0x3b4555,
        transparent: true,
        opacity: 0.18,
        roughness: 0.8,
        metalness: 0,
        side: THREE.DoubleSide,
      })
      surfaceMesh = new THREE.Mesh(new THREE.BufferGeometry(), surfaceMat)
      scene.add(surfaceMesh)
      surfaceWireframe = new THREE.LineSegments(
        new THREE.BufferGeometry(),
        new THREE.LineBasicMaterial({ color: 0x4a5568, transparent: true, opacity: 0.35 })
      )
      surfaceMesh.add(surfaceWireframe)
    }

    let animId = 0
    const animate = () => {
      animId = requestAnimationFrame(animate)
      controls.update()
      updateGizmo(gizmoRef.current, camera)
      renderer.render(scene, camera)
    }
    animate()

    const handleResize = () => {
      if (!el) return
      const [w, h] = sizeOf()
      if (w === 0 || h === 0) return
      camera.aspect = w / h
      applyShift(w, h)
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    const ro = new ResizeObserver(handleResize)
    ro.observe(el)

    stateRef.current = { renderer, scene, camera, controls, geometry, pointsMesh, surfaceMesh, surfaceWireframe, animId }

    return () => {
      cancelAnimationFrame(animId)
      ro.disconnect()
      controls.dispose()
      renderer.dispose()
      geometry.dispose()
      sky.geometry.dispose()
      ;(sky.material as THREE.Material).dispose()
      grid.geometry.dispose()
      ;(grid.material as THREE.Material).dispose()
      pointsMaterial.dispose()
      dot.dispose()
      if (surfaceMesh) {
        surfaceMesh.geometry.dispose()
        ;(surfaceMesh.material as THREE.Material).dispose()
      }
      if (surfaceWireframe) {
        surfaceWireframe.geometry.dispose()
        ;(surfaceWireframe.material as THREE.Material).dispose()
      }
      el.removeChild(renderer.domElement)
      stateRef.current = null
    }
  }, [height, showSurface, fill, shiftX, shiftY])

  // Update geometry when points change
  useEffect(() => {
    const state = stateRef.current
    if (!state || points.length === 0) return

    const positions = new Float32Array(points.length * 3)
    const colors = new Float32Array(points.length * 3)
    const tmpColor = new THREE.Color()

    for (let i = 0; i < points.length; i++) {
      const p = points[i]
      positions[i * 3 + 0] = p.P.x
      positions[i * 3 + 1] = p.P.y
      positions[i * 3 + 2] = p.P.z
      // @Cd values are authored as the display color the player intends to see.
      // Three.js renders vertex colors in linear space and re-encodes to sRGB on
      // output, which would otherwise wash out the upper half of any gradient —
      // convert sRGB -> linear here so the round trip displays what was authored.
      tmpColor.setRGB(
        Math.min(Math.max(p.Cd.x, 0), 1),
        Math.min(Math.max(p.Cd.y, 0), 1),
        Math.min(Math.max(p.Cd.z, 0), 1),
      ).convertSRGBToLinear()
      colors[i * 3 + 0] = tmpColor.r
      colors[i * 3 + 1] = tmpColor.g
      colors[i * 3 + 2] = tmpColor.b
    }

    state.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    state.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    state.geometry.computeBoundingSphere()

    // Rebuild the optional surface as the convex hull of the CURRENT points,
    // so its vertices are the actual rendered points, not an independent
    // idealized sphere with its own unrelated vertex layout.
    if (state.surfaceMesh && points.length >= 4) {
      const hullPoints = points.map(p => new THREE.Vector3(p.P.x, p.P.y, p.P.z))
      const hullGeo = new ConvexGeometry(hullPoints)
      state.surfaceMesh.geometry.dispose()
      state.surfaceMesh.geometry = hullGeo
      if (state.surfaceWireframe) {
        state.surfaceWireframe.geometry.dispose()
        state.surfaceWireframe.geometry = new THREE.WireframeGeometry(hullGeo)
      }
    }
  // The scene options are here too: changing one rebuilds the scene above
  // with an empty geometry, which has to be filled again (toggling the
  // surface used to leave the viewport blank).
  }, [points, height, showSurface, fill, shiftX, shiftY])

  return (
    <div
      className={fill
        ? 'relative w-full h-full'
        : 'relative rounded overflow-hidden'}
      style={{ background: VIEWPORT_BG }}
    >
      <div ref={mountRef} role="img" aria-label={t('a11y.viewport')} style={fill ? { width: '100%', height: '100%' } : { width: '100%', height }} />
      {/* Beside the floating panel when there is one, as in the design. */}
      <AxisGizmo svgRef={gizmoRef} left={shiftX > 0 ? shiftX + 16 : 14} right={bare ? 14 : undefined} />
      {!bare && (
        <div className="absolute bottom-2 right-3 text-vex-muted-2 text-xs font-mono pointer-events-none">
          {points.length} points · {t('viewer.controls')}
        </div>
      )}
    </div>
  )
}
