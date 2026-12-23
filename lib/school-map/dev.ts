// Developer mode of the school map (?dev=1, or key D on the map): everything the map draws, each with a unique id.
// Loaded only in that mode (components/school-map-dev.tsx) and by the check tools/schulplan/check-kennungen.ts.
//
// Where the ids come from:
//   h1-eg               floor plan of a building on one level (`id` in plan/plans/*.ts)
//   h1-eg-physik        room, `<plan>-<key>` as in raeume.json – the same id as in links and QR codes
//   h1-eg-tuer-12       12th entry of `doors` in that plan file; likewise oeffnung (openings), stufen (stairs), wand
//                       (walls), trennwand (partitions), linie (lines) and luftraum (voids)
//   h1-eg-fenster-3     windows are placed by the engine and counted room by room
//   aussen-schulhof     outdoor area, path or street, `aussen-` + `id` in outdoor.ts; an area of several pieces also has
//                       -1, -2 … for each of them
//   aussen-tor-2        gates, fence stretches and walls in the order of outdoor.ts
//   haus1               a building as a whole, all levels (`id` in data.ts)
// Counted ids follow the order of the data: never two alike, but they move on when an entry is put in between.

import { floorLabels } from "./constants"
import { buildings } from "./data"
import {
  FENCE,
  GATES,
  LOWER_GROUND,
  OUTDOOR_AREAS,
  OUTDOOR_ID_PREFIX,
  OUTDOOR_PATHS,
  OUTDOOR_WALLS,
  STREETS,
  areaPolys,
  holesIn,
  outdoorShapes,
  pathPolygon,
  streetPolygon,
  type OutdoorKind,
} from "./outdoor"
import { planParts, storeyOf } from "./plan"
import { toMap, type PlanPart } from "./plan/engine"
import { PLAN_STYLE } from "./plan/style"
import type { Vec } from "./plan/types"
import { distanceToSegment } from "./nav/geometry"
import { parsePath } from "./svg-path"
import type { Floor } from "./types"

export type DevKind = "gebaeude" | "raum" | "aussen" | "tuer" | "fenster" | "treppe" | "linie" | "schild"

export interface DevShape {
  id: string
  kind: DevKind
  // what it is ("Tür", "Raum 117"), and its own name if it has one
  what: string
  name?: string
  // levels on which the map draws it; plans also have the level they show (elsewhere they are a grey roof)
  floors: Floor[]
  home?: Floor
  // outline (with holes, even-odd) or a single line, in map units
  rings: Vec[][]
  closed: boolean
  // found by a click and in the search, but not written on the map (its pieces or plans are)
  quiet?: true
  // where the id is written, and the room for it there (map units)
  at: Vec
  span: number
  // area, 0 for lines: the smallest shape under the pointer comes first
  size: number
}

const ALL_FLOORS: Floor[] = [1, 2, 3]

const PART: Record<PlanPart["kind"], { word: string; kind: DevKind; what: string }> = {
  door: { word: "tuer", kind: "tuer", what: "Tür" },
  opening: { word: "oeffnung", kind: "tuer", what: "Öffnung ohne Türblatt" },
  window: { word: "fenster", kind: "fenster", what: "Fenster" },
  stair: { word: "stufen", kind: "treppe", what: "Treppenlauf" },
  wall: { word: "wand", kind: "linie", what: "Einzelne Wand" },
  partition: { word: "trennwand", kind: "linie", what: "Mobile Trennwand" },
  line: { word: "linie", kind: "linie", what: "Linie" },
  void: { word: "luftraum", kind: "linie", what: "Luftraum" },
}

const OUTDOOR_WHAT: Record<OutdoorKind, string> = {
  hof: "Hof oder Platz",
  gruen: "Grünfläche",
  sport: "Sportfläche",
  sand: "Sandfläche",
  fahrrad: "Fahrradständer",
  treppe: "Außentreppe",
  parkplatz: "Parkplatz",
  strasse: "Straße",
  weg: "Weg",
  wirtschaft: "Wirtschaftsfläche",
  muell: "Müllplatz",
}

// ---------- geometry ----------

