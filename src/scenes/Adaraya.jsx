import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { SkyDome, Lights, Ground, Palms, BlockLetters, Dim, C } from './common'
import { buildVault, ribCurves } from '../lib/pavilion'
import { buildTeardrop } from '../lib/teardrop'
import { useUI, J } from '../store'

export const HERO = [18, 0, 6]

export function Villa({ position = [-20, 0, -14] }) {
  const white = <meshStandardMaterial color="#F4F0E8" roughness={0.9} />
  const glass = <meshStandardMaterial color="#3E4A55" roughness={0.2} metalness={0.3} />
  return (
    <group position={position}>
      <mesh position={[0, 1.6, 0]} castShadow receiveShadow><boxGeometry args={[14, 3.2, 9]} />{white}</mesh>
      <mesh position={[0, 1.5, 4.52]}><boxGeometry args={[10, 2.2, 0.05]} />{glass}</mesh>
      <mesh position={[2, 4.7, -0.5]} castShadow receiveShadow><boxGeometry args={[9, 3, 7]} />{white}</mesh>
      <mesh position={[2, 4.6, 3.02]}><boxGeometry args={[7, 1.8, 0.05]} />{glass}</mesh>
      <mesh position={[2, 6.35, -0.5]} castShadow><boxGeometry args={[10.4, 0.3, 8.4]} />{white}</mesh>
      <mesh position={[0, 0.06, 8.5]} receiveShadow><boxGeometry args={[11, 0.12, 3.4]} /><meshStandardMaterial color={C.water} roughness={0.15} /></mesh>
    </group>
  )
}

function Pavilion() {
  const p = useUI((s) => s.pavilion)
  const vault = useMemo(() => buildVault(p), [p.span, p.height, p.curve, p.thick])
  const ribs = useMemo(() => ribCurves(p).map((c) => new THREE.TubeGeometry(c, 30, Math.max(p.thick * 0.7, 0.06), 6, false)), [p.span, p.height, p.curve, p.thick, p.ribs])
  return (
    <group>
      <mesh geometry={vault} castShadow receiveShadow><meshStandardMaterial color={C.concrete} roughness={0.85} side={THREE.DoubleSide} /></mesh>
      {ribs.map((g, i) => <mesh key={i} geometry={g} castShadow><meshStandardMaterial color="#C9C1B4" roughness={0.8} /></mesh>)}
      <mesh position={[0, 0.1, 0]} receiveShadow><boxGeometry args={[p.span + 2, 0.2, 8.5]} /><meshStandardMaterial color="#D8CFC2" roughness={1} /></mesh>
    </group>
  )
}

export function Teardrop({ position, colored, mode, hero }) {
  const td = useUI((s) => s.teardrop)
  const { geometry } = useMemo(() => buildTeardrop({ ...td, mode: colored ? td.mode : 'concrete' }), [td, colored])
  return (
    <group position={position}>
      <mesh geometry={geometry} castShadow receiveShadow userData={{ hero }}>
        <meshStandardMaterial vertexColors roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.08, 0]} receiveShadow userData={{ hero }}><cylinderGeometry args={[4.6, 4.8, 0.16, 48]} /><meshStandardMaterial color="#D8CFC2" /></mesh>
    </group>
  )
}

// The shell copy that slides out of the hero cabana at stop 11.
function SlidingShell() {
  const ref = useRef()
  useFrame(() => {
    if (!ref.current) return
    const k = J.stop < 10 ? 0 : J.stop === 10 ? Math.min(1, J.dwell / 0.45) : 1
    ref.current.position.x = HERO[0] + k * 9
    ref.current.visible = k > 0.01
  })
  return <group ref={ref} position={HERO}><Teardrop position={[0, 0, 0]} colored hero /></group>
}

const PALMS = [[-34, 10, 0, 1.1], [-30, 18, 1, 1], [30, 16, 2, 1.2], [36, -6, 1, 1], [8, -22, 2, 1.1], [-8, 18, 0.5, 0.9], [26, -20, 1.5, 1], [-40, -20, 0.2, 1.2]]

export function Adaraya() {
  return (
    <group>
      <SkyDome preset="day" />
      <fog attach="fog" args={['#F3E3D3', 60, 420]} />
      <Lights sun={[30, 40, 25]} intensity={2.3} warm="#FFF0DC" shadowSize={50} />
      <Ground color={C.grass} />
      <Dim>
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 10]} receiveShadow><planeGeometry args={[4, 40]} /><meshStandardMaterial color={C.sand} /></mesh>
        <Villa />
        <Pavilion />
        <Teardrop position={[12, 0, -14]} />
        <Palms spots={PALMS} />
        <BlockLetters size={2.2} position={[-17, 0, 12]} rotation-y={0.25}>ADARAYA</BlockLetters>
      </Dim>
      <Teardrop position={HERO} hero />
      <SlidingShell />
    </group>
  )
}
