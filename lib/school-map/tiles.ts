// Background map under the school plan: raster tiles of basemap.de Web Raster (BKG, CC BY 4.0, no key), placed with
// the georeference (geo.ts) so they turn and zoom with the plan.
//
// The tiles live outside the plan's SVG in their own <div> per tile zoom level. Each level is positioned with one CSS
// matrix that maps its tile pixels to the screen, so a gesture step costs one style write per level (setView). Which
// tiles exist is decided less often (refresh): at most every REFRESH_THROTTLE_MS during a gesture – then the level
// only changes when its tiles are drawn at less than half or more than twice their size – and once the view rests,
// with the ideal level. A new level stays on top of the old one, which is removed once the new tiles have loaded.

import { GEO_FIT } from "./geo"
import { SVG_VIEWBOX } from "./constants"
import type { MapView } from "./zoom"

export const TILE_SOURCE = {
  url: (z: number, x: number, y: number) =>
    `https://sgx.geodatenzentrum.de/wmts_basemapde/tile/1.0.0/de_basemapde_web_raster_farbe/default/GLOBAL_WEBMERCATOR/${z}/${y}/${x}.png`,
  minZoom: 6,
  maxZoom: 19,
  size: 256,
} as const

/** licence of the tiles: “© GeoBasis-DE / BKG (year of retrieval) CC BY 4.0”, BKG and the licence linked */
export const TILE_ATTRIBUTION = {
  owner: "GeoBasis-DE",
  agency: { label: "BKG", href: "https://www.bkg.bund.de" },
  licence: { label: "CC BY 4.0", href: "https://creativecommons.org/licenses/by/4.0/" },
  source: { label: "basemap.de", href: "https://basemap.de" },
} as const

const WORLD = 2 * Math.PI * 6378137 // Web Mercator: width of the world in metres
const MAX_TILES = 180
const REFRESH_THROTTLE_MS = 250
const REFRESH_SETTLE_MS = 120
const OLD_LEVEL_TIMEOUT_MS = 2500

/** where the plan sits on screen: centre of the plan layer (px, in the coordinates of the tile host), pixels per map
 * unit at zoom 1, and the visible rectangle in the same coordinates */
export interface TileGeometry {
  centre: { x: number; y: number }
  unit: number
  visible: { left: number; top: number; right: number; bottom: number }
}

type Affine = { a: number; b: number; c: number; d: number; e: number; f: number }

const M = { x: SVG_VIEWBOX.width / 2, y: SVG_VIEWBOX.height / 2 }
const RAD = Math.PI / 180
// the map frame before the georeference's small turn: U = ((X − x0)/s, (y0 − Y)/s); map point p = R(rotation)·U
const OFF = { x: (-WORLD / 2 - GEO_FIT.x0) / GEO_FIT.scale, y: (GEO_FIT.y0 - WORLD / 2) / GEO_FIT.scale }

/** metres (Mercator) per tile pixel at level z */
const resolution = (z: number) => WORLD / (TILE_SOURCE.size * 2 ** z)

/** screen px per map unit */
const pxPerUnit = (view: MapView, g: TileGeometry) => view.zoom * g.unit

/** screen size of a tile pixel of level z */
export const tileScale = (z: number, view: MapView, g: TileGeometry) => (pxPerUnit(view, g) * resolution(z)) / GEO_FIT.scale

/** best level: tile pixels drawn at about one screen pixel (a bit smaller on sharp screens) */
export function idealLevel(view: MapView, g: TileGeometry, dpr = 1) {
  const bias = dpr >= 1.5 ? 1.4 : 1
  const z = Math.round(Math.log2((pxPerUnit(view, g) * resolution(0) * bias) / GEO_FIT.scale))
  return Math.max(TILE_SOURCE.minZoom, Math.min(TILE_SOURCE.maxZoom, z))
}

