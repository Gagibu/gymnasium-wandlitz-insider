import { ALL_FLOORS } from "./constants"
import { buildings } from "./data"
import type { BuildingData, Floor, FloorDetails, SearchResult } from "./types"

export const normalize = (value: string) =>
  value
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .trim()

export const getFloorDetails = (building: BuildingData, targetFloor: Floor): FloorDetails =>
  building.floorDetails?.[targetFloor] ?? { description: building.description, rooms: building.rooms }

// Everyday words for the names on the map: a query that is (the start of) one of the words on the left also finds the
// words on the right. Normalised spelling (ae/oe/ue/ss).
const SYNONYMS: [string[], string[]][] = [
  [["toilette", "toiletten", "klo", "wc", "sanitaer"], ["wc"]],
  [["turnhalle", "sporthalle", "halle"], ["sporthalle", "turnhalle"]],
  [["mensa", "kantine", "essen", "mittagessen", "speisesaal", "cafeteria"], ["mensa", "speise", "essen", "cafeteria", "kiosk"]],
  [["buero", "verwaltung", "sekretariat"], ["sekretariat"]],
  [["direktor", "direktorin", "rektor", "schulleiter", "schulleitung"], ["schulleit"]],
  [["krank", "krankenzimmer", "erste hilfe", "sani", "sanitaeter"], ["sanitaet", "krankenzimmer", "erste hilfe"]],
  [["computer", "pc", "it", "informatik"], ["informatik", "server", "medienraum"]],
  [["bio"], ["biologie"]],
  [["buecherei", "bibliothek", "mediathek"], ["bibliothek", "mediathek"]],
  [["fahrstuhl", "lift", "aufzug"], ["aufzug"]],
  [["stufen", "treppe", "treppenhaus"], ["treppe"]],
  [["hausmeister", "werkstatt"], ["hausmeister"]],
  [["lehrer", "lehrerzimmer"], ["lehrerzimmer"]],
  [["schulhof", "pausenhof", "hof"], ["hof"]],
  [["fahrrad", "fahrraeder", "rad"], ["fahrrad"]],
  [["parken", "auto", "parkplatz"], ["parkplatz"]],
  [["bus", "haltestelle", "bushaltestelle"], ["bushaltestelle"]],
  [["sportplatz", "laufbahn", "sprint"], ["sprintbahn", "weitsprung", "basketball", "volleyball"]],
  [["feuerwehr", "sammelplatz"], ["feuerwehr", "sammelplatz"]],
]

// the query plus the words its synonyms stand for
function variants(query: string): { text: string; synonym: boolean }[] {
  const out = [{ text: query, synonym: false }]
  for (const [words, targets] of SYNONYMS) {
    const hit = words.some((w) => w === query || (query.length >= 3 && w.startsWith(query)))
    if (!hit) continue
    for (const t of targets) if (t !== query && !out.some((v) => v.text === t)) out.push({ text: t, synonym: true })
  }
  return out
}

// edit distance, stops early above `max`
function distance(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    let best = i
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      best = Math.min(best, cur[j])
    }
    if (best > max) return max + 1
    prev = cur
  }
  return prev[b.length]
}

// a word of `text` close to the query (typing errors): 1 error from 4 letters, 2 from 8
export const nearWord = (text: string, query: string) => {
  const max = query.length >= 8 ? 2 : query.length >= 4 ? 1 : 0
  if (max === 0) return false
  return text.split(/[^a-z0-9]+/).some((w) => w.length >= 3 && distance(w.slice(0, query.length + max), query, max) <= max)
}

