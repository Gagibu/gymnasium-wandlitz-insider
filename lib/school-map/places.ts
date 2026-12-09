// Places of the municipality of Wandlitz from OpenStreetMap (public/data/wandlitz-orte.json, built by
// tools/schulplan/places.ts): shops, stations and stops, facilities, villages, lakes, streets and house numbers.
// Loaded on the first search; searched like the school map (search.ts), but the school's own results always come
// first – this module only ranks the places among themselves.

import { latLonToMap } from "./geo"
import { normalize, nearWord } from "./search"
import type { Vec } from "./plan/types"

export type PlaceKind = "bahn" | "bus" | "ort" | "laden" | "einrichtung" | "natur" | "strasse" | "adresse"

export interface Place {
  key: string
  kind: PlaceKind
  name: string
  /** type in words: "Supermarkt", "Bahnhof", "Adresse" … */
  label: string
  /** village or district (Ortsteil) */
  area: string
  latLon: Vec
  /** map units */
  at: Vec
}

export interface PlaceIndex {
  stand: string
  places: Place[]
  /** streets with their house numbers (number → place) */
  numbers: Map<Place, Place[]>
  search: { place: Place; name: string; words: string[]; label: string }[]
}

type RawPoi = [Exclude<PlaceKind, "strasse" | "adresse">, string, string, number, number, number]
type RawStreet = [string, number, number, number, [string, number, number][]]
interface RawData {
  stand: string
  origin: { lat: number; lon: number }
  areas: string[]
  pois: RawPoi[]
  streets: RawStreet[]
}

export const PLACES_URL = "/data/wandlitz-orte.json"
export const PLACES_ATTRIBUTION = { label: "© OpenStreetMap-Mitwirkende", href: "https://www.openstreetmap.org/copyright" }

/** the school's address point (OSM school grounds, way 997035067) – the goal of routes from outside */
export const SCHOOL_LAT_LON: Vec = [52.750907, 13.466745]

// ranking of the kinds when the name matches equally well
const KIND_ORDER: Record<PlaceKind, number> = { bahn: 0, ort: 0.05, laden: 0.1, einrichtung: 0.1, natur: 0.15, bus: 0.2, strasse: 0.25, adresse: 0.3 }

export function buildIndex(raw: RawData): PlaceIndex {
  const ll = (dlat: number, dlon: number): Vec => [raw.origin.lat + dlat / 1e5, raw.origin.lon + dlon / 1e5]
  const make = (kind: PlaceKind, name: string, label: string, area: string, latLon: Vec, key: string): Place => ({
    key,
    kind,
    name,
    label,
    area,
    latLon,
    at: latLonToMap(latLon),
  })
  const places: Place[] = []
  const numbers = new Map<Place, Place[]>()
  raw.pois.forEach(([kind, name, label, area, dlat, dlon], i) => places.push(make(kind, name, label, raw.areas[area], ll(dlat, dlon), `p${i}`)))
  raw.streets.forEach(([name, area, dlat, dlon, houses], i) => {
    const street = make("strasse", name, "Straße", raw.areas[area], ll(dlat, dlon), `s${i}`)
    places.push(street)
    numbers.set(
      street,
      houses.map(([n, hlat, hlon]) => make("adresse", `${name} ${n}`, "Adresse", raw.areas[area], ll(hlat, hlon), `s${i}-${n}`))
    )
  })
  const search = places.map((place) => {
    const name = normalize(place.name)
    return { place, name, words: name.split(/[^a-z0-9]+/).filter(Boolean), label: normalize(place.label) }
  })
  return { stand: raw.stand, places, numbers, search }
}

let loading: Promise<PlaceIndex> | null = null

/** loads the places once (later calls share the request); a failed load can be tried again */
export function loadPlaces(): Promise<PlaceIndex> {
  if (!loading) {
    loading = fetch(PLACES_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`Ortsdaten: HTTP ${res.status}`)
        return res.json() as Promise<RawData>
      })
      .then(buildIndex)
      .catch((error) => {
        loading = null
        throw error
      })
  }
  return loading
}

/** straight-line distance in metres */
export function distanceMetres([lat1, lon1]: Vec, [lat2, lon2]: Vec) {
  const R = 6371000
  const p1 = (lat1 * Math.PI) / 180
  const p2 = (lat2 * Math.PI) / 180
  const dp = p2 - p1
  const dl = ((lon2 - lon1) * Math.PI) / 180
  const a = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}