/** matrix from the pixels of level z (relative to the global pixel `anchor`) to the screen */
export function levelMatrix(z: number, anchor: { x: number; y: number }, view: MapView, g: TileGeometry): Affine {
  const k = pxPerUnit(view, g)
  const r = resolution(z) / GEO_FIT.scale
  const phi = view.rotation * RAD
  const psi = phi + GEO_FIT.rotation
  const cp = Math.cos(phi)
  const sp = Math.sin(phi)
  const cq = Math.cos(psi)
  const sq = Math.sin(psi)
  // U of the anchor (the large offsets cancel here, in double precision)
  const vx = OFF.x + r * anchor.x
  const vy = OFF.y + r * anchor.y
  const kr = k * r
  return {
    a: kr * cq,
    b: kr * sq,
    c: -kr * sq,
    d: kr * cq,
    e: g.centre.x + view.pan.x - k * (cp * M.x - sp * M.y) + k * (cq * vx - sq * vy),
    f: g.centre.y + view.pan.y - k * (sp * M.x + cp * M.y) + k * (sq * vx + cq * vy),
  }
}

/** tiles of level z that cover the visible rectangle */
export function visibleTiles(z: number, view: MapView, g: TileGeometry) {
  const m = levelMatrix(z, { x: 0, y: 0 }, view, g)
  const det = m.a * m.d - m.b * m.c
  const { left, top, right, bottom } = g.visible
  const corners = [
    [left, top],
    [right, top],
    [left, bottom],
    [right, bottom],
  ].map(([x, y]) => {
    const dx = x - m.e
    const dy = y - m.f
    return { x: (m.d * dx - m.c * dy) / det, y: (-m.b * dx + m.a * dy) / det }
  })
  const n = 2 ** z
  const size = TILE_SOURCE.size
  const clamp = (v: number) => Math.max(0, Math.min(n - 1, v))
  return {
    x0: clamp(Math.floor(Math.min(...corners.map((p) => p.x)) / size)),
    x1: clamp(Math.floor(Math.max(...corners.map((p) => p.x)) / size)),
    y0: clamp(Math.floor(Math.min(...corners.map((p) => p.y)) / size)),
    y1: clamp(Math.floor(Math.max(...corners.map((p) => p.y)) / size)),
  }
}

const matrixCss = (m: Affine) => `matrix(${m.a},${m.b},${m.c},${m.d},${m.e},${m.f})`

interface Level {
  z: number
  anchor: { x: number; y: number }
  el: HTMLDivElement
  tiles: Map<string, HTMLImageElement>
}

/** Keeps the tile <img> elements in `host` in step with the view. */
export class TileLayer {
  private levels: Level[] = []
  private view: MapView | null = null
  private geometry: TileGeometry | null = null
  private lastRefresh = 0
  private settleTimer: number | null = null
  private dropTimer: number | null = null
  private failed = new Set<string>()

  constructor(private host: HTMLElement) {}

  /** one gesture step: move the levels, refresh now and then */
  setView(view: MapView, geometry: TileGeometry) {
    this.view = view
    this.geometry = geometry
    if (!(geometry.unit > 0)) return
    for (const level of this.levels) level.el.style.transform = matrixCss(levelMatrix(level.z, level.anchor, view, geometry))
    const now = performance.now()
    if (now - this.lastRefresh > REFRESH_THROTTLE_MS) this.refresh(false)
    if (this.settleTimer !== null) window.clearTimeout(this.settleTimer)
    this.settleTimer = window.setTimeout(() => this.refresh(true), REFRESH_SETTLE_MS)
  }

  destroy() {
    if (this.settleTimer !== null) window.clearTimeout(this.settleTimer)
    if (this.dropTimer !== null) window.clearTimeout(this.dropTimer)
    for (const level of this.levels) level.el.remove()
    this.levels = []
  }

