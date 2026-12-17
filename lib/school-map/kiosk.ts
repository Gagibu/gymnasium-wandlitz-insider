// Info screen mode of the school map (e.g. a touch screen in the foyer): /schulplan?kiosk=1
//   - opens straight in full screen, shows "Sie sind hier" and plans every route from that spot;
//   - after KIOSK_IDLE_MS without a touch everything goes back to the start (selection, route, view, level);
//   - &hier=<room id> sets the spot (default: the foyer of Haus 2), &gross=1 enlarges buttons and text (also without
//     kiosk, e.g. for a smartboard or projector – a browser cannot know how big the screen really is, only its
//     pixels; the map itself already shows more detail when it has more pixels).

import { buildingsById } from "./data"
import type { Vec } from "./plan/types"
import { parsePath } from "./svg-path"
import type { BuildingId, Floor } from "./types"

export const KIOSK_IDLE_MS = 120_000
export const KIOSK_DEFAULT_HERE = "h2-eg-foyer"
// root font size with &gross=1 (all buttons and texts are sized in rem)
export const LARGE_UI_FONT_SIZE = "125%"

export interface Kiosk {
  here: BuildingId
  at: Vec
  floor: Floor
}

/** A point inside a room or area: the middle of its outline (or of its corners, when the middle lies outside). */
export function roomPoint(id: BuildingId): Vec | null {
  const g = buildingsById[id]?.geometry
  if (!g) return null
  if (g.kind === "icon") return [g.cx, g.cy]
  if (g.kind === "rect") return [g.x + g.width / 2, g.y + g.height / 2]
  const ring = parsePath(g.d)[0]
  if (!ring?.length) return null
  let x0 = Infinity
  let x1 = -Infinity
  let y0 = Infinity
  let y1 = -Infinity
  for (const [x, y] of ring) {
    x0 = Math.min(x0, x)
    x1 = Math.max(x1, x)
    y0 = Math.min(y0, y)
    y1 = Math.max(y1, y)
  }
  const mid: Vec = [(x0 + x1) / 2, (y0 + y1) / 2]
  if (inside(mid, ring)) return mid
  return [ring.reduce((s, p) => s + p[0], 0) / ring.length, ring.reduce((s, p) => s + p[1], 0) / ring.length]
}

function inside([px, py]: Vec, poly: Vec[]) {
  let hit = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) hit = !hit
  }
  return hit
}

/** Reads the info screen mode from the address (null: normal map). */
export function readKiosk(search: string): Kiosk | null {
  const params = new URLSearchParams(search)
  if (params.get("kiosk") !== "1") return null
  const wanted = params.get("hier")
  const here = (wanted && buildingsById[wanted] ? wanted : KIOSK_DEFAULT_HERE) as BuildingId
  const at = roomPoint(here)
  const floors = ([1, 2, 3] as Floor[]).filter((f) => buildingsById[here].floors[f].clickable)
  if (!at || floors.length === 0) return null
  return { here, at, floor: floors[0] }
}

export const wantsLargeUi = (search: string) => new URLSearchParams(search).get("gross") === "1"
