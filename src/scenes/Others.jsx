import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { SkyDome, Lights, Ground, Palms, Sea, BlockLetters, C } from './common'
import { PAPERS } from '../content'
import { J } from '../store'
import { pageFlip } from '../lib/sound'

// ---------- Karina's beach villa ----------
export function Karina() {
  const white = <meshStandardMaterial color="#F6F2EA" roughness={0.9} />
  const glass = <meshStandardMaterial color="#45535E" roughness={0.15} metalness={0.3} />
  return (
    <group>
      <SkyDome preset="dusk" />
      <fog attach="fog" args={['#F2C7A8', 60, 600]} />
      <Lights sun={[-40, 18, -50]} intensity={2.2} warm="#FFD2A8" shadowSize={40} />
      <Sea y={-0.1} />
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 14]} receiveShadow><planeGeometry args={[500, 70]} /><meshStandardMaterial color={C.sand} roughness={1} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 30]} receiveShadow><planeGeometry args={[500, 40]} /><meshStandardMaterial color={C.grass} roughness={1} /></mesh>
      <group position={[0, 0, 0]}>
        <mesh position={[0, 1.7, 0]} castShadow receiveShadow><boxGeometry args={[16, 3.4, 9]} />{white}</mesh>
        <mesh position={[0, 1.6, -4.52]}><boxGeometry args={[13, 2.6, 0.05]} />{glass}</mesh>
        <mesh position={[-3, 5.1, -1.5]} castShadow receiveShadow><boxGeometry args={[12, 3.2, 8]} />{white}</mesh>
        <mesh position={[-3, 5, -5.52]}><boxGeometry args={[10, 2, 0.05]} />{glass}</mesh>
        <mesh position={[-3, 6.85, -1.5]} castShadow><boxGeometry args={[13, 0.3, 9.4]} />{white}</mesh>
        <mesh position={[3, 0.15, -7.5]} receiveShadow><boxGeometry args={[12, 0.3, 4]} /><meshStandardMaterial color="#A88B6A" /></mesh>
        <mesh position={[-6, 0.12, -7.6]}><boxGeometry args={[6, 0.1, 3.4]} /><meshStandardMaterial color={C.water} roughness={0.1} /></mesh>
      </group>
      <Palms spots={[[-14, 4, 0, 1.2], [13, 3, 1, 1.1], [-20, 12, 2, 1], [18, 14, 0.5, 1.2], [9, -2, 2.5, 0.9]]} />
      <BlockLetters size={1.6} position={[15, 0, -9]} rotation-y={Math.PI - 0.4} color="#C98A8F">KARINA</BlockLetters>
    </group>
  )
}

