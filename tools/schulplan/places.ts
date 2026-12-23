// Builds the place search data public/data/wandlitz-orte.json from an OpenStreetMap extract of the municipality of
// Wandlitz (OSM relation 1335915).
//
//   npx jiti tools/schulplan/places.ts <overpass.json>
//
// The JSON is the answer of this Overpass query (e.g. https://overpass-api.de/api/interpreter or overpass-turbo.eu):
//   [out:json][timeout:240];area(id:3601335915)->.w;(nwr["shop"](area.w);nwr["amenity"](area.w);
//   nwr["railway"~"^(station|halt)$"](area.w);nwr["public_transport"="station"](area.w);
//   nwr["highway"="bus_stop"](area.w);nwr["public_transport"="platform"]["bus"="yes"](area.w);nwr["tourism"](area.w);
//   nwr["leisure"]["name"](area.w);nwr["office"]["name"](area.w);nwr["craft"]["name"](area.w);
//   nwr["healthcare"](area.w);node["place"](area.w);nwr["addr:housenumber"](area.w);way["highway"]["name"](area.w);
//   nwr["natural"="water"]["name"](area.w);nwr["building"]["name"](area.w);nwr["historic"]["name"](area.w);
//   nwr["sport"]["name"](area.w););out center tags qt;
//
// Licence: the data is © OpenStreetMap contributors under the ODbL 1.0; the file names the source, the map shows it.
// Format (compact, read by lib/school-map/places.ts): coordinates as whole 1e-5 degrees relative to `origin`;
//   areas:   names of the villages/districts (Ortsteile), referenced by index
//   pois:    [kind, name, type label, area, dlat, dlon]
//   streets: [name, area, dlat, dlon, [[house number, dlat, dlon], …]]  (point = middle of the street)

import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { WANDLITZ_LAT_LON } from "../../lib/school-map/geo"

interface Element {
  type: "node" | "way" | "relation"
  id: number
  lat?: number
  lon?: number
  center?: { lat: number; lon: number }
  tags?: Record<string, string>
}

const file = process.argv[2]
if (!file) {
  console.error("Aufruf: npx jiti tools/schulplan/places.ts <overpass.json>")
  process.exit(2)
}
const raw = JSON.parse(readFileSync(file, "utf8")) as { osm3s?: { timestamp_osm_base?: string }; elements: Element[] }
const stand = (raw.osm3s?.timestamp_osm_base ?? new Date().toISOString()).slice(0, 10)

// position of an element; large areas reaching in from outside (nature reserves) have their centre outside the
// municipality's box (plus about 1 km) and are left out
const inBox = ({ lat, lon }: { lat: number; lon: number }) =>
  lat > WANDLITZ_LAT_LON.south - 0.01 && lat < WANDLITZ_LAT_LON.north + 0.01 && lon > WANDLITZ_LAT_LON.west - 0.016 && lon < WANDLITZ_LAT_LON.east + 0.016
const pos = (e: Element) => {
  const p = e.center ? e.center : e.lat !== undefined ? { lat: e.lat, lon: e.lon! } : null
  return p && inBox(p) ? p : null
}
const metres = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) =>
  Math.hypot((a.lat - b.lat) * 111_200, (a.lon - b.lon) * 111_200 * Math.cos((52.75 * Math.PI) / 180))

// ---- kinds and German labels ---------------------------------------------------------------------------------------

type Kind = "bahn" | "bus" | "ort" | "laden" | "einrichtung" | "natur"

