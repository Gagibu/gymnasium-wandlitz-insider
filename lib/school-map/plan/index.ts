import raeume from "../raeume.json"
import type { BuildingData, Floor } from "../types"
import { buildFloorPlan, fromMap, toMap, type PlanGeometry, type PlanPart } from "./engine"
import { PLAN_SHAPES } from "./plans/index"
import { withRoomInfo } from "./room-info"
import type { FloorPlan, Vec } from "./types"

// the geometry from plans/ with the names, numbers and uses of the rooms from raeume.json
export const FLOOR_PLANS: FloorPlan[] = withRoomInfo(PLAN_SHAPES, raeume)

// Outline stretches a plan shares with another outline on its floor (another building, or another ring of the same
// plan such as a lift shaft), in the plan's local metres. Only real exterior walls are drawn thick.
function sharedWalls(plan: FloorPlan): [Vec, Vec][] {
  const EPS = 0.08
  const out: [Vec, Vec][] = []
  const rings = plan.outline
  const neighbours: Vec[][] = [
    ...FLOOR_PLANS.filter((o) => o !== plan && o.floor === plan.floor).flatMap((o) =>
      o.outline.map((ring) => ring.map((pt) => fromMap(plan.frame, toMap(o.frame, pt))))
    ),
  ]
  rings.forEach((ring, ri) => {
    const others = [...neighbours, ...rings.filter((_, j) => j !== ri)]
    ring.forEach((p, i) => {
      const q = ring[(i + 1) % ring.length]
      const L = Math.hypot(q[0] - p[0], q[1] - p[1])
      const d: Vec = [(q[0] - p[0]) / L, (q[1] - p[1]) / L]
      const off = (x: Vec) => Math.abs((x[0] - p[0]) * d[1] - (x[1] - p[1]) * d[0])
      const along = (x: Vec) => (x[0] - p[0]) * d[0] + (x[1] - p[1]) * d[1]
      for (const o of others)
        o.forEach((u, k) => {
          const v = o[(k + 1) % o.length]
          if (off(u) > EPS || off(v) > EPS) return
          const lo = Math.max(0, Math.min(along(u), along(v)))
          const hi = Math.min(L, Math.max(along(u), along(v)))
          if (hi - lo > 0.1) out.push([[p[0] + d[0] * lo, p[1] + d[1] * lo], [p[0] + d[0] * hi, p[1] + d[1] * hi]])
        })
    })
  })
  return out
}

const built = FLOOR_PLANS.map((plan) => ({ plan, ...buildFloorPlan(plan, sharedWalls(plan)) }))

export const planBuildings: BuildingData[] = built.flatMap((b) => b.buildings)

/** Doors, windows, stairs and all else the plans draw besides rooms. Only the developer mode needs them, so the plans
 *  are gone through once more for it instead of keeping the parts for every visitor. */
export const planParts = (): { plan: FloorPlan; parts: PlanPart[] }[] =>
  FLOOR_PLANS.map((plan) => {
    const parts: PlanPart[] = []
    buildFloorPlan(plan, sharedWalls(plan), (part) => parts.push(part))
    return { plan, parts }
  })

// The rooms a building has on a floor: the rooms of the plans that replace its overall outline there (it is listed
// first in `replaces`), numbered rooms first by number, then the others by name. Safety signs are left out.
const roomsByBuilding = new Map<string, BuildingData[]>()
for (const { plan, buildings } of built) {
  const owner = plan.replaces[0]
  if (!owner) continue
  const key = `${owner}@${plan.floor}`
  roomsByBuilding.set(key, [...(roomsByBuilding.get(key) ?? []), ...buildings.filter((b) => b.planRoom && !b.planRoom.sign)])
}
const byNumberThenName = (a: BuildingData, b: BuildingData) => {
  const na = a.planRoom?.number
  const nb = b.planRoom?.number
  if (na && nb) return na.localeCompare(nb, "de", { numeric: true })
  if (na || nb) return na ? -1 : 1
  return (a.planRoom?.name ?? "").localeCompare(b.planRoom?.name ?? "", "de")
}
for (const rooms of roomsByBuilding.values()) rooms.sort(byNumberThenName)
export const planRoomsOf = (building: string, floor: Floor): BuildingData[] => roomsByBuilding.get(`${building}@${floor}`) ?? []

