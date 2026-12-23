// Geometry check of the school map: floor plans, building outlines and outdoor areas.
// Run after every change to the map data:  npm run check:schulplan
//
// Every shape is rasterized at S cells per map unit (a cell counts when its centre lies inside), and overlaps that
// are not intended are reported:
//   A  two rooms of one plan overlap
//   B  a room sticks out of its plan's outline (rooms marked `outside` excepted)
//   G  part of a plan's outline belongs to no room and no void
//   C  the outlines of two plans on the same floor overlap
//   D  a helper outline from data.ts (drawn on a floor) runs through a building that has a plan on that floor
//   E  two outdoor areas overlap (an area lying completely inside an earlier one is cut out of it – fine)
//   F  a path runs under an outdoor area
//   S  a street overlaps an outdoor area
//   N  two outline edges on one floor run side by side closer than 0.9 without coinciding (double wall)
//   T  fence and gates: a path crosses the fence outside a gate or not as wide as the gate, a gate lies off the fence,
//      or an outdoor area lies on both sides of the fence
//   Z  a path that ends outside the fence does not end exactly at the edge of a street (the streets are drawn by the
//      background map, so a gap or an overlap would show)
//   H  a door to the outside leads onto ground of another level (`ground` of the outdoor areas)
// Outline edges that two plans share are listed for information; the engine draws them as thin interior walls.
// Overlaps narrower than about 0.05 (rounding of shared edges) are ignored. Known, intended cases are listed in
// EXCEPTIONS with their reason. Exit code 1 when anything else turns up.

import { buildings, roofFootprints } from "../../lib/school-map/data"
import {
  FENCE,
  GATES,
  LOWER_GROUND,
  OUTDOOR_AREAS,
  OUTDOOR_PATHS,
  STREETS,
  areaPolys,
  holesIn,
  pathPolygon,
  streetPolygon,
} from "../../lib/school-map/outdoor"
import { toMap } from "../../lib/school-map/plan/engine"
import { FLOOR_PLANS } from "../../lib/school-map/plan/index"
import { parsePath } from "../../lib/school-map/svg-path"
import type { Floor } from "../../lib/school-map/types"

type Vec = [number, number]

// cells per map unit
const S = 20
const FLOORS: Floor[] = [1, 2, 3]

// ---------- known, intended cases ----------

interface Exception {
  code: string
  // ids of the shapes involved, in any order
  ids: string[]
  // where the finding lies (map coordinates); matches within 2 units
  near?: Vec
  reason: string
}

// Paths may end under yards, parking areas and stairs: the areas are drawn on top and cover the path ends.
const EXCEPTIONS: Exception[] = [
  { code: "F", ids: ["weg-sporthalle-hof1", "treppe-h3-stirnseite"], reason: "die Außentreppe an der Stirnseite von Haus 3 liegt im Weg" },
  { code: "F", ids: ["weg-parkplatz-sporthalle", "parkplatz-nw"], near: [12.4, 16.8], reason: "der Weg beginnt im Parkplatz (Anschluss am Tor)" },
]

// ---------- raster masks ----------

// cells x0 … x0+w−1, y0 … y0+h−1 (cell i covers [i/S, (i+1)/S))
class Mask {
  readonly bits: Uint8Array
  constructor(
    readonly x0: number,
    readonly y0: number,
    readonly w: number,
    readonly h: number
  ) {
    this.bits = new Uint8Array(Math.max(0, w * h))
  }
  at(gx: number, gy: number) {
    const i = gx - this.x0
    const j = gy - this.y0
    return i >= 0 && j >= 0 && i < this.w && j < this.h ? this.bits[j * this.w + i] : 0
  }
  count() {
    let n = 0
    for (let k = 0; k < this.bits.length; k++) n += this.bits[k]
    return n
  }
  area() {
    return this.count() / (S * S)
  }
  // mean of the set cells in map coordinates
  center(): Vec {
    let n = 0
    let sx = 0
    let sy = 0
    for (let j = 0; j < this.h; j++)
      for (let i = 0; i < this.w; i++)
        if (this.bits[j * this.w + i]) {
          n++
          sx += i
          sy += j
        }
    return n ? [round1((this.x0 + sx / n + 0.5) / S), round1((this.y0 + sy / n + 0.5) / S)] : [NaN, NaN]
  }
}

const round1 = (v: number) => Math.round(v * 10) / 10
const EMPTY = new Mask(0, 0, 0, 0)

