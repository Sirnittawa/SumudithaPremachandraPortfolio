import * as THREE from 'three'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Line, Billboard } from '@react-three/drei'
import { SkyDome, Lights, CloudField, Words, C } from './common'
import { COAST, HILLS, SOUTH, ll, K } from '../lib/geo'
import { PLACES } from '../content'
import { STOPS } from '../stops'
import { jumpTo } from '../nav'
import { loadRealMap, sceneHeight } from '../lib/realmap'
import { J } from '../store'

function shapeFrom(points, scale = 1) {
  const pts = points.map(([lon, lat]) => { const [x, , z] = ll(lon, lat); return new THREE.Vector2(x, -z) })
  const c = pts.reduce((a, p) => a.add(p), new THREE.Vector2()).multiplyScalar(1 / pts.length)
  return new THREE.Shape(pts.map((p) => p.clone().sub(c).multiplyScalar(scale).add(c)))
}

function Island() {
  const [sand, green] = useMemo(() => {
    const a = new THREE.ExtrudeGeometry(shapeFrom(COAST), { depth: 2, bevelEnabled: true, bevelSize: 1.5, bevelThickness: 0.6, bevelSegments: 2 })
    const b = new THREE.ExtrudeGeometry(shapeFrom(COAST, 0.95), { depth: 2.4, bevelEnabled: true, bevelSize: 1.2, bevelThickness: 0.6, bevelSegments: 2 })
    return [a, b]
  }, [])
  return (
    <group rotation-x={-Math.PI / 2}>
      <mesh geometry={sand} receiveShadow castShadow><meshStandardMaterial color="#E8D3A8" roughness={1} /></mesh>
      <mesh geometry={green} receiveShadow castShadow><meshStandardMaterial color="#A9BE72" roughness={1} flatShading /></mesh>
    </group>
  )
}

function Hills() {
  const shades = ['#84A85C', '#668F4E', '#4F7A45', '#2F5D57']
  return HILLS.map(([lon, lat, r, h], i) => {
    const [x, , z] = ll(lon, lat)
    return (
      <mesh key={i} position={[x, 2, z]} scale={[r * K, h, r * K * 0.8]} castShadow receiveShadow>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color={shades[i % 4]} roughness={1} flatShading />
      </mesh>
    )
  })
}

const STOP_OF = Object.fromEntries(STOPS.map((s, i) => [s.pin, i]).filter(([k]) => k))

function Pin({ place, kind, size = 1, labelY = 9.5, real }) {
  const p = PLACES[place]
  const [x, , z] = ll(p.lon, p.lat)
  const y = real ? Math.max(sceneHeight(real.height(p.lon, p.lat)), 0) : 3
  const head = useRef()
  const project = kind === 'project'
  const color = project ? (p.placeholder ? '#D98C7A' : C.accent) : '#2F5D57'
  useFrame(({ clock }) => { if (head.current) head.current.scale.setScalar(1 + (project ? Math.sin(clock.elapsedTime * 3 + x) * 0.12 : 0)) })
  const go = (e) => { e.stopPropagation(); if (project && STOP_OF[place] != null) jumpTo(STOP_OF[place]) }
  return (
    <group position={[x, y, z]} scale={size}>
      <group onClick={go} onPointerOver={() => project && (document.body.style.cursor = 'pointer')} onPointerOut={() => (document.body.style.cursor = '')}>
        <mesh position={[0, 2.4, 0]}><coneGeometry args={[0.45, 4.8, 8]} /><meshStandardMaterial color={color} /></mesh>
        <mesh ref={head} position={[0, 5.4, 0]}><sphereGeometry args={[1.3, 16, 12]} /><meshStandardMaterial color={color} /></mesh>
      </group>
      <Billboard position={[0, labelY, 0]}>
        <Words size={project ? 2.2 : 2.4} color="#1A1A1A" font="head" outlineWidth={0.12} outlineColor="#FFFFFF">
          {p.label}
        </Words>
      </Billboard>
    </group>
  )
}

function SouthRing() {
  const pts = useMemo(() => {
    const [cx, , cz] = ll(SOUTH.lon, SOUTH.lat)
    return Array.from({ length: 97 }, (_, i) => { const a = (i / 96) * Math.PI * 2; return [cx + Math.cos(a) * SOUTH.r * 1.35, 6, cz + Math.sin(a) * SOUTH.r * 0.55] })
  }, [])
  const ref = useRef()
  useFrame(() => { if (ref.current) ref.current.material.opacity = J.stop >= 3 ? 1 : 0 })
  return <Line ref={ref} points={pts} color={C.accent} lineWidth={3} dashed dashSize={6} gapSize={4} transparent />
}

function RealIsland({ real }) {
  return (
    <group>
      <mesh geometry={real.island.geometry} receiveShadow><meshStandardMaterial map={real.island.map} roughness={1} /></mesh>
      <mesh geometry={real.south.geometry} position-y={0.06} receiveShadow><meshStandardMaterial map={real.south.map} roughness={1} /></mesh>
    </group>
  )
}

export function MapScene() {
  const [real, setReal] = useState(null)
  useEffect(() => { let on = true; loadRealMap().then((r) => on && setReal(r)).catch(() => {}); return () => { on = false } }, [])
  return (
    <group>
      <SkyDome preset="high" radius={6000} />
      <fog attach="fog" args={['#DCE8EE', 600, 3200]} />
      <Lights sun={[200, 400, 150]} intensity={2} warm="#FFF6EA" ambient={0.8} shadowSize={260} />
      <mesh rotation-x={-Math.PI / 2} position-y={-0.5} receiveShadow>
        <planeGeometry args={[8000, 8000]} />
        <meshStandardMaterial color={real ? '#14324C' : '#A9D3D6'} roughness={0.6} />
      </mesh>
      {real ? <RealIsland real={real} /> : <><Island /><Hills /></>}
      <SouthRing />
      <Pin place="moratuwa" kind="uni" size={3.4} labelY={7.5} real={real} />
      <Pin place="sjp" kind="uni" size={3.4} labelY={13} real={real} />
      {['adaraya', 'bilesh', 'heat', 'cabana3dcp', 'karina', 'galle'].map((k, i) => <Pin key={k} place={k} kind="project" size={0.75} labelY={9 + (i % 3) * 4.5} real={real} />)}
      <CloudField count={34} area={1100} y={[110, 230]} size={[70, 170]} opacity={0.7} />
    </group>
  )
}
