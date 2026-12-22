// Navigation graph of the school, built once on first use (about 50 ms).
//
// Inside: every room of the detailed plans is a walkable polygon; its walls are its edges (the engine draws every room
// edge as a wall), doors and wall openings connect the two rooms on either side. Each door has a point 0.3 inside each
// of its rooms; within a room the points are joined by the shortest walk through the room (pathInPolygon). Passing
// through a classroom, office or store room costs more than walking along a corridor, so routes keep to the corridors.
// The levels are joined by the stairs and lifts of LEVEL_LINKS.
// Outside: a raster of 0.5 units over all outdoor areas (courtyards, paths, lawns, sports grounds …, the rest inside
// the fence counts as unnamed ground); buildings, retaining walls and the fence block it, the gates open the fence. Doors
// in an outer wall hang on the nearest free cell in front of them.
// Escape stairs (`emergency` rooms and doors) are left out completely – they are only for emergencies.

import { roofFootprints } from "../data"
import {
  FENCE,
  GATES,
  LOWER_GROUND,
  OUTDOOR_AREAS,
  OUTDOOR_ID_PREFIX,
  OUTDOOR_PATHS,
  OUTDOOR_WALLS,
  STEEP_GROUND,
  STREETS,
  areaPolys,
  pathPolygon,
  streetPolygon,
} from "../outdoor"
import type { OutdoorKind } from "../outdoor"
import { labelBox, toMap } from "../plan/engine"
import { FLOOR_PLANS } from "../plan/index"
import type { FloorPlan, RoomKind, Vec } from "../plan/types"
import { parsePath } from "../svg-path"
import type { Floor, OutdoorGround } from "../types"
import { dist, distanceToSegment, pathInPolygon, pathLength, pointInPolygon } from "./geometry"
import { LEVEL_LINKS, NAV_PASSAGES, STEP_ROOMS, type LevelLink } from "./links"

// ---------- tuning ----------

// cost per unit walked through a room of this kind (start and destination room always count 1)
const ROOM_FACTOR: Record<RoomKind, number> = {
  flur: 1,
  foyer: 1,
  treppe: 1,
  halle: 1.5,
  aufzug: 2,
  unterricht: 4,
  fachraum: 4,
  sonstiges: 4,
  buero: 5,
  wc: 10,
  lager: 10,
  technik: 10,
}

// cost per unit walked outside, by surface; ground inside the fence without an area counts UNNAMED
const OUTDOOR_COST: Record<OutdoorKind, number> = {
  weg: 1,
  hof: 1,
  parkplatz: 1.1,
  strasse: 1.2,
  fahrrad: 1.2,
  wirtschaft: 1.2,
  sport: 1.3,
  treppe: 1.3,
  sand: 1.8,
  gruen: 3,
  muell: 3,
}
// hedges, shrubs and beds: a route rather walks 80 m around than through one, but may start or end there
const DENSE = 60
const UNNAMED = 1.6
// outside the fence everything costs twice as much: routes stay on the school grounds when they can
const OUTSIDE_FENCE = 2

// extra cost of a level change (units), on top of the walk to the stair or lift
export const STAIR_COST = 8
export const LIFT_COST = 16

// a door's walking point lies this far inside each of its rooms
const DOOR_INSET = 0.3

export const CELL = 0.5

// ---------- types ----------

export interface NavRoom {
  id: string
  floor: Floor
  name: string
  number?: string
  kind: RoomKind
  // display name of the building ("Haus 1") and the overall outline the plan replaces ("haus1")
  building: string
  buildingId?: string
  poly: Vec[]
  // walking point inside the room (middle of its largest rectangle) – start and end of routes
  anchor: Vec
  factor: number
  // steps inside the room: closed to step-free routes (STEP_ROOMS)
  steps: boolean
  // walking points in this room (doors, stairs, lifts)
  nodes: number[]
}

export interface NavNode {
  pos: Vec
  room: number
  kind: "tuer" | "ausgang" | "treppe" | "aufzug"
  // exits: middle of the door in the outer wall
  doorMid?: Vec
}

export interface NavEdge {
  to: number
  cost: number
  kind: "raum" | "tuer" | "treppe" | "aufzug"
}

export interface OutdoorGrid {
  x0: number
  y0: number
  w: number
  h: number
  // cost per unit; Infinity = blocked
  cost: Float32Array
  // outdoor stairs and steep ground (blocked for step-free routes)
  stairs: Uint8Array
  // index into `outdoorNames`, −1 = unnamed ground
  area: Int16Array
  // level of the ground (a `Floor`); 0 = slope or steps between two levels
  floor: Uint8Array
}

