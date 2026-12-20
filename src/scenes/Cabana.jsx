import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { SkyDome, Lights, Ground, Palms, Sea, BlockLetters, Words, C } from './common'
import { J } from '../store'

// ---------- the printed shell, as 14 blocks ----------
const RB = 3.4, HS = 3.6, T = 0.3, TH0 = -115, TH1 = 115, PHI_MAX = 75
const SECTORS = 7, ROWS = 2
export const H0 = new THREE.Vector3(0, 0.35, 0)   // on its podium
export const W = new THREE.Vector3(9, 0, 0)       // the work area to the right
const ROW_Z = 7.5, ROW_GAP = 3.2, RING_OUT = new THREE.Vector3(18, 0, -7)

const surf = (th, ph, off) => {
  const t = THREE.MathUtils.degToRad(th), p = THREE.MathUtils.degToRad(ph)
  const v = new THREE.Vector3(RB * Math.cos(p) * Math.sin(t), HS * Math.sin(p), -RB * Math.cos(p) * Math.cos(t))
  const n = new THREE.Vector3(v.x / (RB * RB), v.y / (HS * HS), v.z / (RB * RB)).normalize()
  return v.addScaledVector(n, off)
}

function pieceGeometry(th0, th1, ph0, ph1, nu = 8, nv = 6) {
  const pos = []
  const grid = (off) => Array.from({ length: nu + 1 }, (_, i) => Array.from({ length: nv + 1 }, (_, j) => surf(th0 + ((th1 - th0) * i) / nu, ph0 + ((ph1 - ph0) * j) / nv, off)))
  const O = grid(T / 2), I = grid(-T / 2)
  const quad = (a, b, c, d) => [a, b, c, b, d, c].forEach((p) => pos.push(p.x, p.y, p.z))
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { quad(O[i][j], O[i + 1][j], O[i][j + 1], O[i + 1][j + 1]); quad(I[i][j], I[i][j + 1], I[i + 1][j], I[i + 1][j + 1]) }
  for (let i = 0; i < nu; i++) { quad(O[i][0], I[i][0], O[i + 1][0], I[i + 1][0]); quad(O[i][nv], O[i + 1][nv], I[i][nv], I[i + 1][nv]) }
  for (let j = 0; j < nv; j++) { quad(O[0][j], O[0][j + 1], I[0][j], I[0][j + 1]); quad(O[nu][j], I[nu][j], O[nu][j + 1], I[nu][j + 1]) }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  const c = new THREE.Vector3(); g.computeBoundingBox(); g.boundingBox.getCenter(c)
  g.translate(-c.x, -c.y, -c.z)
  g.computeVertexNormals()
  return { g, c }
}

function makePieces() {
  const list = []
  for (let r = 0; r < ROWS; r++) for (let k = 0; k < SECTORS; k++) {
    const th0 = TH0 + ((TH1 - TH0) * k) / SECTORS, th1 = TH0 + ((TH1 - TH0) * (k + 1)) / SECTORS
    const ph0 = (PHI_MAX * r) / ROWS, ph1 = (PHI_MAX * (r + 1)) / ROWS
    const { g, c } = pieceGeometry(th0, th1, ph0, ph1)
    const thc = THREE.MathUtils.degToRad((th0 + th1) / 2)
    const radial = new THREE.Vector3(Math.sin(thc), 0, -Math.cos(thc))
    const yaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), thc - Math.PI)
    const tilt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), r ? -0.95 : 0)
    const printQ = tilt.multiply(yaw)
    const box = new THREE.Box3().setFromBufferAttribute(g.clone().applyQuaternion(printQ).attributes.position)
    const idx = list.length
    list.push({ g, home: c, radial, row: r, printQ, minY: box.min.y, h: box.max.y - box.min.y, slot: new THREE.Vector3(W.x - 7.2 + (idx % 7) * 2.4, -box.min.y, ROW_Z + r * ROW_GAP), tangent: new THREE.Vector3(0, 1, 0).cross(radial).normalize() })
  }
  return list
}

