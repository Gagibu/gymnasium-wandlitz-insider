import type { Floor, SafetyIcon } from "../types"

// Local floor-plan coordinates in metres: x runs along the building axis, y across it
// ("up" on the escape-plan photo). A Frame maps them onto the map's SVG coordinates.
export type Vec = [number, number]

export interface Frame {
  // map coordinates of the local origin
  origin: Vec
  // direction of local +x on the map, in degrees (SVG y points down)
  angle: number
}

export type RoomKind =
  | "unterricht"
  | "fachraum"
  | "buero"
  | "flur"
  | "foyer"
  | "treppe"
  | "wc"
  | "aufzug"
  | "technik"
  | "lager"
  | "halle"
  | "sonstiges"

// What a room is called and used for. Stands in lib/school-map/raeume.json (nummer, name, kurz, nutzung, info), not in
// the plan files.
export interface RoomInfo {
  name: string
  // short label drawn on the map; defaults to `name`
  label?: string
  number?: string
  kind: RoomKind
  description?: string
}

// A room as drawn in the plan files
export interface RoomShape {
  // unique within the plan; the map id becomes `${plan.id}-${key}`
  key: string
  poly: Vec[]
  // overrides the automatic window rule: false = none, number = windows per exterior wall segment
  windows?: false | number
  // lies outside the building (exterior stair): drawn with a thin edge and a light tint instead of walls
  outside?: true
  // escape stair, only for emergencies: the navigation never leads through it
  emergency?: true
}

export type PlanRoom = RoomShape & RoomInfo

export interface PlanDoor {
  hinge: Vec
  // the point the leaf closes onto; hinge→close is the opening
  close: Vec
  // direction the leaf swings into (local), e.g. [0, -1]
  into: Vec
  // emergency exit onto an escape stair: the navigation never leads through it
  emergency?: true
}

export interface PlanStair {
  // run rectangle [x1, y1, x2, y2]
  rect: [number, number, number, number]
  // walking axis; with a sign the walking line gets an arrow pointing upstairs
  up: "+x" | "-x" | "+y" | "-y" | "x" | "y"
}

// area without floor on this level (open to the storey below), drawn hatched
export interface PlanVoid {
  poly: Vec[]
  label?: string
}

export interface PlanSafety {
  icon: SafetyIcon
  at: Vec
}

export interface FloorPlan {
  id: string
  // buildings whose overall outline this plan replaces on its floor (set to visual "none")
  replaces: string[]
  // display name of the building, used in room names ("Haus 1 – Chemie")
  buildingName: string
  // how the building is referred to in descriptions; default "von <buildingName>" (e.g. "der Sporthalle")
  buildingOf?: string
  floor: Floor
  // name of the storey in the building's own plans, if it differs from the map level
  // (Haus 3 and the sports hall stand on level 1 but call it "Erdgeschoss")
  levelName?: string
  frame: Frame
  // exterior wall polygons (local), usually the building outline
  outline: Vec[][]
  rooms: PlanRoom[]
  doors?: PlanDoor[]
  // wall openings without a door leaf (gates, passages)
  openings?: [Vec, Vec][]
  stairs?: PlanStair[]
  // interior walls that are not part of any room outline
  walls?: Vec[][]
  // mobile partition walls between two rooms, drawn dashed (the rooms' shared edge is masked)
  partitions?: [Vec, Vec][]
  // open to the storey below (Luftraum)
  voids?: PlanVoid[]
  // free thin lines (exterior steps, ramps, railings)
  lines?: Vec[][]
  // wall segments that must never get windows
  noWindows?: [Vec, Vec][]
  safety?: PlanSafety[]
}

// a plan as drawn in plans/, without names and uses
export type FloorPlanShape = Omit<FloorPlan, "rooms"> & { rooms: RoomShape[] }
