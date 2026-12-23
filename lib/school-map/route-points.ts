// Ends of a route as strings (they go into the page address, ?von=…&nach=…): school places by their map id
// ("h1-og-informatik", "aussen-bushaltestelle", "haus2"), places in Wandlitz as "ort:<lat>,<lon>:<name>", the user's
// position as "standort:<lat>,<lon>". Small on purpose: the page reads them without loading the navigation.

import type { Vec } from "./plan/types"

export type RoutePoint =
  | { kind: "schule"; id: string }
  | { kind: "ort"; latLon: Vec; name: string }
  | { kind: "standort"; latLon: Vec }

export const placePointId = (latLon: Vec, name: string) => `ort:${latLon[0].toFixed(6)},${latLon[1].toFixed(6)}:${name}`
export const positionPointId = (latLon: Vec) => `standort:${latLon[0].toFixed(6)},${latLon[1].toFixed(6)}`

export function parsePoint(id: string): RoutePoint {
  const ort = /^ort:(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?):(.*)$/.exec(id)
  if (ort) return { kind: "ort", latLon: [Number(ort[1]), Number(ort[2])], name: ort[3] || "Ort" }
  const pos = /^standort:(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/.exec(id)
  if (pos) return { kind: "standort", latLon: [Number(pos[1]), Number(pos[2])] }
  return { kind: "schule", id }
}

export const isOutsidePoint = (id: string) => parsePoint(id).kind !== "schule"

/** name of an end outside the school */
export const outsideLabel = (p: Exclude<RoutePoint, { kind: "schule" }>) => (p.kind === "ort" ? p.name : "Dein Standort")
