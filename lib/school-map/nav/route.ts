// Shortest route between two places of the map (rooms, outdoor areas, whole buildings): one A* run over the room
// graph and the outdoor raster together, then the route as lines per level and as a short description in steps.

import { floorLabels } from "../constants"
import { buildingsById } from "../data"
import { GROUND_METRES_PER_UNIT } from "../geo"
import { FENCE, GATES, OUTDOOR_ID_PREFIX } from "../outdoor"
import type { Vec } from "../plan/types"
import { parsePath } from "../svg-path"
import type { Floor } from "../types"
import { dist, pathInPolygon, pathLength, pointInPolygon } from "./geometry"
import { CELL, cellAt, cellCenter, nearestFreeCell, navGraph, type NavGraph } from "./graph"

// metres on the ground per map unit (from the georeference, geo.ts)
export const METRES_PER_UNIT = GROUND_METRES_PER_UNIT
const WALK_SPEED = 1.25 // m/s
const STAIR_SECONDS = 20
const LIFT_SECONDS = 40

export type RouteLevel = Floor | "aussen"

export interface RouteLeg {
  level: RouteLevel
  points: Vec[]
}

export interface RouteStep {
  // weg: a street or path of Wandlitz on the way to or from a place outside the school
  kind: "start" | "treppe" | "aufzug" | "ausgang" | "eingang" | "tor" | "weg" | "ziel"
  title: string
  detail?: string
  // level on which the step happens (outdoors: the level the ground there belongs to) and where
  level: Floor
  at: Vec
  // stairs and lifts: direction, level and point of arrival
  up?: boolean
  toLevel?: Floor
  toAt?: Vec
  // metres walked since the previous step
  metres: number
}

export interface Route {
  from: string
  to: string
  accessible: boolean
  legs: RouteLeg[]
  steps: RouteStep[]
  metres: number
  seconds: number
  startLevel: Floor
}

export type RouteResult = { ok: true; route: Route } | { ok: false; error: string }

export interface RouteOptions {
  // without stairs (lifts and ramps only)
  accessible?: boolean
}

/** A route end given by raster cells, each with a cost to add (where the walking network of Wandlitz joins the
 * school's raster, see outside.ts). */
export interface CellEnd {
  label: string
  cells: Map<number, number>
  // where the walk from the cells finally leads (the place): guides the search; every cost of a cell must be at least
  // TOWARD_FACTOR × its straight distance to this point
  toward?: Vec
}

/** lowest cost per unit anywhere (footpaths of the walking network): the straight distance times this is a lower
 * bound of the remaining cost, so the search stays exact */
export const TOWARD_FACTOR = 0.95

/** a place of the map by id, or raster cells */
export type RouteEnd = string | CellEnd

// ---------- ends of a route ----------

interface End {
  label: string
  // rooms: start/end at the room's walking point
  rooms: number[]
  // whole building: any of its rooms counts, no walk to a room's middle
  wholeBuilding?: boolean
  // outdoor: cells
  cells: number[]
  // single point for the heuristic and the display
  point: Vec
  level: Floor
  // raster ends: cost added when the route starts or ends in the cell
  cellCost?: Map<number, number>
  toward?: Vec
}

// "215 Fachraum Chemie"; names that already hold the number ("Unterrichtsraum 050") stay as they are
const roomLabel = (g: NavGraph, r: number) => {
  const room = g.rooms[r]
  return room.number && !room.name.includes(room.number) ? `${room.number} ${room.name}` : room.name
}

// "Flur (Haus 2)", "Windfang (Eingang, Feldschule)"; "Foyer Haus 1" names its building already
const withBuilding = (label: string, building: string) =>
  label.includes(building) ? label : label.endsWith(")") ? `${label.slice(0, -1)}, ${building})` : `${label} (${building})`

// level of the ground in a raster cell; null on slopes and steps between two levels
const groundLevel = (g: NavGraph, cell: number) => (g.grid.floor[cell] || null) as Floor | null