// union of the given polygons (each filled even-odd on its own)
function rasterize(rings: Vec[][]): Mask {
  const pts = rings.flat()
  if (pts.length === 0) return EMPTY
  const x0 = Math.floor(Math.min(...pts.map((p) => p[0])) * S) - 1
  const y0 = Math.floor(Math.min(...pts.map((p) => p[1])) * S) - 1
  const x1 = Math.ceil(Math.max(...pts.map((p) => p[0])) * S) + 1
  const y1 = Math.ceil(Math.max(...pts.map((p) => p[1])) * S) + 1
  const m = new Mask(x0, y0, x1 - x0, y1 - y0)
  for (const ring of rings) {
    for (let j = 0; j < m.h; j++) {
      const yc = (y0 + j + 0.5) / S
      const xs: number[] = []
      ring.forEach(([ax, ay], k) => {
        const [bx, by] = ring[(k + 1) % ring.length]
        if (ay > yc !== by > yc) xs.push(ax + ((yc - ay) * (bx - ax)) / (by - ay))
      })
      xs.sort((a, b) => a - b)
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const from = Math.max(0, Math.ceil(xs[k] * S - 0.5) - x0)
        const to = Math.min(m.w, Math.ceil(xs[k + 1] * S - 0.5) - x0)
        for (let i = from; i < to; i++) m.bits[j * m.w + i] = 1
      }
    }
  }
  return m
}

function and(a: Mask, b: Mask): Mask {
  const x0 = Math.max(a.x0, b.x0)
  const y0 = Math.max(a.y0, b.y0)
  const x1 = Math.min(a.x0 + a.w, b.x0 + b.w)
  const y1 = Math.min(a.y0 + a.h, b.y0 + b.h)
  if (x1 <= x0 || y1 <= y0) return EMPTY
  const m = new Mask(x0, y0, x1 - x0, y1 - y0)
  for (let j = 0; j < m.h; j++)
    for (let i = 0; i < m.w; i++) m.bits[j * m.w + i] = a.at(x0 + i, y0 + j) & b.at(x0 + i, y0 + j)
  return m
}

function andNot(a: Mask, b: Mask): Mask {
  const m = new Mask(a.x0, a.y0, a.w, a.h)
  for (let j = 0; j < a.h; j++)
    for (let i = 0; i < a.w; i++) m.bits[j * a.w + i] = a.bits[j * a.w + i] & (1 - b.at(a.x0 + i, a.y0 + j))
  return m
}

function union(masks: Mask[]): Mask {
  const used = masks.filter((m) => m.w > 0 && m.h > 0)
  if (used.length === 0) return EMPTY
  const x0 = Math.min(...used.map((m) => m.x0))
  const y0 = Math.min(...used.map((m) => m.y0))
  const x1 = Math.max(...used.map((m) => m.x0 + m.w))
  const y1 = Math.max(...used.map((m) => m.y0 + m.h))
  const u = new Mask(x0, y0, x1 - x0, y1 - y0)
  for (const m of used)
    for (let j = 0; j < m.h; j++)
      for (let i = 0; i < m.w; i++) if (m.bits[j * m.w + i]) u.bits[(m.y0 - y0 + j) * u.w + (m.x0 - x0 + i)] = 1
  return u
}

// keeps a cell when the whole square of ±r cells around it is set (r = metres · S, at least 1)
function erode(m: Mask, metres: number): Mask {
  const r = Math.max(1, Math.round(metres * S))
  const pass = (src: Uint8Array, w: number, h: number, horizontal: boolean) => {
    const out = new Uint8Array(w * h)
    const len = horizontal ? w : h
    const lines = horizontal ? h : w
    for (let l = 0; l < lines; l++) {
      const idx = (k: number) => (horizontal ? l * w + k : k * w + l)
      // run length of set cells ending at k, then keep cells whose window lies inside one run
      let run = 0
      const runEnd = new Int32Array(len)
      for (let k = 0; k < len; k++) {
        run = src[idx(k)] ? run + 1 : 0
        runEnd[k] = run
      }
      for (let k = r; k < len - r; k++) if (runEnd[k + r] >= 2 * r + 1) out[idx(k)] = 1
    }
    return out
  }
  const e = new Mask(m.x0, m.y0, m.w, m.h)
  e.bits.set(pass(pass(m.bits, m.w, m.h, true), m.w, m.h, false))
  return e
}

