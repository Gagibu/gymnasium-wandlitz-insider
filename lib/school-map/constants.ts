import { GEO_NORTH_UP_ROTATION } from "./geo"
import type { Floor } from "./types"

export const ALL_FLOORS: Floor[] = [1, 2, 3]
// internal floors 1–3 are shown as Ebene 0 (Untergeschoss), 1 (Erdgeschoss) and 2 (Obergeschoss)
export const floorNumbers: Record<Floor, number> = { 1: 0, 2: 1, 3: 2 }
export const floorLabels: Record<Floor, string> = { 1: "Ebene 0", 2: "Ebene 1", 3: "Ebene 2" }
// the map opens on the ground floor
export const DEFAULT_FLOOR: Floor = 2

// below 1 the surroundings come into view; at MIN_ZOOM the whole municipality of Wandlitz (27 km north to south)
// fits into a landscape window – the background map (tiles.ts) fills everything around the plan
export const MIN_ZOOM = 0.004
export const MAX_ZOOM = 5

export const SVG_VIEWBOX_WIDTH = 247.73793
export const SVG_VIEWBOX_HEIGHT = 146.58737
export const DEFAULT_VIEWPORT_HEIGHT = 240

export const STROKE_WIDTH = 1.2

// viewBox of the map SVG (map units ≈ m); the default view shows exactly this area
export const SVG_VIEWBOX = { width: 155.79399, height: 88.953056 } as const

// The map is drawn almost north-up: by the georeference (geo.ts) its "up" points 0.53° east of north.
// Rotating the map by this angle (clockwise, degrees) puts north exactly up.
export const NORTH_UP_ROTATION = GEO_NORTH_UP_ROTATION

// The plan at small scales, in screen pixels per map unit: below `labels` its names and signs (constant in screen
// size) give way – the school is then less than about 190 px wide –, below `pin` the building shapes (screen-sized
// strokes) as well, and a pin marks the school – less than about 60 px.
export const MAP_SCALE = { labels: 1.2, pin: 0.4 } as const
export type MapScale = 0 | 1 | 2
export const mapScale = (pxPerUnit: number): MapScale =>
  pxPerUnit >= MAP_SCALE.labels ? 2 : pxPerUnit >= MAP_SCALE.pin ? 1 : 0

// Stand der Karte (in der Leiste ohne Auswahl angezeigt): bei jeder inhaltlichen Änderung an Räumen oder Außenanlagen
// nachziehen (Regel in docs/schulplan/PLAN.md, §7)
export const MAP_STAND = {
  date: "22.12.2026",
  sources:
    "Flucht- und Raumplänen, Fotos, den Luftbildern (DOP20), dem Höhenmodell, der Liegenschaftskarte und der Skizze der Schule",
  // Quellenvermerk für Luftbilder, Höhenmodell und Liegenschaftskarte (LGB Brandenburg, Datenlizenz Deutschland –
  // Namensnennung 2.0)
  survey: {
    owner: "© GeoBasis-DE/LGB",
    licence: { label: "dl-de/by-2-0", href: "https://www.govdata.de/dl-de/by-2-0" },
    note: "Daten geändert",
  },
} as const
