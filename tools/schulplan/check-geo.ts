// Check of the georeference (part of `npm run check:schulplan`): the transforms invert each other, the map lies
// where OpenStreetMap has the school grounds, the gates lie on the gates mapped in OpenStreetMap, and scale and north
// are plausible. Exit code 1 on any error.

import { GEO_NORTH_UP_ROTATION, GROUND_METRES_PER_UNIT, latLonToMap, mapToLatLon } from "../../lib/school-map/geo"
import { FENCE, GATES } from "../../lib/school-map/outdoor"
import type { Vec } from "../../lib/school-map/plan/types"

const errors: string[] = []
const probes: Vec[] = [[0, 0], [77.9, 44.5], [155.8, 88.95], [-22.6, -28.2], [184.8, 137]]
for (const p of probes) {
  const q = latLonToMap(mapToLatLon(p))
  if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 1e-6) errors.push(`Hin- und Rückrechnung weicht bei (${p}) ab`)
}

// area centroid of the fence vs. that of the OSM school grounds (way 997035067, computed on 10.12.2026)
let area = 0
let cx = 0
let cy = 0
FENCE.forEach(([x1, y1], i) => {
  const [x2, y2] = FENCE[(i + 1) % FENCE.length]
  const cr = x1 * y2 - x2 * y1
  area += cr / 2
  cx += (x1 + x2) * cr
  cy += (y1 + y2) * cr
})
const [lat, lon] = mapToLatLon([cx / (6 * area), cy / (6 * area)])
const off = Math.hypot((lat - 52.750907) * 111_200, (lon - 13.466745) * 111_200 * Math.cos((52.75 * Math.PI) / 180))
if (off > 8) errors.push(`Schwerpunkt des Zauns liegt ${off.toFixed(1)} m neben dem des Schulgeländes in OpenStreetMap`)
// gates (barrier=gate) in OpenStreetMap, 10.12.2026; the north gate on the Prenzlauer Chaussee is not mapped there.
// OSM nodes are placed by eye, so up to 3.5 m off is fine (measured 0.6–2.6 m; the streets and gates of the plan also
// match the DOP20 orthophoto, whereas the road axes of basemap.de lie up to 2 m beside the roads)
const OSM_GATES: [string, number, number][] = [
  ["Tor am Langen Grund (Einfahrt Wirtschaftshof)", 52.7516649, 13.4671668],
  ["Tor am Langen Grund (bei der Sporthalle)", 52.7514295, 13.4656048],
  ["Tor zum Parkplatz an der Sporthalle", 52.7513149, 13.4653475],
  ["Tor an der Prenzlauer Chaussee (Süd)", 52.7503237, 13.4675395],
  ["Tor an der Parkplatzzufahrt", 52.7500202, 13.4671473],
]
let worstGate = 0
for (const [name, gLat, gLon] of OSM_GATES) {
  const gate = GATES.find((g) => g.name === name)
  if (!gate) {
    errors.push(`Tor „${name}“ fehlt im Plan`)
    continue
  }
  const [px, py] = latLonToMap([gLat, gLon])
  const [[ax, ay], [bx, by]] = gate.line
  const L2 = (bx - ax) ** 2 + (by - ay) ** 2
  const t = Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / L2))
  const metres = Math.hypot(px - (ax + t * (bx - ax)), py - (ay + t * (by - ay))) * GROUND_METRES_PER_UNIT
  worstGate = Math.max(worstGate, metres)
  if (metres > 3.5) errors.push(`${name} liegt ${metres.toFixed(1)} m neben dem Tor in OpenStreetMap`)
}

if (GROUND_METRES_PER_UNIT < 1.27 || GROUND_METRES_PER_UNIT > 1.34) errors.push(`Maßstab ${GROUND_METRES_PER_UNIT} m je Einheit unplausibel`)
if (Math.abs(GEO_NORTH_UP_ROTATION) > 3) errors.push(`Nordrichtung ${GEO_NORTH_UP_ROTATION}° unplausibel`)

console.log(
  `Georeferenz: ${GROUND_METRES_PER_UNIT.toFixed(4)} m je Einheit, Norden ${GEO_NORTH_UP_ROTATION.toFixed(2)}°, ` +
    `Schwerpunkt des Zauns ${lat.toFixed(5)}° N ${lon.toFixed(5)}° O (${off.toFixed(1)} m vom Schwerpunkt des Geländes in OSM), ` +
    `${OSM_GATES.length} Tore höchstens ${worstGate.toFixed(1)} m neben denen in OSM`
)
if (errors.length) {
  for (const e of errors) console.log(`  Fehler: ${e}`)
  process.exit(1)
}
