import type { BuildingData, Floor } from "../types"
import { PLAN_STYLE as S } from "./style"
import type { FloorPlan, Frame, PlanRoom, PlanStair, RoomKind, Vec } from "./types"

export interface PlanLabel {
  x: number
  y: number
  angle: number
  size: number
  lines: string[]
}

export interface PlanGeometry {
  planId: string
  // thick exterior walls (always visible); open pieces end where a neighbouring building shares the wall
  exterior: string
  // interior walls that are not room outlines (always visible)
  walls: string
  // masks in background colour that open walls for doors and windows (detail level)
  cuts: string
  // doors, windows, stairs, lifts, free lines (detail level)
  details: string
  // mobile partition walls, drawn dashed (detail level)
  partitions: string
  // hatching of areas open to the storey below
  hatch: string
  labels: PlanLabel[]
}

export interface BuiltPlan {
  buildings: BuildingData[]
  geometry: PlanGeometry
}

// One thing a plan draws besides its rooms and signs, in local metres; the developer mode (dev.ts) gives each an id.
// Kinds are the lists in the plan file, windows are placed by the engine.
export interface PlanPart {
  kind: "door" | "opening" | "window" | "stair" | "wall" | "partition" | "line" | "void"
  points: Vec[]
  // an area (swing of a door, flight of stairs) instead of a line
  closed?: true
}

// ---------- vector helpers (local metres) ----------
const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1]]
const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1]]
const mul = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k]
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1]
const len = (a: Vec) => Math.hypot(a[0], a[1])
const unit = (a: Vec): Vec => mul(a, 1 / len(a))
const perp = (a: Vec): Vec => [-a[1], a[0]]
const EPS = 0.05

export function toMap(frame: Frame, [x, y]: Vec): Vec {
  const a = (frame.angle * Math.PI) / 180
  const c = Math.cos(a)
  const s = Math.sin(a)
  // local +y is local +x rotated a quarter turn against SVG's y-down axis
  return [frame.origin[0] + x * c + y * s, frame.origin[1] + x * s - y * c]
}

// inverse of toMap (the frame matrix is its own inverse)
export function fromMap(frame: Frame, [mx, my]: Vec): Vec {
  const a = (frame.angle * Math.PI) / 180
  const c = Math.cos(a)
  const s = Math.sin(a)
  const dx = mx - frame.origin[0]
  const dy = my - frame.origin[1]
  return [dx * c + dy * s, dx * s - dy * c]
}

const r4 = (v: number) => Math.round(v * 1e4) / 1e4

function pathOf(frame: Frame, pts: Vec[], closed: boolean) {
  const d = pts.map((p) => toMap(frame, p)).map(([x, y]) => `${r4(x)},${r4(y)}`)
  return `M${d.join("L")}${closed ? "Z" : ""}`
}

export const rect = (x1: number, y1: number, x2: number, y2: number): Vec[] => [
  [x1, y1],
  [x2, y1],
  [x2, y2],
  [x1, y2],
]

function bbox(pts: Vec[]) {
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  return { x1: Math.min(...xs), y1: Math.min(...ys), x2: Math.max(...xs), y2: Math.max(...ys) }
}

function inside(p: Vec, poly: Vec[]) {
  let hit = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) hit = !hit
  }
  return hit
}

type Box = { x1: number; y1: number; x2: number; y2: number }

// prefer roomy boxes over long thin strips
const roominess = (w: number, h: number) => w * h * Math.min(w, h)