  private refresh(settled: boolean) {
    const view = this.view
    const g = this.geometry
    if (!view || !g || !(g.unit > 0)) return
    this.lastRefresh = performance.now()
    const dpr = typeof window === "undefined" ? 1 : window.devicePixelRatio || 1
    let z = idealLevel(view, g, dpr)
    const top = this.levels.at(-1)
    if (!settled && top) {
      // during a gesture keep the level while its tiles are still drawn at a sensible size
      const scale = tileScale(top.z, view, g)
      if (scale > 0.5 && scale < 2) z = top.z
    }
    let range = visibleTiles(z, view, g)
    while ((range.x1 - range.x0 + 1) * (range.y1 - range.y0 + 1) > MAX_TILES && z > TILE_SOURCE.minZoom) {
      z -= 1
      range = visibleTiles(z, view, g)
    }
    let level = top?.z === z ? top : undefined
    if (!level) {
      level = this.addLevel(z, range, view, g)
    }
    this.fill(level, range)
    if (level !== this.levels[0]) this.scheduleDrop(level)
  }

  private addLevel(z: number, range: ReturnType<typeof visibleTiles>, view: MapView, g: TileGeometry): Level {
    // the same level further down the stack is reused (zooming back and forth)
    const existing = this.levels.findIndex((l) => l.z === z)
    if (existing >= 0) {
      const [level] = this.levels.splice(existing, 1)
      this.levels.push(level)
      this.host.appendChild(level.el)
      return level
    }
    const el = document.createElement("div")
    el.style.cssText = "position:absolute;left:0;top:0;width:0;height:0;transform-origin:0 0;"
    const anchor = { x: range.x0 * TILE_SOURCE.size, y: range.y0 * TILE_SOURCE.size }
    el.style.transform = matrixCss(levelMatrix(z, anchor, view, g))
    this.host.appendChild(el)
    const level: Level = { z, anchor, el, tiles: new Map() }
    this.levels.push(level)
    // at most two levels: the one shown and the one it covers while loading
    while (this.levels.length > 2) this.levels.shift()!.el.remove()
    return level
  }

  private fill(level: Level, range: ReturnType<typeof visibleTiles>) {
    const size = TILE_SOURCE.size
    // keep a margin of tiles that just left the screen; drop the rest
    for (const [key, img] of level.tiles) {
      const [x, y] = key.split("/").map(Number)
      if (x < range.x0 - 2 || x > range.x1 + 2 || y < range.y0 - 2 || y > range.y1 + 2) {
        img.remove()
        level.tiles.delete(key)
      }
    }
    for (let y = range.y0; y <= range.y1; y++) {
      for (let x = range.x0; x <= range.x1; x++) {
        const key = `${x}/${y}`
        if (level.tiles.has(key) || this.failed.has(`${level.z}/${key}`)) continue
        const img = document.createElement("img")
        img.alt = ""
        img.decoding = "async"
        img.draggable = false
        // half a pixel of overlap hides the hairline seams between tiles at fractional scales
        img.style.cssText =
          `position:absolute;left:${x * size - level.anchor.x}px;top:${y * size - level.anchor.y}px;` +
          `width:${size + 0.5}px;height:${size + 0.5}px;max-width:none;opacity:0;transition:opacity 160ms;`
        img.onload = () => {
          img.style.opacity = "1"
          if (level === this.levels.at(-1)) this.scheduleDrop(level)
        }
        img.onerror = () => {
          this.failed.add(`${level.z}/${key}`)
          img.remove()
          level.tiles.delete(key)
        }
        img.src = TILE_SOURCE.url(level.z, x, y)
        level.el.appendChild(img)
        level.tiles.set(key, img)
      }
    }
  }

  /** drops the levels below `level` once its tiles are loaded (or after a timeout) */
  private scheduleDrop(level: Level) {
    const loaded = [...level.tiles.values()].every((img) => img.complete)
    const drop = () => {
      this.dropTimer = null
      const i = this.levels.indexOf(level)
      if (i <= 0) return
      for (const old of this.levels.splice(0, i)) old.el.remove()
    }
    if (this.dropTimer !== null) window.clearTimeout(this.dropTimer)
    this.dropTimer = window.setTimeout(drop, loaded ? 200 : OLD_LEVEL_TIMEOUT_MS)
  }
}