const inside = ([px, py]: Vec, rings: Vec[][]) => {
  let hit = false
  for (const ring of rings)
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i]
      const [xj, yj] = ring[j]
      if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) hit = !hit
    }
  return hit
}

const toEdge = (p: Vec, rings: Vec[][], closed: boolean) => {
  let best = Infinity
  for (const ring of rings)
    for (let i = 0; i < ring.length - (closed ? 0 : 1); i++) best = Math.min(best, distanceToSegment(p, ring[i], ring[(i + 1) % ring.length]))
  return best
}

const areaOf = (ring: Vec[]) =>
  Math.abs(ring.reduce((s, [x1, y1], i) => s + x1 * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * y1, 0)) / 2

const boxOf = (points: Vec[]) => {
  const xs = points.map((p) => p[0])
  const ys = points.map((p) => p[1])
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }
}

// roomiest point of an area: on a grid over its box, then twice on a finer one around the best point
function roomiest(rings: Vec[][], buildings: Vec[][][]): { at: Vec; free: number } {
  const { x0, y0, x1, y1 } = boxOf(rings[0])
  let at: Vec = [(x0 + x1) / 2, (y0 + y1) / 2]
  // signs, flights of stairs and most rooms: the middle is the best place already
  if (rings.length === 1 && rings[0].length === 4 && !buildings.length) return { at, free: toEdge(at, rings, true) }
  const avoid = buildings.filter((o) => {
    const b = boxOf(o[0])
    return b.x0 < x1 && b.x1 > x0 && b.y0 < y1 && b.y1 > y0
  })
  let free = -1
  let half: Vec = [(x1 - x0) / 2, (y1 - y0) / 2]
  for (let round = 0; round < 3; round++) {
    const mid = at
    const N = round ? 3 : 9
    for (let i = -N; i <= N; i++)
      for (let j = -N; j <= N; j++) {
        const p: Vec = [mid[0] + (half[0] * i) / N, mid[1] + (half[1] * j) / N]
        if (!inside(p, rings) || avoid.some((o) => inside(p, o))) continue
        const d = toEdge(p, rings, true)
        if (d > free) {
          free = d
          at = p
        }
      }
    half = [half[0] / N, half[1] / N]
  }
  return { at, free: Math.max(0, free) }
}

// ---------- the list ----------

type Draft = Omit<DevShape, "at" | "span" | "size"> & { at?: Vec }

function finish(d: Draft, buildings: Vec[][][] = []): DevShape {
  const points = d.rings.flat()
  const box = boxOf(points)
  const diagonal = Math.hypot(box.x1 - box.x0, box.y1 - box.y0)
  if (!d.closed) {
    // middle of the line, along its length
    const line = d.rings[0]
    const steps = line.slice(1).map((p, i) => Math.hypot(p[0] - line[i][0], p[1] - line[i][1]))
    let left = steps.reduce((s, v) => s + v, 0) / 2
    let k = 0
    while (k < steps.length - 1 && left > steps[k]) left -= steps[k++]
    const t = steps[k] ? left / steps[k] : 0
    const at: Vec = [line[k][0] + (line[k + 1][0] - line[k][0]) * t, line[k][1] + (line[k + 1][1] - line[k][1]) * t]
    return { ...d, at: d.at ?? at, span: diagonal, size: 0 }
  }
  if (d.kind === "tuer") {
    // the swing of a door: a point inside it, near the leaf
    const at = d.rings[0].reduce<Vec>((m, p) => [m[0] + p[0] / d.rings[0].length, m[1] + p[1] / d.rings[0].length], [0, 0])
    return { ...d, at, span: diagonal, size: areaOf(d.rings[0]) }
  }
  const { at, free } = roomiest(d.rings, buildings)
  // long narrow shapes have room for their id lengthwise
  return { ...d, at: d.at ?? at, span: Math.min(diagonal, Math.max(4 * free, 0.35 * diagonal)), size: areaOf(d.rings[0]) }
}

