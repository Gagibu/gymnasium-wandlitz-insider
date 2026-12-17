// Check of the place search (part of `npm run check:schulplan`): public/data/wandlitz-orte.json is complete, every
// place lies in or near the municipality of Wandlitz, and sample queries find what they should, quickly.
// Exit code 1 on any error.

import { readFileSync } from "node:fs"
import { join } from "node:path"
import { WANDLITZ_LAT_LON } from "../../lib/school-map/geo"
import { buildIndex, searchPlaces, type PlaceKind } from "../../lib/school-map/places"

const errors: string[] = []
const raw = JSON.parse(readFileSync(join(process.cwd(), "public", "data", "wandlitz-orte.json"), "utf8"))
const index = buildIndex(raw)

const count = (kind: PlaceKind) => index.places.filter((p) => p.kind === kind).length
const numbers = [...index.numbers.values()].reduce((n, list) => n + list.length, 0)
const expected: [string, number, number][] = [
  ["Bahnhöfe", count("bahn"), 7],
  ["Ortsteile und Wohnplätze", count("ort"), 15],
  ["Läden", count("laden"), 80],
  ["Bushaltestellen", count("bus"), 40],
  ["Straßen", count("strasse"), 400],
  ["Hausnummern", numbers, 9000],
]
for (const [what, n, min] of expected) if (n < min) errors.push(`nur ${n} ${what} (erwartet mindestens ${min})`)

// everything inside the municipality's box, with 1 km to spare (places on the border)
const { south, west, north, east } = WANDLITZ_LAT_LON
const margin = 0.01
const outside = [...index.places, ...[...index.numbers.values()].flat()].filter(
  ({ latLon: [lat, lon] }) => lat < south - margin || lat > north + margin || lon < west - margin * 1.6 || lon > east + margin * 1.6
)
if (outside.length) errors.push(`${outside.length} Orte außerhalb von Wandlitz, z. B. ${outside.slice(0, 3).map((p) => p.name).join(", ")}`)

// query → the first result must contain this name and be of this kind
const samples: [string, string, PlaceKind][] = [
  ["bahnhof", "Bahnhof Wandlitz", "bahn"],
  ["Wandlitzsee", "Wandlitzsee", "natur"],
  ["edeka", "EDEKA", "laden"],
  ["Basdorf", "Basdorf", "ort"],
  ["Prenzlauer Chaussee 130", "Prenzlauer Chaussee 130", "adresse"],
  ["Prenzlauer Ch. 130", "Prenzlauer Chaussee 130", "adresse"],
  ["prenzlauer chaussee", "Prenzlauer Chaussee", "strasse"],
  ["apotheke", "Apotheke", "einrichtung"],
  ["supermarkt", "", "laden"],
  ["Wandltz", "Wandlitz", "bahn"],
]
let slowest = 0
for (const [query, name, kind] of samples) {
  const t0 = performance.now()
  const [first] = searchPlaces(index, query)
  slowest = Math.max(slowest, performance.now() - t0)
  if (!first) errors.push(`„${query}“ findet nichts`)
  else if (!first.name.includes(name) || first.kind !== kind)
    errors.push(`„${query}“: erster Treffer ${first.name} (${first.kind}), erwartet ${name || "…"} (${kind})`)
}
if (slowest > 50) errors.push(`Suche zu langsam: ${slowest.toFixed(0)} ms`)

console.log(
  `Orte: ${index.places.length} (Stand ${index.stand}), ${numbers} Hausnummern; ${samples.length} Beispielsuchen, ` +
    `langsamste ${slowest.toFixed(1)} ms`
)
if (errors.length) {
  for (const e of errors) console.log(`  Fehler: ${e}`)
  process.exit(1)
}
