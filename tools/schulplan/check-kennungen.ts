// Check of the ids the developer mode shows (part of `npm run check:schulplan`):
//   - no id twice, no odd characters (they are copied and typed);
//   - everything the map offers to click has its id in the list, on the same levels;
//   - every id is written where its shape lies and a click there finds it.
// Exit code 1 on any error.

import { buildings } from "../../lib/school-map/data"
import { devShapes, findShape, shapesAt, shapesOn, type DevKind } from "../../lib/school-map/dev"
import type { Floor } from "../../lib/school-map/types"

const FLOORS: Floor[] = [1, 2, 3]
const errors: string[] = []
const t0 = performance.now()
const shapes = devShapes()
const ms = performance.now() - t0

const byId = new Map<string, (typeof shapes)[number]>()
for (const s of shapes) {
  if (byId.has(s.id)) errors.push(`Die ID ${s.id} gibt es zweimal (${byId.get(s.id)!.what} und ${s.what})`)
  byId.set(s.id, s)
  if (!/^[A-Za-z0-9]+(-[A-Za-z0-9]+)*$/.test(s.id)) errors.push(`Die ID „${s.id}“ enthält andere Zeichen als Buchstaben, Ziffern und Bindestriche`)
  if (![...s.at, s.span, s.size].every(Number.isFinite)) errors.push(`${s.id}: Lage oder Größe ist keine Zahl`)
  if (findShape(s.id) !== s) errors.push(`${s.id}: die Suche findet eine andere Form`)
}

for (const b of buildings)
  for (const f of FLOORS) {
    const { visual, clickable } = b.floors[f]
    if (visual === "hidden" && !clickable) continue
    if (!byId.get(b.id)?.floors.includes(f)) errors.push(`${b.id} ist auf Ebene ${f - 1} zu sehen oder anzuklicken, hat dort aber keine ID im Entwicklermodus`)
  }

const kinds: DevKind[] = ["gebaeude", "raum", "aussen", "tuer", "fenster", "treppe", "linie", "schild"]
const all = new Set(kinds)
const counts = FLOORS.map((f) => {
  const here = shapesOn(f)
  for (const s of here) if (!shapesAt(s.at, f, 0.05, all).includes(s)) errors.push(`${s.id}: ein Klick auf die Beschriftung findet die Form auf Ebene ${f - 1} nicht`)
  return `Ebene ${f - 1}: ${here.length}`
})

const perKind = kinds.map((k) => `${shapes.filter((s) => s.kind === k).length} ${k}`).join(", ")
console.log(`Kennungen: ${shapes.length} Formen, alle IDs verschieden (${perKind}); beschriftet ${counts.join(", ")}; Aufbau ${ms.toFixed(0)} ms`)
if (errors.length) {
  console.log(`\nFehler (${errors.length}):\n${errors.map((e) => `  ${e}`).join("\n")}`)
  process.exitCode = 1
}