const SHOP: Record<string, string> = {
  supermarket: "Supermarkt", bakery: "Bäckerei", hairdresser: "Friseur", car_repair: "Autowerkstatt",
  beverages: "Getränkemarkt", florist: "Blumenladen", convenience: "Laden", hardware: "Baumarkt", butcher: "Fleischerei",
  optician: "Optiker", variety_store: "Kaufhaus", clothes: "Bekleidung", car: "Autohaus", garden_centre: "Gartencenter",
  massage: "Massage", beauty: "Kosmetik", stationery: "Schreibwaren", chemist: "Drogerie", bicycle: "Fahrradladen",
  furniture: "Möbel", doityourself: "Baumarkt", computer: "Computerladen", kiosk: "Kiosk", grocery: "Lebensmittel",
  newsagent: "Zeitschriften", lottery: "Lotto", farm: "Hofladen", coffee: "Kaffee", laundry: "Wäscherei",
  building_materials: "Baustoffe", seafood: "Fisch", books: "Buchhandlung", toys: "Spielwaren", shoes: "Schuhe",
  mobile_phone: "Handyladen", pet: "Tierbedarf", gift: "Geschenke", deli: "Feinkost", wine: "Wein", tattoo: "Tattoo",
}
const AMENITY: Record<string, string> = {
  restaurant: "Restaurant", cafe: "Café", fast_food: "Imbiss", ice_cream: "Eiscafé", bar: "Bar", pub: "Kneipe",
  biergarten: "Biergarten", place_of_worship: "Kirche", kindergarten: "Kita", childcare: "Kinderbetreuung",
  school: "Schule", doctors: "Arztpraxis", dentist: "Zahnarzt", pharmacy: "Apotheke", veterinary: "Tierarzt",
  bank: "Bank", atm: "Geldautomat", post_office: "Post", post_box: "Briefkasten", fuel: "Tankstelle",
  charging_station: "Ladestation", library: "Bibliothek", public_bookcase: "Bücherschrank", fire_station: "Feuerwehr",
  police: "Polizei", townhall: "Rathaus", community_centre: "Gemeindezentrum", theatre: "Theater", cinema: "Kino",
  driving_school: "Fahrschule", dancing_school: "Tanzschule", social_facility: "Sozialeinrichtung",
  nursing_home: "Pflegeheim", toilets: "Toilette", parking: "Parkplatz", taxi: "Taxi", car_wash: "Waschanlage",
  boat_rental: "Bootsverleih", grave_yard: "Friedhof", animal_boarding: "Tierpension", shelter: "Schutzhütte",
  recycling: "Wertstoffhof", marketplace: "Markt", music_school: "Musikschule", youth_centre: "Jugendclub",
  clinic: "Ärztehaus", hospital: "Krankenhaus", stables: "Reitstall", fountain: "Brunnen",
}
// worth finding without a name of their own
const AMENITY_UNNAMED = new Set(["pharmacy", "post_office", "post_box", "atm", "fuel", "toilets", "charging_station", "bank", "library", "public_bookcase"])
const AMENITY_SKIP = new Set(["hunting_stand", "bench", "waste_basket", "bicycle_parking", "vending_machine", "clock", "waste_disposal", "loading_dock", "parking_entrance", "reception_desk", "bicycle_repair_station", "parking_space", "telephone", "drinking_water", "letter_box", "feeding_place", "game_feeding"])
const TOURISM: Record<string, string> = {
  hotel: "Hotel", guest_house: "Pension", hostel: "Herberge", motel: "Motel", chalet: "Ferienhaus",
  apartment: "Ferienwohnung", camp_site: "Campingplatz", caravan_site: "Wohnmobilplatz", museum: "Museum",
  attraction: "Sehenswürdigkeit", viewpoint: "Aussichtspunkt", picnic_site: "Rastplatz", artwork: "Kunstwerk",
  zoo: "Tierpark", information: "Information", gallery: "Galerie",
}
const LEISURE: Record<string, string> = {
  park: "Park", playground: "Spielplatz", pitch: "Sportplatz", sports_centre: "Sportzentrum", stadium: "Stadion",
  swimming_pool: "Schwimmbad", marina: "Hafen", bathing_place: "Badestelle", beach_resort: "Strandbad",
  nature_reserve: "Naturschutzgebiet", garden: "Garten", fitness_centre: "Fitnessstudio", horse_riding: "Reiterhof",
  golf_course: "Golfplatz", dog_park: "Hundeplatz", sports_hall: "Sporthalle", fishing: "Angelstelle", slipway: "Slipanlage",
}
// cuisine of restaurants and snack bars, so "pizza" or "döner" find them
const CUISINE: Record<string, string> = {
  pizza: "Pizza", kebab: "Döner", burger: "Burger", italian: "italienisch", greek: "griechisch", chinese: "chinesisch",
  vietnamese: "vietnamesisch", asian: "asiatisch", thai: "thailändisch", sushi: "Sushi", japanese: "japanisch",
  indian: "indisch", german: "deutsch", regional: "regional", fish: "Fisch", seafood: "Fisch", ice_cream: "Eis",
  cake: "Kuchen", steak_house: "Steak", mexican: "mexikanisch", turkish: "türkisch", sandwich: "Sandwich",
}
const PLACE: Record<string, string> = { village: "Ortsteil", town: "Ort", suburb: "Ortsteil", hamlet: "Wohnplatz", locality: "Ort", square: "Platz", neighbourhood: "Wohngebiet" }

