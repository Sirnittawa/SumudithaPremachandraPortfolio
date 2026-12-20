import { J } from './store'
import { stopStart } from './journey'

// Jump straight to a stop (menu, map pins). The camera cuts there behind a brush flash
// instead of flying through every stop in between.
export function jumpTo(i) {
  const y = (stopStart(i) + 0.02) * window.innerHeight
  J.flash = 1
  window.scrollTo({ top: y, behavior: 'instant' })
  J.target = y / window.innerHeight
  J.pos = J.target
}
