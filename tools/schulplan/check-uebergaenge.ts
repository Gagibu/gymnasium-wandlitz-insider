// Übergänge zwischen Schulplan und Kartendaten: Routen von der Schule in zwölf Richtungen nach Wandlitz müssen an
// einem Tor über den Zaun gehen und dürfen nahe der Schule nicht kehrtmachen (Sprung zwischen dem Raster der Schule
// und dem Wegenetz aus OpenStreetMap). Eingeführt am 17.12.2026.
//
//   npx jiti tools/schulplan/check-uebergaenge.ts

import { readFileSync } from "node:fs"
import { FENCE, GATES } from "../../lib/school-map/outdoor"
import { mapToLatLon } from "../../lib/school-map/geo"
import { positionPointId } from "../../lib/school-map/route-points"
import { pointInPolygon } from "../../lib/school-map/nav/geometry"
import { planRoute } from "../../lib/school-map/nav/outside"
import type { Vec } from "../../lib/school-map/plan/types"

// die Dateien, die der Browser laden würde, kommen aus public/
globalThis.fetch = (async (url: string) =>
  ({ ok: true, json: async () => JSON.parse(readFileSync(`public${url}`, "utf8")) }) as Response) as typeof fetch

const segDist = (p: Vec, a: Vec, b: Vec) => {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)
}
const fenceDist = (p: Vec) => Math.min(...FENCE.map((f, j) => segDist(p, f, FENCE[(j + 1) % FENCE.length])))

/** Schnittpunkt der Strecke a→b mit dem Zaun */
function fenceCrossing(a: Vec, b: Vec): Vec {
  for (let j = 0; j < FENCE.length; j++) {
    const c = FENCE[j]
    const d = FENCE[(j + 1) % FENCE.length]
    const den = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0])
    if (Math.abs(den) < 1e-9) continue
    const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / den
    const u = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / den
    if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]
  }
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
}

const CENTER: Vec = [80, 58]
const STARTS = ["h1-og-informatik", "sh-halle", "h5-eg-flur"]
const MAX_GATE_DIST = 2.5
const errors: string[] = []
const at = (p: Vec) => `(${p[0].toFixed(1)}, ${p[1].toFixed(1)})`

async function main() {
  const t0 = performance.now()
  let count = 0
  for (const from of STARTS)
    for (let k = 0; k < 12; k++) {
      const angle = (k / 12) * 2 * Math.PI
      const target: Vec = [CENTER[0] + 260 * Math.cos(angle), CENTER[1] + 260 * Math.sin(angle)]
      const name = `${from} → Richtung ${k * 30}°`
      const r = await planRoute(from, positionPointId(mapToLatLon(target)), {})
      count++
      if (!r.ok) {
        errors.push(`${name}: ${r.error}`)
        continue
      }
      const pts = r.route.legs.flatMap((l) => l.points)
      let crossings = 0
      for (let i = 0; i + 1 < pts.length; i++) {
        if (pointInPolygon(pts[i], FENCE) === pointInPolygon(pts[i + 1], FENCE)) continue
        crossings++
        const x = fenceCrossing(pts[i], pts[i + 1])
        const gate = Math.min(...GATES.map((g) => segDist(x, g.line[0], g.line[1])))
        if (gate > MAX_GATE_DIST) errors.push(`${name}: geht bei ${at(x)} über den Zaun, ${gate.toFixed(1)} vom nächsten Tor`)
      }
      if (crossings === 0) errors.push(`${name}: kreuzt den Zaun nicht`)
      for (let i = 1; i + 1 < pts.length; i++) {
        const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]]
        const l1 = Math.hypot(b[0] - a[0], b[1] - a[1])
        const l2 = Math.hypot(c[0] - b[0], c[1] - b[1])
        if (Math.min(l1, l2) < 1) continue
        const cos = ((b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])) / (l1 * l2)
        if (cos < -0.85 && fenceDist(b) < 40) errors.push(`${name}: kehrt bei ${at(b)} um (Stücke ${l1.toFixed(1)} / ${l2.toFixed(1)})`)
      }
    }

  console.log(`Übergänge Schule ↔ Wegenetz: ${count} Routen in ${((performance.now() - t0) / 1000).toFixed(1)} s`)
  if (errors.length) {
    console.error(errors.join("\n"))
    process.exit(1)
  }
  console.log("Alle Routen gehen an einem Tor über den Zaun, ohne Sprung oder Kehrtwende.")
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