// ---------- papers with flipping pages ----------
function pageTexture(lines, cover) {
  const cv = document.createElement('canvas'); cv.width = 420; cv.height = 594
  const g = cv.getContext('2d')
  g.fillStyle = cover ? '#2F5D57' : '#FBF8F2'; g.fillRect(0, 0, 420, 594)
  if (cover) {
    g.fillStyle = '#F1EDE6'; g.font = '500 22px Oswald, sans-serif'; g.fillText(lines[0].toUpperCase(), 36, 80)
    g.font = '600 44px Oswald, sans-serif'; wrap(g, lines[1], 36, 170, 350, 52)
    g.font = '400 20px Inter, sans-serif'; g.fillText(lines[2], 36, 520)
    g.fillStyle = '#B5452B'; g.fillRect(36, 100, 60, 6)
  } else {
    g.fillStyle = '#1A1A1A'; g.fillRect(36, 44, 200, 12)
    g.fillStyle = '#9A958C'
    for (let i = 0; i < 22; i++) { if (i === 8) { g.fillStyle = '#D8D2C8'; g.fillRect(36, 70 + i * 22, 348, 120); g.fillStyle = '#9A958C'; i += 5; continue } g.fillRect(36, 72 + i * 22, 300 + ((i * 37) % 48), 6) }
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t
}
function wrap(g, text, x, y, w, lh) { let line = '', yy = y; for (const word of text.split(' ')) { const test = line + word + ' '; if (g.measureText(test).width > w && line) { g.fillText(line, x, yy); line = word + ' '; yy += lh } else line = test } g.fillText(line, x, yy) }

function Document({ doc, pages, position, stopIdx, thickness }) {
  const W = 2.1, H = 2.97
  const cover = useMemo(() => pageTexture([doc.kind, doc.title, doc.venue], true), [doc])
  const inner = useMemo(() => pageTexture([], false), [])
  const refs = useRef([]), last = useRef(0)
  useFrame(() => {
    const f = J.stop === stopIdx ? J.dwell : J.stop > stopIdx ? 1 : 0
    const n = f * pages
    refs.current.forEach((r, k) => { if (r) r.rotation.y = -Math.PI * 0.97 * THREE.MathUtils.clamp(n - k, 0, 1) })
    const whole = Math.floor(n)
    if (whole !== last.current && J.stop === stopIdx) pageFlip()
    last.current = whole
  })
  return (
    <group position={position} rotation-x={-0.35}>
      <mesh position={[0, 0, -thickness / 2 - 0.01]} castShadow><boxGeometry args={[W, H, thickness]} /><meshStandardMaterial color="#F4F0E8" /></mesh>
      {Array.from({ length: pages }, (_, k) => (
        <group key={k} ref={(r) => (refs.current[k] = r)} position={[-W / 2, 0, 0.002 * (pages - k)]}>
          <mesh position={[W / 2, 0, 0]}>
            <planeGeometry args={[W, H]} />
            <meshStandardMaterial map={k === 0 ? cover : inner} roughness={0.95} />
          </mesh>
          <mesh position={[W / 2, 0, -0.001]} rotation-y={Math.PI}>
            <planeGeometry args={[W, H]} />
            <meshStandardMaterial map={inner} roughness={0.95} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export function Papers() {
  return (
    <group>
      <SkyDome preset="room" />
      <color attach="background" args={['#2A2522']} />
      <ambientLight intensity={0.5} />
      <spotLight position={[-3, 6, 4]} angle={0.5} penumbra={0.6} intensity={60} castShadow />
      <spotLight position={[3, 6, 4]} angle={0.5} penumbra={0.6} intensity={60} castShadow />
      <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#4A403A" roughness={1} /></mesh>
      {[-3, 3].map((x) => <mesh key={x} position={[x, 0.45, -0.5]} castShadow><boxGeometry args={[2.8, 0.9, 1.6]} /><meshStandardMaterial color="#6B5A4E" /></mesh>)}
      <Document doc={PAPERS.paper} pages={12} position={[-3, 1.5, 0]} stopIdx={26} thickness={0.05} />
      <Document doc={PAPERS.dissertation} pages={30} position={[3, 1.5, 0]} stopIdx={27} thickness={0.18} />
    </group>
  )
}

// ---------- Galle Fort street with the food cart ----------
function Cart() {
  return (
    <group>
      <mesh position={[0, 0.95, 0]} castShadow><boxGeometry args={[2.4, 1.1, 1.2]} /><meshStandardMaterial color={C.accent} roughness={0.7} /></mesh>
      <mesh position={[0, 1.55, 0]}><boxGeometry args={[2.5, 0.08, 1.3]} /><meshStandardMaterial color="#E9DCC8" /></mesh>
      {[-1.1, 1.1].map((x) => <mesh key={x} position={[x, 2.1, 0.5]}><cylinderGeometry args={[0.03, 0.03, 1.1, 6]} /><meshStandardMaterial color="#333" /></mesh>)}
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} position={[-1.25 + 0.21 + i * 0.42, 2.7, 0.1]} rotation-x={0.25} castShadow><boxGeometry args={[0.42, 0.05, 1.6]} /><meshStandardMaterial color={i % 2 ? '#F1EDE6' : '#2F5D57'} /></mesh>
      ))}
      {[-0.8, 0.8].map((x) => <mesh key={x} position={[x, 0.38, 0.62]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.38, 0.38, 0.08, 20]} /><meshStandardMaterial color="#2A2A2A" /></mesh>)}
    </group>
  )
}

export function Galle() {
  const houses = useMemo(() => Array.from({ length: 9 }, (_, i) => ({ x: -24 + i * 6, h: 4 + ((i * 7) % 3), c: ['#E7C9A0', '#C9D6C2', '#E3B7A0', '#D8CFC2', '#B7C9D3'][i % 5] })), [])
  const crenels = useMemo(() => Array.from({ length: 40 }, (_, i) => -40 + i * 2), [])
  return (
    <group>
      <SkyDome preset="day" />
      <fog attach="fog" args={['#F3E3D3', 50, 300]} />
      <Lights sun={[25, 30, 20]} intensity={2.2} shadowSize={35} />
      <Ground color="#CFC6B6" />
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 2]} receiveShadow><planeGeometry args={[90, 7]} /><meshStandardMaterial color="#A9A196" /></mesh>
      {houses.map((h, i) => (
        <group key={i} position={[h.x, 0, -6]}>
          <mesh position={[0, h.h / 2, 0]} castShadow receiveShadow><boxGeometry args={[5.6, h.h, 5]} /><meshStandardMaterial color={h.c} roughness={0.95} /></mesh>
          <mesh position={[0, h.h + 0.9, 0]} rotation-y={Math.PI / 4} castShadow><coneGeometry args={[4.2, 1.8, 4]} /><meshStandardMaterial color="#B5734F" flatShading /></mesh>
        </group>
      ))}
      <mesh position={[0, 2.5, -22]} castShadow receiveShadow><boxGeometry args={[84, 5, 4]} /><meshStandardMaterial color="#BFAF92" roughness={1} /></mesh>
      {crenels.map((x) => <mesh key={x} position={[x, 5.5, -20.4]} castShadow><boxGeometry args={[1, 1, 0.8]} /><meshStandardMaterial color="#BFAF92" /></mesh>)}
      <group position={[-16, 0, -26]}>
        <mesh position={[0, 7, 0]} castShadow><cylinderGeometry args={[1.4, 1.8, 14, 20]} /><meshStandardMaterial color="#F4F1EA" /></mesh>
        <mesh position={[0, 14.6, 0]}><cylinderGeometry args={[1.1, 1.1, 1.2, 16]} /><meshStandardMaterial color="#FFE6A8" emissive="#FFD27A" emissiveIntensity={0.4} /></mesh>
        <mesh position={[0, 15.7, 0]}><coneGeometry args={[1.3, 1.2, 16]} /><meshStandardMaterial color="#3B3B3B" /></mesh>
      </group>
      <Cart />
      <Palms spots={[[12, 6, 0, 0.9], [-10, 7, 1, 1]]} />
    </group>
  )
}