// ---------- the story, as numbers ----------
const clamp = (x) => Math.min(1, Math.max(0, x))
const sm = (t) => t * t * (3 - 2 * t)
const D = (idx) => (J.stop > idx ? 1 : J.stop === idx ? J.dwell : 0)
export function cabanaStage() {
  const out = D(17), back = D(24)
  const s = {
    shellOut: sm(clamp(out / 0.6)), ringOut: sm(clamp((out - 0.4) / 0.6)),
    robot: J.stop >= 22 ? 1 - sm(clamp(D(22) / 0.3)) : sm(D(18)),
    explode: sm(D(19)), lineup: sm(clamp(D(20) / 0.6)), print0: clamp((D(20) - 0.6) / 0.4), printAll: D(21),
    assemble: sm(clamp(D(22) / 0.6)), fail: sm(clamp((D(22) - 0.65) / 0.35)),
    ringIn: sm(clamp(D(23) / 0.45)), restore: sm(clamp((D(23) - 0.35) / 0.45)),
    home: sm(clamp(back / 0.4)), masonry: clamp((back - 0.25) / 0.75),
  }
  s.printed = (k) => (k === 0 ? Math.max(s.print0, s.printAll > 0 ? 1 : 0) : clamp(s.printAll * 13 - (k - 1)))
  s.count = Array.from({ length: 14 }, (_, k) => s.printed(k)).filter((p) => p >= 1).length
  const ringT = J.ringT
  s.failNow = J.stop >= 23 ? Math.max(1 - s.restore, 1 - ringT) : s.fail
  return s
}

// ---------- parts ----------
function Masonry() {
  const parts = useRef()
  useFrame(() => {
    const st = cabanaStage()
    const vis = J.stop <= 18 ? 1 : J.stop >= 24 ? st.masonry : 0
    const shellHome = J.stop <= 16 || (J.stop >= 24 && st.home > 0.95)
    parts.current.children.forEach((m, i) => { const k = clamp(vis * 5 - i * 0.9); m.scale.y = Math.max(k, 0.001); m.visible = k > 0.001 && (i < 3 || shellHome) })
  })
  return (
    <group ref={parts}>
      <mesh position={[0, 0.175, 0]} receiveShadow castShadow><cylinderGeometry args={[4.4, 4.6, 0.35, 48]} /><meshStandardMaterial color="#D8CFC2" /></mesh>
      <mesh position={[4.2, 0.2, 3.6]} receiveShadow><cylinderGeometry args={[1.7, 1.7, 0.4, 40]} /><meshStandardMaterial color={C.water} roughness={0.15} /></mesh>
      <group position={[0, 0, 4.6]}>
        {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.06 + i * 0.12, -i * 0.35]} castShadow><boxGeometry args={[3, 0.12, 0.6]} /><meshStandardMaterial color={C.brick} /></mesh>)}
      </group>
      <mesh position={[0, 1.6, 0]}><cylinderGeometry args={[RB - 0.1, RB - 0.1, 2.5, 40, 1, true, Math.PI - 1.15, 2.3]} /><meshStandardMaterial color="#9CC3D0" transparent opacity={0.35} side={THREE.DoubleSide} /></mesh>
    </group>
  )
}

function Ring() {
  const ref = useRef(), mat = useRef()
  useFrame(() => {
    const st = cabanaStage()
    let p = new THREE.Vector3().lerpVectors(H0, RING_OUT, st.ringOut)
    if (J.stop >= 23) p = new THREE.Vector3().lerpVectors(RING_OUT, W, st.ringIn)
    if (J.stop >= 24) p.lerpVectors(W, H0, st.home)
    ref.current.position.set(p.x, 0.1 + 0.42, p.z)
    const on = J.stop >= 23 ? J.ringT : 1
    mat.current.emissiveIntensity = J.stop === 23 ? (1 - Math.abs(st.ringIn - 0.5) * 2) * 0.6 : 0
    ref.current.scale.setScalar(0.4 + 0.6 * on)
  })
  return (
    <group ref={ref}>
      <group rotation-y={THREE.MathUtils.degToRad(-25)} scale={[1, 2.2, 1]}>
        <mesh rotation-x={-Math.PI / 2} castShadow>
          <torusGeometry args={[RB + 0.05, 0.18, 8, 64, THREE.MathUtils.degToRad(230)]} />
          <meshStandardMaterial ref={mat} color="#BDB5AA" emissive={C.accent} emissiveIntensity={0} />
        </mesh>
      </group>
    </group>
  )
}

