import { create } from 'zustand'
import { TEARDROP } from './lib/teardrop'

// J is the per-frame journey state. It changes every frame, so it is a plain object
// read inside useFrame, never React state.
export const J = {
  pos: 0,        // smoothed scroll position, in screens
  target: 0,     // raw scroll position, in screens
  stop: 0,       // index of the current stop
  dwell: 0,      // 0..1 through the resting part of the stop
  move: 0,       // 0..1 through the move to the next stop
  scene: 'beach',
  cloud: 0,      // cloud overlay amount 0..1
  brush: 0,      // brush overlay amount 0..1
  blur: 0,       // canvas blur 0..1
  focus: 0,      // 0..1, fades everything but the hero object
  letterbox: 0,
  ringT: 1,      // ring-beam switch animation 0 (off) .. 1 (on)
  yaw: 0, pitch: 0, zoom: 1, // explore offsets from dragging
}

export const useUI = create((set) => ({
  started: false,
  stop: 0,
  scene: 'beach',
  sound: true,
  menu: false,
  ringOn: true,
  pavilion: { span: 9, height: 4.2, curve: 1.6, thick: 0.18, ribs: 7 },
  bilesh: { span: 12, height: 3.6, amp: 0.9, waves: 2.5 },
  teardrop: { r: TEARDROP.r.slice(), base: 27, top: 12, mode: 'print' },
  galapagos: { running: false, gen: 0, best: null },
  set: (patch) => set(patch),
}))
