import { SVG_VIEWBOX } from "./constants"
import { WORLD_BOUNDS } from "./outdoor"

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

// Keeps the map point in the middle of the view inside the world (aerial extent), at any zoom and rotation.
export const clampPan = (view: MapView, unit: number): MapView["pan"] => {
  if (!(unit > 0)) return view.pan
  const k = view.zoom * unit
  const e = rotateVec(-view.pan.x / k, -view.pan.y / k, -view.rotation)
  const px = Math.max(WORLD_BOUNDS.minX, Math.min(WORLD_BOUNDS.maxX, M.x + e.x))
  const py = Math.max(WORLD_BOUNDS.minY, Math.min(WORLD_BOUNDS.maxY, M.y + e.y))
  const back = rotateVec(px - M.x, py - M.y, view.rotation)
  return { x: -k * back.x, y: -k * back.y }
}

// zoom so that the screen point q (relative to the view origin) stays put
export const zoomAt = (view: MapView, zoom: number, q: { x: number; y: number }): MapView => {
  const f = zoom / view.zoom
  return { ...view, zoom, pan: { x: q.x - f * (q.x - view.pan.x), y: q.y - f * (q.y - view.pan.y) } }
}

// rotate by delta degrees around the screen point q (relative to the view origin)
export const rotateAt = (view: MapView, delta: number, q: { x: number; y: number }): MapView => {
  const r = rotateVec(view.pan.x - q.x, view.pan.y - q.y, delta)
  return { ...view, rotation: view.rotation + delta, pan: { x: q.x + r.x, y: q.y + r.y } }
}

// the north-up view (0,18°) counts as the default view as well
export const isDefaultView = (v: MapView) =>
  Math.abs(v.zoom - 1) < 1e-3 &&
  Math.abs(v.pan.x) < 0.5 &&
  Math.abs(v.pan.y) < 0.5 &&
  Math.abs(normalizeAngle(v.rotation)) < 0.25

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