function Robot({ pieces }) {
  const root = useRef(), l1 = useRef(), l2 = useRef(), nozzle = useRef(), glow = useRef()
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), [])
  const place = (m, a, b) => { const d = b.clone().sub(a); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(up, d.clone().normalize()); m.scale.set(1, d.length(), 1) }
  useFrame(({ clock }) => {
    const st = cabanaStage()
    root.current.scale.setScalar(Math.max(st.robot, 0.001)); root.current.visible = st.robot > 0.01
    let cur = 0
    if (st.printAll > 0) cur = Math.min(13, Math.floor(st.printAll * 13) + 1)
    const pc = pieces[cur]
    const besideShell = new THREE.Vector3(W.x + 4.8, 0, 2.6), onTrack = new THREE.Vector3(pc.slot.x, 0, ROW_Z + ROW_GAP / 2)
    const base = besideShell.clone().lerp(onTrack, st.lineup)
    root.current.position.copy(base); root.current.updateMatrixWorld()
    const pr = st.printed(cur)
    const printing = st.lineup > 0.99 && pr > 0 && pr < 1
    const tgt = printing ? new THREE.Vector3(pc.slot.x, pc.h * pr + 0.25, pc.slot.z) : base.clone().add(new THREE.Vector3(-1.2 + Math.sin(clock.elapsedTime) * 0.2, 2.4, 1.4))
    const S = base.clone().add(new THREE.Vector3(0, 1.0, 0))
    const L1 = 2.1, L2 = 2.0
    const d = tgt.clone().sub(S), dist = Math.min(d.length(), L1 + L2 - 0.01)
    const a = Math.acos(THREE.MathUtils.clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1))
    const dirH = new THREE.Vector3(d.x, 0, d.z).normalize(), elev = Math.atan2(d.y, Math.hypot(d.x, d.z))
    const e1 = elev + a
    const B = S.clone().add(dirH.clone().multiplyScalar(Math.cos(e1) * L1)).add(new THREE.Vector3(0, Math.sin(e1) * L1, 0))
    const Cn = S.clone().add(d.clone().normalize().multiplyScalar(dist))
    const inv = (v) => root.current.worldToLocal(v.clone())
    place(l1.current, inv(S), inv(B)); place(l2.current, inv(B), inv(Cn))
    nozzle.current.position.copy(inv(Cn))
    glow.current.visible = printing
    glow.current.position.copy(inv(Cn)).add(new THREE.Vector3(0, -0.2, 0))
  })
  const orange = <meshStandardMaterial color="#E07A2E" roughness={0.6} />
  return (
    <group ref={root}>
      <mesh position={[0, 0.3, 0]} castShadow><boxGeometry args={[1.1, 0.6, 1.1]} />{orange}</mesh>
      <mesh position={[0, 0.8, 0]} castShadow><cylinderGeometry args={[0.35, 0.45, 0.4, 16]} />{orange}</mesh>
      <mesh ref={l1} castShadow><cylinderGeometry args={[0.18, 0.2, 1, 10]} />{orange}</mesh>
      <mesh ref={l2} castShadow><cylinderGeometry args={[0.13, 0.16, 1, 10]} />{orange}</mesh>
      <mesh ref={nozzle}><sphereGeometry args={[0.16, 12, 10]} /><meshStandardMaterial color="#333" /></mesh>
      <mesh ref={glow}><sphereGeometry args={[0.12, 10, 8]} /><meshBasicMaterial color="#FFC46B" /></mesh>
      <group position={[1.4, 0, 0.4]}>
        <mesh position={[0, 1, 0]}><boxGeometry args={[0.04, 2, 0.04]} /><meshBasicMaterial color={C.ink} /></mesh>
        <mesh position={[0, 2, 0]}><boxGeometry args={[0.3, 0.04, 0.04]} /><meshBasicMaterial color={C.ink} /></mesh>
        <mesh position={[0, 0.02, 0]}><boxGeometry args={[0.3, 0.04, 0.04]} /><meshBasicMaterial color={C.ink} /></mesh>
        <Words position={[0.45, 1, 0]} size={0.3} color={C.ink} font="head" anchorX="left">2 m</Words>
      </group>
    </group>
  )
}

