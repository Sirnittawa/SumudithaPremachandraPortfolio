import * as THREE from 'three'
import { ll } from './geo'

// Real Sri Lanka: Sentinel-2 cloudless satellite imagery (EOX, 2016 edition, CC BY 4.0) draped on
// real terrain (AWS Terrain Tiles, Terrarium encoding). The visitor's browser loads the tiles while
// the page runs. If they can't load (offline, blocked, preview pages), the stylised island stays.
export const IMAGERY = (z, x, y) => `https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2016_3857/default/g/${z}/${y}/${x}.jpg`
export const TERRAIN = (z, x, y) => `https://elevation-tiles-prod.s3.amazonaws.com/terrarium/${z}/${x}/${y}.png`
export const CREDIT = 'Imagery: Sentinel-2 cloudless 2016 by EOX IT Services GmbH (contains modified Copernicus Sentinel data 2016) · Terrain: AWS Terrain Tiles'

const ISLAND = { w: 79.45, e: 82.05, s: 5.75, n: 9.95 }
const SOUTH = { w: 79.95, e: 81.05, s: 5.85, n: 6.35 }
const EXAG = 4                          // height exaggeration, so the hills read from the air
const M_PER_UNIT = 111000 / 100         // scene: 100 units per degree

const lon2x = (lon, z) => ((lon + 180) / 360) * 2 ** z
const lat2y = (lat, z) => { const r = (lat * Math.PI) / 180; return ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** z }

const img = (url) => new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = () => rej(new Error(url)); i.src = url })

async function mosaic(url, z, b) {
  const x0 = Math.floor(lon2x(b.w, z)), x1 = Math.floor(lon2x(b.e, z)), y0 = Math.floor(lat2y(b.n, z)), y1 = Math.floor(lat2y(b.s, z))
  const nx = x1 - x0 + 1, ny = y1 - y0 + 1
  const cv = document.createElement('canvas'); cv.width = nx * 256; cv.height = ny * 256
  const g = cv.getContext('2d', { willReadFrequently: true })
  const jobs = []
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) jobs.push(img(url(z, x, y)).then((im) => g.drawImage(im, (x - x0) * 256, (y - y0) * 256)))
  await Promise.all(jobs)
  return { cv, g, z, x0, y0, nx, ny }
}

const uvOf = (m, lon, lat) => [(lon2x(lon, m.z) - m.x0) / m.nx, 1 - (lat2y(lat, m.z) - m.y0) / m.ny]

function heightSampler(m) {
  const d = m.g.getImageData(0, 0, m.cv.width, m.cv.height).data, W = m.cv.width, H = m.cv.height
  const at = (px, py) => { const i = (Math.min(H - 1, Math.max(0, py)) * W + Math.min(W - 1, Math.max(0, px))) * 4; return d[i] * 256 + d[i + 1] + d[i + 2] / 256 - 32768 }
  return (lon, lat) => {
    const fx = (lon2x(lon, m.z) - m.x0) * 256, fy = (lat2y(lat, m.z) - m.y0) * 256
    const x = Math.floor(fx), y = Math.floor(fy), tx = fx - x, ty = fy - y
    return (at(x, y) * (1 - tx) + at(x + 1, y) * tx) * (1 - ty) + (at(x, y + 1) * (1 - tx) + at(x + 1, y + 1) * tx) * ty
  }
}

export const sceneHeight = (h) => (h <= 0 ? -0.15 : (h / M_PER_UNIT) * EXAG + 0.05)

function terrainGeometry(b, nLon, nLat, height, tex) {
  const pos = [], uv = [], idx = []
  for (let j = 0; j <= nLat; j++) for (let i = 0; i <= nLon; i++) {
    const lon = b.w + ((b.e - b.w) * i) / nLon, lat = b.n - ((b.n - b.s) * j) / nLat
    const [x, , z] = ll(lon, lat)
    pos.push(x, sceneHeight(height(lon, lat)), z)
    uv.push(...uvOf(tex, lon, lat))
  }
  for (let j = 0; j < nLat; j++) for (let i = 0; i < nLon; i++) {
    const a = j * (nLon + 1) + i, c = a + nLon + 1
    idx.push(a, c, a + 1, a + 1, c, c + 1)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

const texture = (m) => { const t = new THREE.CanvasTexture(m.cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }

let job
export function loadRealMap() {
  job ||= (async () => {
    const [terrain, island, south] = await Promise.all([
      mosaic(TERRAIN, 8, ISLAND),
      mosaic(IMAGERY, 9, ISLAND),
      mosaic(IMAGERY, 11, SOUTH),
    ])
    const height = heightSampler(terrain)
    return {
      height,
      island: { geometry: terrainGeometry(ISLAND, 260, 420, height, island), map: texture(island) },
      south: { geometry: terrainGeometry(SOUTH, 360, 200, height, south), map: texture(south) },
    }
  })()
  return job
}
