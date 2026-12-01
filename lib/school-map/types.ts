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
  | "haus1TreppeWest"
  | "haus1Lehrmittel"
  | "haus1Wc1"
  | "haus1AufgangBoden"
  | "haus1Wc2"
  | "haus1Informatik"
  | "haus1TreppeMitte"
  | "haus1SammlungBio"
  | "haus1Biologie"
  | "haus1Flur"
  | "haus1Unterricht1"
  | "haus1Unterricht2"
  | "haus1DemoChemie"
  | "haus1VorbereitungChemie"
  | "haus1SammlungChemie"
  | "haus1Chemie"
  | "haus1Aufzug"
  | "haus2Foyer"
  | "haus2AufzugFoyer"
  | "haus2Aufzug"
  | "haus2Sekretariat"
  | "haus2Schulleitung"
  | "haus2Reinigung"
  | "haus2EgFlur"
  | "haus2Medienraum"
  | "haus2Lehrmittel1"
  | "haus2Wc1"
  | "haus2Wc2"
  | "haus2Lehrmittel2"
  | "haus2Vorbereitung"
  | "haus2TreppeOst"
  | "haus2Unterricht1"
  | "haus2Unterricht2"
  | "haus2Unterricht3"
  | "haus2Unterricht4"
  | "haus2Unterricht5"
  | "haus2Umkleiden"
  | "haus2KleineTurnhalle"
  | "haus1Feuerloescher1"
  | "haus1Brandmelder1"
  | "haus1Feuerloescher2"
  | "haus1Feuerloescher3"
  | "haus1Brandmelder2"
  | "haus1Feuerloescher4"
  | "haus1Feuerloescher5"
  | "haus1Brandmelder3"
  | "haus1Feuerloescher6"
  | "haus1Feuerloescher7"
  | "haus1Feuerloescher8"
  | "foyerBrandmelder1"
  | "foyerBrandmelder2"
  | "haus2Brandmelder1"
  | "haus2Brandmelder2"
  | "haus2Feuerloescher1"
  | "haus2Brandmelder3"
  | "haus2Feuerloescher2"
  | "haus2Brandmelder4"
  | "haus2Feuerloescher3"
  | "haus2Feuerloescher4"
  | "haus2Brandmelder5"
  | "haus2Feuerloescher5"
  | "haus2Feuerloescher6"
  | "haus2Brandmelder6"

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

// cut masks wall strokes (door openings, windows); walls/lines are drawn on top
export interface FloorPlanDecor {
  cut: string
  walls: string
  lines: string
}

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