function resolve(g: NavGraph, end: RouteEnd, currentLevel: Floor): End | null {
  if (typeof end !== "string") {
    if (!end.cells.size) return null
    let best = -1
    for (const [c, cost] of end.cells) if (best < 0 || cost < end.cells.get(best)!) best = c
    return { label: end.label, rooms: [], cells: [...end.cells.keys()], cellCost: end.cells, point: cellCenter(g.grid, best), level: groundLevel(g, best) ?? currentLevel, toward: end.toward }
  }
  const id = end
  const b = buildingsById[id]
  const r = g.roomIndex.get(id)
  if (r !== undefined) {
    const room = g.rooms[r]
    return { label: roomLabel(g, r), rooms: [r], cells: [], point: room.anchor, level: room.floor }
  }
  // safety signs: the room they hang in
  if (b?.geometry.kind === "icon") {
    const { cx, cy } = b.geometry
    const floor = ([1, 2, 3] as Floor[]).find((f) => b.floors[f].clickable) ?? currentLevel
    const ri = g.rooms.findIndex((room) => room.floor === floor && pointInPolygon([cx, cy], room.poly))
    if (ri >= 0) return { label: b.planRoom?.name ?? b.name, rooms: [ri], cells: [], point: g.rooms[ri].anchor, level: floor }
    return null
  }
  if (id.startsWith(OUTDOOR_ID_PREFIX)) {
    const idx = g.outdoorNames.findIndex((n) => n.id === id)
    if (idx < 0) return null
    const cells: number[] = []
    for (let c = 0; c < g.grid.area.length; c++) if (g.grid.area[c] === idx && Number.isFinite(g.grid.cost[c])) cells.push(c)
    if (!cells.length) return null
    const n = cells.length
    const m: Vec = [0, 0]
    for (const c of cells) {
      const p = cellCenter(g.grid, c)
      m[0] += p[0] / n
      m[1] += p[1] / n
    }
    // the cell nearest to the middle stands for the area
    const middle = cells.reduce((best, c) => (dist(cellCenter(g.grid, c), m) < dist(cellCenter(g.grid, best), m) ? c : best))
    return { label: g.outdoorNames[idx].name, rooms: [], cells, point: cellCenter(g.grid, middle), level: groundLevel(g, middle) ?? currentLevel }
  }
  const rooms = g.buildingRooms.get(id)
  if (rooms?.length) {
    const levels = rooms.map((ri) => g.rooms[ri].floor)
    const level = levels.includes(currentLevel) ? currentLevel : levels[0]
    const n = rooms.length
    const point: Vec = [rooms.reduce((s, ri) => s + g.rooms[ri].anchor[0], 0) / n, rooms.reduce((s, ri) => s + g.rooms[ri].anchor[1], 0) / n]
    return { label: b?.shortName ?? id, rooms, wholeBuilding: true, cells: [], point, level }
  }
  // buildings without a plan: the free cells right in front of their outline
  if (b?.geometry.kind === "path") {
    const rings = parsePath(b.geometry.d)
    const cells: number[] = []
    for (const ring of rings)
      ring.forEach((p, i) => {
        const q = ring[(i + 1) % ring.length]
        const steps = Math.max(1, Math.ceil(dist(p, q) / CELL))
        for (let k = 0; k <= steps; k++) {
          const c = nearestFreeCell(g.grid, [p[0] + ((q[0] - p[0]) * k) / steps, p[1] + ((q[1] - p[1]) * k) / steps], 1.5)
          if (c >= 0 && !cells.includes(c)) cells.push(c)
        }
      })
    if (!cells.length) return null
    const all = rings.flat()
    const point: Vec = [all.reduce((s, p) => s + p[0], 0) / all.length, all.reduce((s, p) => s + p[1], 0) / all.length]
    return { label: b.shortName, rooms: [], cells, point, level: currentLevel }
  }
  return null
}

// ---------- search ----------

