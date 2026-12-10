// Builds the walking network public/data/wandlitz-wege.json from an OpenStreetMap extract of the municipality of
// Wandlitz (OSM relation 1335915): streets, footpaths, tracks and steps, for routes between the school and places in
// Wandlitz (lib/school-map/nav/streets.ts).
//
//   npx jiti tools/schulplan/wege.ts <overpass.json>
//
// The JSON is the answer of this Overpass query (e.g. https://overpass-api.de/api/interpreter):
//   [out:json][timeout:300];area(id:3601335915)->.w;way["highway"~"^(trunk|trunk_link|primary|primary_link|
//   secondary|secondary_link|tertiary|tertiary_link|unclassified|residential|living_street|service|pedestrian|
//   footway|path|track|steps|cycleway|road|bridleway|platform|corridor)$"](area.w);out body qt;>;out skel qt;
//
// Left out: ways closed to walkers (access=private/no without foot=yes, foot=no). Shape points between junctions are
// thinned to 1 m (Douglas–Peucker). Footways and cycleways without a name that run beside a named street (sidewalks,
// mostly) take its name, so a route reads "Prenzlauer Chaussee" instead of "Fußweg". Licence: © OpenStreetMap contributors, ODbL 1.0.
// Format (compact, read by lib/school-map/nav/streets.ts):
//   origin  [lat, lon]; nodes: flat [dlat, dlon, …] in 1e-6 degrees, each relative to the node before (the first to
//           the origin); names: street names
//   ways    [name index or −1, kind, first node, step, step, …] – node indices, each step relative to the one before
//   kind    0 road, 1 footpath (footway, path, cycleway, pedestrian, platform), 2 track, 3 steps

import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"

interface Element {
  type: "node" | "way"
  id: number
  lat?: number
  lon?: number
  nodes?: number[]
  tags?: Record<string, string>
}

const file = process.argv[2]
if (!file) {
  console.error("Aufruf: npx jiti tools/schulplan/wege.ts <overpass.json>")
  process.exit(2)
}
const raw = JSON.parse(readFileSync(file, "utf8")) as { osm3s?: { timestamp_osm_base?: string }; elements: Element[] }
const stand = (raw.osm3s?.timestamp_osm_base ?? new Date().toISOString()).slice(0, 10)

const coords = new Map<number, [number, number]>()
for (const e of raw.elements) if (e.type === "node") coords.set(e.id, [e.lat!, e.lon!])

const FOOT_OK = new Set(["yes", "designated", "permissive"])
const kindOf = (t: Record<string, string>) => {
  const h = t.highway
  if (h === "steps") return 3
  if (h === "track" || h === "bridleway") return 2
  if (["footway", "path", "cycleway", "pedestrian", "platform", "corridor"].includes(h)) return 1
  return 0
}
const ways = raw.elements.filter((e): e is Element & { nodes: number[]; tags: Record<string, string> } => {
  if (e.type !== "way" || !e.nodes || !e.tags) return false
  const t = e.tags
  if (t.foot === "no" || t.access === "no" && !FOOT_OK.has(t.foot ?? "")) return false
  if (t.access === "private" && !FOOT_OK.has(t.foot ?? "")) return false
  if (t.area === "yes") return false
  return e.nodes.every((n) => coords.has(n))
})

// junctions: ends of ways and nodes shared by ways
const use = new Map<number, number>()
for (const w of ways) for (const n of new Set(w.nodes)) use.set(n, (use.get(n) ?? 0) + 1)
const isJunction = (w: { nodes: number[] }, i: number) => i === 0 || i === w.nodes.length - 1 || (use.get(w.nodes[i]) ?? 0) > 1

const M_LAT = 111_200
const M_LON = 111_200 * Math.cos((52.75 * Math.PI) / 180)
const offset = (p: [number, number], a: [number, number], b: [number, number]) => {
  const [px, py] = [(p[1] - a[1]) * M_LON, (p[0] - a[0]) * M_LAT]
  const [bx, by] = [(b[1] - a[1]) * M_LON, (b[0] - a[0]) * M_LAT]
  const len = Math.hypot(bx, by)
  if (len < 1e-9) return Math.hypot(px, py)
  const t = Math.max(0, Math.min(1, (px * bx + py * by) / (len * len)))
  return Math.hypot(px - t * bx, py - t * by)
}
// Douglas–Peucker over the node ids of one stretch (both ends kept)
const thin = (ids: number[], tolerance = 1): number[] => {
  if (ids.length <= 2) return ids
  const a = coords.get(ids[0])!
  const b = coords.get(ids[ids.length - 1])!
  let worst = 0
  let at = 0
  for (let i = 1; i < ids.length - 1; i++) {
    const d = offset(coords.get(ids[i])!, a, b)
    if (d > worst) {
      worst = d
      at = i
    }
  }
  if (worst <= tolerance) return [ids[0], ids[ids.length - 1]]
  return [...thin(ids.slice(0, at + 1), tolerance).slice(0, -1), ...thin(ids.slice(at), tolerance)]
}