function build(): DevShape[] {
  const out: DevShape[] = []
  const add = (d: Draft, buildings?: Vec[][][]) => out.push(finish(d, buildings))
  const plans = planParts()
  const outlines = plans.map(({ plan }) => plan.outline.map((ring) => ring.map((p) => toMap(plan.frame, p))))

  // buildings as a whole; outlines that no level shows or offers any more are left out
  for (const b of buildings) {
    if (b.style || b.planRoom || b.geometry.kind !== "path") continue
    const floors = ALL_FLOORS.filter((f) => b.floors[f].clickable || b.floors[f].visual !== "hidden")
    if (!floors.length) continue
    add({ id: b.id, kind: "gebaeude", what: "Ganzes Gebäude", name: b.name, floors, rings: parsePath(b.geometry.d), closed: true, quiet: true })
  }

  // plans: on their own level, on the others as a grey roof (cellars only on their own)
  plans.forEach(({ plan, parts }, i) => {
    const cellar = storeyOf(plan) === "Untergeschoss"
    add({
      id: plan.id,
      kind: "gebaeude",
      what: `Grundriss ${floorLabels[plan.floor]}`,
      name: `${plan.buildingName}, ${storeyOf(plan)}`,
      floors: ALL_FLOORS.filter((f) => f === plan.floor || f === 1 || !cellar),
      home: plan.floor,
      rings: outlines[i],
      closed: true,
    })
    const count: Partial<Record<PlanPart["kind"], number>> = {}
    for (const part of parts) {
      const n = (count[part.kind] = (count[part.kind] ?? 0) + 1)
      const { word, kind, what } = PART[part.kind]
      add({
        id: `${plan.id}-${word}-${n}`,
        kind,
        what,
        floors: [plan.floor],
        rings: [part.points.map((p) => toMap(plan.frame, p))],
        closed: Boolean(part.closed),
      })
    }
  })

  // rooms and safety signs
  for (const b of buildings) {
    if (!b.planRoom) continue
    const floors = ALL_FLOORS.filter((f) => b.floors[f].visual === "visible")
    if (b.geometry.kind === "icon") {
      const { cx, cy } = b.geometry
      const r = PLAN_STYLE.safetyIconSize / 2
      const square: Vec[] = [[cx - r, cy - r], [cx + r, cy - r], [cx + r, cy + r], [cx - r, cy + r]]
      add({ id: b.id, kind: "schild", what: "Schild", name: b.planRoom.name, floors, rings: [square], closed: true })
    } else if (b.geometry.kind === "path") {
      const what = b.style === "exterior" ? "Bauteil vor der Wand" : b.planRoom.number ? `Raum ${b.planRoom.number}` : "Raum"
      add({ id: b.id, kind: "raum", what, name: b.planRoom.name, floors, rings: parsePath(b.geometry.d), closed: true })
    }
  }

  // outdoors: the same on every level, under the buildings
  const outside = (d: Omit<Draft, "floors">) => add({ ...d, id: OUTDOOR_ID_PREFIX + d.id, floors: ALL_FLOORS }, outlines)
  outside({ id: "boden-ebene-1", kind: "aussen", what: "Boden im Zaun", name: `Höhe von ${floorLabels[2]}`, rings: [FENCE, LOWER_GROUND], closed: true, quiet: true })
  outside({ id: "boden-ebene-0", kind: "aussen", what: "Boden im Zaun", name: `Höhe von ${floorLabels[1]}`, rings: [LOWER_GROUND], closed: true, quiet: true })
  for (const s of STREETS) outside({ id: s.id, kind: "aussen", what: OUTDOOR_WHAT.strasse, name: s.name, rings: [streetPolygon(s)], closed: true, at: s.labels[0] })
  for (const p of OUTDOOR_PATHS) outside({ id: p.id, kind: "aussen", what: OUTDOOR_WHAT.weg, name: p.name, rings: [pathPolygon(p)], closed: true })
  for (const a of OUTDOOR_AREAS) {
    const pieces = areaPolys(a)
    const what = OUTDOOR_WHAT[a.kind]
    const one = pieces.length === 1
    outside({ id: a.id, kind: "aussen", what, name: a.name, rings: pieces.flatMap((p) => [p, ...holesIn(a, p)]), closed: true, ...(one ? {} : { quiet: true }) })
    if (!one)
      pieces.forEach((p, i) =>
        outside({ id: `${a.id}-${i + 1}`, kind: "aussen", what: `${what}, Teilstück ${i + 1} von ${pieces.length}`, name: a.name, rings: [p, ...holesIn(a, p)], closed: true })
      )
    if (a.kind === "treppe")
      (a.flights ?? [a.poly]).forEach((p, i) => outside({ id: `${a.id}-stufen-${i + 1}`, kind: "treppe", what: "Treppenlauf", name: a.name, rings: [p], closed: true }))
    a.lines?.forEach((l, i) => outside({ id: `${a.id}-linie-${i + 1}`, kind: "linie", what: "Linie auf der Fläche", name: a.name, rings: [l], closed: false }))
    // "P", "F" and "H": constant in size on the screen, here a small square around their middle
    const sign = a.sign?.at ?? (a.kind === "parkplatz" ? outdoorShapes.find((s) => s.id === OUTDOOR_ID_PREFIX + a.id)?.labels[0] : undefined)
    if (sign) {
      const [x, y] = sign
      outside({ id: `${a.id}-schild`, kind: "schild", what: "Schild", name: a.name, rings: [[[x - 1, y - 1], [x + 1, y - 1], [x + 1, y + 1], [x - 1, y + 1]]], closed: true, at: sign })
    }
  }
  GATES.forEach((g, i) => outside({ id: `tor-${i + 1}`, kind: "tuer", what: "Tor im Zaun", name: g.name, rings: [g.line], closed: false }))
  for (const w of OUTDOOR_WALLS) outside({ id: `mauer-${w.id}`, kind: "linie", what: "Mauer oder Geländer", rings: [w.line], closed: false })
  FENCE.forEach((p, i) => outside({ id: `zaun-${i + 1}`, kind: "linie", what: "Schulzaun", rings: [[p, FENCE[(i + 1) % FENCE.length]]], closed: false }))
  return out
}