// Best axis-aligned rectangle inside a rectilinear polygon (grid of its own coordinates),
// so labels of L- or T-shaped rooms land in the room's main part instead of its bbox centre.
// `blocked`: rectangles the box must not cover (stairs); `score` rates a box by its width and height.
export function labelBox(poly: Vec[], blocked: PlanStair["rect"][] = [], score = roominess): Box {
  const grid = (own: number[], lo: number, hi: number, extra: number[]) =>
    [...new Set([...own, ...extra.filter((v) => v > lo && v < hi)])].sort((a, b) => a - b)
  const all = bbox(poly)
  const xs = grid(poly.map((p) => p[0]), all.x1, all.x2, blocked.flatMap((r) => [r[0], r[2]]))
  const ys = grid(poly.map((p) => p[1]), all.y1, all.y2, blocked.flatMap((r) => [r[1], r[3]]))
  const free = (p: Vec) => inside(p, poly) && !blocked.some((r) => p[0] > r[0] && p[0] < r[2] && p[1] > r[1] && p[1] < r[3])
  const cell = xs.slice(0, -1).map((x, i) => ys.slice(0, -1).map((y, j) => free([(x + xs[i + 1]) / 2, (y + ys[j + 1]) / 2])))
  let best = all
  let bestScore = -1
  for (let i0 = 0; i0 < xs.length - 1; i0++)
    for (let i1 = i0 + 1; i1 < xs.length; i1++)
      for (let j0 = 0; j0 < ys.length - 1; j0++)
        for (let j1 = j0 + 1; j1 < ys.length; j1++) {
          let ok = true
          for (let i = i0; i < i1 && ok; i++) for (let j = j0; j < j1 && ok; j++) ok = cell[i][j]
          if (!ok) continue
          const s = score(xs[i1] - xs[i0], ys[j1] - ys[j0])
          if (s > bestScore) {
            bestScore = s
            best = { x1: xs[i0], y1: ys[j0], x2: xs[i1], y2: ys[j1] }
          }
        }
  return best
}

function edges(poly: Vec[]): [Vec, Vec][] {
  return poly.map((p, i) => [p, poly[(i + 1) % poly.length]] as [Vec, Vec])
}

// part of segment p-q that segment u-v covers (both on one line), as an interval along p-q; null if none
function overlapOn(p: Vec, q: Vec, u: Vec, v: Vec, eps = EPS): Interval | null {
  if (lineDistance(u, p, q) > eps || lineDistance(v, p, q) > eps) return null
  const d = unit(sub(q, p))
  const tu = dot(sub(u, p), d)
  const tv = dot(sub(v, p), d)
  const lo = Math.max(0, Math.min(tu, tv))
  const hi = Math.min(len(sub(q, p)), Math.max(tu, tv))
  return hi - lo > eps ? [lo, hi] : null
}

// Pieces of an outline ring that are not shared with a neighbour: the whole ring (closed) if nothing is shared,
// otherwise open polylines that keep their corners and stop where a shared stretch begins.
function ringPieces(ring: Vec[], shared: [Vec, Vec][]): { closed: boolean; pts: Vec[] }[] {
  const E = edges(ring)
  const free = E.map(([p, q]) => {
    let iv: Interval[] = [[0, len(sub(q, p))]]
    for (const [u, v] of shared) {
      const o = overlapOn(p, q, u, v)
      if (o) iv = subtract(iv, o)
    }
    return iv.filter(([a, b]) => b - a > 1e-6)
  })
  const L = E.map(([p, q]) => len(sub(q, p)))
  const full = (i: number) => free[i].length === 1 && free[i][0][0] < 1e-6 && free[i][0][1] > L[i] - 1e-6
  if (E.every((_, i) => full(i))) return [{ closed: true, pts: ring }]
  const n = E.length
  // free stretches in ring order; a stretch continues the one before it if that ends at its edge's end and this one
  // starts at the next edge's start
  const seq = free.flatMap((iv, i) => iv.map(([a, b]) => ({ i, a, b })))
  // the whole ring is shared (e.g. a shaft that another outline already encloses): nothing thick to draw
  if (seq.length === 0) return []
  const continues = (k: number) => {
    const prev = seq[(k + seq.length - 1) % seq.length]
    const s = seq[k]
    return s.a < 1e-6 && prev.i === (s.i + n - 1) % n && prev.b > L[prev.i] - 1e-6
  }
  // start at a break, so no piece is cut at the ring's first vertex
  const start = seq.findIndex((_, k) => !continues(k))
  const pieces: { closed: boolean; pts: Vec[] }[] = []
  let cur: Vec[] = []
  for (let k = 0; k < seq.length; k++) {
    const idx = (start + k) % seq.length
    const { i, a, b } = seq[idx]
    const [p, q] = E[i]
    const d = unit(sub(q, p))
    if (k > 0 && !continues(idx)) {
      pieces.push({ closed: false, pts: cur })
      cur = []
    }
    if (cur.length === 0) cur.push(add(p, mul(d, a)))
    cur.push(add(p, mul(d, b)))
  }
  pieces.push({ closed: false, pts: cur })
  return pieces
}

