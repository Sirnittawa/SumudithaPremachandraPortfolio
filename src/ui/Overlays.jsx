import { useEffect, useRef, useState } from 'react'
import { J, useUI } from '../store'
import { STOPS } from '../stops'
import { PERSON, PAPERS } from '../content'
import { jumpTo } from '../nav'
import { Sliders } from './Sliders'
import { Nodes } from './Nodes'
import { HeatPanel } from './HeatPanel'
import { cabanaStage } from '../scenes/Cabana'
import { CREDIT, loadRealMap } from '../lib/realmap'

const clamp = (x) => Math.min(1, Math.max(0, x))

// Brush blots: positions and sizes in a 100 x 100 box; their size follows the brush amount.
const BLOTS = [[20, 30, 34], [70, 20, 30], [50, 55, 40], [15, 80, 30], [85, 70, 34], [40, 10, 22], [90, 40, 24], [60, 90, 28], [30, 60, 26], [75, 50, 22]]

function Effects({ canvasWrap }) {
  const top = useRef(), bottom = useRef(), cloud = useRef(), brush = useRef(), name = useRef(), hint = useRef()
  useEffect(() => {
    let raf
    const tick = () => {
      const t = performance.now() / 1000
      const lb = J.letterbox * 5.5
      top.current.style.height = bottom.current.style.height = `${lb}vh`
      cloud.current.style.opacity = J.cloud
      cloud.current.style.setProperty('--rush', String(1 + J.cloud * 0.6 + Math.sin(t * 0.7) * 0.03))
      const b = clamp(J.brush)
      brush.current.style.opacity = b > 0.001 ? 1 : 0
      brush.current.querySelectorAll('ellipse').forEach((e, i) => {
        const [, , r] = BLOTS[i]; const k = clamp(b * 1.6 - i * 0.05)
        e.setAttribute('rx', (r * k * 1.25).toFixed(2)); e.setAttribute('ry', (r * k).toFixed(2))
      })
      if (canvasWrap.current) canvasWrap.current.style.filter = J.blur > 0.01 ? `blur(${(J.blur * 9).toFixed(1)}px) saturate(${1 - J.blur * 0.2})` : ''
      // name letters flip away as you scroll off the first stop
      const off = J.stop === 0 ? J.move * 1.6 : J.stop > 0 ? 2 : 0
      if (name.current) {
        name.current.style.opacity = J.stop <= 1 ? 1 : 0
        name.current.querySelectorAll('.ch').forEach((c, i, all) => {
          const k = clamp(off * 1.4 - (i / all.length) * 0.6)
          c.style.transform = `rotateX(${k * 100}deg) translateY(${k * -20}px)`
          c.style.opacity = 1 - k
        })
      }
      if (hint.current) hint.current.style.opacity = J.stop === 0 && J.dwell < 0.25 ? 1 : 0
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [canvasWrap])

  return (
    <>
      <div className="bar top" ref={top} />
      <div className="bar bottom" ref={bottom} />
      <div className="clouds" ref={cloud} aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</div>
      <svg className="brush" ref={brush} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <filter id="ink" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="4" />
            <feDisplacementMap in="SourceGraphic" scale="14" />
          </filter>
        </defs>
        <g filter="url(#ink)">{BLOTS.map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="0" ry="0" fill="#F5EFE6" />)}</g>
      </svg>
      <div className="name" ref={name}>
        <h1>{[...PERSON.name].map((c, i) => <span className="ch" key={i}>{c === ' ' ? '\u00a0' : c}</span>)}</h1>
        <p>{PERSON.subtitle}</p>
      </div>
      <div className="hint" ref={hint}>scroll</div>
    </>
  )
}

function Words({ text, delay = 0 }) {
  return text.split(' ').map((w, i) => <span key={i} className="w" style={{ transitionDelay: `${delay + i * 0.04}s` }}>{w}&nbsp;</span>)
}

// Text that belongs to the current stop, shown while the camera rests there.
function StopText() {
  const stop = useUI((s) => s.stop)
  const ref = useRef()
  const s = STOPS[stop]
  useEffect(() => {
    let raf
    const tick = () => { if (ref.current) ref.current.classList.toggle('in', J.dwell > 0.04 && J.move < 0.35); raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [stop])
  const ui = s.ui || {}
  return (
    <div ref={ref} key={stop} className="stoptext">
      {s.zone && <div className="zone"><small><Words text="Entering" /></small><strong><Words text={s.zone} delay={0.15} /></strong></div>}
      {s.title && !s.zone && <h2><Words text={s.title} /></h2>}
      {s.body && <p className="body"><Words text={s.body} delay={0.2} /></p>}
      {ui.about && (
        <div className="about">
          <div className="photo">{PERSON.photo ? <img src={PERSON.photo} alt={PERSON.name} /> : <span>your photo</span>}</div>
          <div><h2>Who I am</h2><p>{PERSON.about}</p></div>
        </div>
      )}
      {ui.counter && <Counter />}
      {ui.ringSwitch && <RingSwitch />}
      {ui.paper && <PaperLink which={ui.paper} />}
      {ui.contact && <ContactCard />}
    </div>
  )
}

function Counter() {
  const ref = useRef()
  useEffect(() => { let raf; const tick = () => { if (ref.current) ref.current.textContent = `${cabanaStage().count} / 14`; raf = requestAnimationFrame(tick) }; raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf) }, [])
  return <div className="counter"><span ref={ref}>0 / 14</span><small>blocks printed</small></div>
}

function RingSwitch() {
  const { ringOn, set } = useUI()
  return (
    <button className={`switch ${ringOn ? 'on' : ''}`} onClick={() => set({ ringOn: !ringOn })} aria-pressed={ringOn}>
      <i /> Ring beam {ringOn ? 'on' : 'off'}
    </button>
  )
}

function PaperLink({ which }) {
  const d = PAPERS[which]
  return d.link.startsWith('[') ? <p className="note">Link coming: {d.link}</p> : <a className="pill" href={d.link} target="_blank" rel="noopener">Read the {d.kind.toLowerCase()}</a>
}

function ContactCard() {
  const v = (x) => (x.startsWith('[') ? <span className="todo">{x}</span> : x)
  return (
    <div className="contact">
      <h2>Get in touch</h2>
      <p>{PERSON.name}</p>
      <ul>
        <li>Email · {PERSON.email.startsWith('[') ? v(PERSON.email) : <a href={`mailto:${PERSON.email}`}>{PERSON.email}</a>}</li>
        <li>LinkedIn · {PERSON.linkedin.startsWith('[') ? v(PERSON.linkedin) : <a href={PERSON.linkedin} target="_blank" rel="noopener">profile</a>}</li>
        <li>Portfolio · {PERSON.pdf.startsWith('[') ? v(PERSON.pdf) : <a href={PERSON.pdf} target="_blank" rel="noopener">download the PDF</a>}</li>
      </ul>
      <button className="pill" onClick={() => jumpTo(0)}>Back to the start</button>
    </div>
  )
}

function MapCredit() {
  const scene = useUI((s) => s.scene)
  const [ok, setOk] = useState(false)
  useEffect(() => { loadRealMap().then(() => setOk(true)).catch(() => {}) }, [])
  return scene === 'map' && ok ? <p className="credit">{CREDIT}</p> : null
}

export function Overlays({ canvasWrap }) {
  const started = useUI((s) => s.started)
  return (
    <div className={`overlays ${started ? 'on' : ''}`}>
      <Effects canvasWrap={canvasWrap} />
      {started && <StopText />}
      {started && <Sliders />}
      {started && <Nodes />}
      {started && <HeatPanel />}
      {started && <MapCredit />}
    </div>
  )
}