class Heap {
  keys = new Float64Array(1024)
  vals = new Int32Array(1024)
  size = 0
  push(k: number, v: number) {
    if (this.size === this.keys.length) {
      const k2 = new Float64Array(this.size * 2)
      const v2 = new Int32Array(this.size * 2)
      k2.set(this.keys)
      v2.set(this.vals)
      this.keys = k2
      this.vals = v2
    }
    let i = this.size++
    while (i > 0) {
      const p = (i - 1) >> 1
      if (this.keys[p] <= k) break
      this.keys[i] = this.keys[p]
      this.vals[i] = this.vals[p]
      i = p
    }
    this.keys[i] = k
    this.vals[i] = v
  }
  pop(): number {
    const top = this.vals[0]
    const k = this.keys[--this.size]
    const v = this.vals[this.size]
    let i = 0
    for (;;) {
      let c = 2 * i + 1
      if (c >= this.size) break
      if (c + 1 < this.size && this.keys[c + 1] < this.keys[c]) c++
      if (this.keys[c] >= k) break
      this.keys[i] = this.keys[c]
      this.vals[i] = this.vals[c]
      i = c
    }
    this.keys[i] = k
    this.vals[i] = v
    return top
  }
}

const NB: [number, number, number][] = [
  [1, 0, 1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, 1],
  [1, 1, Math.SQRT2],
  [1, -1, Math.SQRT2],
  [-1, 1, Math.SQRT2],
  [-1, -1, Math.SQRT2],
]

const SOURCE = -2

