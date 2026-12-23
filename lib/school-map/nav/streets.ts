// Walking network of Wandlitz from OpenStreetMap (public/data/wandlitz-wege.json, built by tools/schulplan/wege.ts):
// streets, footpaths, tracks and steps as straight segments in map units. Loaded on the first route to or from a
// place outside the school. Dijkstra from a place gives the walking distance to every point of the network; the
// route module joins it to the school's own raster where the network runs past the school (outside the fence).

import { latLonToMap } from "../geo"
import type { Vec } from "../plan/types"
import { dist } from "./geometry"

export const STREETS_URL = "/data/wandlitz-wege.json"

interface RawNet {
  stand: string
  origin: [number, number]
  names: string[]
  nodes: number[]
  ways: number[][]
}

/** 0 road, 1 footpath, 2 track, 3 steps */
export type WayKind = 0 | 1 | 2 | 3
// cost per unit walked, by kind: footpaths a little preferred, tracks and steps a little avoided
const KIND_COST = [1, 0.95, 1.15, 1.3]
export const WAY_KIND_LABEL = ["Straße", "Fußweg", "Feldweg", "Treppe"]

export interface StreetNet {
  stand: string
  /** map units, x and y per node */
  pos: Float64Array
  /** segments: node a, node b, way index */
  segA: Int32Array
  segB: Int32Array
  segWay: Int32Array
  /** per node: its segments (CSR) */
  first: Int32Array
  segOf: Int32Array
  wayName: (string | null)[]
  wayKind: Uint8Array
  /** spatial buckets of segments */
  cell: number
  buckets: Map<string, number[]>
}

let loading: Promise<StreetNet> | null = null

export function loadStreetNet(): Promise<StreetNet> {
  loading ??= fetch(STREETS_URL)
    .then((r) => {
      if (!r.ok) throw new Error(`Wegenetz: HTTP ${r.status}`)
      return r.json() as Promise<RawNet>
    })
    .then(buildNet)
    .catch((e) => {
      loading = null
      throw e
    })
  return loading
}

export function buildNet(raw: RawNet): StreetNet {
  const n = raw.nodes.length / 2
  const pos = new Float64Array(n * 2)
  let lat = 0
  let lon = 0
  for (let i = 0; i < n; i++) {
    lat += raw.nodes[2 * i]
    lon += raw.nodes[2 * i + 1]
    const p = latLonToMap([raw.origin[0] + lat / 1e6, raw.origin[1] + lon / 1e6])
    pos[2 * i] = p[0]
    pos[2 * i + 1] = p[1]
  }
  const a: number[] = []
  const b: number[] = []
  const w: number[] = []
  const wayName: (string | null)[] = []
  const wayKind = new Uint8Array(raw.ways.length)
  raw.ways.forEach((way, wi) => {
    wayName.push(way[0] >= 0 ? raw.names[way[0]] : null)
    wayKind[wi] = way[1]
    let v = way[2]
    for (let k = 3; k < way.length; k++) {
      const u = v + way[k]
      a.push(v)
      b.push(u)
      w.push(wi)
      v = u
    }
  })
  const m = a.length
  const deg = new Int32Array(n + 1)
  for (let s = 0; s < m; s++) {
    deg[a[s] + 1]++
    deg[b[s] + 1]++
  }
  for (let i = 0; i < n; i++) deg[i + 1] += deg[i]
  const fill = deg.slice(0, n)
  const segOf = new Int32Array(2 * m)
  for (let s = 0; s < m; s++) {
    segOf[fill[a[s]]++] = s
    segOf[fill[b[s]]++] = s
  }
  // segments in buckets of 40 units (about 50 m) for the nearest-segment search
  const cell = 40
  const buckets = new Map<string, number[]>()
  for (let s = 0; s < m; s++) {
    const x0 = Math.floor(Math.min(pos[2 * a[s]], pos[2 * b[s]]) / cell)
    const x1 = Math.floor(Math.max(pos[2 * a[s]], pos[2 * b[s]]) / cell)
    const y0 = Math.floor(Math.min(pos[2 * a[s] + 1], pos[2 * b[s] + 1]) / cell)
    const y1 = Math.floor(Math.max(pos[2 * a[s] + 1], pos[2 * b[s] + 1]) / cell)
    for (let x = x0; x <= x1; x++)
      for (let y = y0; y <= y1; y++) {
        const key = `${x}/${y}`
        const list = buckets.get(key)
        if (list) list.push(s)
        else buckets.set(key, [s])
      }
  }
  return {
    stand: raw.stand,
    pos,
    segA: Int32Array.from(a),
    segB: Int32Array.from(b),
    segWay: Int32Array.from(w),
    first: deg,
    segOf,
    wayName,
    wayKind,
    cell,
    buckets,
  }
}

export const nodePos = (net: StreetNet, i: number): Vec => [net.pos[2 * i], net.pos[2 * i + 1]]
export const segLength = (net: StreetNet, s: number) => dist(nodePos(net, net.segA[s]), nodePos(net, net.segB[s]))
export const segCost = (net: StreetNet, s: number) => segLength(net, s) * KIND_COST[net.wayKind[net.segWay[s]]]

