import type { RefObject } from 'react'
import * as THREE from 'three'

// Houdini's viewport: a dark sky with a lighter, bluer band at the horizon
// (drawn in the scene, so it follows the camera), a floor grid that runs out
// to the horizon and fades with distance, and the axis gizmo in a corner
// rather than arrows planted at the origin. Shared by every 3D view.

/** Behind the canvas until the first frame draws: the sky's ground colour. */
export const VIEWPORT_BG = '#16181B'

// Dark greys, not black, so black points still read against them; the band
// at the horizon is a little lighter and bluer, as in Houdini.
// Plain vectors, not THREE.Color: Color would convert the hex to linear and
// the shader writes its output as is, so the sky would come out darker.
const srgb = (hex: number) => new THREE.Vector3(((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255)
const SKY = {
  zenith: srgb(0x121417),
  horizon: srgb(0x262D36),
  ground: srgb(0x16181B),
}

/**
 * The sky, as a sphere around the scene coloured by view direction. Unlike a
 * CSS gradient behind the canvas, its light band sits on the real horizon
 * whichever way the camera turns.
 */
export function makeSky(): THREE.Mesh {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    uniforms: {
      zenith: { value: SKY.zenith },
      horizon: { value: SKY.horizon },
      ground: { value: SKY.ground },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vDir = world.xyz - cameraPosition;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    // Colours are written as authored (no colour-space include), so the hex
    // values above are what appears on screen.
    fragmentShader: `
      uniform vec3 zenith;
      uniform vec3 horizon;
      uniform vec3 ground;
      varying vec3 vDir;
      void main() {
        float y = normalize(vDir).y;
        vec3 c = y > 0.0
          ? mix(horizon, zenith, smoothstep(0.0, 0.45, y))
          : mix(horizon, ground, smoothstep(0.0, 0.18, -y));
        gl_FragColor = vec4(c, 1.0);
      }
    `,
  })
  const sky = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 16), mat)
  sky.renderOrder = -1
  sky.frustumCulled = false
  return sky
}

const GRID_HALF = 24
const GRID_RGB = new THREE.Color(0x4a5363)

/**
 * A 1-unit floor grid at y = 0, out to ±24 units. Each line is cut into
 * 1-unit pieces so its opacity can fall off with distance from the origin,
 * the way the floor dissolves into the horizon in Houdini.
 */
export function makeFloorGrid(): THREE.LineSegments {
  const pos: number[] = []
  const col: number[] = []
  const alphaAt = (x: number, z: number, axis: boolean) => {
    const d = Math.hypot(x, z)
    const a = Math.max(0, 1 - d / GRID_HALF) ** 1.6
    return (axis ? 0.85 : 0.42) * a
  }
  const push = (x0: number, z0: number, x1: number, z1: number, axis: boolean) => {
    pos.push(x0, 0, z0, x1, 0, z1)
    col.push(GRID_RGB.r, GRID_RGB.g, GRID_RGB.b, alphaAt(x0, z0, axis))
    col.push(GRID_RGB.r, GRID_RGB.g, GRID_RGB.b, alphaAt(x1, z1, axis))
  }
  for (let k = -GRID_HALF; k <= GRID_HALF; k++) {
    for (let s = -GRID_HALF; s < GRID_HALF; s++) {
      push(k, s, k, s + 1, k === 0) // lines along z
      push(s, k, s + 1, k, k === 0) // lines along x
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 4))
  const mat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })
  return new THREE.LineSegments(geo, mat)
}

/**
 * Houdini's default perspective, a little lower than a top-down view: the
 * horizon sits about a third of the way down, so the floor reads as a floor.
 */
export function placeHoudiniCamera(camera: THREE.PerspectiveCamera, target = new THREE.Vector3(0, 0.15, 0)) {
  camera.fov = 50
  camera.position.set(2.8, 1.25, 3.7)
  camera.lookAt(target)
  camera.updateProjectionMatrix()
  return target
}

const AXES = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)]
const tmpQ = new THREE.Quaternion()
const tmpV = new THREE.Vector3()

/** The X/Y/Z gizmo in the corner. Call updateGizmo every frame to turn it with the camera. */
export function AxisGizmo({ svgRef, left = 14, right }: { svgRef: RefObject<SVGSVGElement>; left?: number; right?: number }) {
  return (
    <svg
      ref={svgRef}
      width="52"
      height="52"
      viewBox="-26 -26 52 52"
      className="absolute bottom-2 pointer-events-none"
      style={right !== undefined ? { right } : { left }}
      aria-hidden="true"
    >
      <line x1="0" y1="0" x2="20" y2="0" stroke="#FF453A" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="0" y1="0" x2="0" y2="-20" stroke="#32D74B" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="0" y1="0" x2="-11" y2="11" stroke="#0A84FF" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}

export function updateGizmo(svg: SVGSVGElement | null, camera: THREE.Camera) {
  if (!svg) return
  tmpQ.copy(camera.quaternion).invert()
  const lines = svg.querySelectorAll('line')
  for (let i = 0; i < 3; i++) {
    tmpV.copy(AXES[i]).applyQuaternion(tmpQ)
    lines[i]?.setAttribute('x2', (tmpV.x * 20).toFixed(1))
    lines[i]?.setAttribute('y2', (-tmpV.y * 20).toFixed(1))
  }
}