export function findRoute(fromEnd: RouteEnd, toEnd: RouteEnd, opts: RouteOptions = {}, currentLevel: Floor = 2): RouteResult {
  const g = navGraph()
  const accessible = Boolean(opts.accessible)
  const from = resolve(g, fromEnd, currentLevel)
  const to = resolve(g, toEnd, currentLevel)
  if (!from) return { ok: false, error: "Für den Start lässt sich kein Weg berechnen." }
  if (!to) return { ok: false, error: "Für das Ziel lässt sich kein Weg berechnen." }
  const fromId = typeof fromEnd === "string" ? fromEnd : ""
  const toId = typeof toEnd === "string" ? toEnd : ""
  if (fromId && fromId === toId) return { ok: false, error: "Start und Ziel sind gleich." }

  const nIn = g.nodes.length
  const { grid } = g
  const nCells = grid.w * grid.h
  const T = nIn + nCells
  const total = T + 1
  const d = new Float64Array(total).fill(Infinity)
  const prev = new Int32Array(total).fill(-1)
  const closed = new Uint8Array(total)
  const heap = new Heap()
  const pos = (v: number): Vec => (v < nIn ? g.nodes[v].pos : cellCenter(grid, v - nIn))
  const single = !to.wholeBuilding && to.rooms.length === 1 && !to.cells.length
  const toward = to.toward
  const h = (v: number) => (v === T ? 0 : single ? dist(pos(v), to.point) : toward ? TOWARD_FACTOR * dist(pos(v), toward) : 0)
  const relax = (v: number, nd: number, from: number) => {
    if (nd < d[v] - 1e-9) {
      d[v] = nd
      prev[v] = from
      heap.push(nd + h(v), v)
    }
  }
  const startRooms = new Set(from.rooms)
  const targetRooms = new Set(to.rooms)
  const targetCells = new Set(to.cells)
  // step-free: no stairs, no walking through a room with steps (unless the route starts or ends there)
  const roomBlocked = (r: number) => accessible && g.rooms[r].steps && !startRooms.has(r) && !targetRooms.has(r)
  const toAnchor = new Map<number, Vec[]>()

  // sources
  if (from.rooms.length) {
    for (const r of from.rooms)
      for (const v of g.rooms[r].nodes) {
        if (from.wholeBuilding) relax(v, 0, SOURCE)
        else {
          const p = pathInPolygon(g.rooms[r].anchor, g.nodes[v].pos, g.rooms[r].poly)
          if (p) relax(v, pathLength(p), SOURCE)
        }
      }
  } else {
    // outdoor: the area's representative cell, or for buildings without a plan every cell in front of them
    const cells = fromId.startsWith(OUTDOOR_ID_PREFIX) ? [cellAt(grid, from.point)] : from.cells
    for (const c of cells) if (c >= 0) relax(nIn + c, from.cellCost?.get(c) ?? 0, SOURCE)
  }

  while (heap.size) {
    const v = heap.pop()
    if (closed[v]) continue
    closed[v] = 1
    if (v === T) break
    const dv = d[v]
    if (v < nIn) {
      const node = g.nodes[v]
      const r = node.room
      for (const e of g.adj[v]) {
        if (accessible && e.kind === "treppe") continue
        if (e.kind === "raum" && roomBlocked(r)) continue
        // walking through the start or destination room counts like a corridor
        const cost = e.kind === "raum" && (startRooms.has(r) || targetRooms.has(r)) ? e.cost / g.rooms[r].factor : e.cost
        relax(e.to, dv + cost, v)
      }
      const ex = g.nodeExits.get(v)
      if (ex && !(accessible && grid.stairs[ex[0]])) relax(nIn + ex[0], dv + ex[1], v)
      if (targetRooms.has(r)) {
        if (to.wholeBuilding) relax(T, dv, v)
        else {
          const p = pathInPolygon(node.pos, g.rooms[r].anchor, g.rooms[r].poly)
          if (p) {
            if (dv + pathLength(p) < d[T]) toAnchor.set(v, p)
            relax(T, dv + pathLength(p), v)
          }
        }
      }
    } else {
      const c = v - nIn
      if (targetCells.has(c)) relax(T, dv + (to.cellCost?.get(c) ?? 0), v)
      const i = c % grid.w
      const j = (c - i) / grid.w
      const cc = grid.cost[c]
      for (const [di, dj, len] of NB) {
        const ni = i + di
        const nj = j + dj
        if (ni < 0 || nj < 0 || ni >= grid.w || nj >= grid.h) continue
        const n = nj * grid.w + ni
        const nc = grid.cost[n]
        if (!Number.isFinite(nc) || (accessible && grid.stairs[n])) continue
        // no cutting corners past a blocked cell
        if (di && dj && (!Number.isFinite(grid.cost[j * grid.w + ni]) || !Number.isFinite(grid.cost[nj * grid.w + i]))) continue
        relax(nIn + n, dv + len * CELL * (cc + nc) / 2, v)
      }
      for (const [node, cost] of g.cellExits.get(c) ?? []) relax(node, dv + cost, v)
    }
  }
  if (!Number.isFinite(d[T])) {
    return {
      ok: false,
      error: accessible ? "Es gibt keinen Weg ohne Treppen zwischen diesen Orten." : "Zwischen diesen Orten wurde kein Weg gefunden.",
    }
  }

  // chain of nodes and cells from the start to the destination
  const chain: number[] = []
  for (let v = prev[T]; v !== SOURCE && v >= 0; v = prev[v]) chain.unshift(v)
  return { ok: true, route: describe(g, fromId, toId, from, to, chain, toAnchor, accessible) }
}

// ---------- geometry and description of the route ----------

// straightens the outdoor stretch: from each point on to the farthest one in plain sight that does not cross a more
// expensive surface than the raster route did in between
function smooth(g: NavGraph, cells: number[], accessible: boolean): Vec[] {
  const { grid } = g
  const pts = cells.map((c) => cellCenter(grid, c))
  if (pts.length < 3) return pts
  const clear = (a: number, b: number) => {
    let max = 0
    for (let k = a; k <= b; k++) max = Math.max(max, grid.cost[cells[k]])
    const p = pts[a]
    const q = pts[b]
    const n = Math.ceil(dist(p, q) / (CELL / 3))
    for (let k = 1; k < n; k++) {
      const c = cellAt(grid, [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n])
      if (c < 0 || !(grid.cost[c] <= max + 1e-6) || (accessible && grid.stairs[c])) return false
    }
    return true
  }
  const out: Vec[] = [pts[0]]
  let a = 0
  while (a < pts.length - 1) {
    let b = pts.length - 1
    while (b > a + 1 && !clear(a, b)) b--
    out.push(pts[b])
    a = b
  }
  return out
}