// distance of p from the infinite line through a-b
function lineDistance(p: Vec, a: Vec, b: Vec) {
  const d = unit(sub(b, a))
  const v = sub(p, a)
  return Math.abs(v[0] * d[1] - v[1] * d[0])
}

type Interval = [number, number]

function subtract(intervals: Interval[], cut: Interval): Interval[] {
  const out: Interval[] = []
  for (const [a, b] of intervals) {
    if (cut[1] <= a || cut[0] >= b) out.push([a, b])
    else {
      if (cut[0] > a) out.push([a, cut[0]])
      if (cut[1] < b) out.push([cut[1], b])
    }
  }
  return out
}

// ---------- naming ----------
const FLOOR_NAMES: Record<Floor, string> = { 1: "Untergeschoss", 2: "Erdgeschoss", 3: "Obergeschoss" }

const KIND_TEXT: Record<RoomKind, string> = {
  unterricht: "Unterrichtsraum",
  fachraum: "Fachraum",
  buero: "Büro",
  flur: "Flur",
  foyer: "Eingangsbereich",
  treppe: "Treppenhaus",
  wc: "Toiletten",
  aufzug: "Aufzug (im Brandfall nicht benutzen)",
  technik: "Technikraum",
  lager: "Neben- bzw. Lagerraum",
  halle: "Halle",
  sonstiges: "Raum",
}

const TRAFFIC: RoomKind[] = ["flur", "foyer", "treppe"]

// "Erdgeschoss von Haus 5", "Erdgeschoss der Sporthalle"
function whereText(plan: FloorPlan): string {
  return `${plan.levelName ?? FLOOR_NAMES[plan.floor]} ${plan.buildingOf ?? `von ${plan.buildingName}`}`
}

function roomBuilding(plan: FloorPlan, room: PlanRoom): BuildingData {
  const name = `${plan.buildingName} – ${room.name}`
  const where = whereText(plan)
  const description =
    room.description ?? `${KIND_TEXT[room.kind]} im ${where}${room.number ? `, Raum ${room.number}` : ""}.`
  const floors = { 1: { visual: "hidden", clickable: false }, 2: { visual: "hidden", clickable: false }, 3: { visual: "hidden", clickable: false } } as BuildingData["floors"]
  floors[plan.floor] = { visual: "visible", clickable: true }
  return {
    id: `${plan.id}-${room.key}`,
    name,
    shortName: room.number ? `${room.number} ${room.label ?? room.name}` : `${room.label ?? room.name} (${plan.buildingName})`,
    description,
    rooms: [],
    ariaLabel: name,
    geometry: { kind: "path", d: pathOf(plan.frame, room.poly, true) },
    floors,
    style: room.outside ? "exterior" : TRAFFIC.includes(room.kind) ? "traffic" : "room",
    planRoom: { building: plan.buildingName, buildingId: plan.replaces[0], name: room.name, number: room.number },
  }
}

