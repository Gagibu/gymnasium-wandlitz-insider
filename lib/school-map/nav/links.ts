// Connections between the levels for the navigation: which room's stair or lift leads to which room one level up.
// The stairs lie irregularly in the plans (a flight in the foyer, in a corridor or in a stairwell; some stairs only
// lead to the attic or are split-level steps within a level), so the connections are listed by hand – checked against
// the plans' stair rectangles (12/2026): the stair lies in both rooms. `check:schulplan` verifies that the rooms exist,
// lie on neighbouring levels and overlap.
//
// Not listed on purpose:
// - Außentreppe West at Haus 1 (EG ↔ OG) and the exterior stair at the Aula (Haus 2 OG): escape stairs, only for
//   emergencies (`emergency` in the plans; user, 09.12.2026);
// - "Aufgang Boden" (Haus 1 OG) and "Bodenzugang" (Haus 2 OG): lead to the attic;
// - the steps in the heating room of the Verbinder UG and the stage steps in the Aula.

export interface LevelLink {
  kind: "treppe" | "aufzug"
  // map ids of the two rooms, the lower level first
  lower: string
  upper: string
}

export const LEVEL_LINKS: LevelLink[] = [
  // Haus 1: Treppenhaus in der Mitte, vom Foyer im EG ins OG
  { kind: "treppe", lower: "h1-eg-foyer", upper: "h1-og-treppe-mitte" },
  // UG von Haus 1 und Verbinder: zwei Treppenräume hinauf ins Foyer (Haus 2 EG)
  { kind: "treppe", lower: "h1-ug-treppenraum-nord", upper: "h2-eg-foyer" },
  { kind: "treppe", lower: "h1-ug-treppenraum-sued", upper: "h2-eg-foyer" },
  // Verbinder UG: Treppe hinauf in den Flur von Haus 2
  { kind: "treppe", lower: "vb-ug-treppe", upper: "h2-eg-flur" },
  // Haus 2: Treppe im Flur hinauf in den Treppenraum des OG
  { kind: "treppe", lower: "h2-eg-flur", upper: "h2-og-treppenraum" },
  // Haus 2: Treppenhaus Ost hinunter ins UG
  { kind: "treppe", lower: "h2-ug-treppe", upper: "h2-eg-treppe-ost" },
  // Haus 5: Treppe im Flur hinauf ins Treppenhaus des OG
  { kind: "treppe", lower: "h5-eg-flur", upper: "h5-og-treppenhaus" },
  // Verbindungsgang Haus 5 ↔ Haus 2: volle Geschosstreppe (Pläne 2024 und 2026, 23 Steigungen); die Rampe daneben
  // gleicht im OG den Höhenunterschied zwischen den beiden Häusern aus
  { kind: "treppe", lower: "h5-eg-verbindungsgang", upper: "h5-og-verbindungsgang" },
  // Aufzug Nord (Foyer): alle drei Ebenen
  { kind: "aufzug", lower: "h1-ug-aufzug", upper: "h2-eg-aufzug-foyer" },
  { kind: "aufzug", lower: "h2-eg-aufzug-foyer", upper: "h1-og-aufzug" },
  // Aufzug Süd: nur Ebene 1 ↔ 2
  { kind: "aufzug", lower: "h2-eg-aufzug", upper: "h2-og-aufzug" },
]

// Passages the plans do not draw as a door or opening, known to the navigation only (the walking point lies in the
// middle of the wall the two rooms share; `steps`: a few steps on the same level, closed to step-free routes). Lift
// doors are added automatically: a lift without a door opens onto the corridor, foyer or stairwell it shares the
// longest wall with.
export const NAV_PASSAGES: { a: string; b: string; steps?: true; note: string }[] = [
  {
    a: "h1-og-flur",
    b: "h1-og-treppe-mitte",
    note: "Treppenhaus Haus 1 OG: im Plan ohne Tür zum Flur; liegt zwischen den beiden Flurtüren und ist zum Flur hin offen angenommen",
  },
  {
    a: "h1-ug-treppenraum-nord",
    b: "h1-ug-treppenraum-sued",
    steps: true,
    note: "Gang unter dem Foyer: Stufenband über die ganze Breite zwischen Cafeteria-Seite und Verbinder-Seite",
  },
]

// Rooms with steps inside one level and no ramp beside them: step-free routes do not walk through them (they can
// still start or end there). Stairwells are listed only when steps join two parts of the same level (Haus 2 OG: landing
// in front of the Aula ↔ corridor); otherwise their landings are level and the flights are the LEVEL_LINKS.
export const STEP_ROOMS: { id: string; note: string }[] = [
  { id: "vb-ug-heizung", note: "Treppe vom Podest hinunter in die Heizung" },
  { id: "h2-og-buehne", note: "Stufen vor der Bühnenmitte und an der Hintertür" },
  { id: "h2-og-treppenraum", note: "Vier Stufen vom Podest vor der Aula hinauf zum Flur (Plan 2011)" },
]
