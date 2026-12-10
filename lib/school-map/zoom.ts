import { SVG_VIEWBOX } from "./constants"
import { WANDLITZ_BOUNDS } from "./geo"

// View of the map: CSS transform `translate(pan) rotate(rotation) scale(zoom)` around the centre of the map
// layer. A map point p appears on screen at  origin + pan + zoom · unit · R(rotation) · (p − M), with M the
// centre of the viewBox and `unit` the pixels per map unit at zoom 1. rotation in degrees, clockwise.
export interface MapView {
  zoom: number
  pan: { x: number; y: number }
  rotation: number
}

export const DEFAULT_VIEW: MapView = { zoom: 1, pan: { x: 0, y: 0 }, rotation: 0 }

const RAD = Math.PI / 180
const M = { x: SVG_VIEWBOX.width / 2, y: SVG_VIEWBOX.height / 2 }

// angle in (−180, 180]
export const normalizeAngle = (a: number) => {
  const r = ((a % 360) + 360) % 360
  return r > 180 ? r - 360 : r
}

const rotateVec = (x: number, y: number, deg: number) => {
  const c = Math.cos(deg * RAD)
  const s = Math.sin(deg * RAD)
  return { x: c * x - s * y, y: s * x + c * y }
}

// Keeps the map point in the middle of the view inside the municipality of Wandlitz, at any zoom and rotation.
export const clampPan = (view: MapView, unit: number): MapView["pan"] => {
  if (!(unit > 0)) return view.pan
  const k = view.zoom * unit
  const e = rotateVec(-view.pan.x / k, -view.pan.y / k, -view.rotation)
  const px = Math.max(WANDLITZ_BOUNDS.minX, Math.min(WANDLITZ_BOUNDS.maxX, M.x + e.x))
  const py = Math.max(WANDLITZ_BOUNDS.minY, Math.min(WANDLITZ_BOUNDS.maxY, M.y + e.y))
  const back = rotateVec(px - M.x, py - M.y, view.rotation)
  return { x: -k * back.x, y: -k * back.y }
}

// zoom so that the screen point q (relative to the view origin) stays put
export const zoomAt = (view: MapView, zoom: number, q: { x: number; y: number }): MapView => {
  const f = zoom / view.zoom
  return { ...view, zoom, pan: { x: q.x - f * (q.x - view.pan.x), y: q.y - f * (q.y - view.pan.y) } }
}

// the map point in the middle of the view (at the view origin)
export const viewCentre = (v: MapView, unit: number) => {
  const k = v.zoom * unit
  const e = rotateVec(-v.pan.x / k, -v.pan.y / k, -v.rotation)
  return { x: M.x + e.x, y: M.y + e.y }
}

// the view with the map point `centre` in the middle
export const viewAt = (centre: { x: number; y: number }, zoom: number, rotation: number, unit: number): MapView => {
  const k = zoom * unit
  const r = rotateVec(centre.x - M.x, centre.y - M.y, rotation)
  return { zoom, rotation, pan: { x: -k * r.x, y: -k * r.y } }
}

// Flight from one view to another after van Wijk & Nuij, "Smooth and efficient zooming and panning" (InfoVis 2003):
// over long distances the map zooms out on the way and back in, so start and goal stay in sight, instead of rushing
// past at close zoom. `size` is the width of the view in px; the rotation turns evenly. Duration in ms.
export function flight(from: MapView, to: MapView, unit: number, size: number) {
  const RHO = Math.SQRT2
  const c0 = viewCentre(from, unit)
  const c1 = viewCentre(to, unit)
  // visible width in map units
  const w0 = size / (from.zoom * unit)
  const w1 = size / (to.zoom * unit)
  const dx = c1.x - c0.x
  const dy = c1.y - c0.y
  const d = Math.hypot(dx, dy)
  let path: (t: number) => [number, number, number]
  let length: number
  if (d < 1e-6) {
    length = Math.log(w1 / w0) / RHO
    path = (t) => [c0.x + t * dx, c0.y + t * dy, w0 * Math.exp(RHO * t * length)]
  } else {
    const b0 = (w1 * w1 - w0 * w0 + RHO ** 4 * d * d) / (2 * w0 * RHO ** 2 * d)
    const b1 = (w1 * w1 - w0 * w0 - RHO ** 4 * d * d) / (2 * w1 * RHO ** 2 * d)
    const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0)
    const r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1)
    length = (r1 - r0) / RHO
    path = (t) => {
      const s = t * length
      const u = (w0 / (RHO ** 2 * d)) * (Math.cosh(r0) * Math.tanh(RHO * s + r0) - Math.sinh(r0))
      return [c0.x + u * dx, c0.y + u * dy, (w0 * Math.cosh(r0)) / Math.cosh(RHO * s + r0)]
    }
  }
  const turn = normalizeAngle(to.rotation - from.rotation)
  const frame = (t: number): MapView => {
    if (t >= 1) return to
    const [x, y, w] = path(t)
    return viewAt({ x, y }, size / (w * unit), from.rotation + turn * t, unit)
  }
  return { frame, duration: Math.max(320, Math.min(1600, Math.abs(length) * 650)) }
}

// rotate by delta degrees around the screen point q (relative to the view origin)
export const rotateAt = (view: MapView, delta: number, q: { x: number; y: number }): MapView => {
  const r = rotateVec(view.pan.x - q.x, view.pan.y - q.y, delta)
  return { ...view, rotation: view.rotation + delta, pan: { x: q.x + r.x, y: q.y + r.y } }
}

// the north-up view (0,53°) counts as the default view as well
export const isDefaultView = (v: MapView) =>
  Math.abs(v.zoom - 1) < 1e-3 &&
  Math.abs(v.pan.x) < 0.5 &&
  Math.abs(v.pan.y) < 0.5 &&
  Math.abs(normalizeAngle(v.rotation)) < 0.6

export const getTouchDist = (t: TouchList) => {
  const dx = t[0].clientX - t[1].clientX
  const dy = t[0].clientY - t[1].clientY
  return Math.sqrt(dx * dx + dy * dy)
}

export const getTouchMid = (t: TouchList) => ({
  x: (t[0].clientX + t[1].clientX) / 2,
  y: (t[0].clientY + t[1].clientY) / 2,
})

export const getTouchAngle = (t: TouchList) =>
  Math.atan2(t[1].clientY - t[0].clientY, t[1].clientX - t[0].clientX) / RAD