export const formatDistance = (m: number) =>
  m < 950 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toLocaleString("de-DE", { maximumFractionDigits: m < 9500 ? 1 : 0 })} km`

// how well a name matches (smaller is better; null = not at all): 0 name starts with the query, 0.3 a later word
// does, 1 contains it, 1.5 the type does ("supermarkt", "bahnhof", "pizza"), 3 a word with a typing error;
// places without a name of their own ("Briefkasten", carrying their type as name) only count by their type, just
// after the named ones of that type
function nameScore(entry: PlaceIndex["search"][number], q: string): number | null {
  const labelHit = q.length >= 3 && entry.label.split(/[^a-z0-9]+/).some((w) => w.startsWith(q))
  if (entry.name === entry.label) return labelHit ? 1.55 : null
  if (entry.name.startsWith(q)) return 0
  if (entry.words.some((w) => w.startsWith(q))) return 0.3
  if (q.length >= 4 && entry.name.includes(q)) return 1
  if (labelHit) return 1.5
  if (nearWord(entry.name, q)) return 3
  return null
}

// common abbreviations in addresses: "Prenzlauer Ch. 130", "Bahnhofstr. 5", "Paul-Otto-Pl."
const expand = (q: string) =>
  q
    .replace(/str\.?(?=\s|\d|$)/g, "strasse")
    .replace(/\bch\.(?=\s|\d|$)/g, "chaussee")
    .replace(/pl\.(?=\s|\d|$)/g, "platz")
    .replace(/\s+/g, " ")
    .trim()

/**
 * Places for a query, best first (at most `limit`). "Prenzlauer Chaussee 13" finds house numbers (13, 13a, 130 …),
 * a name alone the places, streets and villages. Equal matches: stations and villages before shops, streets and
 * addresses; then the nearer to the school; the same street name in one village only once.
 */
export function searchPlaces(index: PlaceIndex, rawQuery: string, limit = 8): Place[] {
  const q = expand(normalize(rawQuery))
  if (q.length < 2) return []
  const school = SCHOOL_LAT_LON
  const scored: { place: Place; score: number }[] = []
  const house = /^(.*\D)\s*(\d+\s*[a-z]?)$/.exec(q)
  if (house) {
    const streetQ = house[1].trim()
    const numberQ = house[2].replace(/\s+/g, "")
    for (const entry of index.search) {
      if (entry.place.kind !== "strasse" || streetQ.length < 2) continue
      const s = nameScore(entry, streetQ)
      if (s === null || s >= 1.5) continue
      for (const address of index.numbers.get(entry.place) ?? []) {
        const n = normalize(address.name.slice(entry.place.name.length + 1))
        if (!n.startsWith(numberQ)) continue
        scored.push({ place: address, score: s + (n === numberQ ? 0 : 0.5) + n.length * 0.01 })
      }
    }
  }
  for (const entry of index.search) {
    const s = nameScore(entry, q)
    if (s !== null) scored.push({ place: entry.place, score: s + KIND_ORDER[entry.place.kind] })
  }
  // typing errors only count when nothing else matched
  const best = scored.some((x) => x.score < 3) ? scored.filter((x) => x.score < 3) : scored
  const dist = new Map(best.map((x) => [x.place, distanceMetres(x.place.latLon, school)]))
  best.sort((a, b) => a.score - b.score || dist.get(a.place)! - dist.get(b.place)! || a.place.name.localeCompare(b.place.name, "de"))
  const out: Place[] = []
  const shown = new Set<string>()
  for (const { place } of best) {
    const id = `${place.kind}|${place.name}|${place.area}`
    if (shown.has(id)) continue
    shown.add(id)
    out.push(place)
    if (out.length >= limit) break
  }
  return out
}

/** link: walking route from the place to the school on openstreetmap.org */
export const osmRouteUrl = (from: Vec, to: Vec = SCHOOL_LAT_LON) =>
  `https://www.openstreetmap.org/directions?engine=fossgis_osrm_foot&route=${from[0].toFixed(5)}%2C${from[1].toFixed(5)}%3B${to[0].toFixed(5)}%2C${to[1].toFixed(5)}`

/** link: the place on openstreetmap.org */
export const osmMapUrl = ([lat, lon]: Vec, zoom = 18) =>
  `https://www.openstreetmap.org/?mlat=${lat.toFixed(5)}&mlon=${lon.toFixed(5)}#map=${zoom}/${lat.toFixed(5)}/${lon.toFixed(5)}`