function describe(
  g: NavGraph,
  fromId: string,
  toId: string,
  from: End,
  to: End,
  chain: number[],
  toAnchor: Map<number, Vec[]>,
  accessible: boolean
): Route {
  const nIn = g.nodes.length
  const isCell = (v: number) => v >= nIn
  const levelOf = (v: number): RouteLevel => (isCell(v) ? "aussen" : g.rooms[g.nodes[v].room].floor)

  // legs
  const legs: RouteLeg[] = []
  const add = (level: RouteLevel, pts: Vec[]) => {
    const last = legs[legs.length - 1]
    if (last && last.level === level) {
      for (const p of pts) if (dist(last.points[last.points.length - 1], p) > 1e-6) last.points.push(p)
    } else legs.push({ level, points: [...pts] })
  }
  const first = chain[0]
  if (!isCell(first) && from.rooms.length && !from.wholeBuilding) {
    const room = g.rooms[g.nodes[first].room]
    add(room.floor, pathInPolygon(room.anchor, g.nodes[first].pos, room.poly) ?? [room.anchor, g.nodes[first].pos])
  }
  for (let k = 0; k < chain.length; k++) {
    const v = chain[k]
    const next = chain[k + 1]
    if (isCell(v)) {
      // a whole outdoor stretch at once
      let e = k
      while (e + 1 < chain.length && isCell(chain[e + 1])) e++
      const pts = smooth(g, chain.slice(k, e + 1).map((c) => c - nIn), accessible)
      const before = k > 0 ? g.nodes[chain[k - 1]] : null
      const after = e + 1 < chain.length ? g.nodes[chain[e + 1]] : null
      add("aussen", [...(before?.doorMid ? [before.doorMid] : []), ...pts, ...(after?.doorMid ? [after.doorMid] : [])])
      k = e
      continue
    }
    const node = g.nodes[v]
    const level = levelOf(v)
    if (next === undefined) {
      add(level, toAnchor.get(v) ?? [node.pos])
      continue
    }
    if (isCell(next)) {
      add(level, [node.pos, ...(node.doorMid ? [node.doorMid] : [])])
      continue
    }
    const nn = g.nodes[next]
    if (nn.room === node.room) add(level, g.roomPath(v, next))
    else if (levelOf(next) === level) add(level, [node.pos, nn.pos])
    else add(level, [node.pos])
  }

  // steps
  const steps: RouteStep[] = []
  let walked = 0
  let lastAt: Vec | null = null
  let lastLevel: Floor = from.level
  const ridden = { stairs: 0, lifts: 0 }
  const track = (p: Vec) => {
    if (lastAt) walked += dist(lastAt, p)
    lastAt = p
  }
  const push = (s: Omit<RouteStep, "metres">) => {
    steps.push({ ...s, metres: Math.round(walked * METRES_PER_UNIT) })
    walked = 0
  }
  const startRoom = from.rooms.length && !from.wholeBuilding ? from.rooms[0] : -1
  const startPoint = !isCell(first) ? (startRoom >= 0 ? g.rooms[startRoom].anchor : g.nodes[first].pos) : cellCenter(g.grid, first - nIn)
  const startLevel: Floor = !isCell(first) ? g.rooms[g.nodes[first].room].floor : from.level
  lastAt = startPoint
  lastLevel = startLevel
  push({
    kind: "start",
    title: `Start: ${from.label}`,
    detail: startRoom >= 0 ? `${g.rooms[startRoom].building} · ${floorLabels[g.rooms[startRoom].floor]}` : undefined,
    level: startLevel,
    at: startPoint,
  })
  // names of the rooms and outdoor areas passed since the last step, each once
  let through: string[] = []
  let seen = new Set<string>()
  let lastBuilding = startRoom >= 0 ? g.rooms[startRoom].building : ""
  const note = (key: string, name: string) => {
    if (seen.has(key)) return
    seen.add(key)
    through.push(name)
  }
  const noteRoom = (r: number) => {
    const room = g.rooms[r]
    // the lift or stairwell itself is named by the step
    if (room.kind === "aufzug") return
    if (seen.has(room.id)) return
    note(room.id, room.building !== lastBuilding ? withBuilding(roomLabel(g, r), room.building) : roomLabel(g, r))
    lastBuilding = room.building
  }
  const resetThrough = () => {
    through = []
    seen = new Set()
  }
  const via = () => (through.length ? `über ${through.join(", ")}` : undefined)
  // where a step arrives inside (entrance, end of stairs or lift ride): the walk from there starts with a turn hint
  const arrivals = new Map<number, { node: number; after: keyof typeof ARRIVAL_WORDS }>()
  // previous raster cell of an outdoor stretch, to see where the route passes a gate in the school fence
  let prevCell: Vec | null = null
  for (let k = 0; k < chain.length; k++) {
    const v = chain[k]
    const next = chain[k + 1]
    if (isCell(v)) {
      const here = cellCenter(g.grid, v - nIn)
      const gate = prevCell ? GATES.find((gt) => crossesGate(prevCell!, here, gt.line)) : undefined
      track(here)
      prevCell = here
      lastLevel = groundLevel(g, v - nIn) ?? lastLevel
      if (gate) {
        const [[ax, ay], [bx, by]] = gate.line
        push({
          kind: "tor",
          title: `Durch das ${gate.name} ${pointInPolygon(here, FENCE) ? "aufs Schulgelände" : "hinaus"}`,
          detail: via(),
          level: lastLevel,
          at: [(ax + bx) / 2, (ay + by) / 2],
        })
        resetThrough()
      }
      const a = g.grid.area[v - nIn]
      // start and destination areas are named by their own steps
      if (a >= 0 && g.outdoorNames[a].id !== fromId && g.outdoorNames[a].id !== toId) {
        note(g.outdoorNames[a].id, g.outdoorNames[a].name)
        lastBuilding = ""
      }
      if (next !== undefined && !isCell(next)) {
        const room = g.rooms[g.nodes[next].room]
        track(g.nodes[next].pos)
        push({ kind: "eingang", title: `Eingang ${room.building}`, detail: via(), level: room.floor, at: g.nodes[next].doorMid ?? g.nodes[next].pos })
        arrivals.set(steps.length - 1, { node: next, after: "drinnen" })
        lastLevel = room.floor
        lastBuilding = room.building
        resetThrough()
      }
      continue
    }
    prevCell = null
    const node = g.nodes[v]
    const room = g.rooms[node.room]
    track(node.pos)
    if (node.room !== startRoom && !targetRoomOf(to, node.room)) noteRoom(node.room)
    if (next === undefined) break
    if (isCell(next)) {
      track(node.doorMid ?? node.pos)
      push({ kind: "ausgang", title: `Ausgang ins Freie (${room.building})`, detail: via(), level: room.floor, at: node.doorMid ?? node.pos })
      resetThrough()
      continue
    }
    const nn = g.nodes[next]
    const nextLevel = g.rooms[nn.room].floor
    if (nextLevel !== room.floor) {
      const up = nextLevel > room.floor
      const lift = node.kind === "aufzug"
      if (lift) ridden.lifts++
      else ridden.stairs++
      // riding on (the lift to the next level, or the next flight from the same stairwell) is the same step
      let e = k + 1
      for (;;) {
        const a = chain[e + 1]
        const b = chain[e + 2]
        if (b === undefined || isCell(a) || isCell(b)) break
        const na = g.nodes[a]
        const nb = g.nodes[b]
        if (na.room !== g.nodes[chain[e]].room || na.kind !== node.kind) break
        if (g.rooms[nb.room].floor === g.rooms[na.room].floor) break
        e += 2
        if (lift) ridden.lifts++
        else ridden.stairs++
      }
      const finalLevel = g.rooms[g.nodes[chain[e]].room].floor
      push({
        kind: lift ? "aufzug" : "treppe",
        title: lift ? `Aufzug zu ${floorLabels[finalLevel]}` : `Treppe ${up ? "hinauf" : "hinunter"} zu ${floorLabels[finalLevel]}`,
        detail: via(),
        level: room.floor,
        at: node.pos,
        up,
        toLevel: finalLevel,
        toAt: g.nodes[chain[e]].pos,
      })
      arrivals.set(steps.length - 1, { node: chain[e], after: lift ? "aufzug" : up ? "oben" : "unten" })
      lastLevel = finalLevel
      resetThrough()
      lastAt = g.nodes[chain[e]].pos
      k = e - 1
    }
  }
  const endPoint = to.rooms.length && !to.wholeBuilding ? to.point : (() => {
    const lastV = chain[chain.length - 1]
    return isCell(lastV) ? cellCenter(g.grid, lastV - nIn) : g.nodes[lastV].pos
  })()
  track(endPoint)
  const endLevel: Floor = (() => {
    const lastV = chain[chain.length - 1]
    return isCell(lastV) ? lastLevel : g.rooms[g.nodes[lastV].room].floor
  })()
  push({ kind: "ziel", title: `Ziel: ${to.label}`, detail: via(), level: endLevel, at: endPoint })

  // which way to turn on leaving the start room and on entering the destination room (rooms behind a door, not corridors)
  const endRoom = !to.wholeBuilding && to.rooms.length === 1 ? to.rooms[0] : -1
  const startLeg = legs[0]
  const endLeg = legs[legs.length - 1]
  const leave =
    startRoom >= 0 && startRoom !== endRoom && BEHIND_DOOR(g.rooms[startRoom].kind) && startLeg.level !== "aussen"
      ? leaveTurn(startLeg.points, g.rooms[startRoom].poly, endRoom >= 0 ? g.rooms[endRoom].poly : null)
      : null
  const enter =
    endRoom >= 0 && endRoom !== startRoom && BEHIND_DOOR(g.rooms[endRoom].kind) && endLeg.level !== "aussen"
      ? enterTurn(endLeg.points, g.rooms[endRoom].poly, startRoom >= 0 ? g.rooms[startRoom].poly : null)
      : null
  if (leave) steps[1] = { ...steps[1], detail: [LEAVE_WORDS[leave], steps[1].detail].filter(Boolean).join(" ") }
  if (enter) {
    const last = steps[steps.length - 1]
    steps[steps.length - 1] = { ...last, detail: [last.detail, `${enter} hinein`].filter(Boolean).join(", ") }
  }
  // after an entrance: from the door's direction; after stairs or a lift: on leaving the stairwell or the lift
  for (const [s, { node: n, after }] of arrivals) {
    if (s + 1 >= steps.length) continue
    const node = g.nodes[n]
    const room = g.rooms[node.room]
    const leg = legs.find((l) => l.level === room.floor && dist(l.points[0], node.pos) < 1e-6)
    if (!leg) continue
    let turn: Turn | null = null
    if (after === "drinnen") {
      const ahead = node.doorMid ? pointAlong(leg.points, TURN_LOOK) : null
      turn = ahead && node.doorMid ? turnAt(node.doorMid, node.pos, ahead) : null
    } else if (room.kind === "treppe" || room.kind === "aufzug") {
      turn = leaveTurn(leg.points, room.poly, endRoom >= 0 ? g.rooms[endRoom].poly : null)
    }
    if (turn) {
      const step = steps[s + 1]
      steps[s + 1] = { ...step, detail: [`${ARRIVAL_WORDS[after]} ${LEAVE_WORDS[turn]}`, step.detail].filter(Boolean).join(" ") }
    }
  }

  const units = legs.reduce((s, l) => s + pathLength(l.points), 0)
  const metres = Math.round(units * METRES_PER_UNIT)
  const seconds = Math.round(metres / WALK_SPEED + ridden.stairs * STAIR_SECONDS + ridden.lifts * LIFT_SECONDS)
  return { from: fromId, to: toId, accessible, legs, steps, metres, seconds, startLevel }
}