/** where a point meets a segment: the foot of the perpendicular, its fraction along a→b and the distance */
export function project(net: StreetNet, s: number, p: Vec) {
  const a = nodePos(net, net.segA[s])
  const b = nodePos(net, net.segB[s])
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const len2 = dx * dx + dy * dy
  const t = len2 > 0 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2)) : 0
  const q: Vec = [a[0] + t * dx, a[1] + t * dy]
  return { t, q, d: dist(p, q) }
}

/** the segments nearest to p (each way once, nearest first), within `radius` units */
export function nearSegments(net: StreetNet, p: Vec, radius: number, count: number, stepFree = false) {
  const r = Math.ceil(radius / net.cell)
  const cx = Math.floor(p[0] / net.cell)
  const cy = Math.floor(p[1] / net.cell)
  const found = new Map<number, { s: number; t: number; q: Vec; d: number }>()
  for (let x = cx - r; x <= cx + r; x++)
    for (let y = cy - r; y <= cy + r; y++)
      for (const s of net.buckets.get(`${x}/${y}`) ?? []) {
        if (stepFree && net.wayKind[net.segWay[s]] === 3) continue
        const hit = project(net, s, p)
        if (hit.d > radius) continue
        const w = net.segWay[s]
        const best = found.get(w)
        if (!best || hit.d < best.d) found.set(w, { s, ...hit })
      }
  return [...found.values()].sort((x, y) => x.d - y.d).slice(0, count)
}

// walking to the network from a place counts a bit more than walking along it (front gardens, crossing)
export const ACCESS_COST = 1.2

/** Dijkstra from a point: walking cost to every node of the network, and the segment it was reached by. Nodes marked
 * in `blocked` are left out (the school grounds). */
export function fromPoint(net: StreetNet, p: Vec, stepFree: boolean, blocked?: Uint8Array) {
  const n = net.first.length - 1
  const cost = new Float64Array(n).fill(Infinity)
  const via = new Int32Array(n).fill(-1)
  const heap = new MinHeap()
  // the nearest ways (each from where the point meets it)
  let near = nearSegments(net, p, 120, 3, stepFree)
  if (!near.length) near = nearSegments(net, p, 800, 1, stepFree)
  const access: { s: number; t: number; q: Vec; d: number }[] = []
  for (const hit of near) {
    if (blocked && (blocked[net.segA[hit.s]] || blocked[net.segB[hit.s]])) continue
    access.push(hit)
    const base = hit.d * ACCESS_COST
    const len = segCost(net, hit.s)
    for (const [node, part] of [
      [net.segA[hit.s], hit.t],
      [net.segB[hit.s], 1 - hit.t],
    ] as const) {
      const c = base + part * len
      if (c < cost[node]) {
        cost[node] = c
        // −2 − k: reached straight from access point k
        via[node] = -2 - (access.length - 1)
        heap.push(c, node)
      }
    }
  }
  while (heap.size) {
    const [c, v] = heap.pop()
    if (c > cost[v]) continue
    for (let k = net.first[v]; k < net.first[v + 1]; k++) {
      const s = net.segOf[k]
      if (stepFree && net.wayKind[net.segWay[s]] === 3) continue
      const u = net.segA[s] === v ? net.segB[s] : net.segA[s]
      if (blocked?.[u]) continue
      const nc = c + segCost(net, s)
      if (nc < cost[u]) {
        cost[u] = nc
        via[u] = s
        heap.push(nc, u)
      }
    }
  }
  return { cost, via, access, point: p }
}

export type StreetTree = ReturnType<typeof fromPoint>

/** the walk from node `v` back to the point of the tree: polyline and the ways along it (way index per point) */
export function walkBack(net: StreetNet, tree: StreetTree, v: number) {
  const points: Vec[] = [nodePos(net, v)]
  const ways: number[] = []
  let u = v
  for (let guard = 0; guard < 1e6; guard++) {
    const s = tree.via[u]
    if (s < -1) {
      const hit = tree.access[-2 - s]
      points.push(hit.q, tree.point)
      ways.push(net.segWay[hit.s], -1)
      break
    }
    if (s < 0) break
    u = net.segA[s] === u ? net.segB[s] : net.segA[s]
    points.push(nodePos(net, u))
    ways.push(net.segWay[s])
  }
  // ways[i] is the way between points[i] and points[i + 1]; −1: the last bit off the network
  return { points, ways }
}

class MinHeap {
  private k: number[] = []
  private v: number[] = []
  get size() {
    return this.k.length
  }
  push(key: number, val: number) {
    const k = this.k
    const v = this.v
    let i = k.length
    k.push(key)
    v.push(val)
    while (i > 0) {
      const p = (i - 1) >> 1
      if (k[p] <= key) break
      k[i] = k[p]
      v[i] = v[p]
      i = p
    }
    k[i] = key
    v[i] = val
  }
  pop(): [number, number] {
    const k = this.k
    const v = this.v
    const top: [number, number] = [k[0], v[0]]
    const lk = k.pop()!
    const lv = v.pop()!
    if (k.length) {
      let i = 0
      for (;;) {
        let c = 2 * i + 1
        if (c >= k.length) break
        if (c + 1 < k.length && k[c + 1] < k[c]) c++
        if (k[c] >= lk) break
        k[i] = k[c]
        v[i] = v[c]
        i = c
      }
      k[i] = lk
      v[i] = lv
    }
    return top
  }
}
