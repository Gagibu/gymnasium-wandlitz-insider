// Links for QR codes ("Hier bin ich") at the entrances, stairwells, lifts and outside places of the school:
// `npx jiti tools/schulplan/qr-links.ts` writes docs/schulplan/QR-LINKS.md from the map data; with `--check` (part of
// `npm run check:schulplan`) it only checks that the file is up to date and every link opens a valid start.
// A link `/schulplan?von=<id>` opens the route planner with that place as the start; the reader then picks the goal.

import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { floorLabels } from "../../lib/school-map/constants"
import { buildingsById } from "../../lib/school-map/data"
import { navGraph } from "../../lib/school-map/nav/graph"
import { OUTDOOR_AREAS, OUTDOOR_ID_PREFIX } from "../../lib/school-map/outdoor"

const SITE = "https://gymnasium-wandlitz-insider.vercel.app"
const FILE = join(process.cwd(), "docs", "schulplan", "QR-LINKS.md")
const link = (id: string) => `${SITE}/schulplan?von=${encodeURIComponent(id)}`

const g = navGraph()
type Row = { id: string; name: string; building: string; floor: string; note: string }
const byPlace = (a: Row, b: Row) => a.building.localeCompare(b.building, "de") || a.floor.localeCompare(b.floor) || a.name.localeCompare(b.name, "de")

// rooms with a door to the outside: where people come in
const entrances = new Map<number, number>()
g.nodes.forEach((n) => {
  if (n.kind === "ausgang") entrances.set(n.room, (entrances.get(n.room) ?? 0) + 1)
})
const entranceRows: Row[] = [...entrances].map(([r, doors]) => {
  const room = g.rooms[r]
  return {
    id: room.id,
    name: room.number ? `${room.number} ${room.name}` : room.name,
    building: room.building,
    floor: floorLabels[room.floor],
    note: doors > 1 ? `${doors} Außentüren` : "",
  }
})

// stairwells and lifts: where people change level and look for the way on
const levelRooms = new Set<number>()
for (const { a, b } of g.links) for (const n of [a, b]) levelRooms.add(g.nodes[n].room)
const levelRows: Row[] = [...levelRooms]
  .filter((r) => !entrances.has(r))
  .map((r) => {
    const room = g.rooms[r]
    return {
      id: room.id,
      name: room.number ? `${room.number} ${room.name}` : room.name,
      building: room.building,
      floor: floorLabels[room.floor],
      note: room.kind === "aufzug" ? "Aufzug" : "",
    }
  })

// where people arrive: bus stop and car parks
const outsideRows: Row[] = OUTDOOR_AREAS.filter((a) => a.kind === "parkplatz" || a.id === "bushaltestelle").map((a) => ({
  id: OUTDOOR_ID_PREFIX + a.id,
  name: a.name,
  building: "Außen",
  floor: "",
  note: "",
}))

const table = (rows: Row[]) =>
  [
    "| Ort | Gebäude | Ebene | Link | Hinweis |",
    "| --- | --- | --- | --- | --- |",
    ...rows.sort(byPlace).map((r) => `| ${r.name} | ${r.building} | ${r.floor} | ${link(r.id)} | ${r.note} |`),
  ].join("\n")

const text = `# Links für QR-Codes am Schulplan

Erzeugt mit \`npx jiti tools/schulplan/qr-links.ts\` aus den Kartendaten – nicht von Hand ändern. \`npm run
check:schulplan\` meldet, wenn die Liste nach einer Kartenänderung neu erzeugt werden muss.

Ein Link öffnet den Schulplan mit diesem Ort als **Start** der Routenplanung; man wählt nur noch das Ziel. So
setzen Wegweiser-Systeme den Standort ohne GPS (siehe PLAN.md, 13.5). Die QR-Codes kann die Schule mit einem
beliebigen QR-Generator aus den Links erstellen und an den Türen aushängen.

Weitere Teile des Links: \`&nach=<Kennung>\` legt auch das Ziel fest (z. B. ein Aushang „Weg zur Aula“), und
\`&ohne-treppen=1\` plant stufenlos (Aufzüge, Rampen).

## Eingänge (Räume mit Tür ins Freie)

${table(entranceRows)}

## Treppenhäuser und Aufzüge

${table(levelRows)}

## Ankommen: Bushaltestelle und Parkplätze

${table(outsideRows)}
`

const all = [...entranceRows, ...levelRows, ...outsideRows]
const invalid = all.filter((r) => !buildingsById[r.id as keyof typeof buildingsById])
if (invalid.length) {
  console.log(`QR-Links: ungültige Kennungen ${invalid.map((r) => r.id).join(", ")}`)
  process.exit(1)
}
if (process.argv.includes("--check")) {
  let current = ""
  try {
    current = readFileSync(FILE, "utf8").replace(/\r\n/g, "\n")
  } catch {}
  if (current !== text) {
    console.log("QR-Links: docs/schulplan/QR-LINKS.md ist veraltet – `npx jiti tools/schulplan/qr-links.ts` ausführen")
    process.exit(1)
  }
  console.log(`QR-Links: ${all.length} Orte, Liste aktuell`)
} else {
  writeFileSync(FILE, text)
  console.log(`QR-Links: ${entranceRows.length} Eingänge, ${levelRows.length} Treppenhäuser/Aufzüge, ${outsideRows.length} Orte außen → ${FILE}`)
}
