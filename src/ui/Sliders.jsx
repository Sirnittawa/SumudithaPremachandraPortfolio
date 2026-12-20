import { useEffect, useMemo, useRef } from 'react'
import { J, useUI } from '../store'
import { STOPS } from '../stops'
import { buildTeardrop, galapagos, TEARDROP } from '../lib/teardrop'

function useInView(stop) {
  const left = useRef(), right = useRef()
  useEffect(() => {
    let raf
    const tick = () => { const on = J.dwell > 0.08 && J.move < 0.3; left.current?.classList.toggle('in', on); right.current?.classList.toggle('in', on); raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [stop])
  return [left, right]
}

function Range({ label, value, min, max, step, unit = '', onChange, digits = 1 }) {
  return (
    <label className="range">
      <span>{label}<b>{Number(value).toFixed(digits)}{unit}</b></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} />
    </label>
  )
}

function Pavilion({ L, R }) {
  const p = useUI((s) => s.pavilion), set = useUI((s) => s.set)
  const up = (k) => (v) => set({ pavilion: { ...p, [k]: v } })
  return (
    <>
      <aside ref={L} className="panel left"><h3>Shape</h3>
        <Range label="Span" value={p.span} min={6} max={14} step={0.1} unit=" m" onChange={up('span')} />
        <Range label="Height" value={p.height} min={2.5} max={6} step={0.1} unit=" m" onChange={up('height')} />
        <Range label="Curvature" value={p.curve} min={1} max={3.5} step={0.05} onChange={up('curve')} digits={2} />
      </aside>
      <aside ref={R} className="panel right"><h3>Structure</h3>
        <Range label="Shell thickness" value={p.thick * 100} min={10} max={40} step={1} unit=" cm" onChange={(v) => up('thick')(v / 100)} digits={0} />
        <Range label="Ribs" value={p.ribs} min={2} max={12} step={1} onChange={up('ribs')} digits={0} />
        <button className="pill ghost" onClick={() => set({ pavilion: { span: 9, height: 4.2, curve: 1.6, thick: 0.18, ribs: 7 } })}>Reset</button>
      </aside>
    </>
  )
}

function Bilesh({ L, R }) {
  const p = useUI((s) => s.bilesh), set = useUI((s) => s.set)
  const up = (k) => (v) => set({ bilesh: { ...p, [k]: v } })
  return (
    <>
      <aside ref={L} className="panel left"><h3>Roof</h3>
        <Range label="Span" value={p.span} min={8} max={18} step={0.1} unit=" m" onChange={up('span')} />
        <Range label="Height" value={p.height} min={2.6} max={5} step={0.05} unit=" m" onChange={up('height')} />
      </aside>
      <aside ref={R} className="panel right"><h3>Wave</h3>
        <Range label="Amplitude" value={p.amp} min={0} max={1.8} step={0.05} unit=" m" onChange={up('amp')} digits={2} />
        <Range label="Waves" value={p.waves} min={0.5} max={5} step={0.1} onChange={up('waves')} />
        <button className="pill ghost" onClick={() => set({ bilesh: { span: 12, height: 3.6, amp: 0.9, waves: 2.5 } })}>Reset</button>
      </aside>
    </>
  )
}

function Teardrop({ L, R }) {
  const td = useUI((s) => s.teardrop), gal = useUI((s) => s.galapagos), set = useUI((s) => s.set)
  const stats = useMemo(() => buildTeardrop(td, 32).stats, [td])
  const setR = (i) => (v) => { const r = td.r.slice(); r[i] = v; set({ teardrop: { ...td, r } }) }
  const timer = useRef()
  const run = () => {
    if (gal.running) return
    const seq = galapagos(td.r, 40, Math.floor(Math.random() * 1e6))
    let g = 0
    set({ galapagos: { running: true, gen: 0 } })
    timer.current = setInterval(() => {
      g++
      const st = useUI.getState()
      set({ teardrop: { ...st.teardrop, r: seq[g].r }, galapagos: { running: g < seq.length - 1, gen: g } })
      if (g >= seq.length - 1) clearInterval(timer.current)
    }, 70)
  }
  useEffect(() => () => clearInterval(timer.current), [])
  return (
    <>
      <aside ref={L} className="panel left"><h3>Profile radii</h3>
        {td.r.slice(0, 6).map((v, i) => <Range key={i} label={`r${i + 1}`} value={v / 1000} min={0.4} max={5} step={0.01} unit=" m" onChange={(x) => setR(i)(x * 1000)} digits={2} />)}
      </aside>
      <aside ref={R} className="panel right">
        <h3>Profile radii</h3>
        {td.r.slice(6).map((v, i) => <Range key={i} label={`r${i + 7}`} value={v / 1000} min={0.4} max={5} step={0.01} unit=" m" onChange={(x) => setR(i + 6)(x * 1000)} digits={2} />)}
        <div className="seg">
          {[['print', 'Printability'], ['thick', 'Thickness'], ['concrete', 'Concrete']].map(([m, l]) => (
            <button key={m} className={td.mode === m ? 'on' : ''} onClick={() => set({ teardrop: { ...td, mode: m } })}>{l}</button>
          ))}
        </div>
        <div className="stat"><b>{Math.round(stats.printable * 100)}%</b> prints freely, under 20°</div>
        <div className="row">
          <button className="pill" onClick={run} disabled={gal.running}>{gal.running ? `Galapagos · gen ${gal.gen}` : 'Run Galapagos'}</button>
          <button className="pill ghost" onClick={() => set({ teardrop: { ...td, r: TEARDROP.r.slice() } })}>As built</button>
        </div>
        <p className="legend"><i className="g" /> under 20° <i className="y" /> 20–30° <i className="r" /> over 30°</p>
      </aside>
    </>
  )
}

export function Sliders() {
  const stop = useUI((s) => s.stop)
  const kind = STOPS[stop].ui?.sliders
  const [L, R] = useInView(stop)
  if (!kind) return null
  if (kind === 'pavilion') return <Pavilion L={L} R={R} />
  if (kind === 'bilesh') return <Bilesh L={L} R={R} />
  return <Teardrop L={L} R={R} />
}
