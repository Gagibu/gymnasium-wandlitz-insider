export type BuildingId = string

export type Floor = 1 | 2 | 3
// "none" renders nothing in the normal buckets (not even a muted outline) but the shape still
// appears via the dedicated "selected" overlay, so it can stay search-only yet still highlight.
export type VisualState = "visible" | "hidden" | "disabled" | "none"
export type RenderMode = "disabled" | "visible" | "hidden" | "selected"

export interface FloorDetails {
  description: string
  rooms: string[]
}

export interface FloorState {
  visual: VisualState
  clickable: boolean
}

export type ShapeGeometry =
  | { kind: "path"; d: string }
  | { kind: "rect"; width: number; height: number; x: number; y: number; transform?: string }
  | { kind: "icon"; icon: SafetyIcon; cx: number; cy: number }

export type SafetyIcon = "brandmelder" | "feuerloescher"

// level on which one stands on an outdoor area (the school lies on a slope): 1 = Ebene 0, 2 = Ebene 1, "hang" = slope
// or steps between the two
export type OutdoorGround = 1 | 2 | "hang"

export interface BuildingData {
  id: BuildingId
  name: string
  // overall outlines that span several levels: the level is part of the shown name ("Haus 2 – Ebene 1", `buildingName`)
  levelInName?: true
  shortName: string
  description: string
  rooms: string[]
  floorDetails?: Partial<Record<Floor, FloorDetails>>
  ariaLabel: string
  geometry: ShapeGeometry
  floors: Record<Floor, FloorState>
  // floor-plan rooms draw real-size interior walls; traffic areas get a light tint; exterior parts of a plan
  // (stairs in front of a wall) get a thin edge instead of walls;
  // outdoor areas (courtyards, sports grounds, parking, streets) are drawn in their own layer on every floor
  style?: "room" | "traffic" | "exterior" | "outdoor"
  // outdoor areas: the level they lie on
  ground?: OutdoorGround
  // rooms and safety signs of a detailed floor plan: the building they belong to (its name and, if the plan replaces
  // an overall outline, that outline's id) and their own name and number
  planRoom?: { building: string; buildingId?: BuildingId; name: string; number?: string; sign?: true }
}

export type SearchResult = {
  key: string
  id: BuildingId
  floor: Floor
  building: BuildingData
  details: FloorDetails
  matchedRooms: string[]
  matchedIn: string[]
  score: number
}