import * as THREE from 'three'

// The as-built teardrop profile from the Grasshopper definition (mm), as in the old interactive model.
export const TEARDROP = {
  z: [-1500, -500, 500, 1500, 2500, 3500, 4500, 5500, 6500, 7500, 8150],
  r: [3207, 3786, 4047, 4105, 3990, 3663, 3229, 2717.5, 2171, 1625, 1275],
}
const Z0 = TEARDROP.z[0], H = TEARDROP.z[10] - Z0

const GREEN = new THREE.Color('#30b873'), YELLOW = new THREE.Color('#f5c533'), RED = new THREE.Color('#d6452b')
const CONCRETE = new THREE.Color('#ebe6de'), T0 = new THREE.Color('#fffbf0'), T1 = new THREE.Color('#e8a300')

export function profile(r) {
  const curve = new THREE.CatmullRomCurve3(r.map((v, i) => new THREE.Vector3(Math.max(v, 50) / 1000, (TEARDROP.z[i] - Z0) / 1000, 0)))
  return curve.getPoints(90)
}

// Arch opening facing +z: 1.8 m wide, 2.7 m high with a round head.
const archHalf = (y) => (y < 1.8 ? 0.9 : y < 2.7 ? Math.sqrt(Math.max(0.81 - (y - 1.8) ** 2, 0)) : 0)

export function buildTeardrop({ r, base, top, mode }, segs = 96) {
  const P = profile(r)
  const n = P.length
  const lean = [], thick = []
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(i - 1, 0)], b = P[Math.min(i + 1, n - 1)]
    lean.push(Math.atan2(Math.abs(b.x - a.x), Math.max(b.y - a.y, 1e-6)) * 180 / Math.PI)
    thick.push((base + (P[i].y / (H / 1000)) * (top - base)) / 100)
  }
  const pos = [], col = []
  const c = new THREE.Color()
  const colorAt = (i) => {
    if (mode === 'print') return lean[i] < 20 ? GREEN : lean[i] < 30 ? YELLOW : RED
    if (mode === 'thick') { const lo = Math.min(base, top), hi = Math.max(base, top); return c.copy(T0).lerp(T1, hi > lo ? (thick[i] * 100 - lo) / (hi - lo) : 0.5) }
    return CONCRETE
  }
  let printable = 0, area = 0
  for (const inner of [false, true]) {
    const rad = (i) => (inner ? Math.max(P[i].x - thick[i], 0.05) : P[i].x)
    for (let i = 0; i < n - 1; i++) {
      const col0 = colorAt(i).clone(), col1 = colorAt(i + 1).clone()
      for (let j = 0; j < segs; j++) {
        const t0 = (j / segs) * Math.PI * 2, t1 = ((j + 1) / segs) * Math.PI * 2
        const tm = (t0 + t1) / 2, ym = (P[i].y + P[i + 1].y) / 2
        const xm = Math.sin(tm) * rad(i), zm = Math.cos(tm) * rad(i)
        if (zm > 0 && Math.abs(xm) < archHalf(ym)) continue // the arch
        const v = (k, t) => [Math.sin(t) * rad(k), P[k].y, Math.cos(t) * rad(k)]
        const A = v(i, t0), B = v(i, t1), C = v(i + 1, t0), D = v(i + 1, t1)
        const tri = inner ? [A, C, B, B, C, D] : [A, B, C, B, D, C]
        const cs = inner ? [col0, col1, col0, col0, col1, col1] : [col0, col0, col1, col0, col1, col1]
        tri.forEach((p) => pos.push(...p))
        cs.forEach((q) => col.push(q.r, q.g, q.b))
        if (!inner) { const dA = (P[i + 1].y - P[i].y) * rad(i) * (t1 - t0); area += dA; if (lean[i] < 20) printable += dA }
      }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.computeVertexNormals()
  const height = P[n - 1].y, maxR = Math.max(...P.map((p) => p.x))
  return { geometry: g, stats: { height, maxR, printable: area ? printable / area : 0 } }
}

// Galapagos stand-in: a small seeded hill-climb that nudges the 11 radii towards more printable wall
// while keeping the floor area and height. Returns the sequence of improving generations.
export function galapagos(start, gens = 40, seed = 7) {
  let s = seed
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  const score = (r) => {
    const { stats } = buildTeardrop({ r, base: 27, top: 12, mode: 'concrete' }, 24)
    const floor = r[1] / start[1]
    return stats.printable - 0.6 * Math.abs(1 - floor)
  }
  let best = start.slice(), bestS = score(best)
  const out = [{ r: best.slice(), s: bestS }]
  for (let g = 0; g < gens; g++) {
    const cand = best.map((v, i) => (i === 0 || i === 10 ? v : Math.max(400, v + (rnd() - 0.5) * 500)))
    const cs = score(cand)
    if (cs > bestS) { best = cand; bestS = cs }
    out.push({ r: best.slice(), s: bestS })
  }
  return out
}