// 8-connected parts of a mask
function components(m: Mask): Mask[] {
  const seen = new Uint8Array(m.w * m.h)
  const parts: Mask[] = []
  for (let start = 0; start < m.bits.length; start++) {
    if (!m.bits[start] || seen[start]) continue
    const part = new Mask(m.x0, m.y0, m.w, m.h)
    const stack = [start]
    seen[start] = 1
    while (stack.length) {
      const k = stack.pop() as number
      part.bits[k] = 1
      const i = k % m.w
      const j = (k - i) / m.w
      for (let dj = -1; dj <= 1; dj++)
        for (let di = -1; di <= 1; di++) {
          const ii = i + di
          const jj = j + dj
          if (ii < 0 || jj < 0 || ii >= m.w || jj >= m.h) continue
          const n = jj * m.w + ii
          if (m.bits[n] && !seen[n]) {
            seen[n] = 1
            stack.push(n)
          }
        }
    }
    parts.push(part)
  }
  return parts
}

// ---------- the map's shapes in map coordinates ----------

const plans = FLOOR_PLANS.map((p) => {
  const map = (pts: Vec[]) => pts.map((pt) => toMap(p.frame, pt))
  return {
    id: p.id,
    floor: p.floor,
    outline: p.outline.map(map),
    rooms: p.rooms.map((r) => ({ key: r.key, outside: Boolean(r.outside), poly: map(r.poly) })),
    voids: (p.voids ?? []).map((v) => map(v.poly)),
  }
})

const helperOutlines = buildings
  .filter((b) => !b.style && b.geometry.kind === "path")
  .map((b) => ({ id: b.id, floors: b.floors, rings: b.geometry.kind === "path" ? parsePath(b.geometry.d) : [] }))

// ---------- checks ----------

interface Finding {
  code: string
  ids: string[]
  at: Vec
  text: string
}

const findings: Finding[] = []
const report = (code: string, ids: string[], at: Vec, text: string) => findings.push({ code, ids, at, text })
const fmt = (v: number) => v.toFixed(2)
const where = (at: Vec) => `bei (${at[0]}, ${at[1]})`

// overlap of two masks, thicker than about 0.05
const overlap = (a: Mask, b: Mask) => erode(and(a, b), 0.05)

// A, B, G: inside each plan
for (const p of plans) {
  const outline = rasterize(p.outline)
  const rooms = p.rooms.map((r) => ({ ...r, mask: rasterize([r.poly]) }))
  for (let i = 0; i < rooms.length; i++)
    for (let k = i + 1; k < rooms.length; k++) {
      const ov = overlap(rooms[i].mask, rooms[k].mask)
      if (ov.area() > 0.05)
        report("A", [p.id, rooms[i].key, rooms[k].key], ov.center(), `${p.id}: Räume ${rooms[i].key} und ${rooms[k].key} überlappen ${fmt(ov.area())} ${where(ov.center())}`)
    }
  for (const r of rooms) {
    if (r.outside) continue
    const out = erode(andNot(r.mask, outline), 0.05)
    if (out.area() > 0.05) report("B", [p.id, r.key], out.center(), `${p.id}: Raum ${r.key} ragt ${fmt(out.area())} aus dem Umriss ${where(out.center())}`)
  }
  const covered = union([...rooms.map((r) => r.mask), ...p.voids.map((v) => rasterize([v]))])
  for (const gap of components(erode(andNot(outline, covered), 0.08)))
    if (gap.area() > 0.3) report("G", [p.id], gap.center(), `${p.id}: Fläche ohne Raum ${fmt(gap.area())} ${where(gap.center())}`)
}

// C: plan outlines on one floor
const outlineMasks = new Map(plans.map((p) => [p.id, rasterize(p.outline)]))
for (let i = 0; i < plans.length; i++)
  for (let k = i + 1; k < plans.length; k++) {
    const a = plans[i]
    const b = plans[k]
    if (a.floor !== b.floor) continue
    const ov = overlap(outlineMasks.get(a.id) as Mask, outlineMasks.get(b.id) as Mask)
    if (ov.area() > 0.05) report("C", [a.id, b.id], ov.center(), `Ebene ${a.floor}: Umrisse ${a.id} und ${b.id} überlappen ${fmt(ov.area())} ${where(ov.center())}`)
  }

