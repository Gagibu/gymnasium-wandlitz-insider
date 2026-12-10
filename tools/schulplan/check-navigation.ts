// Check of the navigation graph (part of `npm run check:schulplan`):
//   - every room can be reached from the foyer, every exit hangs on a free outdoor cell;
//   - the level links join rooms on neighbouring levels that overlap;
//   - no escape stair is part of the graph;
//   - sample routes: found, plausible length, step-free ones without stairs, quick enough.
// Rooms without a step-free way are listed for information. Exit code 1 on any error.

import { navGraph } from "../../lib/school-map/nav/graph"
import { pointInPolygon } from "../../lib/school-map/nav/geometry"
import { LEVEL_LINKS } from "../../lib/school-map/nav/links"
import { findRoute } from "../../lib/school-map/nav/route"
import { FLOOR_PLANS } from "../../lib/school-map/plan/index"

const errors: string[] = []
const t0 = performance.now()
const g = navGraph()
const buildMs = performance.now() - t0

// reachability (flood fill over rooms, exits and the outdoor raster)
function reach(accessible: boolean) {
  const nIn = g.nodes.length
  const { grid } = g
  const seen = new Uint8Array(nIn + grid.w * grid.h)
  const start = g.rooms[g.roomIndex.get("h2-eg-foyer")!].nodes[0]
  const stack = [start]
  seen[start] = 1
  const push = (u: number) => {
    if (!seen[u]) {
      seen[u] = 1
      stack.push(u)
    }
  }
  while (stack.length) {
    const v = stack.pop()!
    if (v < nIn) {
      const room = g.rooms[g.nodes[v].room]
      for (const e of g.adj[v]) {
        if (accessible && e.kind === "treppe") continue
        if (accessible && e.kind === "raum" && room.steps) continue
        push(e.to)
      }
      const ex = g.nodeExits.get(v)
      if (ex && !(accessible && grid.stairs[ex[0]])) push(nIn + ex[0])
    } else {
      const c = v - nIn
      const i = c % grid.w
      const j = (c - i) / grid.w
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const ni = i + di
        const nj = j + dj
        if (ni < 0 || nj < 0 || ni >= grid.w || nj >= grid.h) continue
        const n = nj * grid.w + ni
        if (!Number.isFinite(grid.cost[n]) || (accessible && grid.stairs[n])) continue
        if (di && dj && (!Number.isFinite(grid.cost[j * grid.w + ni]) || !Number.isFinite(grid.cost[nj * grid.w + i]))) continue
        push(nIn + n)
      }
      for (const [node] of g.cellExits.get(c) ?? []) push(node)
    }
  }
  // a room counts as reached when one of its walking points is
  return g.rooms.filter((r) => !r.nodes.some((n) => seen[n]))
}

const unreachable = reach(false)
for (const r of unreachable) errors.push(`Raum ${r.id} (Ebene-Index ${r.floor}) ist nicht erreichbar`)
const notStepFree = reach(true)

for (const [i, n] of g.nodes.entries())
  if (n.kind === "ausgang" && !g.nodeExits.has(i)) errors.push(`Ausgang aus ${g.rooms[n.room].id} bei (${n.pos.map((v) => v.toFixed(1)).join(", ")}) findet keinen freien Platz davor`)

for (const link of LEVEL_LINKS) {
  const a = g.rooms[g.roomIndex.get(link.lower) ?? -1]
  const b = g.rooms[g.roomIndex.get(link.upper) ?? -1]
  if (!a || !b) {
    errors.push(`Ebenenwechsel ${link.lower} ↔ ${link.upper}: Raum fehlt`)
    continue
  }
  if (b.floor !== a.floor + 1) errors.push(`Ebenenwechsel ${link.lower} ↔ ${link.upper}: nicht auf benachbarten Ebenen`)
  const overlaps = a.poly.some((p) => pointInPolygon(p, b.poly)) || b.poly.some((p) => pointInPolygon(p, a.poly)) || pointInPolygon(a.anchor, b.poly)
  if (!overlaps) errors.push(`Ebenenwechsel ${link.lower} ↔ ${link.upper}: die Räume liegen nicht übereinander`)
}

// a corridor or stairwell must open onto some other room of its level (else it is only reachable by the stairs,
// and routes run around the outside – as the stairwell of Haus 2 UG and the connecting corridors of Haus 5 did)
for (const r of g.rooms) {
  if (r.kind !== "flur" && r.kind !== "treppe" && r.kind !== "foyer") continue
  const sameLevel = r.nodes.some((v) => g.adj[v].some((e) => g.rooms[g.nodes[e.to].room].floor === r.floor && g.nodes[e.to].room !== g.roomIndex.get(r.id)))
  const exit = r.nodes.some((v) => g.nodes[v].kind === "ausgang")
  if (!sameLevel && !exit) errors.push(`${r.id} hat auf seiner Ebene keinen Durchgang zu einem anderen Raum`)
}

