import * as THREE from 'three'
import { useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { evaluate } from './journey'
import { STOPS } from './stops'
import { J, useUI } from './store'
import { setZone } from './lib/sound'

const FAR = { map: 12000, beach: 3000, contact: 3000, papers: 200 }

// Turns scroll into camera moves, every frame, and keeps the shared journey state J up to date.
export function Rig() {
  const { camera, gl } = useThree()

  useEffect(() => {
    const el = gl.domElement
    let drag = null
    const canExplore = () => STOPS[J.stop]?.ui?.explore && J.move === 0
    const down = (e) => { if (canExplore()) { drag = { x: e.clientX, y: e.clientY }; el.setPointerCapture(e.pointerId) } }
    const move = (e) => {
      el.style.cursor = canExplore() ? (drag ? 'grabbing' : 'grab') : ''
      if (!drag) return
      J.yaw = THREE.MathUtils.clamp(J.yaw - (e.clientX - drag.x) * 0.005, -1.1, 1.1)
      J.pitch = THREE.MathUtils.clamp(J.pitch + (e.clientY - drag.y) * 0.003, -0.25, 0.4)
      drag = { x: e.clientX, y: e.clientY }
    }
    const up = () => { drag = null }
    const wheel = (e) => { if (canExplore() && e.ctrlKey) { e.preventDefault(); J.zoom = THREE.MathUtils.clamp(J.zoom * (1 + e.deltaY * 0.002), 0.55, 1.5) } }
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up)
    el.addEventListener('wheel', wheel, { passive: false })
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('wheel', wheel) }
  }, [gl])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const ui = useUI.getState()
    J.pos += (J.target - J.pos) * (1 - Math.exp(-dt * 3))
    if (Math.abs(J.target - J.pos) < 1e-4) J.pos = J.target
    const e = evaluate(J.pos, state.clock.elapsedTime)
    J.stop = e.stop; J.dwell = e.dwell; J.move = e.move
    J.cloud = e.cloud; J.brush = Math.max(e.brush, J.flash || 0); J.blur = e.blur; J.focus = e.focus
    J.letterbox += (e.letterbox - J.letterbox) * (1 - Math.exp(-dt * 3))
    J.flash = Math.max(0, (J.flash || 0) - dt * 1.4)
    J.ringT += ((ui.ringOn ? 1 : 0) - J.ringT) * (1 - Math.exp(-dt * 2.4))

    const s = STOPS[e.stop]
    if (!(s.ui?.explore && e.move === 0)) {
      const k = 1 - Math.exp(-dt * 2.5)
      J.yaw -= J.yaw * k; J.pitch -= J.pitch * k; J.zoom += (1 - J.zoom) * k
    }
    const p = e.cam.p.clone(), t = e.cam.t
    if (J.yaw || J.pitch || J.zoom !== 1) {
      const off = p.clone().sub(t)
      const sph = new THREE.Spherical().setFromVector3(off)
      sph.theta += J.yaw; sph.phi = THREE.MathUtils.clamp(sph.phi - J.pitch, 0.15, 1.5); sph.radius *= J.zoom
      p.copy(t).add(new THREE.Vector3().setFromSpherical(sph))
    }
    camera.position.copy(p)
    camera.lookAt(t)

    if (e.scene !== J.scene || ui.scene !== e.scene) {
      J.scene = e.scene
      camera.near = e.scene === 'map' ? 1 : 0.1
      camera.far = FAR[e.scene] || 2500
      camera.updateProjectionMatrix()
      ui.set({ scene: e.scene })
    }
    if (e.stop !== ui.stop) ui.set({ stop: e.stop })
    setZone(e.scene === 'map' ? 'wind' : s.sound)
  })
  return null
}
