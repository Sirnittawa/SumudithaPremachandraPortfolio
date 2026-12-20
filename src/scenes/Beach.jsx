import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { SkyDome, Lights, Palms, Sea, FloatingWords, BlockLetters, C, Words } from './common'
import { PERSON } from '../content'
import { J } from '../store'

const PALMS = [[-9, 6, 0.4, 1.1], [-13, 2, 2, 0.9], [10, 5, 3, 1], [14, 1, 1, 1.2], [-20, -2, 1.5, 1], [22, -1, 0.3, 0.9]]

function Shore() {
  return (
    <group>
      <Sea y={0} />
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.05, 30]} receiveShadow>
        <planeGeometry args={[400, 44]} />
        <meshStandardMaterial color={C.sand} roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.06, 8.5]}>
        <planeGeometry args={[400, 1.2]} />
        <meshStandardMaterial color="#F3EBDD" roughness={1} transparent opacity={0.8} />
      </mesh>
      <Palms spots={PALMS} />
    </group>
  )
}

// Words floating over the water, as in the reference's "Welcome to my World".
function Welcome() {
  const ref = useRef()
  useFrame(() => {
    if (!ref.current) return
    const show = J.stop === 0 ? Math.min(1, Math.max(0, J.move - 0.2) * 2.5) : J.stop <= 2 ? 1 : 0
    ref.current.children.forEach((c, i) => { c.position.y = c.userData.y + Math.sin(performance.now() / 1400 + i) * 0.15; c.visible = show > i * 0.2 })
  })
  const w = [['Welcome', -5, 4.6, -22, 1.6], ['to', -0.8, 3.6, -18, 0.9], ['my', 2.4, 4.2, -20, 1.1], ['island', 6, 3.2, -24, 1.6]]
  return (
    <group ref={ref}>
      {w.map(([t, x, y, z, s]) => (
        <group key={t} position={[x, y, z]} userData={{ y }}>
          <FloatingWords size={s} color="#FFF7EE" font="body" fillOpacity={0.92}>{t}</FloatingWords>
        </group>
      ))}
    </group>
  )
}

export function Beach() {
  return (
    <group>
      <SkyDome preset="dusk" />
      <fog attach="fog" args={['#F2C7A8', 40, 520]} />
      <Lights sun={[-20, 12, -60]} intensity={2.4} warm="#FFD2A8" />
      <Shore />
      <Welcome />
      <Words position={[0, 0.07, 11]} rotation-x={-Math.PI / 2} size={0.55} color="#FFFFFF" fillOpacity={0.55} font="head" letterSpacing={0.3}>
        {PERSON.name.toUpperCase()}
      </Words>
    </group>
  )
}

const ICONS = [
  { label: '@', key: 'email', x: -5 },
  { label: 'in', key: 'linkedin', x: 0 },
  { label: 'PDF', key: 'pdf', x: 5 },
]

function Icon({ label, href, x }) {
  const ref = useRef()
  useFrame(({ clock }) => { if (ref.current) { ref.current.position.y = 4.6 + Math.sin(clock.elapsedTime * 1.2 + x) * 0.25; ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.6 + x) * 0.35 } })
  const open = () => { if (href && !href.startsWith('[')) window.open(href, '_blank', 'noopener') }
  return (
    <group ref={ref} position={[x, 4.6, 2]} onClick={open} onPointerOver={() => (document.body.style.cursor = 'pointer')} onPointerOut={() => (document.body.style.cursor = '')}>
      <mesh>
        <boxGeometry args={[3, 3, 0.3]} />
        <meshPhysicalMaterial color="#FFFFFF" transmission={0.6} roughness={0.15} thickness={0.5} transparent opacity={0.55} />
      </mesh>
      <BlockLetters size={label.length > 2 ? 0.75 : 1.2} depth={0.3} color={C.accent} position={[label.length > 2 ? -1.05 : label === 'in' ? -0.6 : -0.75, -0.5, 0.15]}>{label}</BlockLetters>
    </group>
  )
}

export function Contact() {
  return (
    <group>
      <SkyDome preset="blue" />
      <fog attach="fog" args={['#C98F86', 40, 500]} />
      <Lights sun={[10, 8, -60]} intensity={1.3} warm="#FFB59A" ambient={0.7} />
      <Shore />
      <BlockLetters size={1.5} position={[-13.5, 0, -5]} color="#C98A8F">GET IN TOUCH</BlockLetters>
      {ICONS.map((i) => <Icon key={i.key} label={i.label} x={i.x} href={i.key === 'email' ? (PERSON.email.startsWith('[') ? null : `mailto:${PERSON.email}`) : PERSON[i.key]} />)}
    </group>
  )
}