function classify(t: Record<string, string>): { kind: Kind; label: string } | null {
  if (t.railway === "station" || t.railway === "halt" || t.public_transport === "station") {
    if (t.bus === "yes" && !t.railway && !t.train) return { kind: "bus", label: "Bushaltestelle" }
    return { kind: "bahn", label: "Bahnhof" }
  }
  if (t.highway === "bus_stop" || (t.public_transport === "platform" && t.bus === "yes")) return { kind: "bus", label: "Bushaltestelle" }
  if (t.place && PLACE[t.place]) return { kind: "ort", label: PLACE[t.place] }
  if (t.shop) return { kind: "laden", label: SHOP[t.shop] ?? "Geschäft" }
  if (t.amenity) {
    if (AMENITY_SKIP.has(t.amenity)) return null
    if (!t.name && !AMENITY_UNNAMED.has(t.amenity)) return null
    const cuisine = (t.cuisine ?? "").split(";").map((c) => CUISINE[c.trim()]).filter(Boolean).slice(0, 2)
    const label = AMENITY[t.amenity] ?? "Einrichtung"
    return { kind: "einrichtung", label: cuisine.length > 0 ? `${label}, ${cuisine.join(", ")}` : label }
  }
  if (t.tourism) {
    if (!t.name && t.tourism !== "viewpoint") return null
    if (t.tourism === "information" && t.information !== "office") return null
    return { kind: "einrichtung", label: TOURISM[t.tourism] ?? "Ausflugsziel" }
  }
  if (t.healthcare && t.name) return { kind: "einrichtung", label: "Gesundheit" }
  if (t.leisure && t.name) return { kind: "einrichtung", label: LEISURE[t.leisure] ?? "Freizeit" }
  if (t.office && t.name) return { kind: "einrichtung", label: "Büro" }
  if (t.craft && t.name) return { kind: "einrichtung", label: "Handwerk" }
  if (t.historic && t.name) return { kind: "einrichtung", label: "Denkmal" }
  if (t.sport && t.name) return { kind: "einrichtung", label: "Sport" }
  if (t.natural === "water" && t.name) return { kind: "natur", label: t.water === "river" || t.water === "canal" ? "Gewässer" : "See" }
  if (t.building && t.name) return { kind: "einrichtung", label: "Gebäude" }
  return null
}

// ---- areas (Ortsteile) ----------------------------------------------------------------------------------------------

const villages = raw.elements
  .filter((e) => e.type === "node" && (e.tags?.place === "village" || e.tags?.place === "town" || e.tags?.place === "suburb"))
  .map((e) => ({ name: e.tags!.name, at: pos(e)! }))
  .filter((v) => v.name)
const areaNames: string[] = []
const areaIndex = (name: string) => {
  let i = areaNames.indexOf(name)
  if (i < 0) i = areaNames.push(name) - 1
  return i
}
const nearestVillage = (p: { lat: number; lon: number }) =>
  villages.reduce((best, v) => (metres(v.at, p) < metres(best.at, p) ? v : best), villages[0]).name
const areaOf = (t: Record<string, string>, p: { lat: number; lon: number }) =>
  areaIndex(t["addr:suburb"] ?? (t["addr:city"] && t["addr:city"] !== "Wandlitz" ? t["addr:city"] : null) ?? nearestVillage(p))

// ---- coordinates ------------------------------------------------------------------------------------------------------

// the school (OSM way 997035067), so most numbers stay small
const ORIGIN = { lat: 52.75091, lon: 13.46674 }
const d = (p: { lat: number; lon: number }): [number, number] => [Math.round((p.lat - ORIGIN.lat) * 1e5), Math.round((p.lon - ORIGIN.lon) * 1e5)]

// ---- POIs -------------------------------------------------------------------------------------------------------------

type Poi = [Kind, string, string, number, number, number]
const pois: Poi[] = []
// places the school map has itself (with its own search entry and as start of routes): left out here
const IN_PLAN = new Set(["bus|Wandlitz, Gymnasium"])
const seen: { kind: Kind; name: string; at: { lat: number; lon: number } }[] = []
for (const e of raw.elements) {
  const t = e.tags
  const p = pos(e)
  if (!t || !p) continue
  const c = classify(t)
  if (!c) continue
  let name = t.name ?? t.brand ?? (t.operator && c.kind === "einrichtung" ? t.operator : null) ?? c.label
  // stations are called by their place in OSM ("Basdorf"): the search shows "Bahnhof Basdorf"
  if (c.kind === "bahn" && !/bahnhof/i.test(name)) name = `Bahnhof ${name}`
  if (IN_PLAN.has(`${c.kind}|${name}`)) continue
  // the same thing twice (stop poles of both directions, station node and area, shop as node and building)
  const twin = seen.find((s) => s.kind === c.kind && s.name === name && metres(s.at, p) < (c.kind === "bus" || c.kind === "bahn" ? 300 : 60))
  if (twin) continue
  seen.push({ kind: c.kind, name, at: p })
  pois.push([c.kind, name, c.label, areaOf(t, p), ...d(p)])
}

