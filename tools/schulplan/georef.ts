// Fits the georeference of the map (GEO_FIT in lib/school-map/geo.ts) to the OpenStreetMap outlines of the school.
//
//   npx jiti tools/schulplan/georef.ts <overpass.json>
//
// The JSON is the answer of this Overpass query (e.g. on https://overpass-turbo.eu, “Export → raw data”):
//   [out:json];(way["building"](52.7480,13.4620,52.7535,13.4715);way(997035067););out geom tags;
// Way 997035067 is the school grounds “Gymnasium Wandlitz”; the fit uses the buildings on them or within 40 m.
// Method: all outlines of the map (buildings and floor plans) and of OSM sampled along their edges, then ICP for a
// similarity transform (scale, rotation, shift; the map's y axis points down), keeping the closest 80 % of the pairs.
// Prints the new constants, the residuals per outline and how far the constants in geo.ts are off.

import { readFileSync } from "node:fs"
import { buildingFootprints } from "../../lib/school-map/data"
import { GEO_FIT, latLonToMercator, mapToMercator } from "../../lib/school-map/geo"
import { planFootprints } from "../../lib/school-map/plan/index"
import type { Vec } from "../../lib/school-map/plan/types"
import { parsePath } from "../../lib/school-map/svg-path"

interface OsmWay {
  type: string
  id: number
  tags?: Record<string, string>
  geometry?: { lat: number; lon: number }[]
}

const SCHOOL_GROUNDS = 997035067
const file = process.argv[2]
if (!file) {
  console.error("Aufruf: npx jiti tools/schulplan/georef.ts <overpass.json>")
  process.exit(2)
}
const elements: OsmWay[] = JSON.parse(readFileSync(file, "utf8")).elements
const ring = (w: OsmWay): Vec[] => (w.geometry ?? []).map((p) => latLonToMercator([p.lat, p.lon]))
const grounds = elements.find((e) => e.id === SCHOOL_GROUNDS)
if (!grounds) throw new Error(`Weg ${SCHOOL_GROUNDS} (Schulgelände) fehlt in ${file}`)
const groundsRing = ring(grounds)

const inside = ([x, y]: Vec, poly: Vec[]) => {
  let res = false
  for (let i = 0, k = poly.length - 1; i < poly.length; k = i++) {
    const [xi, yi] = poly[i]
    const [xk, yk] = poly[k]
    if (yi > y !== yk > y && x < xi + ((y - yi) * (xk - xi)) / (yk - yi)) res = !res
  }
  return res
}
const centre = (r: Vec[]): Vec => [r.reduce((s, p) => s + p[0], 0) / r.length, r.reduce((s, p) => s + p[1], 0) / r.length]
const near = (p: Vec, r: Vec[], d: number) => r.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < d)

const lat0 = grounds.geometry!.reduce((s, p) => s + p.lat, 0) / grounds.geometry!.length
const k = 1 / Math.cos((lat0 * Math.PI) / 180) // Mercator metres per metre
const osm = elements
  .filter((e) => e.tags?.building && e.geometry)
  .map((e) => ({ id: e.id, tags: e.tags!, ring: ring(e) }))
  .filter((b) => inside(centre(b.ring), groundsRing) || near(centre(b.ring), groundsRing, 40 * k))
console.log(`OSM-Gebäude: ${osm.length} (${osm.map((b) => b.id).join(", ")})`)

function sample(r: Vec[], step: number): Vec[] {
  const out: Vec[] = []
  r.forEach((a, i) => {
    const b = r[(i + 1) % r.length]
    const n = Math.max(1, Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1]) / step))
    for (let j = 0; j < n; j++) out.push([a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n])
  })
  return out
}

const ours = [...buildingFootprints, ...planFootprints].flatMap((d) => parsePath(d))
const tgt = osm.flatMap((b) => sample(b.ring, 0.5 * k))
// map points with y up
const src = ours.flatMap((r) => sample(r, 0.4)).map(([x, y]): Vec => [x, -y])

