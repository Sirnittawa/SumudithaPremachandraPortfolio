import { Suspense, useEffect, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { useFont } from '@react-three/drei'
import * as THREE from 'three'
import { Rig } from './Rig'
import { LAYOUT } from './stops'
import { J, useUI } from './store'
import { FONTS } from './scenes/common'
import { Beach, Contact } from './scenes/Beach'
import { MapScene } from './scenes/MapScene'
import { Adaraya } from './scenes/Adaraya'
import { Bilesh } from './scenes/Bilesh'
import { Heat } from './scenes/Heat'
import { Cabana } from './scenes/Cabana'
import { Karina, Papers, Galle } from './scenes/Others'
import { Loader } from './ui/Loader'
import { Hud } from './ui/Hud'
import { Overlays } from './ui/Overlays'

useFont.preload(FONTS.block)

const SCENES = { beach: Beach, map: MapScene, adaraya: Adaraya, bilesh: Bilesh, heat: Heat, cabana: Cabana, karina: Karina, papers: Papers, galle: Galle, contact: Contact }

function World() {
  const scene = useUI((s) => s.scene)
  const Scene = SCENES[scene] || Beach
  return <Suspense fallback={null}><Scene key={scene} /></Suspense>
}

export default function App() {
  const started = useUI((s) => s.started)
  const canvasWrap = useRef()

  useEffect(() => {
    const onScroll = () => { J.target = window.scrollY / window.innerHeight }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // keep the page from scrolling until START
  useEffect(() => { document.documentElement.style.overflow = started ? '' : 'hidden' }, [started])

  return (
    <>
      <div className="stage" ref={canvasWrap}>
        <Canvas
          shadows
          dpr={[1, 1.75]}
          gl={{ antialias: true, localClippingEnabled: true, logarithmicDepthBuffer: true, toneMapping: THREE.NeutralToneMapping }}
          camera={{ fov: 38, near: 0.1, far: 2500, position: [0, 3, 14] }}
        >
          <Rig />
          <World />
        </Canvas>
      </div>
      <div className="track" style={{ height: `${(LAYOUT.total + 1) * 100}vh` }} aria-hidden="true" />
      <Overlays canvasWrap={canvasWrap} />
      <Hud />
      <Loader />
    </>
  )
}
