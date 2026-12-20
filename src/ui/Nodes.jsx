import { useEffect, useRef } from 'react'
import { J, useUI } from '../store'
import { STOPS } from '../stops'

// A view-only picture of the Grasshopper definition behind the pavilion.
const N = [
  { id: 'span', x: 40, y: 60, t: 'Number Slider', s: 'Span' },
  { id: 'height', x: 40, y: 130, t: 'Number Slider', s: 'Height' },
  { id: 'curve', x: 40, y: 200, t: 'Number Slider', s: 'Curvature' },
  { id: 'thick', x: 40, y: 290, t: 'Number Slider', s: 'Thickness' },
  { id: 'ribs', x: 40, y: 360, t: 'Number Slider', s: 'Ribs' },
  { id: 'arc', x: 270, y: 110, t: 'Interpolate', s: 'Arch curve' },
  { id: 'loft', x: 470, y: 130, t: 'Extrude', s: 'Vault surface' },
  { id: 'off', x: 470, y: 250, t: 'Offset Surface', s: 'Shell' },
  { id: 'div', x: 270, y: 330, t: 'Divide Length', s: 'Rib spacing' },
  { id: 'pipe', x: 470, y: 350, t: 'Pipe', s: 'Ribs' },
  { id: 'kar', x: 680, y: 200, t: 'Karamba3D', s: 'Shell analysis' },
  { id: 'out', x: 680, y: 320, t: 'Preview', s: 'Pavilion' },
]
const E = [['span', 'arc'], ['height', 'arc'], ['curve', 'arc'], ['arc', 'loft'], ['loft', 'off'], ['thick', 'off'], ['ribs', 'div'], ['arc', 'div'], ['div', 'pipe'], ['off', 'kar'], ['off', 'out'], ['pipe', 'out']]
const W = 150, H = 46
const at = (id) => N.find((n) => n.id === id)

export function Nodes() {
  const stop = useUI((s) => s.stop)
  const ref = useRef()
  useEffect(() => {
    let raf
    const tick = () => { ref.current?.classList.toggle('in', J.dwell > 0.12 && J.move < 0.3); raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [stop])
  if (!STOPS[stop].ui?.nodes) return null
  return (
    <div className="nodes" ref={ref}>
      <svg viewBox="0 0 860 430" role="img" aria-label="Grasshopper definition of the pavilion">
        {E.map(([a, b], i) => { const A = at(a), B = at(b), x1 = A.x + W, y1 = A.y + H / 2, x2 = B.x, y2 = B.y + H / 2, m = (x1 + x2) / 2
          return <path key={i} className="wire" d={`M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`} style={{ animationDelay: `${i * 0.12}s` }} /> })}
        {N.map((n, i) => (
          <g key={n.id} className="node" style={{ animationDelay: `${i * 0.05}s` }}>
            <rect x={n.x} y={n.y} width={W} height={H} rx="6" />
            <text x={n.x + 12} y={n.y + 19} className="t">{n.t}</text>
            <text x={n.x + 12} y={n.y + 36} className="s">{n.s}</text>
          </g>
        ))}
      </svg>
    </div>
  )
}