// ---------- turns at the start and destination room ----------

type Turn = "links" | "halb links" | "geradeaus" | "halb rechts" | "rechts"
// rooms one leaves or enters through a door; in a corridor, foyer, hall or stairwell there is no "out of the door"
const BEHIND_DOOR = (kind: string) => !["flur", "foyer", "halle", "treppe", "aufzug"].includes(kind)
const ARRIVAL_WORDS = { drinnen: "drinnen", oben: "oben", unten: "unten", aufzug: "aus dem Aufzug" } as const
const LEAVE_WORDS: Record<Turn, string> = {
  links: "nach links",
  "halb links": "halb links",
  geradeaus: "geradeaus",
  "halb rechts": "halb rechts",
  rechts: "nach rechts",
}
// the direction after (before) a door is the chord to the point this many units further along the walk – about 5 m:
// right behind the door the line often bends around a corner first, which says little about where it heads
const TURN_LOOK = 4
// up to 30° from the door's direction counts as straight on, up to 60° as half left or right
const STRAIGHT_DEG = 30
const HALF_DEG = 60

// turn from the direction a→b to b→c; in map coordinates y points down, so a positive cross product is a right turn
function turnAt(a: Vec, b: Vec, c: Vec): Turn | null {
  const ux = b[0] - a[0]
  const uy = b[1] - a[1]
  const vx = c[0] - b[0]
  const vy = c[1] - b[1]
  if (Math.hypot(ux, uy) < 1e-6 || Math.hypot(vx, vy) < 1e-6) return null
  const deg = (Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy) * 180) / Math.PI
  const side = deg > 0 ? "rechts" : "links"
  return Math.abs(deg) < STRAIGHT_DEG ? "geradeaus" : Math.abs(deg) < HALF_DEG ? `halb ${side}` : side
}

