import * as THREE from 'three'

// Adaraya pavilion stand-in: a vault whose arch, span, thickness and ribs follow the sliders.
export function buildVault({ span, height, curve, thick }, depth = 6.5, nu = 48, nv = 14) {
  const pos = []
  const P = (u, v, off) => {
    const y = height * (1 - Math.pow(Math.abs(u), curve)) - off
    return [u * (span / 2 - off * Math.sign(u) * 0.3), Math.max(y, 0), v * depth / 2]
  }
  for (const off of [0, thick]) {
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const u0 = -1 + (2 * i) / nu, u1 = -1 + (2 * (i + 1)) / nu, v0 = -1 + (2 * j) / nv, v1 = -1 + (2 * (j + 1)) / nv
      const a = P(u0, v0, off), b = P(u1, v0, off), c = P(u0, v1, off), d = P(u1, v1, off)
      const quad = off ? [a, b, c, b, d, c] : [a, c, b, b, c, d]
      quad.forEach((p) => pos.push(...p))
    }
  }
  // the two arch edges, closed between outer and inner faces
  for (const v of [-1, 1]) for (let i = 0; i < nu; i++) {
    const u0 = -1 + (2 * i) / nu, u1 = -1 + (2 * (i + 1)) / nu
    const a = P(u0, v, 0), b = P(u1, v, 0), c = P(u0, v, thick), d = P(u1, v, thick)
    ;(v > 0 ? [a, b, c, b, d, c] : [a, c, b, b, c, d]).forEach((p) => pos.push(...p))
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.computeVertexNormals()
  return g
}

export function ribCurves({ span, height, curve, thick, ribs }, depth = 6.5) {
  const out = []
  for (let k = 0; k < ribs; k++) {
    const z = ribs === 1 ? 0 : -depth / 2 + (depth * k) / (ribs - 1)
    const pts = Array.from({ length: 25 }, (_, i) => { const u = -1 + (2 * i) / 24; return new THREE.Vector3(u * span / 2, Math.max(height * (1 - Math.pow(Math.abs(u), curve)) - thick - 0.08, 0), z) })
    out.push(new THREE.CatmullRomCurve3(pts))
  }
  return out
}

// Bilesh pavilion stand-in: a flat-ish roof that waves along its span, on slim columns.
export function buildWaveRoof({ span, height, amp, waves }, depth = 7, nu = 60, nv = 10) {
  const pos = []
  const y = (u) => height + amp * Math.sin(u * Math.PI * waves)
  for (const off of [0, 0.15]) for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const u0 = i / nu, u1 = (i + 1) / nu, v0 = j / nv, v1 = (j + 1) / nv
    const P = (u, v) => [(u - 0.5) * span, y(u) - off, (v - 0.5) * depth]
    const a = P(u0, v0), b = P(u1, v0), c = P(u0, v1), d = P(u1, v1)
    ;(off ? [a, b, c, b, d, c] : [a, c, b, b, c, d]).forEach((p) => pos.push(...p))
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.computeVertexNormals()
  const cols = []
  for (let k = 0; k <= 4; k++) for (const v of [-0.42, 0.42]) { const u = 0.08 + k * 0.21; cols.push([(u - 0.5) * span, y(u) - 0.15, v * depth]) }
  return { geometry: g, columns: cols }
}
