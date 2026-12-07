import type { BuildingData, Floor } from "../types"
import { buildFloorPlan, toMap, type PlanGeometry } from "./engine"
import { essenraumEg } from "./plans/essenraum"
import { feldschuleEg } from "./plans/feldschule-eg"
import { haus1Eg } from "./plans/haus1-eg"
import { haus1Og } from "./plans/haus1-og"
import { haus1Ug } from "./plans/haus1-ug"
import { haus2Eg } from "./plans/haus2-eg"
import { haus2Og } from "./plans/haus2-og"
import { haus2Ug } from "./plans/haus2-ug"
import { haus3Plan } from "./plans/haus3"
import { haus5Eg } from "./plans/haus5-eg"
import { haus5Og } from "./plans/haus5-og"
import { sporthalleEg } from "./plans/sporthalle"
import { verbinderUg } from "./plans/verbinder-ug"
import type { FloorPlan } from "./types"

export const FLOOR_PLANS: FloorPlan[] = [
  haus1Og,
  haus1Eg,
  haus2Eg,
  haus2Og,
  feldschuleEg,
  haus3Plan,
  haus5Eg,
  sporthalleEg,
  haus2Ug,
  haus1Ug,
  verbinderUg,
  haus5Og,
  essenraumEg,
]

const built = FLOOR_PLANS.map((plan) => ({ plan, ...buildFloorPlan(plan) }))

export const planBuildings: BuildingData[] = built.flatMap((b) => b.buildings)

export const planGeometryByFloor: Record<Floor, PlanGeometry[]> = { 1: [], 2: [], 3: [] }
for (const b of built) planGeometryByFloor[b.plan.floor].push(b.geometry)

// outlines of all plans on all floors (map units) – the outdoor layer is cut out under them
export const planFootprints: string[] = FLOOR_PLANS.flatMap((p) =>
  p.outline.map((ring) => `M${ring.map((pt) => toMap(p.frame, pt).map((v) => +v.toFixed(3)).join(",")).join("L")}Z`)
)

// the same outlines per floor – the buildings that exist on that floor
export const planFootprintsByFloor: Record<Floor, string[]> = { 1: [], 2: [], 3: [] }
for (const p of FLOOR_PLANS)
  for (const ring of p.outline)
    planFootprintsByFloor[p.floor].push(`M${ring.map((pt) => toMap(p.frame, pt).map((v) => +v.toFixed(3)).join(",")).join("L")}Z`)

// buildings whose overall outline is replaced by a detailed plan on that floor
export const plannedFloors: { building: string; floor: Floor }[] = FLOOR_PLANS.flatMap((p) =>
  p.replaces.map((building) => ({ building, floor: p.floor }))
)