// the point `length` units along the line from pts[0]; null if the line is shorter than one unit
function pointAlong(pts: Vec[], length: number): Vec | null {
  let left = length
  for (let k = 0; k + 1 < pts.length; k++) {
    const d = dist(pts[k], pts[k + 1])
    if (d >= left) {
      const t = left / d
      return [pts[k][0] + (pts[k + 1][0] - pts[k][0]) * t, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * t]
    }
    left -= d
  }
  return length - left >= 1 ? pts[pts.length - 1] : null
}

// leaving the start room: the line crosses its wall from pts[i-1] (inside) to pts[i]; none if it leads straight into
// the destination room
function leaveTurn(pts: Vec[], room: Vec[], target: Vec[] | null): Turn | null {
  const i = pts.findIndex((p) => !pointInPolygon(p, room))
  if (i < 1 || (target && pointInPolygon(pts[i], target))) return null
  const ahead = pointAlong(pts.slice(i), TURN_LOOK)
  return ahead ? turnAt(pts[i - 1], pts[i], ahead) : null
}

// entering the destination room: the line crosses its wall from pts[j] (outside) to pts[j+1]
function enterTurn(pts: Vec[], room: Vec[], start: Vec[] | null): Turn | null {
  let j = pts.length - 1
  while (j >= 0 && pointInPolygon(pts[j], room)) j--
  if (j < 0 || j === pts.length - 1 || (start && pointInPolygon(pts[j], start))) return null
  const behind = pointAlong(pts.slice(0, j + 1).reverse(), TURN_LOOK)
  return behind ? turnAt(behind, pts[j], pts[j + 1]) : null
}

// whether the step from p to q crosses the gate a–b (the fence elsewhere is blocked in the raster)
function crossesGate(p: Vec, q: Vec, [a, b]: [Vec, Vec]) {
  const side = (r: Vec) => (b[0] - a[0]) * (r[1] - a[1]) - (b[1] - a[1]) * (r[0] - a[0])
  const s1 = side(p)
  const s2 = side(q)
  if (s1 >= 0 === s2 >= 0) return false
  const t = s1 / (s1 - s2)
  const x: Vec = [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]
  const u = ((x[0] - a[0]) * (b[0] - a[0]) + (x[1] - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2)
  return u >= -0.05 && u <= 1.05
}

function targetRoomOf(to: End, r: number) {
  return !to.wholeBuilding && to.rooms.includes(r)
}
