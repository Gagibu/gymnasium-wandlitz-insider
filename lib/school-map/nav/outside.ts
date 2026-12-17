// Routes between the school and places in Wandlitz (shops, stations, addresses, the user's position): the school part
// runs over the school's own graph and raster (route.ts), the rest over the walking network of OpenStreetMap
// (streets.ts). They meet where the network runs past the school outside the fence (the streets in front of the
// gates, the bus stop, the car parks): every point of the network there is a possible crossing, and one search over
// the school's raster picks the best one – school part plus walk to the place.
//
// Route ends are strings (route-points.ts).

import { FENCE } from "../outdoor"
import { latLonToMap } from "../geo"
import type { Vec } from "../plan/types"
import type { Floor } from "../types"
import { outsideLabel as pointLabel, parsePoint, type RoutePoint } from "../route-points"
import { pathLength, pointInPolygon } from "./geometry"
import { CELL, cellAt, cellCenter, nearestFreeCell, navGraph, type NavGraph } from "./graph"
import { findRoute, METRES_PER_UNIT, type Route, type RouteOptions, type RouteResult, type RouteStep } from "./route"
import {
  WAY_KIND_LABEL,
  fromPoint,
  loadStreetNet,
  nearSegments,
  nodePos,
  segCost,
  walkBack,
  type StreetNet,
  type StreetTree,
} from "./streets"

const WALK_SPEED = 1.25 // m/s, as in route.ts


/** Route between any two ends; loads the walking network when an end lies outside the school. */
export async function planRoute(fromId: string, toId: string, opts: RouteOptions = {}, currentLevel: Floor = 2): Promise<RouteResult> {
  const from = parsePoint(fromId)
  const to = parsePoint(toId)
  if (from.kind === "schule" && to.kind === "schule") return findRoute(fromId, toId, opts, currentLevel)
  if (fromId === toId) return { ok: false, error: "Start und Ziel sind gleich." }
  const net = await loadStreetNet()
  const g = navGraph()
  const stepFree = Boolean(opts.accessible)

  if (from.kind !== "schule" && to.kind !== "schule") return streetOnly(net, from, to, stepFree, currentLevel, fromId, toId)

  const outside = from.kind !== "schule" ? from : (to as Exclude<RoutePoint, { kind: "schule" }>)
  const schoolId = from.kind === "schule" ? from.id : (to as { id: string }).id
  const label = pointLabel(outside)
  const p = latLonToMap(outside.latLon)

  // a point on the school grounds (the user standing in a courtyard): the raster alone
  if (pointInPolygon(p, FENCE)) {
    const c = nearestFreeCell(g.grid, p, 6)
    if (c < 0) return { ok: false, error: "Dein Standort liegt in einem Gebäude – wähle den Raum als Start." }
    const end = { label, cells: new Map([[c, 0]]) }
    const r = from.kind === "schule" ? findRoute(schoolId, end, opts, currentLevel) : findRoute(end, schoolId, opts, currentLevel)
    return r.ok ? { ok: true, route: { ...r.route, from: fromId, to: toId } } : r
  }

  const tree = fromPoint(net, p, stepFree, schoolBlock(net))
  const portals = crossings(g, net, tree)
  if (!portals.size) return { ok: false, error: "Zu diesem Ort wurde kein Fußweg gefunden." }
  const cells = new Map([...portals].map(([c, x]) => [c, x.cost]))
  const end = { label, cells, toward: p }
  const school = from.kind === "schule" ? findRoute(schoolId, end, opts, currentLevel) : findRoute(end, schoolId, opts, currentLevel)
  if (!school.ok) return school
  const r = school.route

  // the crossing the school part used: its last (or first) raster point
  const crossPoint = from.kind === "schule" ? r.steps[r.steps.length - 1].at : r.steps[0].at
  const portal = portals.get(cellAt(g.grid, crossPoint))
  if (!portal) return { ok: true, route: { ...r, from: fromId, to: toId } }
  const back = walkBack(net, tree, portal.node)
  // from the crossing along its segment to the node, then on to the place
  const points: Vec[] = [portal.at, ...back.points]
  const ways = [net.segWay[portal.seg], ...back.ways]
  const street = streetSteps(net, points, ways)

  if (from.kind === "schule") {
    // school part, then the streets to the place
    const steps = r.steps.slice(0, -1)
    const last = r.steps[r.steps.length - 1]
    const lead = last.metres
    const out = withStreets(steps, street, lead, last.level, label)
    return { ok: true, route: compose(r, out, [...r.legs, { level: "aussen", points }], fromId, toId, true) }
  }
  // from the place along the streets, then the school part
  points.reverse()
  ways.reverse()
  const streetIn = streetSteps(net, points, ways)
  const first = r.steps[0]
  const startStep: RouteStep = { kind: "start", title: `Start: ${label}`, detail: outside.kind === "ort" ? undefined : "über GPS ermittelt, ungefähr", level: first.level, at: points[0], metres: 0 }
  const inner = r.steps.slice(1)
  const merged = [startStep, ...streetIn.steps.map((s) => ({ ...s, level: first.level }))]
  // the first school step takes the last street's length
  if (inner.length) inner[0] = { ...inner[0], metres: inner[0].metres + streetIn.tail, detail: inner[0].detail ?? streetIn.tailVia }
  return { ok: true, route: compose(r, [...merged, ...inner], [{ level: "aussen", points }, ...r.legs], fromId, toId, false) }
}