// D: helper outlines through buildings with a plan (more than 0.25 inside the plan outline)
for (const floor of FLOORS) {
  const inner = erode(union(plans.filter((p) => p.floor === floor).map((p) => outlineMasks.get(p.id) as Mask)), 0.25)
  for (const h of helperOutlines) {
    const visual = h.floors[floor].visual
    if (visual !== "visible" && visual !== "disabled") continue
    let length = 0
    const hits: Vec[] = []
    for (const ring of h.rings)
      ring.forEach(([x1, y1], k) => {
        const [x2, y2] = ring[(k + 1) % ring.length]
        const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 0.1))
        for (let s = 0; s < n; s++) {
          const x = x1 + ((x2 - x1) * (s + 0.5)) / n
          const y = y1 + ((y2 - y1) * (s + 0.5)) / n
          if (inner.at(Math.floor(x * S), Math.floor(y * S))) {
            length += Math.hypot(x2 - x1, y2 - y1) / n
            hits.push([round1(x), round1(y)])
          }
        }
      })
    if (length > 0.3)
      report("D", [h.id], hits[0], `Ebene ${floor}: Hilfsumriss ${h.id} (${visual}) läuft ${length.toFixed(1)} durch ein Gebäude mit Plan, ${where(hits[0])} … (${hits[hits.length - 1].join(", ")})`)
  }
}

// E, F, S: outdoor shapes, only where no building covers them (the roofs hide everything below)
const roofs = union(roofFootprints[2].flatMap((d) => parsePath(d)).map((ring) => rasterize([ring])))
// each area without the pieces of later areas that are cut out of it, like the map draws it
const areas = OUTDOOR_AREAS.map((a) => {
  const pieces = areaPolys(a).map((piece) => andNot(rasterize([piece]), rasterize(holesIn(a, piece))))
  return { ...a, mask: andNot(union(pieces), roofs) }
})
const insideOrOn = ([px, py]: Vec, poly: Vec[]) => {
  let hit = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) hit = !hit
    const l2 = (xj - xi) ** 2 + (yj - yi) ** 2
    const t = l2 ? Math.max(0, Math.min(1, ((px - xi) * (xj - xi) + (py - yi) * (yj - yi)) / l2)) : 0
    if (Math.hypot(px - (xi + t * (xj - xi)), py - (yi + t * (yj - yi))) < 0.05) return true
  }
  return hit
}
for (let i = 0; i < areas.length; i++)
  for (let k = i + 1; k < areas.length; k++) {
    const a = areas[i]
    const b = areas[k]
    const ov = overlap(a.mask, b.mask)
    if (ov.area() > 0.3) report("E", [a.id, b.id], ov.center(), `Außen: ${a.id} (${a.kind}) und ${b.id} (${b.kind}) überlappen ${fmt(ov.area())} ${where(ov.center())}`)
  }
for (const path of OUTDOOR_PATHS) {
  const pm = andNot(rasterize([pathPolygon(path)]), roofs)
  for (const a of areas) {
    if (a.kind === "weg") continue
    const ov = overlap(pm, a.mask)
    if (ov.area() > 0.3) report("F", [path.id, a.id], ov.center(), `Weg ${path.id} unter ${a.id} (${a.kind}): ${fmt(ov.area())} ${where(ov.center())}`)
  }
}
for (const street of STREETS) {
  const sm = andNot(rasterize([streetPolygon(street)]), roofs)
  for (const a of areas) {
    const ov = overlap(sm, a.mask)
    if (ov.area() > 0.3) report("S", [street.id, a.id], ov.center(), `Straße ${street.id} und ${a.id} (${a.kind}) überlappen ${fmt(ov.area())} ${where(ov.center())}`)
  }
}

// Z: driveways and paths meet the streets
const EDGE_TOLERANCE = 0.1
for (const path of OUTDOOR_PATHS)
  for (const end of [path.line[0], path.line[path.line.length - 1]]) {
    if (insideOrOn(end, FENCE) || areas.some((a) => insideOrOn(end, a.poly))) continue
    const gap = Math.min(
      ...STREETS.map(({ line: [[x1, y1], [x2, y2]], width }) => {
        const off = Math.abs((end[0] - x1) * (y2 - y1) - (end[1] - y1) * (x2 - x1)) / Math.hypot(x2 - x1, y2 - y1)
        return Math.abs(off - width / 2)
      })
    )
    if (gap > EDGE_TOLERANCE) report("Z", [path.id], [round1(end[0]), round1(end[1])], `Weg ${path.id} endet ${fmt(gap)} neben dem Rand der Straße ${where([round1(end[0]), round1(end[1])])}`)
  }

