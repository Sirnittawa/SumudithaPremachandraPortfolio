import { useEffect, useRef } from 'react'
import { J, useUI } from '../store'
import { STOPS } from '../stops'
import { fitnessAt, HEAT_GENS } from '../scenes/Heat'

// Generation count and fitness curve for the heat study, driven by scroll (scroll back undoes it).
const CURVE = Array.from({ length: HEAT_GENS + 1 }, (_, g) => fitnessAt(g))
const lo = Math.min(...CURVE), hi = Math.max(...CURVE)

export function HeatPanel() {
  const stop = useUI((s) => s.stop)
  const box = useRef(), path = useRef(), gen = useRef(), fit = useRef()
  useEffect(() => {
    let raf
    const tick = () => {
      if (box.current) {
        box.current.classList.toggle('in', J.dwell > 0.03 && J.move < 0.3)
        const g = Math.round(J.dwell * HEAT_GENS)
        const pts = CURVE.slice(0, g + 1).map((v, i) => `${(i / HEAT_GENS) * 240},${90 - ((v - lo) / (hi - lo || 1)) * 80}`).join(' ')
        path.current.setAttribute('points', pts)
        gen.current.textContent = g
        fit.current.textContent = `${Math.round(CURVE[g] * 100)}%`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [stop])
  if (!STOPS[stop].ui?.heat) return null
  return (
    <aside className="panel right heat" ref={box}>
      <h3>Galapagos</h3>
      <div className="stat"><b ref={gen}>0</b> generation</div>
      <div className="stat"><b ref={fit}>0%</b> of the plan shaded and ventilated</div>
      <svg viewBox="0 0 240 95" aria-hidden="true"><polyline ref={path} fill="none" stroke="#B5452B" strokeWidth="2.5" /></svg>
      <p className="legend"><i className="g" /> cool <i className="y" /> warm <i className="r" /> hot</p>
    </aside>
  )
}
