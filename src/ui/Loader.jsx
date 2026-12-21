import { useEffect, useState } from 'react'
import { useProgress } from '@react-three/drei'
import { useUI, J } from '../store'
import { startSound, setSound } from '../lib/sound'
import { loadRealMap } from '../lib/realmap'

// Loader with a counting percentage, then a START gate, as in the reference site.
export function Loader() {
  const started = useUI((s) => s.started)
  const set = useUI((s) => s.set)
  const { progress, active } = useProgress()
  const [count, setCount] = useState(0)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    let raf, t0 = performance.now()
    const tick = () => {
      const time = Math.min(1, (performance.now() - t0) / 2600)
      const real = active ? progress / 100 : 1
      setCount((c) => Math.max(c, Math.round(100 * Math.min(time, real))))
      if (time < 1 || active) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [active, progress])

  const ready = count >= 100
  const start = () => {
    startSound(); setSound(useUI.getState().sound)
    loadRealMap().catch(() => {})
    J.flash = 1.15
    set({ started: true })
    setTimeout(() => setGone(true), 900)
  }
  if (gone) return null
  return (
    <div className={`loader ${started ? 'out' : ''}`}>
      <div className="loader-mid">
        {!ready ? (
          <div className="count" aria-live="polite">{String(count).padStart(3, '0')}</div>
        ) : (
          <div className="gate">
            <svg className="landmarks" viewBox="0 0 240 70" aria-hidden="true">
              <path d="M18 70V40c0-6 4-10 10-14 6 4 10 8 10 14v30" />
              <path d="M28 26V14M24 18h8" />
              <path d="M70 70c-2-22 4-40 14-56 10 16 16 34 14 56z" />
              <path d="M120 70V54h-18c0-14 12-24 28-26 16 2 28 12 28 26h-18v16" />
              <path d="M130 28V12M126 16h8" />
              <path d="M186 70c4-18 2-34-6-46M180 24c-10-2-16 2-20 8M180 24c8-6 16-6 22 0M180 24c-2-8 2-14 8-16" />
              <path d="M222 70V48l-6-6h12l-6 6" />
            </svg>
            <button className="start" onClick={start}>START</button>
            <p className="advice">For the best experience<br />turn your sound on / use a computer</p>
          </div>
        )}
      </div>
    </div>
  )
}