const emergency = FLOOR_PLANS.flatMap((p) => p.rooms.filter((r) => r.emergency).map((r) => `${p.id}-${r.key}`))
for (const id of emergency) if (g.roomIndex.has(id)) errors.push(`Fluchttreppe ${id} ist Teil der Navigation`)
if (emergency.length !== 2) errors.push(`erwartet 2 gesperrte Fluchttreppen-Räume (Haus 1 EG/OG), gefunden ${emergency.length}`)

// sample routes: [from, to, step-free, min m, max m]
const SAMPLES: [string, string, boolean, number, number][] = [
  ["h1-og-chemie", "fs-eg-050", false, 80, 160],
  ["h1-og-chemie", "fs-eg-050", true, 80, 170],
  ["h3-flur", "h1-og-informatik", false, 60, 140],
  ["h2-og-aula", "h1-ug-cafeteria", false, 30, 90],
  ["sh-halle", "h5-og-treppenhaus", false, 120, 300],
  ["haus1", "aussen-basketball", false, 40, 160],
  ["aussen-parkplatz-nw", "h2-eg-foyer", false, 100, 300],
  ["aussen-bushaltestelle", "h2-eg-foyer", false, 100, 170],
  ["h1-og-informatik", "aussen-bushaltestelle", true, 120, 260],
  // through the passages added in 12/2026 (before: around the outside)
  ["h2-ug-windfang", "h2-eg-unterricht-3", false, 10, 40],
  ["h5-eg-verbindungsgang", "h5-og-wc-2", false, 15, 60],
  ["h2-og-unterricht-4", "h5-og-flur", false, 20, 70],
]
// routes between outside and inside the fence name the gate they pass
const GATE_SAMPLES: [string, string, string][] = [
  ["aussen-bushaltestelle", "h5-eg-flur", "Tor an der Prenzlauer Chaussee (Nord) aufs Schulgelände"],
  ["aussen-parkplatz-nw", "h3-flur", "Tor zum Parkplatz an der Sporthalle aufs Schulgelände"],
  ["h2-eg-foyer", "aussen-bushaltestelle", "hinaus"],
]
for (const [from, to, text] of GATE_SAMPLES) {
  const r = findRoute(from, to)
  if (!r.ok) errors.push(`Route ${from} → ${to}: ${r.error}`)
  else if (!r.route.steps.some((s) => s.kind === "tor" && s.title.includes(text)))
    errors.push(`Route ${from} → ${to} nennt kein „${text}“ (${r.route.steps.map((s) => s.title).join(" / ")})`)
}
const times: number[] = []
for (const [from, to, accessible, lo, hi] of SAMPLES) {
  const t = performance.now()
  const r = findRoute(from, to, { accessible })
  times.push(performance.now() - t)
  const name = `${from} → ${to}${accessible ? " (ohne Treppen)" : ""}`
  if (!r.ok) {
    errors.push(`Route ${name}: ${r.error}`)
    continue
  }
  const { route } = r
  if (route.metres < lo || route.metres > hi) errors.push(`Route ${name}: ${route.metres} m, erwartet ${lo}–${hi} m`)
  if (accessible && route.steps.some((s) => s.kind === "treppe")) errors.push(`Route ${name} benutzt eine Treppe`)
  if (route.steps[0].kind !== "start" || route.steps[route.steps.length - 1].kind !== "ziel") errors.push(`Route ${name}: Schritte ohne Start/Ziel`)
}
const maxMs = Math.max(...times)

console.log(
  `Navigation: ${g.rooms.length} Räume, ${g.nodes.length} Wegpunkte, ${g.links.length} Ebenenwechsel, ${g.nodeExits.size} Ausgänge; ` +
    `Aufbau ${buildMs.toFixed(0)} ms, Route bis ${maxMs.toFixed(0)} ms`
)
if (notStepFree.length)
  console.log(`Ohne Treppen nicht erreichbar (${notStepFree.length}): ${notStepFree.map((r) => r.id).join(", ")}`)
if (maxMs > 300) errors.push(`Routenberechnung zu langsam: ${maxMs.toFixed(0)} ms`)
if (errors.length) {
  console.log(`\nFehler (${errors.length}):`)
  for (const e of errors) console.log(`  ${e}`)
  process.exit(1)
}
console.log("Navigation in Ordnung.")
