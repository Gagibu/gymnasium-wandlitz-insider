// Names, numbers and uses of the rooms. They live in lib/school-map/raeume.json, so that they can be changed without
// programming (docs/schulplan/RAEUME-AENDERN.md); the plan files in plans/ only hold the geometry. The map ids
// (`${plan.id}-${key}`) tie the two together.
//
// A mistake in the file stops the build with a German message (the page is prerendered, so this module runs then):
// the version that is online stays as it is.

import type { FloorPlan, FloorPlanShape, RoomInfo, RoomKind } from "./types"

/** Allowed values of `nutzung` (all room kinds – the type makes sure none is missing). */
export const ROOM_KINDS: Record<RoomKind, true> = {
  unterricht: true,
  fachraum: true,
  buero: true,
  flur: true,
  foyer: true,
  treppe: true,
  wc: true,
  aufzug: true,
  technik: true,
  lager: true,
  halle: true,
  sonstiges: true,
}

const FIELDS = ["nummer", "name", "kurz", "nutzung", "info"]

export type RoomFile = Record<string, unknown>

/** Reads raeume.json: the rooms by map id and everything that is wrong with it, as German sentences. */
export function readRoomInfo(file: RoomFile, plans: FloorPlanShape[]): { rooms: Map<string, RoomInfo>; problems: string[] } {
  const rooms = new Map<string, RoomInfo>()
  const problems: string[] = []
  const known = new Set(plans.flatMap((p) => p.rooms.map((r) => `${p.id}-${r.key}`)))
  const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v)
  for (const [group, entries] of Object.entries(file)) {
    if (!isObject(entries)) {
      problems.push(`Abschnitt „${group}“ enthält keine Räume.`)
      continue
    }
    for (const [id, entry] of Object.entries(entries)) {
      if (!known.has(id)) {
        problems.push(`„${id}“: Diese Kennung gibt es auf dem Schulplan nicht. Die Kennung am Zeilenanfang bitte nie ändern.`)
        continue
      }
      if (rooms.has(id)) problems.push(`„${id}“ steht zweimal in der Datei.`)
      if (!isObject(entry)) {
        problems.push(`„${id}“: Hier fehlen die Angaben in geschweiften Klammern.`)
        continue
      }
      const unknown = Object.keys(entry).filter((k) => !FIELDS.includes(k))
      if (unknown.length) problems.push(`„${id}“: Das Feld „${unknown.join("“, „")}“ gibt es nicht. Erlaubt sind ${FIELDS.join(", ")}.`)
      const text = (field: string): string => {
        const v = entry[field] ?? ""
        if (typeof v === "string") return v.trim()
        problems.push(`„${id}“: „${field}“ muss in Anführungszeichen stehen.`)
        return String(v)
      }
      const name = text("name")
      const kind = text("nutzung")
      if (!name) problems.push(`„${id}“: Der Name fehlt.`)
      if (!Object.hasOwn(ROOM_KINDS, kind)) problems.push(`„${id}“: Die Nutzung „${kind}“ gibt es nicht. Erlaubt sind ${Object.keys(ROOM_KINDS).join(", ")}.`)
      rooms.set(id, {
        name,
        label: text("kurz") || undefined,
        number: text("nummer") || undefined,
        kind: kind as RoomKind,
        description: text("info") || undefined,
      })
    }
  }
  for (const id of known) if (!rooms.has(id)) problems.push(`„${id}“ fehlt in der Datei.`)
  return { rooms, problems }
}

/** The floor plans with the names and uses from raeume.json (`file`). */
export function withRoomInfo(plans: FloorPlanShape[], file: RoomFile): FloorPlan[] {
  const { rooms, problems } = readRoomInfo(file, plans)
  if (problems.length) throw new Error(`Fehler in lib/school-map/raeume.json:\n- ${problems.join("\n- ")}`)
  return plans.map((plan) => ({ ...plan, rooms: plan.rooms.map((room) => ({ ...room, ...rooms.get(`${plan.id}-${room.key}`)! })) }))
}