// a building that only carries the name of something found already ("Bahnhof Wandlitz" next to the station)
for (let i = pois.length - 1; i >= 0; i--) {
  const [, name, label, , dlat, dlon] = pois[i]
  if (label !== "Gebäude") continue
  const same = pois.some((q, j) => j !== i && q[2] !== "Gebäude" && q[1] === name && Math.hypot(q[4] - dlat, (q[5] - dlon) * 0.6) < 150)
  if (same) pois.splice(i, 1)
}

// ---- streets with their house numbers ---------------------------------------------------------------------------------

interface Street {
  name: string
  ways: { lat: number; lon: number }[]
  numbers: Map<string, { lat: number; lon: number }>
}
const streets: Street[] = []
// the ways of one street lie close together; the same name further away is another street (other village)
const streetFor = (name: string, p: { lat: number; lon: number }, reach: number) => {
  let s = streets.find((x) => x.name === name && [...x.ways, ...x.numbers.values()].some((q) => metres(q, p) < reach))
  if (!s) streets.push((s = { name, ways: [], numbers: new Map() }))
  return s
}
for (const e of raw.elements) {
  if (e.type !== "way" || !e.tags?.highway || !e.tags.name) continue
  if (e.tags.highway === "platform" || e.tags.highway === "bus_stop") continue
  const p = pos(e)
  if (p) streetFor(e.tags.name, p, 900).ways.push(p)
}
// pieces found in an unlucky order: join pieces of the same name that touch (until nothing changes)
const pointsOf = (s: Street) => [...s.ways, ...s.numbers.values()]
for (let merged = true; merged; ) {
  merged = false
  for (let i = 0; i < streets.length; i++) {
    for (let j = i + 1; j < streets.length; j++) {
      const a = streets[i]
      const b = streets[j]
      if (a.name !== b.name || !pointsOf(a).some((p) => pointsOf(b).some((q) => metres(p, q) < 900))) continue
      a.ways.push(...b.ways)
      for (const [n, p] of b.numbers) if (!a.numbers.has(n)) a.numbers.set(n, p)
      streets.splice(j--, 1)
      merged = true
    }
  }
}
let addresses = 0
for (const e of raw.elements) {
  const t = e.tags
  const p = pos(e)
  const street = t?.["addr:street"] ?? t?.["addr:place"]
  if (!t?.["addr:housenumber"] || !street || !p) continue
  const s = streetFor(street, p, 900)
  for (const number of t["addr:housenumber"].split(/[;,]/).map((n) => n.trim()).filter(Boolean)) {
    if (!s.numbers.has(number)) {
      s.numbers.set(number, p)
      addresses++
    }
  }
}
const middle = (ps: { lat: number; lon: number }[]) => {
  const m = { lat: ps.reduce((a, q) => a + q.lat, 0) / ps.length, lon: ps.reduce((a, q) => a + q.lon, 0) / ps.length }
  return ps.reduce((best, q) => (metres(q, m) < metres(best, m) ? q : best), ps[0])
}
const numberOrder = (a: string, b: string) => parseInt(a, 10) - parseInt(b, 10) || a.localeCompare(b, "de")
const streetRows = streets.map((s) => {
  const points = s.ways.length > 0 ? s.ways : [...s.numbers.values()]
  const at = middle(points)
  const numbers = [...s.numbers.entries()].sort(([a], [b]) => numberOrder(a, b)).map(([n, p]) => [n, ...d(p)])
  return [s.name, areaIndex(nearestVillage(at)), ...d(at), numbers]
})

const out = {
  stand,
  quelle: "© OpenStreetMap-Mitwirkende",
  lizenz: "ODbL 1.0 (https://www.openstreetmap.org/copyright)",
  origin: ORIGIN,
  areas: areaNames,
  pois,
  streets: streetRows,
}
const target = join(process.cwd(), "public", "data", "wandlitz-orte.json")
writeFileSync(target, JSON.stringify(out))
const kinds = pois.reduce<Record<string, number>>((acc, p) => ((acc[p[0]] = (acc[p[0]] ?? 0) + 1), acc), {})
console.log(
  `Stand ${stand}: ${pois.length} Orte (${Object.entries(kinds).map(([k, n]) => `${k} ${n}`).join(", ")}), ` +
    `${streetRows.length} Straßen, ${addresses} Hausnummern, ${areaNames.length} Ortsteile → ${target} ` +
    `(${(JSON.stringify(out).length / 1024).toFixed(0)} KB)`
)