// ---------- build ----------
// `shared`: stretches of the outline (local) that another outline on the same floor also has – a wall between two
// buildings or between a building and its lift shaft. They are drawn as interior walls and get no windows.
// `onPart` is told every part while it is drawn, in the order of the plan file.
export function buildFloorPlan(plan: FloorPlan, shared: [Vec, Vec][] = [], onPart?: (part: PlanPart) => void): BuiltPlan {
  const f = plan.frame
  const cuts: string[] = []
  const details: string[] = []
  const line = (pts: Vec[], closed = false) => details.push(pathOf(f, pts, closed))

  const outlineEdges = plan.outline.flatMap(edges)
  const onShared = (a: Vec, b: Vec) => shared.some(([u, v]) => overlapOn(u, v, a, b) !== null)
  const onExterior = (a: Vec, b: Vec) =>
    !onShared(a, b) && outlineEdges.some(([p, q]) => lineDistance(a, p, q) < EPS && lineDistance(b, p, q) < EPS)

  const opening = (a: Vec, b: Vec, thickness: number) => {
    const n = mul(perp(unit(sub(b, a))), (thickness + S.cutMargin) / 2)
    cuts.push(pathOf(f, [add(a, n), add(b, n), sub(b, n), sub(a, n)], true))
  }

  // doors
  const exteriorDoors: [Vec, Vec][] = []
  for (const door of plan.doors ?? []) {
    const { hinge: h, close: c } = door
    const w = len(sub(c, h))
    const exterior = onExterior(h, c)
    if (exterior) exteriorDoors.push([h, c])
    opening(h, c, exterior ? S.exteriorWall : S.interiorWall)
    const into = unit(door.into)
    line([h, add(h, mul(into, w))])
    const a0 = Math.atan2(into[1], into[0])
    const cd = unit(sub(c, h))
    let da = Math.atan2(cd[1], cd[0]) - a0
    while (da > Math.PI) da -= 2 * Math.PI
    while (da < -Math.PI) da += 2 * Math.PI
    const arc: Vec[] = []
    for (let i = 0; i <= 12; i++) {
      const t = a0 + (da * i) / 12
      arc.push(add(h, [Math.cos(t) * w, Math.sin(t) * w]))
    }
    line(arc)
    onPart?.({ kind: "door", points: [h, ...arc], closed: true })
  }

  for (const [a, b] of plan.openings ?? []) {
    onPart?.({ kind: "opening", points: [a, b] })
    const exterior = onExterior(a, b)
    if (exterior) exteriorDoors.push([a, b])
    opening(a, b, exterior ? S.exteriorWall : S.interiorWall)
  }

  // windows: per room along the exterior walls
  const blocked = [...exteriorDoors, ...(plan.noWindows ?? []), ...shared]
  for (const room of plan.rooms) {
    if (room.windows === false || (room.windows === undefined && (room.kind === "technik" || room.kind === "aufzug")))
      continue
    for (const [p, q] of edges(room.poly)) {
      for (const [a, b] of outlineEdges) {
        if (lineDistance(p, a, b) > EPS || lineDistance(q, a, b) > EPS) continue
        const dir = unit(sub(b, a))
        const L = len(sub(b, a))
        const tp = dot(sub(p, a), dir)
        const tq = dot(sub(q, a), dir)
        let free: Interval[] = [[Math.max(Math.min(tp, tq), 0), Math.min(Math.max(tp, tq), L)]]
        if (free[0][1] - free[0][0] < 0.8) continue
        for (const [ba, bb] of blocked) {
          if (lineDistance(ba, a, b) > EPS || lineDistance(bb, a, b) > EPS) continue
          const ta = dot(sub(ba, a), dir)
          const tb = dot(sub(bb, a), dir)
          free = subtract(free, [Math.min(ta, tb) - 0.25, Math.max(ta, tb) + 0.25])
        }
        for (const [s0, s1] of free) placeWindows(room, s0, s1, a, dir)
      }
    }
  }

  function placeWindows(room: PlanRoom, s0: number, s1: number, origin: Vec, dir: Vec) {
    const L = s1 - s0
    const W = S.window
    let spans: Interval[] = []
    const even = (count: number, wl: number) => {
      const gap = (L - count * wl) / (count + 1)
      for (let i = 0; i < count; i++) {
        const start = s0 + gap * (i + 1) + wl * i
        spans.push([start, start + wl])
      }
    }
    if (typeof room.windows === "number") even(room.windows, Math.min(1.2, (L / room.windows) * 0.6))
    else if (TRAFFIC.includes(room.kind)) {
      if (L >= 1) even(Math.max(1, Math.round(L / W.corridorSpacing)), Math.min(W.length, L * 0.5))
    } else if (room.kind === "wc" || room.kind === "lager") {
      if (L >= 1.2) even(1, Math.min(1, L * 0.5))
    } else {
      const usable = L - 2 * W.margin
      const count = Math.floor((usable + W.pier) / (W.length + W.pier))
      if (count >= 1) {
        const total = count * W.length + (count - 1) * W.pier
        let start = s0 + (L - total) / 2
        for (let i = 0; i < count; i++) {
          spans.push([start, start + W.length])
          start += W.length + W.pier
        }
      } else if (L >= 1) even(1, L * 0.5)
    }
    spans = spans.filter(([a, b]) => b - a > 0.2)
    const n = mul(perp(dir), S.glassGap)
    for (const [t0, t1] of spans) {
      const p0 = add(origin, mul(dir, t0))
      const p1 = add(origin, mul(dir, t1))
      onPart?.({ kind: "window", points: [p0, p1] })
      opening(p0, p1, S.exteriorWall)
      line([add(p0, n), add(p1, n)])
      line([sub(p0, n), sub(p1, n)])
    }
  }

  // stairs
  for (const st of plan.stairs ?? []) {
    const [x1, y1, x2, y2] = st.rect
    onPart?.({ kind: "stair", points: rect(x1, y1, x2, y2), closed: true })
    line(rect(x1, y1, x2, y2), true)
    const alongX = st.up.endsWith("x")
    const from = alongX ? x1 : y1
    const to = alongX ? x2 : y2
    for (let t = from + S.stairStep; t < to - 0.05; t += S.stairStep)
      line(alongX ? [[t, y1], [t, y2]] : [[x1, t], [x2, t]])
    if (st.up.length === 1) continue
    const mid = alongX ? (y1 + y2) / 2 : (x1 + x2) / 2
    const width = alongX ? y2 - y1 : x2 - x1
    const forward = st.up === "+x" || st.up === "+y"
    const start = forward ? from + 0.15 : to - 0.15
    const end = forward ? to - 0.15 : from + 0.15
    const pt = (t: number, o: number): Vec => (alongX ? [t, mid + o] : [mid + o, t])
    line([pt(start, 0), pt(end, 0)])
    const head = Math.min(0.4, width * 0.3)
    const back = forward ? end - head : end + head
    line([pt(back, -head * 0.7), pt(end, 0), pt(back, head * 0.7)])
  }

  // lifts: cross through the shaft
  for (const room of plan.rooms.filter((r) => r.kind === "aufzug")) {
    const b = bbox(room.poly)
    line([[b.x1 + 0.1, b.y1 + 0.1], [b.x2 - 0.1, b.y2 - 0.1]])
    line([[b.x1 + 0.1, b.y2 - 0.1], [b.x2 - 0.1, b.y1 + 0.1]])
  }

  for (const w of plan.walls ?? []) onPart?.({ kind: "wall", points: w })
  for (const l of plan.lines ?? []) {
    onPart?.({ kind: "line", points: l })
    line(l)
  }

  // mobile partitions: open the shared room edge, then a dashed line across it
  const partitions: string[] = []
  for (const [a, b] of plan.partitions ?? []) {
    onPart?.({ kind: "partition", points: [a, b] })
    opening(a, b, S.interiorWall)
    partitions.push(pathOf(f, [a, b], false))
  }

  // voids: diagonal hatching clipped to the polygon (scanlines along x + y = c)
  const hatch: string[] = []
  for (const v of plan.voids ?? []) {
    onPart?.({ kind: "void", points: v.poly, closed: true })
    hatch.push(pathOf(f, v.poly, true))
    const sums = v.poly.map(([x, y]) => x + y)
    const lo = Math.min(...sums)
    const hi = Math.max(...sums)
    for (let c = lo + S.hatchSpacing / 2; c < hi; c += S.hatchSpacing) {
      // intersections of the line x + y = c with the polygon edges, parametrised by x
      const xs: number[] = []
      for (const [p, q] of edges(v.poly)) {
        const sp = p[0] + p[1] - c
        const sq = q[0] + q[1] - c
        if ((sp < 0) === (sq < 0)) continue
        const t = sp / (sp - sq)
        xs.push(p[0] + (q[0] - p[0]) * t)
      }
      xs.sort((m, n) => m - n)
      for (let i = 0; i + 1 < xs.length; i += 2) hatch.push(pathOf(f, [[xs[i], c - xs[i]], [xs[i + 1], c - xs[i + 1]]], false))
    }
  }

  // labels
  const labels: PlanLabel[] = []
  const labelled = [
    ...plan.rooms.filter((r) => r.kind !== "aufzug"),
    ...(plan.voids ?? []).flatMap((v) => (v.label ? [{ poly: v.poly, label: v.label, name: v.label, number: undefined }] : [])),
  ]
  const stairs = (plan.stairs ?? []).map((s) => s.rect)
  const isVertical = (w: number, h: number) => h > w * 1.25
  for (const room of labelled) {
    const text = room.label ?? room.name
    const lines = room.number ? [text, room.number] : [text]
    const longest = Math.max(...lines.map((l) => l.length))
    const sizeIn = (w: number, h: number) => {
      const [along, across] = isVertical(w, h) ? [h, w] : [w, h]
      return Math.min(S.label.maxSize, (along * 0.88) / (longest * S.label.charWidth), (across * 0.8) / (lines.length * 1.25))
    }
    const boxSize = (b: Box) => sizeIn(b.x2 - b.x1, b.y2 - b.y1)
    const coversStairs = (b: Box) => {
      const size = boxSize(b)
      const along = (longest * size * S.label.charWidth) / 2
      const across = (lines.length * size * 1.25) / 2
      const [dx, dy] = isVertical(b.x2 - b.x1, b.y2 - b.y1) ? [across, along] : [along, across]
      const [cx, cy] = [(b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2]
      return stairs.some((r) => cx + dx > r[0] && cx - dx < r[2] && cy + dy > r[1] && cy - dy < r[3])
    }
    let b = labelBox(room.poly)
    // a name that would lie across stairs moves next to them, if it stays readable there
    if (coversStairs(b)) {
      const beside = labelBox(room.poly, stairs, (w, h) => sizeIn(w, h) * 1e6 + roominess(w, h))
      if (boxSize(beside) >= S.label.minSizeBeside) b = beside
    }
    const size = boxSize(b)
    if (size < S.label.minSize) continue
    const vertical = isVertical(b.x2 - b.x1, b.y2 - b.y1)
    const [x, y] = toMap(f, [(b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2])
    let angle = f.angle + (vertical ? -90 : 0)
    while (angle > 90) angle -= 180
    while (angle <= -90) angle += 180
    labels.push({ x: r4(x), y: r4(y), angle: r4(angle), size: r4(size), lines })
  }

  // buildings: rooms + safety signs
  const buildings: BuildingData[] = plan.rooms.map((r) => roomBuilding(plan, r))
  const counts = { feuerloescher: 0, brandmelder: 0 }
  for (const s of plan.safety ?? []) {
    const k = ++counts[s.icon]
    const label = s.icon === "feuerloescher" ? "Feuerlöscher" : "Brandmelder"
    const name = `${plan.buildingName} – ${label} ${k}`
    const [cx, cy] = toMap(f, s.at)
    const floors = { 1: { visual: "hidden", clickable: false }, 2: { visual: "hidden", clickable: false }, 3: { visual: "hidden", clickable: false } } as BuildingData["floors"]
    floors[plan.floor] = { visual: "visible", clickable: true }
    buildings.push({
      id: `${plan.id}-${s.icon}-${k}`,
      name,
      shortName: `${label} ${k} (${plan.buildingName})`,
      description:
        s.icon === "feuerloescher"
          ? `Standort eines Feuerlöschers im ${whereText(plan)}.`
          : `Standort eines Brandmelders (Feuermelder) im ${whereText(plan)}.`,
      rooms: [],
      ariaLabel: name,
      geometry: { kind: "icon", icon: s.icon, cx: r4(cx), cy: r4(cy) },
      floors,
      planRoom: { building: plan.buildingName, buildingId: plan.replaces[0], name: `${label} ${k}`, sign: true },
    })
  }

  return {
    buildings,
    geometry: {
      planId: plan.id,
      exterior: plan.outline
        .flatMap((o) => ringPieces(o, shared))
        .map((piece) => pathOf(f, piece.pts, piece.closed))
        .join(""),
      walls: [...(plan.walls ?? []), ...shared].map((w) => pathOf(f, w, false)).join(""),
      cuts: cuts.join(""),
      details: details.join(""),
      partitions: partitions.join(""),
      hatch: hatch.join(""),
      labels,
    },
  }
}
