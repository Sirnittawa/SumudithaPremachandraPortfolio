# Sumuditha Premachandra · scroll-journey portfolio

A one-page 3D site: a loading screen and START gate, then one scroll from your name on a dusk beach, up over Sri Lanka, and down through the clouds into each project. The 30 stops follow the whiteboard storyboard. `docs/REFERENCE.md` lists what is borrowed from sebastien-lempens.com.

This is a **first draft**. Every model is a stand-in built in code until your GLB files arrive.

## Run it on your computer

```bash
npm install
npm run dev
```

Open the address it prints (usually http://localhost:5173).

## Where to change things

| What | File |
| --- | --- |
| Your name, about sentence, photo, email, LinkedIn, PDF link | `src/content.js` |
| Map places (lon/lat); `placeholder: true` marks spots still to choose | `src/content.js` |
| The 30 stops: camera positions, text, sounds, how each is entered | `src/stops.js` |
| Each place's 3D scene | `src/scenes/` |
| Slider panels, Grasshopper node view, heat panel | `src/ui/` |
| Colours and type | `src/scenes/common.jsx` (palette `C`) and `src/styles.css` |

Text in `[BRACKETS]` is a placeholder waiting for real content.

## Swapping in your real models

Put GLB files in `public/models/` (metres, base on 0,0,0, compressed with
`npx @gltf-transform/cli optimize in.glb public/models/out.glb --compress draco`), then load them in the matching
scene with drei's `useGLTF(import.meta.env.BASE_URL + 'models/out.glb')`.
For the 3DCP cabana, name the blocks `Block_01` to `Block_14` and the ring `RingBeam` so the print and assembly
sequence can drive them.

## Publishing (for whoever deploys)

1. Merge this branch into `main`.
2. On GitHub: Settings › Pages › Build and deployment › Source: **GitHub Actions**.
3. Every push to `main` then builds and publishes to https://sirnittawa.github.io/SumudithaPremachandraPortfolio/ via `.github/workflows/deploy.yml`.

The old interactive teardrop page stays available at `/teardrop/`.
