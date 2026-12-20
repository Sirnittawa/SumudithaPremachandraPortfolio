import * as THREE from 'three'
import { useMemo, useRef, useLayoutEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text, Text3D, Billboard } from '@react-three/drei'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import oswaldUrl from '@fontsource/oswald/files/oswald-latin-500-normal.woff?url'
import interUrl from '@fontsource/inter/files/inter-latin-400-normal.woff?url'
import blockFontUrl from 'three/examples/fonts/helvetiker_bold.typeface.json?url'
import { J } from '../store'

export const FONTS = { head: oswaldUrl, body: interUrl, block: blockFontUrl }

// The mood board palette.
export const C = {
  sky: '#E9D9CF', sand: '#D9C2A3', concrete: '#F1EDE6', palm: '#6F7F5C', lagoon: '#7FA7A6',
  accent: '#B5452B', ink: '#1A1A1A', grass: '#9DB86A', grassDark: '#7FA65A', brick: '#B5734F', water: '#7FB7C2',
}

// ---------- sky ----------
const skyVert = `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`
const skyFrag = `uniform vec3 top; uniform vec3 horizon; uniform vec3 bottom; uniform vec3 sunDir; uniform vec3 sunCol; varying vec3 vP;
void main(){ float h = vP.y; vec3 c = h > 0.0 ? mix(horizon, top, pow(clamp(h,0.0,1.0), 0.55)) : mix(horizon, bottom, clamp(-h*4.0,0.0,1.0));
 float s = max(dot(normalize(vP), normalize(sunDir)), 0.0); c += sunCol * (pow(s, 600.0) * 1.5 + pow(s, 12.0) * 0.35);
 gl_FragColor = vec4(c, 1.0); }`

export const SKIES = {
  dusk: { top: '#8C93B8', horizon: '#F2C7A8', bottom: '#E9D9CF', sun: [-0.2, 0.06, -1], sunCol: '#FFD8A8' },
  day: { top: '#9EC3DA', horizon: '#F3E3D3', bottom: '#E9D9CF', sun: [0.4, 0.5, -0.6], sunCol: '#FFF4E0' },
  high: { top: '#6F93BD', horizon: '#E7EDF2', bottom: '#DCE8EE', sun: [0.3, 0.4, -0.8], sunCol: '#FFFFFF' },
  blue: { top: '#2E3A5C', horizon: '#C98F86', bottom: '#3D4A68', sun: [0.1, -0.02, -1], sunCol: '#FFB080' },
  room: { top: '#3A3330', horizon: '#5A4E47', bottom: '#2A2522', sun: [0, 1, 0], sunCol: '#000000' },
}

export function SkyDome({ preset = 'dusk', radius = 1500 }) {
  const s = SKIES[preset]
  const uniforms = useMemo(() => ({
    top: { value: new THREE.Color(s.top) }, horizon: { value: new THREE.Color(s.horizon) }, bottom: { value: new THREE.Color(s.bottom) },
    sunDir: { value: new THREE.Vector3(...s.sun) }, sunCol: { value: new THREE.Color(s.sunCol) },
  }), [preset])
  return (
    <mesh scale={radius} renderOrder={-1}>
      <sphereGeometry args={[1, 32, 16]} />
      <shaderMaterial side={THREE.BackSide} depthWrite={false} fog={false} uniforms={uniforms} vertexShader={skyVert} fragmentShader={skyFrag} />
    </mesh>
  )
}

export function Lights({ sun = [-30, 25, -40], warm = '#FFE2C4', intensity = 2.2, ambient = 0.55, shadowSize = 40 }) {
  return (
    <>
      <hemisphereLight args={['#FFF1E6', '#8A7E70', ambient]} />
      <directionalLight position={sun} intensity={intensity} color={warm} castShadow
        shadow-mapSize={[1024, 1024]} shadow-bias={-0.0015} shadow-normalBias={0.04}
        shadow-camera-left={-shadowSize} shadow-camera-right={shadowSize} shadow-camera-top={shadowSize} shadow-camera-bottom={-shadowSize} shadow-camera-far={300} />
    </>
  )
}

// ---------- palms ----------
function palmGeometry() {
  const parts = []
  const trunkCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.3, 2.5, 0), new THREE.Vector3(0.9, 5, 0), new THREE.Vector3(1.6, 7, 0)])
  const trunk = new THREE.TubeGeometry(trunkCurve, 10, 0.18, 6, false)
  paint(trunk, '#8A6E52'); parts.push(trunk)
  const top = new THREE.Vector3(1.6, 7, 0)
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2
    const pts = [0, 1, 2, 3].map((q) => new THREE.Vector3(Math.cos(a) * q * 0.9, -q * q * 0.18 + q * 0.25, Math.sin(a) * q * 0.9).add(top))
    const frond = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 6, 0.22, 3, false)
    frond.scale(1, 0.35, 1)
    frond.translate(0, top.y * 0.65, 0)
    paint(frond, k % 2 ? C.palm : '#5E7050'); parts.push(frond)
  }
  return mergeGeometries(parts.map((g) => g.toNonIndexed()))
}
function paint(g, hex) {
  const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3))
}
let PALM
export function Palms({ spots, scale = 1 }) {
  const ref = useRef()
  const geo = useMemo(() => (PALM ||= palmGeometry()), [])
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler()
    spots.forEach(([x, z, r = 0, s = 1], i) => {
      e.set(0, r, 0); q.setFromEuler(e)
      m.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(s * scale, s * scale, s * scale))
      ref.current.setMatrixAt(i, m)
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [spots, scale])
  return (
    <instancedMesh ref={ref} args={[geo, undefined, spots.length]} castShadow>
      <meshStandardMaterial vertexColors roughness={0.9} flatShading />
    </instancedMesh>
  )
}

