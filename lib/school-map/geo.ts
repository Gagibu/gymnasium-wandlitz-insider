// Georeference of the map: map units (SVG, y down) ↔ Web Mercator (EPSG:3857, metres, y up) ↔ WGS84 (lat/lon).
//
// A similarity transform fitted on 10.12.2026 to the OpenStreetMap outlines of the school buildings (ICP over the 11
// buildings on or within 40 m of the school grounds, see tools/schulplan/georef.ts): median distance 0.48 m, 80 %
// within 3.1 m – the rest are buildings OSM draws smaller (Sporthalle) or not at all. The fence matches the OSM school
// grounds, the streets the OSM roads.
//   1 map unit = 1.302 m on the ground (the aerial photo gave 1.31 m);
//   map "up" points 0.53° east of north (the aerial photo gave 0.18°, see NORTH_UP_ROTATION in constants.ts).

import type { Vec } from "./plan/types"

const EARTH_RADIUS = 6378137

/** map → Mercator: X = x0 + s·(x·cos r + y·sin r), Y = y0 + s·(x·sin r − y·cos r) (y of the map points down) */
export const GEO_FIT = {
  scale: 2.1513516713,
  rotation: -0.0093286946,
  x0: 1498931.5228,
  y0: 6937166.3024,
} as const

const COS = Math.cos(GEO_FIT.rotation)
const SIN = Math.sin(GEO_FIT.rotation)

export function mapToMercator([x, y]: Vec): Vec {
  const { scale: s, x0, y0 } = GEO_FIT
  return [x0 + s * (x * COS + y * SIN), y0 + s * (x * SIN - y * COS)]
}

export function mercatorToMap([X, Y]: Vec): Vec {
  const { scale: s, x0, y0 } = GEO_FIT
  const u = (X - x0) / s
  const v = (Y - y0) / s
  return [u * COS + v * SIN, u * SIN - v * COS]
}

export const mercatorToLatLon = ([X, Y]: Vec): Vec => [
  ((2 * Math.atan(Math.exp(Y / EARTH_RADIUS)) - Math.PI / 2) * 180) / Math.PI,
  (X / EARTH_RADIUS) * (180 / Math.PI),
]

export const latLonToMercator = ([lat, lon]: Vec): Vec => [
  EARTH_RADIUS * ((lon * Math.PI) / 180),
  EARTH_RADIUS * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)),
]

/** [lat, lon] of a map point */
export const mapToLatLon = (p: Vec): Vec => mercatorToLatLon(mapToMercator(p))

/** map point of [lat, lon] */
export const latLonToMap = (latLon: Vec): Vec => mercatorToMap(latLonToMercator(latLon))

/** Mercator metres per metre on the ground at the school (1 / cos latitude) */
const MERCATOR_FACTOR = 1 / Math.cos((52.7511 * Math.PI) / 180)

/** metres on the ground per map unit */
export const GROUND_METRES_PER_UNIT = GEO_FIT.scale / MERCATOR_FACTOR

/** degrees: rotating the map clockwise by this angle puts north exactly up (by the georeference) */
export const GEO_NORTH_UP_ROTATION = (-GEO_FIT.rotation * 180) / Math.PI

/** bounding box of the municipality of Wandlitz (OSM relation 1335915, 10.12.2026), [lat, lon] */
export const WANDLITZ_LAT_LON = { south: 52.6354682, west: 13.3922586, north: 52.8765924, east: 13.5962197 } as const

/** the same box in map units (axis-aligned around the slightly turned corners) */
export const WANDLITZ_BOUNDS = (() => {
  const { south, west, north, east } = WANDLITZ_LAT_LON
  const corners = ([[south, west], [south, east], [north, west], [north, east]] as Vec[]).map(latLonToMap)
  return {
    minX: Math.min(...corners.map((p) => p[0])),
    minY: Math.min(...corners.map((p) => p[1])),
    maxX: Math.max(...corners.map((p) => p[0])),
    maxY: Math.max(...corners.map((p) => p[1])),
  }
})()