let cached: DevShape[] | undefined
/** Every shape of the map; built on first use. */
export const devShapes = (): DevShape[] => (cached ??= build())

// ---------- what lies where ----------

const isPlan = (s: DevShape) => s.home !== undefined
const isOutside = (s: DevShape) => s.id.startsWith(OUTDOOR_ID_PREFIX)

// Of the plans drawn over each other at a point only the top one counts: the one of the shown level, else the nearest
const topPlan = (plans: DevShape[], floor: Floor) =>
  [...plans].sort((a, b) => Math.abs(a.home! - floor) - Math.abs(b.home! - floor) || a.home! - b.home!)[0]

/** The shapes of a level whose ids are written on the map: nothing that lies under a building or another plan, no wholes
 *  whose pieces have their own. */
export function shapesOn(floor: Floor): DevShape[] {
  const here = devShapes().filter((s) => s.floors.includes(floor))
  const plans = here.filter(isPlan)
  return here.filter((s) => {
    if (s.quiet) return false
    if (!isPlan(s) && !isOutside(s)) return true
    const plan = topPlan(plans.filter((p) => inside(s.at, p.rings)), floor)
    return isPlan(s) ? plan === s : !plan
  })
}

/** All shapes at a point of a level, the smallest first; lines count within `reach` (map units). */
export function shapesAt(p: Vec, floor: Floor, reach: number, kinds: ReadonlySet<DevKind>): DevShape[] {
  const here = devShapes().filter((s) => s.floors.includes(floor) && (s.closed ? inside(p, s.rings) : toEdge(p, s.rings, false) <= reach))
  const plan = topPlan(here.filter(isPlan), floor)
  return here
    .filter((s) => kinds.has(s.kind))
    .filter((s) => (isPlan(s) ? s === plan : true))
    // buildings cover the outdoor areas that reach under them
    .filter((s) => !(plan && isOutside(s)))
    .sort((a, b) => Number(Boolean(a.quiet)) - Number(Boolean(b.quiet)) || a.size - b.size)
}

/** A shape by its id, or the first one whose id contains the text. */
export function findShape(text: string): DevShape | undefined {
  const q = text.trim().toLowerCase()
  if (!q) return undefined
  const all = devShapes()
  const id = (s: DevShape) => s.id.toLowerCase()
  return all.find((s) => id(s) === q) ?? all.find((s) => id(s).startsWith(q)) ?? all.find((s) => id(s).includes(q))
}
