// The 30 stops from the whiteboard storyboard, in order.
// cam: where the camera rests (p = position, t = what it looks at), in that scene's own coordinates.
// via: how we arrive from the previous stop when the scene changes.
//   'clouds-up'      look up into the clouds, come out above the map
//   'dive'           fly from the map down to the project's pin, through clouds, into the site
//   'hop'            rise out of the site, fast across the south-coast map, dive into the next site
//   'brush'          ink-brush wipe
//   'brush-map-dive' brush to the map, then dive onto the next pin
// len: how many screens of scrolling the stop takes (rest + move).

export const CHAPTERS = [
  { id: 'arrival', label: 'Arrival', icon: 'wave', first: 0 },
  { id: 'adaraya', label: 'Adaraya Villa', icon: 'cabana', first: 5 },
  { id: 'bilesh', label: 'Bilesh Pavilion', icon: 'pavilion', first: 11 },
  { id: 'heat', label: 'Heat & Ventilation', icon: 'sun', first: 14 },
  { id: 'cabana', label: '3DCP Cabana', icon: 'printer', first: 15 },
  { id: 'karina', label: "Karina's Villa", icon: 'house', first: 25 },
  { id: 'research', label: 'Research', icon: 'book', first: 26 },
  { id: 'galle', label: 'Galle Fort', icon: 'fort', first: 28 },
  { id: 'contact', label: 'Contact', icon: 'mail', first: 29 },
]

const S = (o) => ({ len: 1.4, ...o })

