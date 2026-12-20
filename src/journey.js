import * as THREE from 'three'
import { STOPS, LAYOUT, SITE_SCENES } from './stops'
import { PLACES } from './content'
import { ll } from './lib/geo'

const V = (a) => new THREE.Vector3(...a)
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const smooth = (t) => t * t * (3 - 2 * t)
const peak = (f, at, w) => clamp(1 - Math.abs(f - at) / w)

export const pinPos = (key) => V(ll(PLACES[key].lon, PLACES[key].lat))
const MAP_OVER_SOUTH = { p: V([-25, 150, 300]), t: V([-25, 0, 190]) }

// Where the camera rests at a given point of a stop's dwell (orbit, walk-in and the like).
function restCam(s, dwell, time) {
  const p = V(s.cam.p), t = V(s.cam.t)
  if (s.orbit) {
    const a = ease(dwell) * Math.PI * 2
    const d = p.clone().sub(t)
    d.applyAxisAngle(new THREE.Vector3(0, 1, 0), a)
    p.copy(t).add(d)
  }
  if (s.walk) p.lerpVectors(V(s.walk.from), p, ease(dwell))
  // a slow breath so a resting camera never looks frozen
  p.x += Math.sin(time * 0.25) * 0.05 * p.distanceTo(t) * 0.02
  p.y += Math.sin(time * 0.31) * 0.03 * p.distanceTo(t) * 0.02
  return { p, t }
}

const high = (cam, h = 170, back = 60) => ({ p: cam.t.clone().add(V([0, h, back])), t: cam.t.clone() })
const overPin = (key, h = 60, back = 40) => { const q = pinPos(key); return { p: q.clone().add(V([0, h, back])), t: q } }
const lowPin = (key) => { const q = pinPos(key); return { p: q.clone().add(V([0, 5, 7])), t: q } }
const lerpCam = (a, b, k) => ({ p: a.p.clone().lerp(b.p, k), t: a.t.clone().lerp(b.t, k) })

// The whole state of the journey at scroll position `pos` (in screens).
export function evaluate(pos, time = 0) {
  const L = LAYOUT.stops
  let i = L.findIndex((l) => pos < l.start + l.len)
  if (i < 0) i = L.length - 1
  const l = L[i], s = STOPS[i], next = STOPS[i + 1]
  const local = pos - l.start
  const dwell = clamp(local / l.rest)
  const move = next ? clamp((local - l.rest) / l.moveLen) : 0

  const out = { stop: i, dwell, move, scene: s.scene, cloud: 0, brush: 0 }
  let cam = restCam(s, dwell, time)

  if (move > 0 && next) {
    const f = move
    const camB = restCam(next, 0, time)
    const via = next.scene === s.scene ? null : next.via || 'brush'
    if (!via) {
      cam = lerpCam(cam, camB, ease(f))
    } else if (via === 'brush') {
      if (f < 0.5) { out.scene = s.scene } else { out.scene = next.scene; cam = camB }
      out.brush = peak(f, 0.5, 0.5)
    } else if (via === 'clouds-up') {
      if (f < 0.5) {
        const k = ease(f / 0.5)
        cam = { p: cam.p.clone().add(V([0, 6 * k, -4 * k])), t: cam.t.clone().lerp(V([cam.p.x, 400, cam.p.z - 60]), k) }
      } else {
        out.scene = next.scene
        cam = lerpCam({ p: V([0, 1100, 380]), t: V([0, 0, 0]) }, camB, ease((f - 0.5) / 0.5))
      }
      out.cloud = peak(f, 0.5, 0.22)
    } else if (via === 'dive') {
      if (f < 0.5) cam = lerpCam(cam, lowPin(next.pin), ease(f / 0.5))
      else { out.scene = next.scene; cam = lerpCam(high(camB), camB, ease((f - 0.5) / 0.5)) }
      out.cloud = peak(f, 0.5, 0.16)
    } else if (via === 'hop') {
      if (f < 0.3) cam = lerpCam(cam, high(cam), ease(f / 0.3))
      else if (f < 0.7) {
        out.scene = 'map'
        cam = lerpCam(overPin(next.from), overPin(next.pin), ease((f - 0.3) / 0.4))
      } else {
        out.scene = next.scene
        const from = next.fromSea ? { p: camB.t.clone().add(V([0, 26, -160])), t: camB.t.clone() } : high(camB)
        cam = lerpCam(from, camB, ease((f - 0.7) / 0.3))
      }
      out.cloud = Math.max(peak(f, 0.3, 0.1), peak(f, 0.7, 0.1))
    } else if (via === 'brush-map-dive') {
      if (f < 0.35) out.scene = s.scene
      else if (f < 0.7) { out.scene = 'map'; cam = lerpCam(MAP_OVER_SOUTH, lowPin(next.pin), ease((f - 0.35) / 0.35)) }
      else { out.scene = next.scene; cam = lerpCam(high(camB), camB, ease((f - 0.7) / 0.3)) }
      out.brush = peak(f, 0.35, 0.3)
      out.cloud = peak(f, 0.7, 0.1)
    }
  }
  if (s.ui?.brushDwell && move === 0) out.brush = Math.max(out.brush, clamp(1.15 - Math.abs(dwell - 0.5) * 2.6))
  out.cam = cam

  const ui = s.ui || {}
  const fadeOut = 1 - smooth(move)
  out.blur = (ui.blur || 0) * smooth(clamp(dwell * 4)) * fadeOut
  out.focus = (ui.focus || 0) * smooth(clamp(dwell * 3)) * (next?.ui?.focus ? 1 : fadeOut)
  out.letterbox = SITE_SCENES.includes(out.scene) || out.scene === 'map' ? 1 : 0
  return out
}

export const stopStart = (i) => LAYOUT.stops[i].start