export interface NavGraph {
  rooms: NavRoom[]
  roomIndex: Map<string, number>
  nodes: NavNode[]
  adj: NavEdge[][]
  // walk between two nodes of one room (map points)
  roomPath: (a: number, b: number) => Vec[]
  links: { link: LevelLink; a: number; b: number }[]
  grid: OutdoorGrid
  // outdoor cells in front of exits: cell → [node, cost]
  cellExits: Map<number, [number, number][]>
  nodeExits: Map<number, [number, number]>
  outdoorNames: { id: string; name: string; kind: OutdoorKind }[]
  // buildings that have plans: id of the overall outline → room indices
  buildingRooms: Map<string, number[]>
}

// ---------- outdoor raster ----------

function fillPolygon(g: OutdoorGrid, poly: Vec[], fn: (cell: number) => void) {
  for (let j = 0; j < g.h; j++) {
    const y = g.y0 + (j + 0.5) * CELL
    const xs: number[] = []
    for (let i = 0, k = poly.length - 1; i < poly.length; k = i++) {
      const [xi, yi] = poly[i]
      const [xk, yk] = poly[k]
      if (yi > y !== yk > y) xs.push(xi + ((y - yi) * (xk - xi)) / (yk - yi))
    }
    if (xs.length < 2) continue
    xs.sort((a, b) => a - b)
    for (let p = 0; p + 1 < xs.length; p += 2) {
      const from = Math.max(0, Math.ceil((xs[p] - g.x0) / CELL - 0.5))
      const to = Math.min(g.w - 1, Math.floor((xs[p + 1] - g.x0) / CELL - 0.5))
      for (let i = from; i <= to; i++) fn(j * g.w + i)
    }
  }
}

export const cellCenter = (g: OutdoorGrid, c: number): Vec => [g.x0 + ((c % g.w) + 0.5) * CELL, g.y0 + (Math.floor(c / g.w) + 0.5) * CELL]

export const cellAt = (g: OutdoorGrid, [x, y]: Vec) => {
  const i = Math.floor((x - g.x0) / CELL)
  const j = Math.floor((y - g.y0) / CELL)
  return i < 0 || j < 0 || i >= g.w || j >= g.h ? -1 : j * g.w + i
}

// free cell nearest to p within `radius` units (−1 if none)
export function nearestFreeCell(g: OutdoorGrid, p: Vec, radius = 3, allowStairs = true) {
  const r = Math.ceil(radius / CELL)
  const ci = Math.floor((p[0] - g.x0) / CELL)
  const cj = Math.floor((p[1] - g.y0) / CELL)
  let best = -1
  let bestD = Infinity
  for (let j = cj - r; j <= cj + r; j++)
    for (let i = ci - r; i <= ci + r; i++) {
      if (i < 0 || j < 0 || i >= g.w || j >= g.h) continue
      const c = j * g.w + i
      if (!Number.isFinite(g.cost[c]) || (!allowStairs && g.stairs[c])) continue
      const d = dist(cellCenter(g, c), p)
      if (d < bestD && d <= radius) {
        bestD = d
        best = c
      }
    }
  return best
}

