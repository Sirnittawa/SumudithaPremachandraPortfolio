import { useUI } from '../store'
import { CHAPTERS, STOPS } from '../stops'
import { jumpTo } from '../nav'
import { setSound } from '../lib/sound'

const ICON = {
  wave: <path d="M2 14c3-3 5-3 8 0s5 3 8 0 5-3 8 0M2 20c3-3 5-3 8 0s5 3 8 0 5-3 8 0M14 4v6" />,
  cabana: <path d="M14 3c6 6 8 12 7 20H7C6 15 8 9 14 3zM11 23v-5a3 3 0 0 1 6 0v5" />,
  pavilion: <path d="M3 12c4-5 8-5 11-2s7 3 11-2M5 12v11M23 10v13M14 11v12" />,
  sun: <path d="M14 9a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM14 2v3M14 23v3M2 14h3M23 14h3M5.5 5.5l2 2M20.5 20.5l2 2M5.5 22.5l2-2M20.5 7.5l2-2" />,
  printer: <path d="M4 24h20M7 24V13l5-5 6 2M18 10l3 6M21 16v3M9 24c0-6 3-9 6-9s6 3 6 9" />,
  house: <path d="M3 24V12h14v12M17 16h8v8M3 12h16M7 16h6M3 24h22" />,
  book: <path d="M4 5h8a2 2 0 0 1 2 2v17a2 2 0 0 0-2-2H4zM24 5h-8a2 2 0 0 0-2 2v17a2 2 0 0 1 2-2h8z" />,
  fort: <path d="M3 24V10h3v3h3v-3h3v3h4v-3h3v3h3v-3h3v14zM12 24v-5a2 2 0 0 1 4 0v5" />,
  mail: <path d="M3 7h22v15H3zM3 7l11 8 11-8" />,
}

// Top-right controls: menu and sound, as on the reference site.
export function Hud() {
  const { started, sound, menu, stop, set } = useUI()
  if (!started) return null
  const chapter = STOPS[stop]?.chapter
  const toggleSound = () => { set({ sound: !sound }); setSound(!sound) }
  return (
    <>
      <div className="hud">
        <button className="hud-btn" onClick={() => set({ menu: !menu })} aria-expanded={menu} aria-label="Menu">
          <svg viewBox="0 0 24 24" aria-hidden="true">{menu ? <path d="M15 5l-7 7 7 7" /> : <path d="M4 7h16M4 12h16M4 17h16" />}</svg>
          <span>{menu ? 'close' : 'menu'}</span>
        </button>
        <button className={`hud-btn sound ${sound ? 'on' : ''}`} onClick={toggleSound} aria-pressed={sound} aria-label="Sound">
          <span className="bars" aria-hidden="true"><i /><i /><i /><i /></span>
          <span>sound</span>
        </button>
      </div>
      {menu && (
        <nav className="menu" onClick={() => set({ menu: false })}>
          <ul onClick={(e) => e.stopPropagation()}>
            {CHAPTERS.map((c) => (
              <li key={c.id}>
                <button className={chapter === c.id ? 'here' : ''} onClick={() => { jumpTo(c.first); set({ menu: false }) }}>
                  <svg viewBox="0 0 28 28" aria-hidden="true">{ICON[c.icon]}</svg>
                  <span>{c.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  )
}
