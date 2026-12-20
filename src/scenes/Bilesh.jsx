import * as THREE from 'three'
import { useMemo } from 'react'
import { SkyDome, Lights, Ground, Trees, BlockLetters, C } from './common'
import { buildWaveRoof } from '../lib/pavilion'
import { useUI } from '../store'

function WavePavilion() {
  const p = useUI((s) => s.bilesh)
  const { geometry, columns } = useMemo(() => buildWaveRoof(p), [p.span, p.height, p.amp, p.waves])
  return (
    <group>
      <mesh geometry={geometry} castShadow receiveShadow><meshStandardMaterial color={C.concrete} roughness={0.85} side={THREE.DoubleSide} /></mesh>
      {columns.map(([x, y, z], i) => (
        <mesh key={i} position={[x, y / 2, z]} castShadow><cylinderGeometry args={[0.12, 0.12, y, 8]} /><meshStandardMaterial color="#6B5E52" /></mesh>
      ))}
      <mesh position={[0, 0.12, 0]} receiveShadow><boxGeometry args={[p.span + 2, 0.24, 9]} /><meshStandardMaterial color="#D8CFC2" /></mesh>
    </group>
  )
}

function Cabana({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.4, 0]} castShadow receiveShadow><boxGeometry args={[5, 2.8, 4]} /><meshStandardMaterial color="#EFE6D8" roughness={0.9} /></mesh>
      <mesh position={[0, 3.4, 0]} rotation-y={Math.PI / 4} castShadow><coneGeometry args={[4.2, 2.2, 4]} /><meshStandardMaterial color="#8C6B4A" roughness={1} flatShading /></mesh>
      <mesh position={[0, 1.1, 2.01]}><boxGeometry args={[1.2, 2.2, 0.05]} /><meshStandardMaterial color="#5A4636" /></mesh>
      <mesh position={[0, 0.15, 3.2]} receiveShadow><boxGeometry args={[6, 0.3, 2.4]} /><meshStandardMaterial color="#B89A78" /></mesh>
    </group>
  )
}

const TREES = [[-12, -8, 1.2], [-16, 4, 1], [12, 10, 1.1], [24, -14, 1.3], [8, -16, 1], [-6, -18, 1.2], [30, 2, 1], [-24, -6, 1.1], [20, 14, 0.9]]

export function Bilesh() {
  return (
    <group>
      <SkyDome preset="day" />
      <fog attach="fog" args={['#F3E3D3', 50, 380]} />
      <Lights sun={[-25, 35, 20]} intensity={2.2} warm="#FFF2DE" shadowSize={45} />
      <Ground color={C.grassDark} />
      <WavePavilion />
      <Cabana position={[16, 0, -6]} />
      <mesh rotation-x={-Math.PI / 2} position={[-8, 0.03, 9]}><circleGeometry args={[3.5, 32]} /><meshStandardMaterial color={C.water} roughness={0.15} /></mesh>
      <Trees spots={TREES} />
      <BlockLetters size={2} position={[-15, 0, 6]} rotation-y={0.35}>BILESH</BlockLetters>
    </group>
  )
}
