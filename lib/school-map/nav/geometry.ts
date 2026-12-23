// Plane geometry for the navigation, in map units.

import type { Vec } from "../plan/types"

export const dist = (a: Vec, b: Vec) => Math.hypot(a[0] - b[0], a[1] - b[1])

export const pathLength = (pts: Vec[]) => pts.reduce((s, p, i) => (i ? s + dist(pts[i - 1], p) : 0), 0)

export function pointInPolygon([px, py]: Vec, poly: Vec[]): boolean {
  let hit = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) hit = !hit
  }
  return hit
}

export function distanceToSegment([px, py]: Vec, [ax, ay]: Vec, [bx, by]: Vec) {
  const L2 = (bx - ax) ** 2 + (by - ay) ** 2
  const t = L2 ? Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / L2)) : 0
  return Math.hypot(px - (ax + t * (bx - ax)), py - (ay + t * (by - ay)))
}

const orient = (a: Vec, b: Vec, c: Vec) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

// p–q and a–b cross each other properly (touching an end does not count)
function crosses(p: Vec, q: Vec, a: Vec, b: Vec) {
  const E = 1e-9
  const d1 = orient(a, b, p)
  const d2 = orient(a, b, q)
  const d3 = orient(p, q, a)
  const d4 = orient(p, q, b)
  return ((d1 > E && d2 < -E) || (d1 < -E && d2 > E)) && ((d3 > E && d4 < -E) || (d3 < -E && d4 > E))
}

// p sees q without leaving the polygon (both inside it)
export function visible(p: Vec, q: Vec, poly: Vec[]) {
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) if (crosses(p, q, poly[j], poly[i])) return false
  // a line through a corner does not cross an edge properly – sample it as well
  for (const t of [0.25, 0.5, 0.75])
    if (!pointInPolygon([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], poly)) return false
  return true
}

const signedArea = (poly: Vec[]) =>
  poly.reduce((s, [x1, y1], i) => {
    const [x2, y2] = poly[(i + 1) % poly.length]
    return s + x1 * y2 - x2 * y1
  }, 0) / 2

// corners that point into the room (interior angle above 180°), pulled into the room by `clearance`
function reflexCorners(poly: Vec[], clearance: number): Vec[] {
  const ccw = signedArea(poly) > 0
  const out: Vec[] = []
  poly.forEach((v, i) => {
    const u = poly[(i + poly.length - 1) % poly.length]
    const w = poly[(i + 1) % poly.length]
    const turn = orient(u, v, w)
    if (ccw ? turn >= -1e-9 : turn <= 1e-9) return
    const a = dist(u, v)
    const b = dist(w, v)
    if (a < 1e-9 || b < 1e-9) return
    // the bisector of the two edges points out of the room at a reflex corner – go the other way
    const bx = (u[0] - v[0]) / a + (w[0] - v[0]) / b
    const by = (u[1] - v[1]) / a + (w[1] - v[1]) / b
    const bl = Math.hypot(bx, by)
    if (bl < 1e-6) return
    for (const k of [1.4, 1, 0.6, 0.3]) {
      const c: Vec = [v[0] - (bx / bl) * clearance * k, v[1] - (by / bl) * clearance * k]
      if (pointInPolygon(c, poly)) {
        out.push(c)
        return
      }
    }
  })
  return out
}

// Shortest walk from a to b inside the polygon (both points inside): straight if possible, otherwise through the
// room's inner corners, kept `clearance` off the walls. null when no way was found.
export function pathInPolygon(a: Vec, b: Vec, poly: Vec[], clearance = 0.35): Vec[] | null {
  if (visible(a, b, poly)) return [a, b]
  const pts = [a, b, ...reflexCorners(poly, clearance)]
  const n = pts.length
  const d = new Array<number>(n).fill(Infinity)
  const prev = new Array<number>(n).fill(-1)
  const done = new Array<boolean>(n).fill(false)
  d[0] = 0
  for (;;) {
    let k = -1
    for (let i = 0; i < n; i++) if (!done[i] && d[i] < Infinity && (k < 0 || d[i] < d[k])) k = i
    if (k < 0) return null
    if (k === 1) break
    done[k] = true
    for (let i = 0; i < n; i++) {
      if (done[i] || i === k) continue
      const nd = d[k] + dist(pts[k], pts[i])
      if (nd < d[i] && visible(pts[k], pts[i], poly)) {
        d[i] = nd
        prev[i] = k
      }
    }
  }
  const path: Vec[] = []
  for (let k = 1; k >= 0; k = prev[k]) path.unshift(pts[k])
  return path
}