function buildGrid(names: NavGraph["outdoorNames"]): OutdoorGrid {
  const xs = FENCE.map((p) => p[0])
  const ys = FENCE.map((p) => p[1])
  // the fence plus a margin for the streets and the car park in front of the Sporthalle
  const x0 = Math.floor(Math.min(...xs) - 30)
  const y0 = Math.floor(Math.min(...ys) - 12)
  const w = Math.ceil((Math.max(...xs) + 16 - x0) / CELL)
  const h = Math.ceil((Math.max(...ys) + 12 - y0) / CELL)
  const g: OutdoorGrid = {
    x0,
    y0,
    w,
    h,
    cost: new Float32Array(w * h).fill(Infinity),
    stairs: new Uint8Array(w * h),
    area: new Int16Array(w * h).fill(-1),
    floor: new Uint8Array(w * h),
  }
  const inside = new Uint8Array(w * h)
  fillPolygon(g, FENCE, (c) => {
    inside[c] = 1
    g.cost[c] = UNNAMED
    g.floor[c] = 2
  })
  fillPolygon(g, LOWER_GROUND, (c) => (g.floor[c] = 1))
  const paint = (shape: { id: string; name: string; ground: OutdoorGround; dense?: true }, kind: OutdoorKind, polys: Vec[][]) => {
    const { id, name, ground } = shape
    const idx = names.length
    names.push({ id: OUTDOOR_ID_PREFIX + id, name, kind })
    for (const poly of polys)
      fillPolygon(g, poly, (c) => {
        g.cost[c] = shape.dense ? DENSE : OUTDOOR_COST[kind]
        g.area[c] = idx
        g.stairs[c] = kind === "treppe" || (kind === "gruen" && ground === "hang") ? 1 : 0
        g.floor[c] = ground === "hang" ? 0 : ground
      })
  }
  // same order as on the map: streets, paths, then the areas (a later area lies on top, holes come out right)
  for (const s of STREETS) paint(s, "strasse", [streetPolygon(s)])
  for (const p of OUTDOOR_PATHS) paint(p, "weg", [pathPolygon(p)])
  for (const a of OUTDOOR_AREAS) paint(a, a.kind, areaPolys(a))
  for (const poly of STEEP_GROUND) fillPolygon(g, poly, (c) => (g.stairs[c] = 1))
  for (let c = 0; c < w * h; c++) if (!inside[c] && Number.isFinite(g.cost[c])) g.cost[c] *= OUTSIDE_FENCE
  // buildings that stand on the ground (cellars reaching under a courtyard do not block it)
  for (const d of roofFootprints[2]) for (const ring of parsePath(d)) fillPolygon(g, ring, (c) => (g.cost[c] = Infinity))
  // cells closer than `width` to a line are closed, except where `open` says so
  const block = (a: Vec, b: Vec, width: number, open?: (p: Vec) => boolean) => {
    const i0 = Math.max(0, Math.floor((Math.min(a[0], b[0]) - 1 - x0) / CELL))
    const i1 = Math.min(w - 1, Math.ceil((Math.max(a[0], b[0]) + 1 - x0) / CELL))
    const j0 = Math.max(0, Math.floor((Math.min(a[1], b[1]) - 1 - y0) / CELL))
    const j1 = Math.min(h - 1, Math.ceil((Math.max(a[1], b[1]) + 1 - y0) / CELL))
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const c = j * w + i
        const p = cellCenter(g, c)
        if (distanceToSegment(p, a, b) < width && !open?.(p)) g.cost[c] = Infinity
      }
  }
  // the fence, open where its nearest point lies in a gate (over the gate's whole width, also for narrow ones)
  const inGate = (p: Vec) =>
    GATES.some(({ line: [a, b] }) => {
      const t = ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2)
      return t > 0 && t < 1 && distanceToSegment(p, a, b) < 0.45
    })
  FENCE.forEach((a, k) => block(a, FENCE[(k + 1) % FENCE.length], 0.45, inGate))
  // retaining walls and railings: just wide enough that no step crosses them (half a cell's diagonal)
  for (const { line } of OUTDOOR_WALLS) for (let k = 0; k + 1 < line.length; k++) block(line[k], line[k + 1], 0.36)
  return g
}

// ---------- build ----------

// longest stretch of wall two room outlines share (map units): its middle, direction and length
function sharedWall(A: Vec[], B: Vec[]) {
  let best: { mid: Vec; dir: Vec; length: number } | null = null
  A.forEach((p, i) => {
    const q = A[(i + 1) % A.length]
    const L = dist(p, q)
    if (L < 1e-9) return
    const d: Vec = [(q[0] - p[0]) / L, (q[1] - p[1]) / L]
    const off = (x: Vec) => Math.abs((x[0] - p[0]) * d[1] - (x[1] - p[1]) * d[0])
    const along = (x: Vec) => (x[0] - p[0]) * d[0] + (x[1] - p[1]) * d[1]
    B.forEach((u, k) => {
      const v = B[(k + 1) % B.length]
      if (off(u) > 0.08 || off(v) > 0.08) return
      const lo = Math.max(0, Math.min(along(u), along(v)))
      const hi = Math.min(L, Math.max(along(u), along(v)))
      if (hi - lo > (best?.length ?? 0)) {
        const t = (lo + hi) / 2
        best = { mid: [p[0] + d[0] * t, p[1] + d[1] * t], dir: d, length: hi - lo }
      }
    })
  })
  return best as { mid: Vec; dir: Vec; length: number } | null
}

