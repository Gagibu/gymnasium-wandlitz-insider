export type BuildingId =
  | "building1"
  | "building2"
  | "haus2"
  | "haus3"
  | "haus5"
  | "foyer"
  | "essenraum"
  | "haus1"
  | "Archiv"
  | "Foyer2"
  | "Bibliothek"
  | "uUukH"
  | "L1oB"
  | "zaub"
  | "Bergs-komp"
  | "nTal"
  | "haus25"
  | "feldschuleRaum050"
  | "feldschuleRaum051"
  | "feldschuleRaum052"
  | "feldschuleRaum053"
  | "feldschuleRaum054"
  | "feldschuleRaum055"
  | "feldschuleHausmeister"
  | "feldschuleLehrerzimmer"
  | "feldschuleVorbereitungsraum"
  | "feldschuleMusikschuleBarnim"
  | "feldschulePutzmittelraum"
  | "feldschuleWcJungen"
  | "feldschuleWcMaedchen"
  | "feldschuleWcLehrer"
  | "feldschuleFeuerloescher1"
  | "feldschuleFeuerloescher2"
  | "feldschuleFeuermelder1"
  | "feldschuleFeuermelder2"
  | "haus2Treppe1"
  | "haus2Treppe2"
  | "haus2Treppe3"
  | "haus2Raum1"
  | "haus2Raum2"
  | "haus2Raum3"
  | "haus2Raum4"
  | "haus2Raum5"
  | "haus2Raum6"
  | "haus2Raum7"
  | "haus2Raum8"
  | "haus2Raum9"
  | "haus2Raum10"
  | "haus2Raum11"
  | "haus2Raum12"
  | "haus2Raum13"
  | "haus2Raum14"
  | "haus2Raum15"
  | "haus2Raum16"
  | "haus2Raum17"
  | "haus3Raum14"
  | "haus3Raum15"
  | "haus3Raum16"
  | "haus3Raum34"
  | "haus3Raum35"
  | "haus3Raum36"
  | "haus3Raum37"
  | "haus3Raum38"
  | "haus3Raum39"
  | "haus3Klo"
  | "haus3Technik"
  | "haus3Klo2"
  | "haus3Flur"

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
  | { kind: "ellipse"; cx: number; cy: number; rx: number; ry: number; transform?: string }

export interface BuildingData {
  id: BuildingId
  name: string
  shortName: string
  description: string
  rooms: string[]
  floorDetails?: Partial<Record<Floor, FloorDetails>>
  ariaLabel: string
  geometry: ShapeGeometry
  floors: Record<Floor, FloorState>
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