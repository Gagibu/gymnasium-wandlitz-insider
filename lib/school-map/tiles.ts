// Background map under the school plan: raster tiles of basemap.de Web Raster (BKG, CC BY 4.0, no key), placed with
// the georeference (geo.ts) so they turn and zoom with the plan.
//
// The tiles live outside the plan's SVG in their own <div> per tile zoom level. Each level is positioned with one CSS
// matrix that maps its tile pixels to the screen, so a gesture step costs one style write per level (setView). Which
// tiles exist is decided less often (refresh): at most every REFRESH_THROTTLE_MS during a gesture – then the level
// only changes when its tiles are drawn at less than half or more than twice their size – and once the view rests,
// with the ideal level. A new level stays on top of the old one, which is removed once the new tiles have loaded;
// a coarse backdrop under both fills what neither covers yet (zooming out, fast panning).

import { GEO_FIT } from "./geo"
import { SVG_VIEWBOX } from "./constants"
import type { MapView } from "./zoom"

/** server of the tiles (the page opens the connection early) */
export const TILE_ORIGIN = "https://sgx.geodatenzentrum.de"

export const TILE_SOURCE = {
  url: (z: number, x: number, y: number) =>
    `${TILE_ORIGIN}/wmts_basemapde/tile/1.0.0/de_basemapde_web_raster_farbe/default/GLOBAL_WEBMERCATOR/${z}/${y}/${x}.png`,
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
// the backdrop is this many levels coarser than the main tiles (one of its tiles covers 8 × 8 of them)
const BACKDROP_STEPS = 3
const BACKDROP_DELAY_MS = 600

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

// Every tile runs on for one to two device pixels under its right and lower neighbour; without that, hairline seams show
// between the tiles at fractional scales. The image itself keeps its exact size, and what runs on is a copy behind it,
// stretched by the overlap (see fill): stretching the image made streets jump by several pixels at each tile border at
// full zoom (until 19.12.2026). In tile pixels; `scale`: device pixels per tile pixel, taken in powers of two so the value
// rarely changes.
const OVERLAP_VAR = "--kachel-rand"
const tileOverlap = (scale: number) => 1 / 2 ** Math.floor(Math.log2(scale))
const deviceScale = () => (typeof window === "undefined" ? 1 : window.devicePixelRatio || 1)

const matrixCss = (m: Affine) => `matrix(${m.a},${m.b},${m.c},${m.d},${m.e},${m.f})`

interface Level {
  z: number
  anchor: { x: number; y: number }
  el: HTMLDivElement
  tiles: Map<string, HTMLImageElement>
  // see tileOverlap
  overlap: number
}

type Range = ReturnType<typeof visibleTiles>

/** One stack of tile levels in its own <div>: the newest level on top, older ones below until it has loaded. */
class LevelStack {
  levels: Level[] = []
  private dropTimer: number | null = null

  constructor(
    private host: HTMLElement,
    private failed: Set<string>,
    // extra tiles around the visible ones, and the loading priority of the images
    private pad: number,
    private priority: "high" | "low" | "auto",
    // called for every tile that arrived or failed
    private onTile: (ok: boolean) => void,
    // called when all tiles of the top level have arrived
    private onLoaded?: () => void
  ) {}

  get top() {
    return this.levels.at(-1)
  }

  move(view: MapView, g: TileGeometry) {
    for (const level of this.levels) level.el.style.transform = matrixCss(levelMatrix(level.z, level.anchor, view, g))
  }

  show(z: number, range: Range, view: MapView, g: TileGeometry) {
    const n = 2 ** z - 1
    const padded = {
      x0: Math.max(0, range.x0 - this.pad),
      x1: Math.min(n, range.x1 + this.pad),
      y0: Math.max(0, range.y0 - this.pad),
      y1: Math.min(n, range.y1 + this.pad),
    }
    const level = this.top?.z === z ? this.top : this.addLevel(z, padded, view, g)
    const overlap = tileOverlap(tileScale(z, view, g) * deviceScale())
    if (overlap !== level.overlap) {
      level.overlap = overlap
      level.el.style.setProperty(OVERLAP_VAR, `${overlap}px`)
    }
    this.fill(level, padded)
    if (level !== this.levels[0]) this.scheduleDrop(level)
  }

  destroy() {
    if (this.dropTimer !== null) window.clearTimeout(this.dropTimer)
    for (const level of this.levels) level.el.remove()
    this.levels = []
  }

  private addLevel(z: number, range: Range, view: MapView, g: TileGeometry): Level {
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
    const level: Level = { z, anchor, el, tiles: new Map(), overlap: 0 }
    this.levels.push(level)
    // at most two levels: the one shown and the one it covers while loading
    while (this.levels.length > 2) this.levels.shift()!.el.remove()
    return level
  }

  private fill(level: Level, range: Range) {
    const size = TILE_SOURCE.size
    // keep a margin of tiles that just left the screen; drop the rest
    for (const [key, img] of level.tiles) {
      const [x, y] = key.split("/").map(Number)
      if (x < range.x0 - 2 || x > range.x1 + 2 || y < range.y0 - 2 || y > range.y1 + 2) {
        img.remove()
        level.tiles.delete(key)
      }
    }
    // from the middle outwards: the browser fetches the tiles in the order they are added
    const cx = (range.x0 + range.x1) / 2
    const cy = (range.y0 + range.y1) / 2
    const todo: [number, number][] = []
    for (let y = range.y0; y <= range.y1; y++)
      for (let x = range.x0; x <= range.x1; x++)
        if (!level.tiles.has(`${x}/${y}`) && !this.failed.has(`${level.z}/${x}/${y}`)) todo.push([x, y])
    todo.sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy))
    for (const [x, y] of todo) {
      const key = `${x}/${y}`
      const img = document.createElement("img")
      img.alt = ""
      img.decoding = "async"
      img.draggable = false
      img.fetchPriority = this.priority
      img.style.cssText =
        `position:absolute;left:${x * size - level.anchor.x}px;top:${y * size - level.anchor.y}px;` +
        `box-sizing:content-box;width:${size}px;height:${size}px;max-width:none;` +
        `padding:0 var(${OVERLAP_VAR}) var(${OVERLAP_VAR}) 0;background-size:100% 100%;` +
        // right and lower neighbours lie on top, so the overlap only shows through their soft edge
        `z-index:${x + y - (level.anchor.x + level.anchor.y) / size};opacity:0;transition:opacity 160ms;`
      img.onload = () => {
        this.onTile(true)
        // the copy for the overlap (by now from the browser's cache)
        img.style.backgroundImage = `url("${img.src}")`
        img.style.opacity = "1"
        if (level === this.top) this.scheduleDrop(level)
      }
      img.onerror = () => {
        this.onTile(false)
        this.failed.add(`${level.z}/${key}`)
        img.remove()
        level.tiles.delete(key)
      }
      img.src = TILE_SOURCE.url(level.z, x, y)
      level.el.appendChild(img)
      level.tiles.set(key, img)
    }
  }

  /** drops the levels below `level` once its tiles are loaded (or after a timeout) */
  private scheduleDrop(level: Level) {
    const loaded = [...level.tiles.values()].every((img) => img.complete)
    if (loaded) this.onLoaded?.()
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

/** Keeps the tile <img> elements in `host` in step with the view: the level that fits the zoom, and under it a
 * backdrop BACKDROP_STEPS levels coarser (a few large tiles around the view). When zooming out or panning faster than
 * the new tiles arrive, the backdrop shows a blurry map there instead of empty space. */
export class TileLayer {
  private main: LevelStack
  private back: LevelStack
  private view: MapView | null = null
  private geometry: TileGeometry | null = null
  private lastRefresh = 0
  private settleTimer: number | null = null
  // the backdrop waits until the first view is complete, so it does not slow down the start
  private backdropOn = false
  private backdropTimer: number | null = null
  private prefetched = new Set<string>()
  // whether the map is there: true from the first tile on, false when tiles only failed so far
  private available: boolean | null = null

  /** onAvailable: called with false when no tile could be loaded (offline, server down), with true once one arrives */
  constructor(host: HTMLElement, onAvailable: (ok: boolean) => void = () => {}) {
    const failed = new Set<string>()
    const onTile = (ok: boolean) => {
      if (this.available === true || this.available === ok) return
      this.available = ok
      onAvailable(ok)
    }
    const layer = () => {
      const el = document.createElement("div")
      el.style.cssText = "position:absolute;left:0;top:0;width:0;height:0;"
      host.appendChild(el)
      return el
    }
    // backdrop first: it lies under the main tiles
    this.back = new LevelStack(layer(), failed, 0, "low", onTile)
    this.main = new LevelStack(layer(), failed, 0, "high", onTile, () => {
      if (this.backdropOn || this.backdropTimer !== null) return
      this.backdropTimer = window.setTimeout(() => {
        this.backdropOn = true
        this.refresh(true)
      }, BACKDROP_DELAY_MS)
    })
  }

  /** one gesture step: move the levels, refresh now and then */
  setView(view: MapView, geometry: TileGeometry) {
    this.view = view
    this.geometry = geometry
    if (!(geometry.unit > 0)) return
    this.back.move(view, geometry)
    this.main.move(view, geometry)
    const now = performance.now()
    if (now - this.lastRefresh > REFRESH_THROTTLE_MS) this.refresh(false)
    if (this.settleTimer !== null) window.clearTimeout(this.settleTimer)
    this.settleTimer = window.setTimeout(() => this.refresh(true), REFRESH_SETTLE_MS)
  }

  /** a flight is about to end at `view`: fetch its tiles now, so they are there on arrival (the browser keeps them) */
  prefetch(view: MapView, geometry: TileGeometry) {
    if (!(geometry.unit > 0)) return
    let z = idealLevel(view, geometry, deviceScale())
    let range = visibleTiles(z, view, geometry)
    while ((range.x1 - range.x0 + 1) * (range.y1 - range.y0 + 1) > MAX_TILES && z > TILE_SOURCE.minZoom) {
      z -= 1
      range = visibleTiles(z, view, geometry)
    }
    const levels: [number, typeof range][] = [[z, range]]
    const zb = Math.max(TILE_SOURCE.minZoom, z - BACKDROP_STEPS)
    if (this.backdropOn) levels.push([zb, visibleTiles(zb, view, geometry)])
    for (const [lz, r] of levels)
      for (let y = r.y0; y <= r.y1; y++)
        for (let x = r.x0; x <= r.x1; x++) {
          const url = TILE_SOURCE.url(lz, x, y)
          if (this.prefetched.has(url)) continue
          this.prefetched.add(url)
          const img = new Image()
          img.fetchPriority = "high"
          img.src = url
        }
    // remember only the last few hundred
    if (this.prefetched.size > 600) this.prefetched = new Set([...this.prefetched].slice(-300))
  }

  destroy() {
    if (this.settleTimer !== null) window.clearTimeout(this.settleTimer)
    if (this.backdropTimer !== null) window.clearTimeout(this.backdropTimer)
    this.back.destroy()
    this.main.destroy()
  }

  private refresh(settled: boolean) {
    const view = this.view
    const g = this.geometry
    if (!view || !g || !(g.unit > 0)) return
    this.lastRefresh = performance.now()
    let z = idealLevel(view, g, deviceScale())
    const top = this.main.top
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
    this.main.show(z, range, view, g)
    if (!this.backdropOn) return

    let zb = Math.max(TILE_SOURCE.minZoom, z - BACKDROP_STEPS)
    // during a gesture the backdrop keeps its level within one step (it only has to cover, not to be sharp)
    const backTop = this.back.top
    if (!settled && backTop && Math.abs(backTop.z - zb) <= 1) zb = backTop.z
    this.back.show(zb, visibleTiles(zb, view, g), view, g)
  }
}