// Round, soft trees for inland sites.
export function Trees({ spots }) {
  return spots.map(([x, z, s = 1], i) => (
    <group key={i} position={[x, 0, z]} scale={s}>
      <mesh position={[0, 1.2, 0]} castShadow><cylinderGeometry args={[0.12, 0.18, 2.4, 6]} /><meshStandardMaterial color="#8A6E52" roughness={1} /></mesh>
      <mesh position={[0, 3, 0]} castShadow><icosahedronGeometry args={[1.5, 0]} /><meshStandardMaterial color={i % 2 ? C.palm : C.grassDark} roughness={0.9} flatShading /></mesh>
    </group>
  ))
}

// ---------- clouds ----------
let CLOUD_TEX
function cloudTexture() {
  if (CLOUD_TEX) return CLOUD_TEX
  const cv = document.createElement('canvas'); cv.width = cv.height = 128
  const g = cv.getContext('2d')
  for (let k = 0; k < 9; k++) {
    const x = 34 + Math.random() * 60, y = 44 + Math.random() * 40, r = 22 + Math.random() * 26
    const gr = g.createRadialGradient(x, y, 0, x, y, r)
    gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128)
  }
  CLOUD_TEX = new THREE.CanvasTexture(cv)
  return CLOUD_TEX
}
export function CloudField({ count = 30, area = 600, y = [120, 220], size = [60, 140], center = [0, 0], opacity = 0.85, tint = '#ffffff' }) {
  const list = useMemo(() => Array.from({ length: count }, (_, i) => ({
    p: [center[0] + (Math.random() - 0.5) * area, y[0] + Math.random() * (y[1] - y[0]), center[1] + (Math.random() - 0.5) * area],
    s: size[0] + Math.random() * (size[1] - size[0]), v: 0.5 + Math.random(),
  })), [count, area])
  const ref = useRef()
  useFrame((_, dt) => { ref.current?.children.forEach((c, i) => { c.position.x += list[i].v * dt * 1.5 }) })
  const tex = useMemo(cloudTexture, [])
  return (
    <group ref={ref}>
      {list.map((c, i) => (
        <sprite key={i} position={c.p} scale={[c.s, c.s * 0.55, 1]}>
          <spriteMaterial map={tex} transparent opacity={opacity} depthWrite={false} color={tint} fog={false} />
        </sprite>
      ))}
    </group>
  )
}

// ---------- words in the world ----------
export function Words({ children, size = 1, color = '#fff', font = 'body', ...p }) {
  return <Text font={FONTS[font]} fontSize={size} color={color} anchorX="center" anchorY="middle" {...p}>{children}</Text>
}
export function FloatingWords({ children, size = 1, color = '#fff', font = 'body', ...p }) {
  return <Billboard {...p}><Words size={size} color={color} font={font}>{children}</Words></Billboard>
}
export function BlockLetters({ children, size = 2, color = '#C98A8F', depth = 0.8, ...p }) {
  return (
    <group {...p}>
      <Text3D font={FONTS.block} size={size} height={depth} bevelEnabled bevelSize={0.04} bevelThickness={0.04} curveSegments={4} castShadow>
        {children}
        <meshStandardMaterial color={color} roughness={0.85} />
      </Text3D>
    </group>
  )
}

// ---------- focus: fades everything inside except what is marked hero ----------
export function Dim({ children, amount = 0.82 }) {
  const ref = useRef(), mats = useRef(null)
  useFrame(() => {
    if (!ref.current) return
    if (!mats.current) {
      mats.current = []
      ref.current.traverse((o) => { if (o.material && !o.userData.hero) { o.material = o.material.clone(); o.material.transparent = true; mats.current.push(o.material) } })
    }
    const op = 1 - amount * J.focus
    for (const m of mats.current) { m.opacity = op; m.depthWrite = op > 0.95 }
  })
  return <group ref={ref}>{children}</group>
}

export function Ground({ color = C.grass, radius = 260, y = 0 }) {
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={y} receiveShadow>
      <circleGeometry args={[radius, 64]} />
      <meshStandardMaterial color={color} roughness={1} />
    </mesh>
  )
}

export function Sea({ y = -0.2, size = 2400, color = '#8FC1C2', z = 0, x = 0 }) {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[x, y, z]} receiveShadow>
      <planeGeometry args={[size, size]} />
      <meshStandardMaterial color={color} roughness={0.42} metalness={0} emissive="#6E9C9E" emissiveIntensity={0.35} />
    </mesh>
  )
}