// T: fence and gates
const fenceSegs = FENCE.map((p, i): [Vec, Vec] => [p, FENCE[(i + 1) % FENCE.length]])
const segDistance = ([px, py]: Vec, [[ax, ay], [bx, by]]: [Vec, Vec]) => {
  const L2 = (bx - ax) ** 2 + (by - ay) ** 2
  const t = L2 ? Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / L2)) : 0
  return Math.hypot(px - (ax + t * (bx - ax)), py - (ay + t * (by - ay)))
}
const crossings = (pts: Vec[], closed: boolean): Vec[] => {
  const out: Vec[] = []
  const n = closed ? pts.length : pts.length - 1
  for (let i = 0; i < n; i++) {
    const p = pts[i]
    const q = pts[(i + 1) % pts.length]
    for (const [a, b] of fenceSegs) {
      const rx = q[0] - p[0]
      const ry = q[1] - p[1]
      const sx = b[0] - a[0]
      const sy = b[1] - a[1]
      const den = rx * sy - ry * sx
      if (Math.abs(den) < 1e-12) continue
      const t = ((a[0] - p[0]) * sy - (a[1] - p[1]) * sx) / den
      const u = ((a[0] - p[0]) * ry - (a[1] - p[1]) * rx) / den
      if (t < -1e-9 || t > 1 + 1e-9 || u < -1e-9 || u > 1 + 1e-9) continue
      const x: Vec = [p[0] + t * rx, p[1] + t * ry]
      if (!out.some((o) => Math.hypot(o[0] - x[0], o[1] - x[1]) < 0.01)) out.push(x)
    }
  }
  return out
}
const r1 = (p: Vec): Vec => [round1(p[0]), round1(p[1])]
for (const g of GATES)
  for (const end of g.line)
    if (!fenceSegs.some((s) => segDistance(end, s) < 0.05)) report("T", [g.name], r1(end), `Tor „${g.name}“ liegt nicht auf dem Zaun ${where(r1(end))}`)
for (const path of OUTDOOR_PATHS) {
  for (const x of crossings(path.line, false)) {
    const gate = GATES.find((g) => segDistance(x, g.line) < 0.05)
    if (!gate) {
      report("T", [path.id], r1(x), `Weg ${path.id} kreuzt den Zaun ohne Tor ${where(r1(x))}`)
      continue
    }
    // both edges of the path meet the gate's ends
    const edges = crossings(pathPolygon(path), true)
    const fits = gate.line.every((e) => edges.some((c) => Math.hypot(c[0] - e[0], c[1] - e[1]) < 0.1))
    if (!fits) report("T", [path.id, gate.name], r1(x), `Weg ${path.id} ist im Tor „${gate.name}“ nicht so breit wie das Tor ${where(r1(x))}`)
  }
}
const fenceMask = rasterize([FENCE])
for (const a of areas) {
  const inside = and(a.mask, fenceMask)
  const outside = andNot(a.mask, fenceMask)
  if (inside.area() > 0.3 && outside.area() > 0.3) {
    const part = inside.area() < outside.area() ? inside : outside
    report("T", [a.id], part.center(), `Fläche ${a.id} liegt auf beiden Seiten des Zauns (${fmt(part.area())} auf der kleineren Seite) ${where(part.center())}`)
  }
}

// H: the level a door lies on and the ground in front of it
const groundAt = (p: Vec) => {
  const area = [...OUTDOOR_AREAS].reverse().find((a) => areaPolys(a).some((piece) => insideOrOn(p, piece)))
  if (area) return { name: area.id, ground: area.ground }
  return insideOrOn(p, LOWER_GROUND) ? { name: "Boden", ground: 1 as const } : { name: "Boden", ground: 2 as const }
}
for (const p of FLOOR_PLANS) {
  const onFloor = plans.filter((q) => q.floor === p.floor).flatMap((q) => q.rooms.map((r) => ({ id: `${q.id}-${r.key}`, ...r })))
  const gaps = [...(p.doors ?? []).filter((d) => !d.emergency).map((d): [Vec, Vec] => [d.hinge, d.close]), ...(p.openings ?? [])]
  for (const [a, b] of gaps) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1])
    const side = (k: number) => toMap(p.frame, [(a[0] + b[0]) / 2 - ((b[1] - a[1]) / len) * k, (a[1] + b[1]) / 2 + ((b[0] - a[0]) / len) * k])
    const rooms = [side(0.5), side(-0.5)].map((x) => onFloor.find((r) => insideOrOn(x, r.poly)))
    const room = rooms[0] ?? rooms[1]
    if (!room || (rooms[0] && rooms[1])) continue
    const out = side(rooms[0] ? -0.6 : 0.6)
    const { name, ground } = groundAt(out)
    if (ground !== "hang" && ground !== p.floor)
      report("H", [room.id, name], [round1(out[0]), round1(out[1])], `Tür von ${room.id} (Ebene ${p.floor - 1}) führt auf ${name} (Höhe von Ebene ${ground - 1}) ${where([round1(out[0]), round1(out[1])])}`)
  }
}