// Ranking (smaller first): 0 own name or room number starts with the query, 0.3 a later word of it does ("Fachraum
// Chemie" for "chemie"), 1 own name contains it, 2 the building of
// a room matches (all rooms of "Haus 2"), 2.5 internal id, 3 a room listed in the details, 4 description; through a
// synonym +0.5; with a typo 5. Fire extinguishers and call points come after everything else unless their own name
// was searched for; on equal score whole buildings and areas before rooms.
export const searchBuildings = (rawQuery: string, currentFloor: Floor = 1): SearchResult[] => {
  const query = normalize(rawQuery)
  if (!query) return []
  const queries = variants(query)

  const scored = (exact: boolean) => {
    const results: SearchResult[] = []
    for (const building of buildings) {
      const clickableFloors =
        building.style === "outdoor" ? [currentFloor] : ALL_FLOORS.filter((f) => building.floors[f].clickable)
      if (clickableFloors.length === 0) continue

      const room = building.planRoom
      // a room's own name: its name, its label ("215 Chemie"), its number – not the building in brackets
      const own = room
        ? [normalize(room.name), normalize(building.shortName.replace(` (${room.building})`, "")), room.number ?? ""].filter(Boolean)
        : [normalize(building.name), normalize(building.shortName)]
      const parent = room ? normalize(room.building) : ""
      const id = normalize(building.id)

      const baseMatchedIn: string[] = []
      let baseScore = Number.POSITIVE_INFINITY
      let ownHit = false
      for (const { text, synonym } of exact ? queries : [{ text: query, synonym: false }]) {
        const extra = synonym ? 0.5 : 0
        if (!exact) {
          if (own.some((o) => nearWord(o, text))) {
            baseMatchedIn.push("ähnlicher Name")
            baseScore = 5
            ownHit = true
          }
          continue
        }
        if (own.some((o) => o.startsWith(text))) {
          baseScore = Math.min(baseScore, extra)
          ownHit = true
        } else if (own.some((o) => o.split(/[^a-z0-9]+/).some((w) => w.startsWith(text)))) {
          baseScore = Math.min(baseScore, 0.3 + extra)
          ownHit = true
        } else if (own.some((o) => o.includes(text))) {
          baseScore = Math.min(baseScore, 1 + extra)
          ownHit = true
        } else if (parent && parent.includes(text)) {
          baseScore = Math.min(baseScore, 2 + extra)
          if (!baseMatchedIn.includes("Gebäude")) baseMatchedIn.push("Gebäude")
        } else if (!synonym && id.includes(text)) {
          baseScore = Math.min(baseScore, 2.5)
          if (!baseMatchedIn.includes("Kennung")) baseMatchedIn.push("Kennung")
        }
      }
      if (exact && ownHit) baseMatchedIn.unshift("Name")
      if (room?.sign && !ownHit) baseScore += 10

      for (const f of clickableFloors) {
        const details = getFloorDetails(building, f)
        const matchedIn = [...baseMatchedIn]
        let score = baseScore

        if (exact) {
          const matchedRooms = details.rooms.filter((r) => queries.some((q) => normalize(r).includes(q.text)))
          if (matchedRooms.length > 0) {
            matchedIn.push("Raum")
            score = Math.min(score, 3)
          }
          if (queries.some((q) => !q.synonym && normalize(details.description).includes(q.text))) {
            matchedIn.push("Beschreibung")
            score = Math.min(score, room?.sign ? 14 : 4)
          }
          if (matchedIn.length === 0) continue
          results.push({ key: `${building.id}-${f}`, id: building.id, floor: f, building, details, matchedRooms, matchedIn, score })
        } else {
          if (matchedIn.length === 0) continue
          results.push({ key: `${building.id}-${f}`, id: building.id, floor: f, building, details, matchedRooms: [], matchedIn, score })
        }
      }
    }
    return results
  }

  // typing errors only when nothing matches as typed (or through a synonym)
  let results = scored(true)
  if (results.length === 0 && query.length >= 4) results = scored(false)

  return results.sort(
    (a, b) =>
      a.score - b.score ||
      Number(Boolean(a.building.planRoom)) - Number(Boolean(b.building.planRoom)) ||
      a.building.name.localeCompare(b.building.name) ||
      a.floor - b.floor
  )
}
