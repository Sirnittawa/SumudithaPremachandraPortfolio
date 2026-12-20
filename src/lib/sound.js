// Ambient sound, generated in the browser (no audio files to download).
// Zones fade into each other: waves, wind, nature (birds), sea, print (machine hum), room, city.
let ctx, master, layers = {}, birdTimer, zone = null, enabled = true

function noiseBuffer(c) {
  const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
  const d = b.getChannelData(0)
  let last = 0
  for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5 } // brown-ish noise
  return b
}

function noiseLayer(type, freq, q, lfoRate, lfoDepth) {
  const src = ctx.createBufferSource(); src.buffer = layers._noise; src.loop = true
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q
  const g = ctx.createGain(); g.gain.value = 0
  const out = ctx.createGain(); out.gain.value = 1
  src.connect(f).connect(out).connect(g).connect(master)
  if (lfoRate) {
    const lfo = ctx.createOscillator(); lfo.frequency.value = lfoRate
    const lg = ctx.createGain(); lg.gain.value = lfoDepth
    lfo.connect(lg).connect(out.gain); lfo.start()
  }
  src.start()
  return g
}

function hum() {
  const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 55
  const o2 = ctx.createOscillator(); o2.type = 'square'; o2.frequency.value = 110.5
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260
  const g = ctx.createGain(); g.gain.value = 0
  const mix = ctx.createGain(); mix.gain.value = 0.5
  o.connect(f); o2.connect(mix).connect(f); f.connect(g).connect(master); o.start(); o2.start()
  return g
}

function chirp() {
  if (!ctx || !enabled) return
  const want = zone === 'nature' ? 1 : zone === 'city' ? 0.3 : 0
  if (Math.random() < want) {
    const t = ctx.currentTime, n = 2 + Math.floor(Math.random() * 3), base = 2600 + Math.random() * 1600
    for (let k = 0; k < n; k++) {
      const o = ctx.createOscillator(), g = ctx.createGain(), s = t + k * 0.11
      o.type = 'sine'; o.frequency.setValueAtTime(base, s); o.frequency.exponentialRampToValueAtTime(base * 1.4, s + 0.07)
      g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(0.035, s + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.09)
      o.connect(g).connect(master); o.start(s); o.stop(s + 0.1)
    }
  }
  birdTimer = setTimeout(chirp, 700 + Math.random() * 2600)
}

const MIX = {
  waves: { waves: 0.55, wind: 0.08 },
  wind: { wind: 0.4 },
  nature: { leaves: 0.15, waves: 0.08 },
  sea: { waves: 0.6, leaves: 0.08 },
  print: { hum: 0.12, waves: 0.25 },
  room: { room: 0.06 },
  city: { city: 0.2, waves: 0.1 },
}

export function startSound() {
  if (ctx) return
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return
  ctx = new AC()
  master = ctx.createGain(); master.gain.value = enabled ? 0.9 : 0; master.connect(ctx.destination)
  layers._noise = noiseBuffer(ctx)
  layers.waves = noiseLayer('lowpass', 420, 0.7, 0.11, 0.6)
  layers.wind = noiseLayer('bandpass', 700, 0.6, 0.07, 0.5)
  layers.leaves = noiseLayer('highpass', 2500, 0.5, 0.3, 0.4)
  layers.room = noiseLayer('lowpass', 200, 0.5, 0, 0)
  layers.city = noiseLayer('lowpass', 320, 0.4, 0.05, 0.3)
  layers.hum = hum()
  chirp()
  if (zone) setZone(zone, true)
}

export function setZone(z, force) {
  if (z === zone && !force) return
  zone = z
  if (!ctx) return
  const m = MIX[z] || {}
  for (const k of ['waves', 'wind', 'leaves', 'room', 'city', 'hum']) layers[k].gain.setTargetAtTime(m[k] || 0, ctx.currentTime, 0.8)
}

export function setSound(on) {
  enabled = on
  if (ctx) { master.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.2); if (on && ctx.state === 'suspended') ctx.resume() }
}

export function pageFlip() {
  if (!ctx || !enabled) return
  const src = ctx.createBufferSource(); src.buffer = layers._noise
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800
  const g = ctx.createGain(), t = ctx.currentTime
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18)
  src.connect(f).connect(g).connect(master); src.start(t, Math.random()); src.stop(t + 0.2)
}