export const STOPS = [
  // 1 · Arrival
  S({ n: 1, chapter: 'arrival', scene: 'beach', cam: { p: [0, 3, 14], t: [0, 4, -40] }, ui: { name: true }, sound: 'waves', len: 1.6 }),
  S({ n: 2, chapter: 'arrival', scene: 'beach', cam: { p: [0, 3.2, 10], t: [0, 5, -40] }, ui: { brushDwell: true }, sound: 'waves', len: 0.9 }),
  S({ n: 3, chapter: 'arrival', scene: 'beach', cam: { p: [-2, 2.4, 6], t: [0, 3, -40] }, ui: { about: true, blur: 1 }, sound: 'waves', len: 1.6 }),
  S({ n: 4, chapter: 'arrival', scene: 'map', via: 'clouds-up', cam: { p: [0, 640, 300], t: [0, 0, 10] }, sound: 'wind', len: 1.8,
      title: 'Sri Lanka from above', body: 'Where I studied: the University of Moratuwa and the University of Sri Jayewardenepura. The south coast is where the work is.' }),
  S({ n: 5, chapter: 'arrival', scene: 'map', cam: { p: [-25, 150, 300], t: [-25, 0, 190] }, ui: { pins: true }, sound: 'wind', len: 1.8,
      title: 'The south coast', body: 'Each pin is a project. Keep scrolling to dive into them one by one, or click a pin.' }),

  // 2 · Adaraya Villa
  S({ n: 6, chapter: 'adaraya', scene: 'adaraya', via: 'dive', pin: 'adaraya', cam: { p: [10, 24, 40], t: [2, 2, 0] }, zone: 'Adaraya Villa', sound: 'nature', len: 1.6,
      title: 'Adaraya Villa', body: 'Pavilion and cabanas in Ahangama, designed in Grasshopper and under construction.' }),
  S({ n: 7, chapter: 'adaraya', scene: 'adaraya', cam: { p: [0, 16, 38], t: [2, 2, 0] }, orbit: true, ui: { explore: true }, sound: 'nature', len: 2.4,
      title: 'The whole site', body: 'One slow turn around the villa, the pavilion and the cabanas. Drag to look around.' }),
  S({ n: 8, chapter: 'adaraya', scene: 'adaraya', cam: { p: [0, 4.5, 17], t: [0, 2.6, 0] }, ui: { sliders: 'pavilion' }, sound: 'nature', len: 2,
      title: 'The pavilion', body: 'Change the shape: the roof structure and its thickness follow.' }),
  S({ n: 9, chapter: 'adaraya', scene: 'adaraya', cam: { p: [0, 4.5, 17], t: [0, 2.6, 0] }, ui: { nodes: true, blur: 1 }, sound: 'nature', len: 1.6,
      title: 'Behind it: Grasshopper', body: 'The definition that drives the pavilion.' }),
  S({ n: 10, chapter: 'adaraya', scene: 'adaraya', cam: { p: [18, 5, 30], t: [18, 4.2, 6] }, ui: { focus: 1 }, sound: 'nature', len: 1.4,
      title: 'The teardrop cabana', body: 'On site it is a concrete frame with brick infill. I rebuilt it as a shell.' }),
  S({ n: 11, chapter: 'adaraya', scene: 'adaraya', cam: { p: [22, 5.5, 31], t: [22, 4.2, 6] }, ui: { focus: 1, sliders: 'teardrop', galapagos: true }, sound: 'nature', len: 2.2,
      title: 'The shell, slid out', body: 'Drag the 11 profile points, or let Galapagos search. Green prints freely, yellow needs care, red overhangs.' }),

  // 3 · Bilesh + heat
  S({ n: 12, chapter: 'bilesh', scene: 'bilesh', via: 'hop', pin: 'bilesh', from: 'adaraya', cam: { p: [14, 6, 22], t: [0, 2.5, 0] }, zone: 'Bilesh Pavilion', sound: 'nature', len: 1.6,
      title: 'Bilesh Pavilion', body: 'Pavilion in Grasshopper, cabana in SketchUp.' }),
  S({ n: 13, chapter: 'bilesh', scene: 'bilesh', cam: { p: [0, 4, 19], t: [0, 2.4, 0] }, ui: { sliders: 'bilesh' }, sound: 'nature', len: 2,
      title: 'Shape the roof', body: 'Span, height and the wave of the roof.' }),
  S({ n: 14, chapter: 'bilesh', scene: 'bilesh', cam: { p: [26, 4, 6], t: [16, 1.6, -6] }, ui: { explore: true }, sound: 'nature', len: 1.6,
      title: 'The cabana', body: 'Drag to look around it.' }),
  S({ n: 15, chapter: 'heat', scene: 'heat', via: 'hop', pin: 'heat', from: 'bilesh', cam: { p: [0, 15, 13], t: [0, 0, 0.5] }, zone: 'Heat & Ventilation', ui: { heat: true }, sound: 'wind', len: 2.4,
      title: 'Heat & ventilation', body: 'Galapagos searching the floor plan for shade and air. Scroll back to undo it.' }),

  // 4 · 3DCP cabana
  S({ n: 16, chapter: 'cabana', scene: 'cabana', via: 'hop', pin: 'cabana3dcp', from: 'heat', cam: { p: [10, 6, 22], t: [0, 2, 0] }, zone: '3DCP Cabana', sound: 'nature', len: 1.6,
      title: '3DCP Cabana', body: 'A shelter designed to be printed: Rhino SubD to Grasshopper.' }),
  S({ n: 17, chapter: 'cabana', scene: 'cabana', cam: { p: [2, 2.2, 16], t: [0, 1.8, 0] }, walk: { from: [-8, 1.7, 44] }, sound: 'sea', len: 1.8,
      title: 'Walking in', body: '' }),
  S({ n: 18, chapter: 'cabana', scene: 'cabana', cam: { p: [9, 7, 27], t: [8, 1.6, 0] }, sound: 'sea', len: 1.8,
      title: 'Shell and ring beam', body: 'What is printed, pulled out of what is built.' }),
  S({ n: 19, chapter: 'cabana', scene: 'cabana', cam: { p: [13, 4, 16], t: [10, 2, 2] }, sound: 'sea', len: 1.6,
      title: 'The printer', body: 'A track-mounted robotic arm, walls up to 300 mm.' }),
  S({ n: 20, chapter: 'cabana', scene: 'cabana', cam: { p: [9, 6.5, 19], t: [9, 2, 0] }, sound: 'sea', len: 1.8,
      title: 'Cut into 14', body: 'The printer\u2019s reach and the flat top split the shell into 14 blocks, each turned to print.' }),
  S({ n: 21, chapter: 'cabana', scene: 'cabana', cam: { p: [9, 7.5, 25], t: [9, 1, 9] }, sound: 'print', len: 1.8,
      title: 'Line up, start printing', body: 'Simulated on a KUKA KR210 in KUKA|prc, block by block.' }),
  S({ n: 22, chapter: 'cabana', scene: 'cabana', cam: { p: [9, 8.5, 26], t: [9, 1, 9] }, ui: { counter: true }, sound: 'print', len: 1.8,
      title: 'All 14 printed', body: '' }),
  S({ n: 23, chapter: 'cabana', scene: 'cabana', cam: { p: [9, 6, 18], t: [9, 1.6, 0] }, sound: 'sea', len: 1.8,
      title: 'Assembly, no ring beam', body: 'Without the ring, the blocks spread and fall.' }),
  S({ n: 24, chapter: 'cabana', scene: 'cabana', cam: { p: [11, 5, 16], t: [9, 1.6, 0] }, ui: { ringSwitch: true }, sound: 'sea', len: 1.8,
      title: 'The ring beam holds it', body: 'A 225 \u00d7 400 mm tension ring. Switch it off and see.' }),
  S({ n: 25, chapter: 'cabana', scene: 'cabana', cam: { p: [8, 6, 19], t: [0, 1.6, 0] }, ui: { ringSwitch: true }, sound: 'sea', len: 1.8,
      title: 'Masonry completes it', body: 'Pool, steps, podium and floor, built around the printed shell.' }),

  // 5 · Finale
  S({ n: 26, chapter: 'karina', scene: 'karina', via: 'hop', pin: 'karina', from: 'cabana3dcp', fromSea: true, cam: { p: [-17, 6, -27], t: [0, 3, 0] }, zone: "Karina's Beach Villa", ui: { explore: true }, sound: 'waves', len: 1.8,
      title: "Karina's beach villa", body: 'A recent project, conventional construction. Drag to look around.' }),
  S({ n: 27, chapter: 'research', scene: 'papers', via: 'brush', cam: { p: [-3, 1.9, 5.8], t: [-3, 1.4, 0] }, zone: 'Research', ui: { paper: 'paper' }, sound: 'room', len: 1.8,
      title: 'Published paper', body: '3D concrete printing \u00b7 Frontiers in Built Environment.' }),
  S({ n: 28, chapter: 'research', scene: 'papers', cam: { p: [3, 1.9, 5.8], t: [3, 1.4, 0] }, ui: { paper: 'dissertation' }, sound: 'room', len: 1.8,
      title: 'Dissertation', body: 'Life cycle analysis: embodied vs operational energy.' }),
  S({ n: 29, chapter: 'galle', scene: 'galle', via: 'brush-map-dive', pin: 'galle', cam: { p: [8, 3, 11], t: [0, 1.3, 0] }, zone: 'Galle Fort', ui: { explore: true }, sound: 'city', len: 1.8,
      title: 'Food cart, Galle Fort', body: 'For the Galle Heritage Foundation. Drag to look around.' }),
  S({ n: 30, chapter: 'contact', scene: 'contact', via: 'brush', cam: { p: [0, 3, 16], t: [0, 3, 0] }, ui: { contact: true }, sound: 'waves', len: 1.6 }),
]

export const SITE_SCENES = ['adaraya', 'bilesh', 'heat', 'cabana', 'karina', 'galle']

// Scroll layout: where each stop starts, in screens, and how long its move to the next one is.
export const LAYOUT = (() => {
  let at = 0
  const out = STOPS.map((s, i) => {
    const next = STOPS[i + 1]
    const moveLen = !next ? 0 : next.via === 'hop' || next.via === 'brush-map-dive' ? 1.2 : next.via ? 0.9 : 0.7
    const o = { start: at, len: s.len + moveLen, rest: s.len, moveLen }
    at += o.len
    return o
  })
  return { stops: out, total: at }
})()