// sidewalks: an unnamed footpath whose length lies mostly within 15 m of one named street, running alongside it
const xy = (n: number): [number, number] => {
  const [lat, lon] = coords.get(n)!
  return [lon * M_LON, lat * M_LAT]
}
const BUCKET = 50
const roadSegs = new Map<string, { a: [number, number]; b: [number, number]; name: string }[]>()
for (const w of ways) {
  if (kindOf(w.tags) !== 0 || !w.tags.name) continue
  for (let i = 1; i < w.nodes.length; i++) {
    const a = xy(w.nodes[i - 1])
    const b = xy(w.nodes[i])
    for (let x = Math.floor(Math.min(a[0], b[0]) / BUCKET); x <= Math.floor(Math.max(a[0], b[0]) / BUCKET); x++)
      for (let y = Math.floor(Math.min(a[1], b[1]) / BUCKET); y <= Math.floor(Math.max(a[1], b[1]) / BUCKET); y++) {
        const key = `${x}/${y}`
        const list = roadSegs.get(key) ?? []
        list.push({ a, b, name: w.tags.name })
        roadSegs.set(key, list)
      }
  }
}
const beside = (p: [number, number], dir: [number, number]) => {
  let best: { name: string; d: number } | null = null
  const bx = Math.floor(p[0] / BUCKET)
  const by = Math.floor(p[1] / BUCKET)
  for (let x = bx - 1; x <= bx + 1; x++)
    for (let y = by - 1; y <= by + 1; y++)
      for (const s of roadSegs.get(`${x}/${y}`) ?? []) {
        const dx = s.b[0] - s.a[0]
        const dy = s.b[1] - s.a[1]
        const len = Math.hypot(dx, dy)
        if (len < 1) continue
        // parallel within 30°
        if (Math.abs(dx * dir[1] - dy * dir[0]) / len > Math.sin(Math.PI / 6)) continue
        const t = Math.max(0, Math.min(1, ((p[0] - s.a[0]) * dx + (p[1] - s.a[1]) * dy) / (len * len)))
        const d = Math.hypot(p[0] - s.a[0] - t * dx, p[1] - s.a[1] - t * dy)
        if (d <= 15 && (!best || d < best.d)) best = { name: s.name, d }
      }
  return best?.name ?? null
}
let sidewalks = 0
for (const w of ways) {
  if (kindOf(w.tags) !== 1 || w.tags.name || w.tags.ref) continue
  const share = new Map<string, number>()
  let total = 0
  for (let i = 1; i < w.nodes.length; i++) {
    const a = xy(w.nodes[i - 1])
    const b = xy(w.nodes[i])
    const len = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (len < 0.1) continue
    total += len
    const name = beside([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [(b[0] - a[0]) / len, (b[1] - a[1]) / len])
    if (name) share.set(name, (share.get(name) ?? 0) + len)
  }
  const top = [...share].sort((x, y) => y[1] - x[1])[0]
  if (top && top[1] >= 0.6 * total) {
    w.tags.name = top[0]
    sidewalks++
  }
}

const names: string[] = []
const nameIndex = new Map<string, number>()
const index = new Map<number, number>()
const order: number[] = []
const outWays: number[][] = []
for (const w of ways) {
  // the way split at its junctions, each stretch thinned
  const kept: number[] = []
  let stretch: number[] = [w.nodes[0]]
  for (let i = 1; i < w.nodes.length; i++) {
    stretch.push(w.nodes[i])
    if (isJunction(w, i)) {
      const t = thin(stretch)
      kept.push(...(kept.length ? t.slice(1) : t))
      stretch = [w.nodes[i]]
    }
  }
  const ids = kept.map((n) => {
    let i = index.get(n)
    if (i === undefined) {
      i = order.length
      index.set(n, i)
      order.push(n)
    }
    return i
  })
  const name = w.tags.name ?? w.tags.ref ?? ""
  let ni = -1
  if (name) {
    ni = nameIndex.get(name) ?? -1
    if (ni < 0) {
      ni = names.length
      names.push(name)
      nameIndex.set(name, ni)
    }
  }
  outWays.push([ni, kindOf(w.tags), ids[0], ...ids.slice(1).map((v, k) => v - ids[k])])
}

const origin: [number, number] = [52.75, 13.47]
const nodes: number[] = []
let prev = [0, 0]
for (const n of order) {
  const [lat, lon] = coords.get(n)!
  const q = [Math.round((lat - origin[0]) * 1e6), Math.round((lon - origin[1]) * 1e6)]
  nodes.push(q[0] - prev[0], q[1] - prev[1])
  prev = q
}

const out = {
  stand,
  source: "© OpenStreetMap-Mitwirkende (ODbL 1.0)",
  origin,
  names,
  nodes,
  ways: outWays,
}
const target = join(__dirname, "../../public/data/wandlitz-wege.json")
const text = JSON.stringify(out)
writeFileSync(target, text)
const counts = [0, 0, 0, 0]
for (const w of outWays) counts[w[1]]++
console.log(
  `Stand ${stand}: ${outWays.length} Wege (Straßen ${counts[0]}, Fußwege ${counts[1]}, Feldwege ${counts[2]}, Treppen ${counts[3]}), ` +
    `${order.length} Punkte (von ${coords.size}), ${names.length} Namen, ${sidewalks} Gehwege benannt → ${target} (${Math.round(text.length / 1024)} KB)`
)