// ---------- pieces ----------

// nodes of the network on the school grounds are left out: the network must not cut across the school
let blockCache: { net: StreetNet; blocked: Uint8Array } | null = null
function schoolBlock(net: StreetNet) {
  if (blockCache?.net === net) return blockCache.blocked
  const n = net.first.length - 1
  const blocked = new Uint8Array(n)
  const xs = FENCE.map((p) => p[0])
  const ys = FENCE.map((p) => p[1])
  const box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
  for (let i = 0; i < n; i++) {
    const p = nodePos(net, i)
    if (p[0] < box[0] || p[0] > box[2] || p[1] < box[1] || p[1] > box[3]) continue
    if (pointInPolygon(p, FENCE)) blocked[i] = 1
  }
  blockCache = { net, blocked }
  return blocked
}

interface Crossing {
  cost: number
  // the network node the walk continues from, the segment and the point on it
  node: number
  seg: number
  at: Vec
}

/** points of the network within the school's raster (outside the fence, on walkable cells), sampled along the
 * segments: cell → cheapest walk from there to the place */
function crossings(g: NavGraph, net: StreetNet, tree: StreetTree) {
  const grid = g.grid
  const x0 = grid.x0
  const y0 = grid.y0
  const x1 = grid.x0 + grid.w * CELL
  const y1 = grid.y0 + grid.h * CELL
  const out = new Map<number, Crossing>()
  const seen = new Set<number>()
  for (let bx = Math.floor(x0 / net.cell); bx <= Math.floor(x1 / net.cell); bx++)
    for (let by = Math.floor(y0 / net.cell); by <= Math.floor(y1 / net.cell); by++)
      for (const s of net.buckets.get(`${bx}/${by}`) ?? []) {
        if (seen.has(s)) continue
        seen.add(s)
        const a = net.segA[s]
        const b = net.segB[s]
        const ca = tree.cost[a]
        const cb = tree.cost[b]
        if (!Number.isFinite(ca) && !Number.isFinite(cb)) continue
        const pa = nodePos(net, a)
        const pb = nodePos(net, b)
        const len = segCost(net, s)
        const n = Math.max(1, Math.ceil(Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) / CELL))
        for (let k = 0; k <= n; k++) {
          const t = k / n
          const p: Vec = [pa[0] + t * (pb[0] - pa[0]), pa[1] + t * (pb[1] - pa[1])]
          if (p[0] < x0 || p[0] >= x1 || p[1] < y0 || p[1] >= y1) continue
          if (pointInPolygon(p, FENCE)) continue
          let c = cellAt(grid, p)
          if (c < 0 || !Number.isFinite(grid.cost[c])) c = nearestFreeCell(grid, p, 1.5)
          if (c < 0 || pointInPolygon(cellCenter(grid, c), FENCE)) continue
          const viaA = ca + t * len
          const viaB = cb + (1 - t) * len
          const cost = Math.min(viaA, viaB)
          const best = out.get(c)
          if (!best || cost < best.cost) out.set(c, { cost, node: viaA <= viaB ? a : b, seg: s, at: p })
        }
      }
  return out
}

interface StreetPart {
  steps: RouteStep[]
  // length after the last step (to the end of the street part) and the way it runs along
  tail: number
  tailVia?: string
}

/** steps along the streets: one per change of street, named after the street it enters; short bits are merged */
function streetSteps(net: StreetNet, points: Vec[], ways: number[]): StreetPart {
  const name = (w: number) => (w < 0 ? null : (net.wayName[w] ?? WAY_KIND_LABEL[net.wayKind[w]]))
  // runs of the same name
  const runs: { name: string; at: Vec; metres: number }[] = []
  // the bit off the network (to a house door) belongs to the street next to it
  let pending = 0
  for (let i = 0; i < points.length - 1; i++) {
    const m = Math.hypot(points[i + 1][0] - points[i][0], points[i + 1][1] - points[i][1]) * METRES_PER_UNIT
    const nm = name(ways[i])
    const last = runs[runs.length - 1]
    if (nm === null) {
      if (last) last.metres += m
      else pending += m
    } else if (last && last.name === nm) last.metres += m
    else {
      runs.push({ name: nm, at: runs.length ? points[i] : points[0], metres: m + pending })
      pending = 0
    }
  }
  // bits under 25 m (a crossing, a short link path), and unnamed ones under 80 m, go to the run before
  const generic = new Set<string>(WAY_KIND_LABEL)
  for (let i = 1; i < runs.length; i++)
    if (runs[i].metres < 25 || (generic.has(runs[i].name) && runs[i].metres < 80)) {
      runs[i - 1].metres += runs[i].metres
      runs.splice(i, 1)
      i--
    }
  // an unnamed first bit (from the gate to the street) goes to the street after it
  if (runs.length > 1 && generic.has(runs[0].name) && runs[0].metres < 80) {
    runs[1] = { ...runs[1], at: runs[0].at, metres: runs[1].metres + runs[0].metres }
    runs.shift()
  }
  for (let i = 1; i < runs.length; i++)
    if (runs[i].name === runs[i - 1].name) {
      runs[i - 1].metres += runs[i].metres
      runs.splice(i, 1)
      i--
    }
  const steps: RouteStep[] = []
  let before = 0
  let prevName: string | undefined
  for (const run of runs) {
    steps.push({
      kind: "weg",
      title: `Weiter: ${run.name}`,
      detail: prevName ? `über ${prevName}` : undefined,
      level: 2,
      at: run.at,
      metres: Math.round(before),
    })
    before = run.metres
    prevName = run.name
  }
  return { steps, tail: Math.round(before), tailVia: prevName ? `über ${prevName}` : undefined }
}