function anchorOf(poly: Vec[], local: Vec[], plan: FloorPlan): Vec {
  const b = labelBox(local)
  const c = toMap(plan.frame, [(b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2])
  if (pointInPolygon(c, poly)) return c
  const n = poly.length
  const m: Vec = [poly.reduce((s, p) => s + p[0], 0) / n, poly.reduce((s, p) => s + p[1], 0) / n]
  return pointInPolygon(m, poly) ? m : poly[0]
}

function build(): NavGraph {
  const rooms: NavRoom[] = []
  const roomIndex = new Map<string, number>()
  const emergencyRooms = new Set<string>()
  const buildingRooms = new Map<string, number[]>()
  for (const plan of FLOOR_PLANS)
    for (const r of plan.rooms) {
      const id = `${plan.id}-${r.key}`
      if (r.emergency) {
        emergencyRooms.add(id)
        continue
      }
      const poly = r.poly.map((p) => toMap(plan.frame, p))
      roomIndex.set(id, rooms.length)
      for (const b of plan.replaces) buildingRooms.set(b, [...(buildingRooms.get(b) ?? []), rooms.length])
      rooms.push({
        id,
        floor: plan.floor,
        name: r.name,
        number: r.number,
        kind: r.kind,
        building: plan.buildingName,
        buildingId: plan.replaces[0],
        poly,
        anchor: anchorOf(poly, r.poly, plan),
        factor: ROOM_FACTOR[r.kind],
        steps: STEP_ROOMS.some((s) => s.id === id),
        nodes: [],
      })
    }
  const emergencyPolys = FLOOR_PLANS.flatMap((plan) =>
    plan.rooms.filter((r) => r.emergency).map((r) => ({ floor: plan.floor, poly: r.poly.map((p) => toMap(plan.frame, p)) }))
  )

  const nodes: NavNode[] = []
  const adj: NavEdge[][] = []
  const addNode = (n: NavNode) => {
    nodes.push(n)
    adj.push([])
    rooms[n.room].nodes.push(nodes.length - 1)
    return nodes.length - 1
  }
  const connect = (a: number, b: number, cost: number, kind: NavEdge["kind"]) => {
    adj[a].push({ to: b, cost, kind })
    adj[b].push({ to: a, cost, kind })
  }
  const roomAt = (floor: Floor, p: Vec) => rooms.findIndex((r) => r.floor === floor && pointInPolygon(p, r.poly))
  const inEmergency = (floor: Floor, p: Vec) => emergencyPolys.some((e) => e.floor === floor && pointInPolygon(p, e.poly))

  // an opening with steps in it is listed in NAV_PASSAGES (below), where step-free routes do not use it
  const stepPassages = new Set(NAV_PASSAGES.filter((p) => p.steps).flatMap((p) => [`${p.a}|${p.b}`, `${p.b}|${p.a}`]))

  // doors and openings
  const exits: { node: number; out: Vec }[] = []
  for (const plan of FLOOR_PLANS) {
    const portals: { a: Vec; b: Vec }[] = [
      ...(plan.doors ?? []).filter((d) => !d.emergency).map((d) => ({ a: d.hinge, b: d.close })),
      ...(plan.openings ?? []).map(([a, b]) => ({ a, b })),
    ]
    for (const { a, b } of portals) {
      const mid: Vec = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
      const L = dist(a, b)
      const n: Vec = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]
      const side = (k: number): Vec => toMap(plan.frame, [mid[0] + n[0] * k, mid[1] + n[1] * k])
      const p1 = side(DOOR_INSET)
      const p2 = side(-DOOR_INSET)
      if (inEmergency(plan.floor, p1) || inEmergency(plan.floor, p2)) continue
      const r1 = roomAt(plan.floor, p1)
      const r2 = roomAt(plan.floor, p2)
      if (r1 >= 0 && r2 >= 0) {
        if (r1 === r2 || stepPassages.has(`${rooms[r1].id}|${rooms[r2].id}`)) continue
        connect(addNode({ pos: p1, room: r1, kind: "tuer" }), addNode({ pos: p2, room: r2, kind: "tuer" }), 2 * DOOR_INSET, "tuer")
      } else if (r1 >= 0 || r2 >= 0) {
        const inner = r1 >= 0 ? p1 : p2
        const room = r1 >= 0 ? r1 : r2
        const node = addNode({ pos: inner, room, kind: "ausgang", doorMid: toMap(plan.frame, mid) })
        exits.push({ node, out: side(r1 >= 0 ? -2 * DOOR_INSET : 2 * DOOR_INSET) })
      }
    }
  }

  // passages the plans do not draw: lift doors and the listed open passages
  const passage = (ra: number, rb: number, steps = false) => {
    const s = sharedWall(rooms[ra].poly, rooms[rb].poly)
    if (!s) return false
    const n: Vec = [-s.dir[1], s.dir[0]]
    const p1: Vec = [s.mid[0] + n[0] * DOOR_INSET, s.mid[1] + n[1] * DOOR_INSET]
    const p2: Vec = [s.mid[0] - n[0] * DOOR_INSET, s.mid[1] - n[1] * DOOR_INSET]
    const [pa, pb] = pointInPolygon(p1, rooms[ra].poly) ? [p1, p2] : [p2, p1]
    // a few steps: an edge of kind "treppe" on one level (closed to step-free routes, no change of level)
    connect(addNode({ pos: pa, room: ra, kind: "tuer" }), addNode({ pos: pb, room: rb, kind: "tuer" }), steps ? 2 * DOOR_INSET + 1 : 2 * DOOR_INSET, steps ? "treppe" : "tuer")
    return true
  }
  for (const p of NAV_PASSAGES) {
    const ra = roomIndex.get(p.a)
    const rb = roomIndex.get(p.b)
    if (ra === undefined || rb === undefined || !passage(ra, rb, p.steps)) throw new Error(`Navigation: Durchgang ${p.a} ↔ ${p.b} passt nicht`)
  }
  rooms.forEach((lift, ri) => {
    if (lift.kind !== "aufzug" || lift.nodes.length) return
    const TRAFFIC: RoomKind[] = ["flur", "foyer", "treppe"]
    const best = rooms
      .map((r, i) => ({ i, s: r.floor === lift.floor && i !== ri && TRAFFIC.includes(r.kind) ? sharedWall(lift.poly, r.poly) : null }))
      .filter((c) => c.s && c.s.length > 0.6)
      .sort((a, b) => b.s!.length - a.s!.length)[0]
    if (best) passage(ri, best.i)
  })

  // stairs and lifts between the levels
  const links: NavGraph["links"] = []
  const stairCentres = FLOOR_PLANS.flatMap((plan) =>
    (plan.stairs ?? []).map((s) => toMap(plan.frame, [(s.rect[0] + s.rect[2]) / 2, (s.rect[1] + s.rect[3]) / 2]))
  )
  for (const link of LEVEL_LINKS) {
    const ra = roomIndex.get(link.lower)
    const rb = roomIndex.get(link.upper)
    if (ra === undefined || rb === undefined) throw new Error(`Navigation: Raum ${ra === undefined ? link.lower : link.upper} gibt es nicht`)
    const A = rooms[ra]
    const B = rooms[rb]
    let pa = A.anchor
    let pb = B.anchor
    if (link.kind === "treppe") {
      const shared = stairCentres.filter((c) => pointInPolygon(c, A.poly) && pointInPolygon(c, B.poly))
      if (shared.length) {
        const c: Vec = [shared.reduce((s, p) => s + p[0], 0) / shared.length, shared.reduce((s, p) => s + p[1], 0) / shared.length]
        pa = c
        pb = c
      }
    }
    const a = addNode({ pos: pa, room: ra, kind: link.kind })
    const b = addNode({ pos: pb, room: rb, kind: link.kind })
    connect(a, b, link.kind === "treppe" ? STAIR_COST : LIFT_COST, link.kind)
    links.push({ link, a, b })
  }

  // walks within the rooms
  const paths = new Map<string, Vec[]>()
  rooms.forEach((room) => {
    const ns = room.nodes
    for (let i = 0; i < ns.length; i++)
      for (let k = i + 1; k < ns.length; k++) {
        const p = pathInPolygon(nodes[ns[i]].pos, nodes[ns[k]].pos, room.poly)
        if (!p) continue
        paths.set(`${ns[i]}-${ns[k]}`, p)
        connect(ns[i], ns[k], pathLength(p) * room.factor, "raum")
      }
  })
  const roomPath = (a: number, b: number): Vec[] => {
    const p = paths.get(a < b ? `${a}-${b}` : `${b}-${a}`)
    if (!p) return [nodes[a].pos, nodes[b].pos]
    return a < b ? p : [...p].reverse()
  }

  // outside
  const outdoorNames: NavGraph["outdoorNames"] = []
  const grid = buildGrid(outdoorNames)
  const cellExits = new Map<number, [number, number][]>()
  const nodeExits = new Map<number, [number, number]>()
  for (const { node, out } of exits) {
    const c = nearestFreeCell(grid, out)
    if (c < 0) continue
    const cost = dist(nodes[node].pos, cellCenter(grid, c))
    nodeExits.set(node, [c, cost])
    cellExits.set(c, [...(cellExits.get(c) ?? []), [node, cost]])
  }

  for (const s of STEP_ROOMS) if (!roomIndex.has(s.id)) throw new Error(`Navigation: Raum ${s.id} (Stufen) gibt es nicht`)
  return { rooms, roomIndex, nodes, adj, roomPath, links, grid, cellExits, nodeExits, outdoorNames, buildingRooms }
}

let cached: NavGraph | null = null
export const navGraph = (): NavGraph => (cached ??= build())
