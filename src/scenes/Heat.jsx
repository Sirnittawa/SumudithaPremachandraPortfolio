import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { SkyDome, Lights, Ground, C } from './common'
import { J } from '../store'

const NX = 12, NZ = 8, GENS = 40
const rand = (a) => { const x = Math.sin(a * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }

// Cell heat (0 = shaded and airy, 1 = hot) at a given Galapagos generation. Pure, so scrolling back undoes it.
export function heatAt(g) {
  const k = g / GENS
  const cells = []
  for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) {
    const i = z * NX + x
    const start = 0.35 + rand(i) * 0.65
    const target = 0.12 + 0.35 * (x / NX) * (z / NZ) + rand(i + 99) * 0.08
    const jitter = (rand(i * 7 + Math.floor(g)) - 0.5) * 0.3 * (1 - k)
    cells.push(THREE.MathUtils.clamp(start + (target - start) * k + jitter, 0, 1))
  }
  return cells
}
export const fitnessAt = (g) => 1 - heatAt(g).reduce((a, b) => a + b, 0) / (NX * NZ)
export const HEAT_GENS = GENS

const cool = new THREE.Color('#30b873'), mid = new THREE.Color('#f5c533'), hot = new THREE.Color('#d6452b')
const colorOf = (v, c) => (v < 0.5 ? c.copy(cool).lerp(mid, v / 0.5) : c.copy(mid).lerp(hot, (v - 0.5) / 0.5))

function Plan() {
  const mesh = useRef(), fins = useRef(), sun = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const col = useMemo(() => new THREE.Color(), [])
  useFrame(() => {
    const k = J.stop === 14 ? J.dwell : J.stop > 14 ? 1 : 0
    const g = k * GENS
    const cells = heatAt(g)
    cells.forEach((v, i) => {
      const x = i % NX, z = Math.floor(i / NX)
      dummy.position.set(x - NX / 2 + 0.5, 0.25 + v * 0.25, z - NZ / 2 + 0.5)
      dummy.scale.set(0.94, 0.3 + v * 0.5, 0.94); dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
      mesh.current.setColorAt(i, colorOf(v, col))
    })
    mesh.current.instanceMatrix.needsUpdate = true; mesh.current.instanceColor.needsUpdate = true
    fins.current.children.forEach((f, i) => { const s = THREE.MathUtils.clamp(k * 14 - i * 0.8, 0, 1); f.scale.y = s; f.visible = s > 0.01 })
    const a = Math.PI * (0.15 + 0.7 * k)
    sun.current.position.set(Math.cos(a) * 14, Math.sin(a) * 9 + 1, -8)
  })
  return (
    <group>
      <mesh position={[0, 0.05, 0]} receiveShadow><boxGeometry args={[NX + 1, 0.1, NZ + 1]} /><meshStandardMaterial color="#EDE6DA" /></mesh>
      <instancedMesh ref={mesh} args={[undefined, undefined, NX * NZ]} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.9} />
      </instancedMesh>
      {[[0, -NZ / 2 - 0.05, NX + 0.2, 0.1], [0, NZ / 2 + 0.05, NX + 0.2, 0.1], [-NX / 2 - 0.05, 0, 0.1, NZ], [NX / 2 + 0.05, 0, 0.1, NZ]].map(([x, z, w, d], i) => (
        <mesh key={i} position={[x, 0.7, z]} castShadow><boxGeometry args={[w, 1.4, d]} /><meshStandardMaterial color={C.ink} /></mesh>
      ))}
      <group ref={fins} position={[0, 0, -NZ / 2 - 0.6]}>
        {Array.from({ length: 12 }, (_, i) => (
          <mesh key={i} position={[i - 5.5, 1.2, 0]}><boxGeometry args={[0.08, 2.4, 0.9]} /><meshStandardMaterial color="#C9C1B4" /></mesh>
        ))}
      </group>
      <mesh ref={sun}><sphereGeometry args={[0.5, 16, 12]} /><meshBasicMaterial color="#FFD27A" /></mesh>
    </group>
  )
}

export function Heat() {
  return (
    <group>
      <SkyDome preset="day" />
      <fog attach="fog" args={['#F3E3D3', 40, 300]} />
      <Lights sun={[10, 30, -20]} intensity={1.8} shadowSize={20} />
      <Ground color="#B9C99A" />
      <Plan />
    </group>
  )
}