/** school steps up to the crossing, then the streets, then the destination */
function withStreets(schoolSteps: RouteStep[], street: StreetPart, lead: number, level: Floor, label: string) {
  const steps = street.steps.map((s, i) => ({ ...s, level, metres: i === 0 ? s.metres + lead : s.metres }))
  const end = street.steps.length ? null : lead
  const goal: RouteStep = {
    kind: "ziel",
    title: `Ziel: ${label}`,
    detail: street.tailVia,
    level,
    at: [0, 0],
    metres: street.tail + (end ?? 0),
  }
  return [...schoolSteps, ...steps, goal]
}

function compose(school: Route, steps: RouteStep[], legs: Route["legs"], fromId: string, toId: string, toPlace: boolean): Route {
  // join neighbouring outdoor legs
  const joined: Route["legs"] = []
  for (const leg of legs) {
    const last = joined[joined.length - 1]
    if (last && last.level === "aussen" && leg.level === "aussen") last.points.push(...leg.points)
    else joined.push({ level: leg.level, points: [...leg.points] })
  }
  const lastLeg = joined[joined.length - 1]
  if (toPlace) steps[steps.length - 1] = { ...steps[steps.length - 1], at: lastLeg.points[lastLeg.points.length - 1] }
  const units = joined.reduce((s, l) => s + pathLength(l.points), 0)
  const metres = Math.round(units * METRES_PER_UNIT)
  const extra = school.seconds - school.metres / WALK_SPEED
  return { ...school, from: fromId, to: toId, legs: joined, steps, metres, seconds: Math.round(metres / WALK_SPEED + Math.max(0, extra)) }
}

/** both ends outside the school: the walking network alone */
function streetOnly(
  net: StreetNet,
  from: Exclude<RoutePoint, { kind: "schule" }>,
  to: Exclude<RoutePoint, { kind: "schule" }>,
  stepFree: boolean,
  level: Floor,
  fromId: string,
  toId: string
): RouteResult {
  const a = latLonToMap(from.latLon)
  const b = latLonToMap(to.latLon)
  const tree = fromPoint(net, b, stepFree, schoolBlock(net))
  let best: { cost: number; node: number; q: Vec; seg: number } | null = null
  const blocked = schoolBlock(net)
  for (const hit of nearSegments(net, a, 120, 3, stepFree)) {
    if (blocked[net.segA[hit.s]] || blocked[net.segB[hit.s]]) continue
    const len = segCost(net, hit.s)
    for (const [node, part] of [
      [net.segA[hit.s], hit.t],
      [net.segB[hit.s], 1 - hit.t],
    ] as const) {
      const cost = tree.cost[node] + part * len + hit.d * 1.2
      if (!best || cost < best.cost) best = { cost, node, q: hit.q, seg: hit.s }
    }
  }
  if (!best || !Number.isFinite(best.cost)) return { ok: false, error: "Zwischen diesen Orten wurde kein Fußweg gefunden." }
  const back = walkBack(net, tree, best.node)
  const points: Vec[] = [a, best.q, ...back.points]
  const ways = [-1, net.segWay[best.seg], ...back.ways]
  const street = streetSteps(net, points, ways)
  const steps: RouteStep[] = [
    { kind: "start", title: `Start: ${pointLabel(from)}`, level, at: a, metres: 0 },
    ...street.steps.map((s) => ({ ...s, level })),
    { kind: "ziel", title: `Ziel: ${pointLabel(to)}`, detail: street.tailVia, level, at: b, metres: street.tail },
  ]
  const metres = Math.round(pathLength(points) * METRES_PER_UNIT)
  return {
    ok: true,
    route: { from: fromId, to: toId, accessible: stepFree, legs: [{ level: "aussen", points }], steps, metres, seconds: Math.round(metres / WALK_SPEED), startLevel: level },
  }
}