export const planGeometryByFloor: Record<Floor, PlanGeometry[]> = { 1: [], 2: [], 3: [] }
for (const b of built) planGeometryByFloor[b.plan.floor].push(b.geometry)

// one closed ring in map units as an SVG path
const ringPath = (ring: Vec[]) => `M${ring.map((pt) => pt.map((v) => +v.toFixed(3)).join(",")).join("L")}Z`
const mapRings = (p: FloorPlan) => p.outline.map((ring) => ring.map((pt) => toMap(p.frame, pt)))

// outlines of all plans on all floors (map units)
export const planFootprints: string[] = FLOOR_PLANS.flatMap((p) => mapRings(p).map(ringPath))

// the same outlines per floor – the buildings that exist on that floor
export const planFootprintsByFloor: Record<Floor, string[]> = { 1: [], 2: [], 3: [] }
for (const p of FLOOR_PLANS) planFootprintsByFloor[p.floor].push(...mapRings(p).map(ringPath))

// Outline of one or more plans as one SVG path in map units – for the overall building outlines in data.ts (grey
// outline on the floors a building does not reach, highlight when it is selected, roof), so they follow the plans
// instead of repeating their coordinates. Walls two of the plans share are drawn as the line between them.
export function planOutline(...ids: string[]): string {
  return ids
    .flatMap((id) => {
      const plan = FLOOR_PLANS.find((p) => p.id === id)
      if (!plan) throw new Error(`planOutline: Plan ${id} gibt es nicht`)
      return mapRings(plan).map(ringPath)
    })
    .join(" ")
}

// buildings whose overall outline is replaced by a detailed plan on that floor
// storey a level is called in most buildings; plans with their own name (`levelName`) say so
const STOREY: Record<Floor, string> = { 1: "Untergeschoss", 2: "Erdgeschoss", 3: "Obergeschoss" }
/** The storey a plan shows ("Erdgeschoss"), by its own name or the usual one of its level. */
export const storeyOf = (p: FloorPlan) => p.levelName ?? STOREY[p.floor]

// outlines of the buildings that stand on the ground: all plans without the cellars, which may reach under a courtyard
export const planRoofs: string[] = FLOOR_PLANS.filter((p) => storeyOf(p) !== STOREY[1]).flatMap((p) => mapRings(p).map(ringPath))

/** What lies on each level, for the level picker – e.g. level 0: "Untergeschoss: Haus 1, Haus 2, Verbinder ·
 *  Erdgeschoss: Haus 3, Mensa, Sporthalle" (the buildings stand on a slope, so one level is a different storey). */
export const levelContents = {} as Record<Floor, string>
for (const floor of [1, 2, 3] as Floor[]) {
  const groups = new Map<string, string[]>([[STOREY[floor], []]])
  for (const p of FLOOR_PLANS) {
    if (p.floor !== floor) continue
    const storey = storeyOf(p)
    const names = groups.get(storey) ?? []
    if (!names.includes(p.buildingName)) names.push(p.buildingName)
    groups.set(storey, names)
  }
  levelContents[floor] = [...groups]
    .filter(([, names]) => names.length > 0)
    .map(([storey, names]) => `${storey}: ${names.sort((x, y) => x.localeCompare(y, "de", { numeric: true })).join(", ")}`)
    .join(" · ")
}

export const plannedFloors: { building: string; floor: Floor }[] = FLOOR_PLANS.flatMap((p) =>
  p.replaces.map((building) => ({ building, floor: p.floor }))
)