function nearest(p: Vec) {
  let best = Infinity
  let bi = 0
  for (let i = 0; i < tgt.length; i++) {
    const dx = tgt[i][0] - p[0]
    const dy = tgt[i][1] - p[1]
    const d = dx * dx + dy * dy
    if (d < best) {
      best = d
      bi = i
    }
  }
  return { d: Math.sqrt(best), i: bi }
}

let s = 1.31 * k
let th = 0
const cs = centre(src)
const ct = centre(tgt)
let t: Vec = [ct[0] - s * cs[0], ct[1] - s * cs[1]]
const apply = ([x, y]: Vec): Vec => [s * (x * Math.cos(th) - y * Math.sin(th)) + t[0], s * (x * Math.sin(th) + y * Math.cos(th)) + t[1]]

for (let it = 0; it < 60; it++) {
  const pairs = src.map((p) => {
    const q = apply(p)
    const n = nearest(q)
    return { p, q: tgt[n.i], d: n.d }
  })
  const thr = Math.max(2 * k, 25 * k * 0.85 ** it)
  let use = pairs.filter((x) => x.d < thr)
  if (use.length > 50) {
    const cut = [...use].sort((a, b) => a.d - b.d)[Math.floor(use.length * 0.8)].d
    use = use.filter((x) => x.d <= cut)
  }
  // Umeyama: similarity transform without reflection
  const ma = centre(use.map((x) => x.p))
  const mb = centre(use.map((x) => x.q))
  let sxx = 0
  let sxy = 0
  let syx = 0
  let syy = 0
  let va = 0
  for (const { p, q } of use) {
    const ax = p[0] - ma[0]
    const ay = p[1] - ma[1]
    const bx = q[0] - mb[0]
    const by = q[1] - mb[1]
    sxx += ax * bx
    sxy += ax * by
    syx += ay * bx
    syy += ay * by
    va += ax * ax + ay * ay
  }
  th = Math.atan2(sxy - syx, sxx + syy)
  s = (Math.cos(th) * (sxx + syy) + Math.sin(th) * (sxy - syx)) / va
  t = [mb[0] - s * (ma[0] * Math.cos(th) - ma[1] * Math.sin(th)), mb[1] - s * (ma[0] * Math.sin(th) + ma[1] * Math.cos(th))]
}

const quantile = (xs: number[], q: number) => [...xs].sort((a, b) => a - b)[Math.floor((xs.length - 1) * q)]
const dist = src.map((p) => nearest(apply(p)).d / k)
console.log(`Maßstab ${(s / k).toFixed(4)} m je Einheit, Drehung ${((th * 180) / Math.PI).toFixed(3)}°`)
console.log(`Abstand (m): Median ${quantile(dist, 0.5).toFixed(2)}, 80 % ${quantile(dist, 0.8).toFixed(2)}, 95 % ${quantile(dist, 0.95).toFixed(2)}`)
// the map's y axis points down: X = x0 + s(x cos r + y sin r), Y = y0 + s(x sin r − y cos r) with r = th
console.log(`GEO_FIT = { scale: ${s.toFixed(10)}, rotation: ${th.toFixed(10)}, x0: ${t[0].toFixed(4)}, y0: ${t[1].toFixed(4)} }`)
ours.forEach((r, i) => {
  const d = sample(r, 0.4).map(([x, y]) => nearest(apply([x, -y])).d / k)
  const c = centre(r)
  console.log(`  Umriss ${String(i).padStart(2)} bei (${c[0].toFixed(1)}, ${c[1].toFixed(1)}): Median ${quantile(d, 0.5).toFixed(2)} m, max. ${Math.max(...d).toFixed(2)} m`)
})
const probe: Vec[] = [[0, 0], [80, 45], [160, 90]]
const off = Math.max(...probe.map((p) => {
  const a = mapToMercator(p)
  const b = apply([p[0], -p[1]])
  return Math.hypot(a[0] - b[0], a[1] - b[1]) / k
}))
console.log(`GEO_FIT in geo.ts weicht davon bis ${off.toFixed(2)} m ab (Stand: scale ${GEO_FIT.scale}).`)