// N (and the shared edges): outline edges on one floor that run side by side
const edges = plans.flatMap((p) => p.outline.flatMap((ring) => ring.map((pt, k) => ({ plan: p.id, floor: p.floor, a: pt, b: ring[(k + 1) % ring.length] }))))
const shared: { floor: Floor; plans: string; length: number }[] = []
edges.forEach((e, i) => {
  const len = Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1])
  if (len < 1e-9) return
  const d: Vec = [(e.b[0] - e.a[0]) / len, (e.b[1] - e.a[1]) / len]
  const off = (x: Vec) => Math.abs((x[0] - e.a[0]) * d[1] - (x[1] - e.a[1]) * d[0])
  const along = (x: Vec) => (x[0] - e.a[0]) * d[0] + (x[1] - e.a[1]) * d[1]
  edges.forEach((f, k) => {
    if (k <= i || f.floor !== e.floor) return
    const ou = off(f.a)
    const ov = off(f.b)
    if (ou > 0.9 || ov > 0.9) return
    const lo = Math.max(0, Math.min(along(f.a), along(f.b)))
    const hi = Math.min(len, Math.max(along(f.a), along(f.b)))
    if (hi - lo < 0.2) return
    const mid: Vec = [round1(e.a[0] + d[0] * (lo + hi) / 2), round1(e.a[1] + d[1] * (lo + hi) / 2)]
    if (ou < 0.08 && ov < 0.08) {
      if (f.plan !== e.plan) shared.push({ floor: e.floor, plans: [e.plan, f.plan].sort().join(" / "), length: hi - lo })
      return
    }
    report("N", [e.plan, f.plan], mid, `Ebene ${e.floor}: Umrisskanten von ${e.plan} und ${f.plan} laufen ${fmt(hi - lo)} lang im Abstand ${fmt(Math.min(ou, ov))}–${fmt(Math.max(ou, ov))} nebeneinander ${where(mid)}`)
  })
})

// ---------- result ----------

const sameIds = (a: string[], b: string[]) => a.length === b.length && [...a].sort().every((x, i) => x === [...b].sort()[i])
const matches = (e: Exception, f: Finding) =>
  e.code === f.code && sameIds(e.ids, f.ids) && (!e.near || Math.hypot(e.near[0] - f.at[0], e.near[1] - f.at[1]) <= 2)

const unexpected = findings.filter((f) => !EXCEPTIONS.some((e) => matches(e, f)))
const known = findings.filter((f) => EXCEPTIONS.some((e) => matches(e, f)))
const unused = EXCEPTIONS.filter((e) => !findings.some((f) => matches(e, f)))

const byPlans = new Map<string, number>()
for (const s of shared) byPlans.set(`Ebene ${s.floor}: ${s.plans}`, (byPlans.get(`Ebene ${s.floor}: ${s.plans}`) ?? 0) + s.length)
console.log(`Gemeinsame Wände (werden dünn gezeichnet): ${shared.reduce((t, s) => t + s.length, 0).toFixed(1)} in ${byPlans.size} Paaren`)
for (const [k, v] of byPlans) console.log(`  ${k}  ${v.toFixed(2)}`)

if (known.length) {
  console.log(`\nBekannte, gewollte Fälle (${known.length}):`)
  for (const f of known) console.log(`  ${f.code}  ${f.text}\n       → ${EXCEPTIONS.find((e) => matches(e, f))?.reason}`)
}
if (unused.length) {
  console.log(`\nAusnahmen ohne Treffer – veraltet? (${unused.length}):`)
  for (const e of unused) console.log(`  ${e.code}  ${e.ids.join(" / ")}${e.near ? ` bei (${e.near.join(", ")})` : ""}`)
}
if (unexpected.length) {
  console.log(`\nBefunde (${unexpected.length}):`)
  for (const f of unexpected) console.log(`  ${f.code}  ${f.text}`)
  process.exitCode = 1
} else {
  console.log("\nKeine unerwarteten Befunde.")
}
