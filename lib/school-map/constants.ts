import type { Floor } from "./types"

export const ALL_FLOORS: Floor[] = [1, 2, 3]
export const floorLabels: Record<Floor, string> = { 1: "Etage 1", 2: "Etage 2", 3: "Etage 3" }

// below 1 the whole surroundings (streets, parking) fit into the view
export const MIN_ZOOM = 0.5
export const MAX_ZOOM = 5

export const SVG_VIEWBOX_WIDTH = 247.73793
export const SVG_VIEWBOX_HEIGHT = 146.58737
export const DEFAULT_VIEWPORT_HEIGHT = 240

export const STROKE_WIDTH = 1.2

// viewBox of the map SVG (map units ≈ m); the default view shows exactly this area
export const SVG_VIEWBOX = { width: 155.79399, height: 88.953056 } as const

// The map is drawn almost north-up: on the aerial (north up) the campus appears turned by −0,18°.
// Rotating the map by this angle (clockwise, degrees) puts north exactly up.
export const NORTH_UP_ROTATION = 0.18