function Shell({ pieces }) {
  const refs = useRef([]), ghosts = useRef([])
  const mats = useMemo(() => pieces.map(() => {
    const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1000)
    return { m: new THREE.MeshStandardMaterial({ color: '#EFEAE2', roughness: 0.85, clippingPlanes: [plane], clipShadows: true, transparent: true, side: THREE.DoubleSide }), plane }
  }), [pieces])
  const tmp = useMemo(() => ({ p: new THREE.Vector3(), q: new THREE.Quaternion(), qi: new THREE.Quaternion(), qa: new THREE.Quaternion() }), [])
  useFrame(() => {
    const st = cabanaStage()
    const S = new THREE.Vector3().lerpVectors(H0, W, st.shellOut)
    if (J.stop >= 24) S.lerpVectors(W, H0, st.home)
    pieces.forEach((pc, k) => {
      const m = refs.current[k], gh = ghosts.current[k], mat = mats[k]
      const home = S.clone().add(pc.home)
      const exploded = home.clone().addScaledVector(pc.radial, 2.4 * st.explode).add(new THREE.Vector3(0, (0.6 + pc.row * 0.8) * st.explode, 0))
      const p = tmp.p, q = tmp.q
      if (st.assemble > 0) { p.lerpVectors(pc.slot, home, st.assemble); q.copy(pc.printQ).slerp(tmp.qi.identity(), st.assemble) }
      else if (st.lineup > 0) { p.lerpVectors(exploded, pc.slot, st.lineup); q.copy(pc.printQ) }
      else { p.copy(exploded); q.identity().slerp(pc.printQ, st.explode) }
      const f = st.failNow
      if (f > 0) {
        p.addScaledVector(pc.radial, 1.9 * f)
        p.y = THREE.MathUtils.lerp(p.y, 0.4 + pc.row * 0.2, f)
        q.premultiply(tmp.qa.setFromAxisAngle(pc.tangent, f * 1.15))
      }
      m.position.copy(p); m.quaternion.copy(q)
      // printing: grow from the bed upward; before printing the block is only a ghost on the bed
      const pr = st.printed(k)
      const onBed = st.lineup > 0 && st.assemble === 0
      mat.plane.constant = onBed && pr < 1 ? pr * pc.h : 1000
      mat.m.opacity = onBed && pr === 0 ? 1 - st.lineup : 1
      gh.visible = onBed && pr < 1
      gh.position.copy(p); gh.quaternion.copy(q)
    })
  })
  return (
    <group>
      {pieces.map((pc, k) => (
        <group key={k}>
          <mesh ref={(r) => (refs.current[k] = r)} geometry={pc.g} material={mats[k].m} castShadow receiveShadow />
          <mesh ref={(r) => (ghosts.current[k] = r)} geometry={pc.g}>
            <meshBasicMaterial color={C.accent} transparent opacity={0.16} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function PrintBed() {
  const ref = useRef()
  useFrame(() => { const st = cabanaStage(); const v = J.stop >= 19 && J.stop <= 22 ? Math.max(st.explode, 0.001) : 0.001; ref.current.scale.set(1, 1, v); ref.current.visible = v > 0.01 })
  return (
    <group ref={ref} position={[W.x, 0, ROW_Z + ROW_GAP / 2]}>
      <mesh position={[0, 0.02, 0]} receiveShadow><boxGeometry args={[18, 0.04, 6.4]} /><meshStandardMaterial color="#CFC7BA" /></mesh>
      <mesh position={[0, 0.06, 0]}><boxGeometry args={[18, 0.08, 0.3]} /><meshStandardMaterial color="#555" /></mesh>
    </group>
  )
}

const PALMS = [[-12, -6, 0, 1.2], [-15, 4, 1, 1], [-9, -14, 2, 1.1], [24, -10, 1, 1.2], [28, 4, 0.5, 1], [-20, 14, 2, 1.1], [-4, -18, 1, 1.2], [14, -16, 0.4, 1]]

export function Cabana() {
  const pieces = useMemo(makePieces, [])
  return (
    <group>
      <SkyDome preset="day" />
      <fog attach="fog" args={['#F3E3D3', 60, 420]} />
      <Lights sun={[20, 35, 25]} intensity={2.3} shadowSize={30} />
      <Ground color="#8FB264" radius={180} />
      <Sea y={-0.3} z={-1700} />
      <Palms spots={PALMS} />
      <Masonry />
      <Shell pieces={pieces} />
      <Ring />
      <PrintBed />
      <Robot pieces={pieces} />
      <BlockLetters size={2} position={[-13, 0, 6]} rotation-y={0.4}>3DCP</BlockLetters>
    </group>
  )
}
