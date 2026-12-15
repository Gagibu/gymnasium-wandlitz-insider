// Haus 1, Obergeschoss (Ebene 3) – nach Fluchtplan 2026 (01_Haus1/Haus1_OG-Ebene3_Fluchtplan_2026_Plan2v2.jpg).
// Local metres in CAMPUS_FRAME (x along Haus 1, y towards the north-west side = "up" on the photo).
// Raumnummern 203–215 aus der isometrischen Übersicht (00_Uebersicht/Uebersicht_Raumnummern_isometrisch.jpg).
// 209 ist dort durch eine Spiegelung verdeckt und aus der Reihenfolge erschlossen; die beiden kleinen Räume
// 211/212 liegen im Bereich der Sammlung Biologie (im Fluchtplan ein Raum) und sind deshalb nicht vergeben.
// 12/2026 ganz neu vermessen: Wandmitten der vier Ecken px (157,3, 555,3) (1887,3, 562,3) (159, 972,3) (1883, 975,6) →
// (0 | 10,33) (42,08 | 10,33) (0 | 0) (42,08 | 0), Vorbau px 764 → 14,23 und px 1068 → 22,43 (Gegenprobe: Fluchtplan 2011).
// Die Westwand liegt wie im EG bei x 0 (vorher 1,65); die Trennwände saßen bis zu 1,4 m zu weit östlich.
// Der Gang zum Aufzug bleibt am Aufzugschacht des Umrisses (27,94 … 29,89, wie im EG von Haus 2). Auf dem Plan 2026
// liegen Gang und Schacht 0,35–0,5 m weiter östlich; dagegen sprechen der EG-Plan 2012 (Ostwand der Eingangshalle bei
// ≈ 28,1) und der OG-Plan 2011 von vor dem Aufzugeinbau (Westwand der Sammlung Chemie bei ≈ 29,85).

import { rect } from "../engine"
import { CAMPUS_FRAME } from "../frames"
import type { FloorPlan } from "../types"

export const haus1Og: FloorPlan = {
  id: "h1-og",
  replaces: ["haus1"],
  buildingName: "Haus 1",
  floor: 3,
  frame: CAMPUS_FRAME,
  outline: [
    [[0, 0], [42.08, 0], [42.08, 10.33], [22.43, 10.33], [22.43, 12.74], [14.23, 12.74], [14.23, 10.33], [0, 10.33]],
    // lift shaft in front of the building (towards the foyer)
    rect(27.94, -1.95, 29.89, 0),
  ],
  // west wall, east side of the projecting part and east wall of the chemistry room without windows
  noWindows: [
    [[0, 0], [0, 10.33]],
    [[22.43, 10.33], [22.43, 12.74]],
    [[42.08, 0], [42.08, 5.32]],
  ],
  rooms: [
    // Außentreppe vor der Westwand (12/2026 neu vermessen, in EG und OG gleich, siehe haus1-eg.ts): Podest vor der Tür, zwei
    // Läufe mit Wendepodest im Norden; die Stufen am Südende führen im EG ins Freie
    {
      key: "treppe-west",
      name: "Außentreppe West",
      label: "Treppe W",
      kind: "treppe",
      outside: true,
      emergency: true,
      windows: false,
      description: "Außentreppe vor der Westwand von Haus 1: vom Notausgang am Westende des Flurs im Obergeschoss führen zwei Läufe hinunter zum Erdgeschoss und weiter ins Freie.",
      poly: rect(-2.13, 5.33, 0, 10.51),
    },
    { key: "lehrmittel", name: "Lehrmittel", number: "206", kind: "lager", poly: rect(0, 7.66, 2.35, 10.33) },
    // Herren/Damen wie im EG (108/110; „M | W“ laut Nutzer auf beiden Etagen)
    { key: "wc-h", name: "WC Herren", label: "WC-H", number: "207", kind: "wc", windows: 3, poly: rect(2.35, 7.66, 7.23, 10.33) },
    { key: "aufgang-boden", name: "Aufgang Boden", label: "Boden", number: "208", kind: "treppe", poly: rect(7.23, 7.66, 9.15, 10.33) },
    { key: "wc-d", name: "WC Damen", label: "WC-D", number: "209", kind: "wc", windows: 3, poly: rect(9.15, 7.66, 14.23, 10.33) },
    { key: "informatik", name: "Fachraum Informatik", label: "Informatik", number: "210", kind: "fachraum", poly: rect(14.23, 7.66, 22.43, 12.74) },
    // Treppenhaus wie das Foyer im EG: reicht über die ganze Flurbreite bis zu den verglasten Wänden mit den Türen zum
    // Flur West (x 21,85, mit Nische) und zum Flur Ost (x 28,91); so zeigen es beide Pläne (2011: „Treppenraum“)
    {
      key: "treppe-mitte",
      name: "Treppenhaus",
      kind: "treppe",
      windows: 3,
      poly: [[21.85, 5.32], [28.91, 5.32], [28.91, 10.33], [22.43, 10.33], [22.43, 7.66], [21.85, 7.66]],
    },
    { key: "sammlung-bio", name: "Sammlung Biologie", label: "Sammlung", kind: "lager", windows: 2, poly: rect(28.91, 7.66, 34.12, 10.33) },
    { key: "biologie", name: "Fachraum Biologie", label: "Biologie", number: "213", kind: "fachraum", poly: rect(34.12, 5.32, 42.08, 10.33) },
    // am Ostende des Flurs der massive Schacht (siehe voids)
    {
      key: "flur",
      name: "Flur West",
      label: "Flur",
      kind: "flur",
      poly: [[0, 5.32], [6.55, 5.32], [6.55, 5.74], [7.34, 5.74], [7.34, 5.32], [21.85, 5.32], [21.85, 7.66], [0, 7.66]],
    },
    // Flur Ost mit dem Gang zum Aufzug; die Nordostecke der Sammlung Chemie ist abgeschrägt (Plan 2026)
    {
      key: "flur-ost",
      name: "Flur Ost",
      label: "Flur",
      kind: "flur",
      description: "Flur am Ostende des Obergeschosses von Haus 1 mit dem Gang zum Aufzug.",
      poly: [[28.91, 7.66], [28.91, 5.32], [27.94, 5.32], [27.94, 0], [29.89, 0], [29.89, 3.96], [30.51, 5.32], [34.12, 5.32], [34.12, 7.66]],
    },
    { key: "unterricht-1", name: "Allg. Unterricht 1", label: "Unterricht", number: "205", kind: "unterricht", poly: [[0, 0], [7.23, 0], [7.23, 2.73], [6.55, 2.73], [6.55, 5.32], [0, 5.32]] },
    { key: "unterricht-2", name: "Allg. Unterricht 2", label: "Unterricht", number: "204", kind: "unterricht", poly: [[7.23, 0], [14.23, 0], [14.23, 5.32], [7.49, 5.32], [7.49, 3.21], [7.23, 3.21]] },
    { key: "demo-chemie", name: "Demo Chemie", number: "203", kind: "fachraum", windows: 3, poly: rect(14.23, 0, 22.43, 5.32) },
    { key: "vorbereitung-chemie", name: "Vorbereitung Chemie", label: "Vorbereitung", kind: "lager", windows: 3, poly: rect(22.43, 0, 27.94, 5.32) },
    { key: "sammlung-chemie", name: "Sammlung Chemie", label: "Sammlung", kind: "lager", poly: [[29.89, 0], [32.54, 0], [32.54, 5.32], [30.51, 5.32], [29.89, 3.96]] },
    { key: "chemie", name: "Fachraum Chemie", label: "Chemie", number: "215", kind: "fachraum", windows: 4, poly: rect(32.54, 0, 42.08, 5.32) },
    { key: "aufzug", name: "Aufzug Nord (Foyer)", kind: "aufzug", description: "Nördlicher Aufzug am Foyer, fährt über alle drei Ebenen (0–2). Im Brandfall nicht benutzen.", poly: rect(27.94, -1.95, 29.89, 0) },
  ],
  // massiver Schacht (vermutlich Schornstein) zwischen 205 und 204, ragt in den Flur; steht über dem Schacht im EG und UG
  voids: [{ poly: [[6.55, 2.73], [7.23, 2.73], [7.23, 3.21], [7.49, 3.21], [7.49, 5.32], [7.34, 5.32], [7.34, 5.74], [6.55, 5.74]] }],
  // Türen 12/2026 auf dem Plan 2026 stark vergrößert nachgemessen (Gegenprobe Plan 2011)
  doors: [
    { hinge: [2.15, 7.66], close: [1.49, 7.66], into: [0, 1] }, // 206
    { hinge: [6.72, 7.66], close: [6.05, 7.66], into: [0, 1] }, // 207
    { hinge: [8.89, 7.66], close: [8.22, 7.66], into: [0, 1] }, // 208 Aufgang Boden
    { hinge: [13.96, 7.66], close: [13.3, 7.66], into: [0, 1] }, // 209
    { hinge: [18.99, 7.66], close: [19.7, 7.66], into: [0, 1] }, // 210 Informatik
    { hinge: [0, 7.05], close: [0, 6.21], into: [-1, 0] }, // Ausgang zur Außentreppe West (schlägt nach außen)
    { hinge: [30.92, 7.66], close: [30.19, 7.66], into: [0, 1] }, // Sammlung Biologie
    { hinge: [34.12, 9.94], close: [34.12, 9.16], into: [-1, 0] }, // Biologie → Sammlung (Anschlag oben, 12/2026)
    { hinge: [34.12, 6.11], close: [34.12, 6.85], into: [-1, 0] }, // Biologie
    { hinge: [21.85, 6.06], close: [21.85, 6.87], into: [1, 0] }, // Flur West → Treppenhaus
    { hinge: [28.91, 6.08], close: [28.91, 6.88], into: [-1, 0] }, // Flur Ost → Treppenhaus (Anschlag unten, 12/2026)
    { hinge: [2.19, 5.32], close: [1.52, 5.32], into: [0, 1] }, // 205
    { hinge: [9.34, 5.32], close: [8.68, 5.32], into: [0, 1] }, // 204
    { hinge: [16.63, 5.32], close: [15.85, 5.32], into: [0, 1] }, // 203 Demo Chemie, West
    { hinge: [21.53, 5.32], close: [20.9, 5.32], into: [0, 1] }, // 203 Demo Chemie, Ost
    { hinge: [23.47, 5.32], close: [24.13, 5.32], into: [0, 1] }, // Vorbereitung Chemie (schlägt ins Treppenhaus)
    // Demo Chemie → Vorbereitung: Band an der Südseite (Plan 2026 unter dem Feuerlöscher-Schild, Plan 2011 deutlich)
    { hinge: [22.43, 4.15], close: [22.43, 4.84], into: [1, 0] },
    { hinge: [33.63, 5.32], close: [32.92, 5.32], into: [0, 1] }, // 215 Chemie
    // Gang → Sammlung Chemie in der schrägen Wand, Band oben
    { hinge: [30.32, 4.9], close: [30.03, 4.26], into: [0.91, -0.42] },
    { hinge: [32.54, 0.54], close: [32.54, 1.25], into: [-1, 0] }, // Sammlung → Chemie
  ],
  // Aufzugtür zum Gang (Plan 2026: Nordseite des Schachts)
  openings: [[[28.31, 0], [29.21, 0]]],
  stairs: [
    // Außentreppe West: Läufe wie im EG (äußerer Lauf unten, Lauf an der Hauswand kommt am Podest im OG an); die Stufen
    // am Südende liegen im EG
    { rect: [-2.13, 7.64, -1.28, 9.63], up: "+y" },
    { rect: [-1.09, 7.64, -0.15, 9.63], up: "-y" },
    { rect: [-2.13, 5.33, -0.15, 5.77], up: "y" },
    // Aufgang Boden: von der Tür ein kurzer Lauf an der Ostwand nach Norden, Podest, dann der Westlauf nach Süden hinauf
    { rect: [8.41, 9.07, 9.15, 9.44], up: "y" },
    { rect: [7.32, 7.75, 8.04, 9.48], up: "-y" },
    // Treppe aus dem Foyer: drei Stufen im Westen, langer Lauf an der Nordwand (auf dem Plan 2011 mit Stufen), Austritt mit
    // drei Stufen im Osten
    { rect: [22.43, 8.43, 23.88, 9.15], up: "y" },
    { rect: [24.1, 9.16, 27.39, 10.33], up: "+x" },
    { rect: [27.53, 8.44, 28.91, 9.06], up: "y" },
  ],
  walls: [
    // Mauerstück an der Flur-Südwand und Mauervorlagen im Vorbau (wie im EG)
    [[20.09, 5.32], [20.09, 5.84]],
    [[14.23, 10.33], [14.81, 10.33]],
    [[22.0, 10.33], [22.43, 10.33]],
  ],
  safety: [
    { icon: "feuerloescher", at: [0.51, 7.41] },
    { icon: "brandmelder", at: [10.74, 7.19] },
    { icon: "feuerloescher", at: [6.13, 5.73] },
    { icon: "feuerloescher", at: [18.99, 5.75] },
    { icon: "brandmelder", at: [22.32, 7.27] },
    { icon: "feuerloescher", at: [21.8, 3.21] },
    { icon: "feuerloescher", at: [22.96, 4.77] },
    { icon: "brandmelder", at: [28.48, 7.42] },
    { icon: "feuerloescher", at: [28.43, 5.8] },
    { icon: "feuerloescher", at: [34.72, 8.8] },
    { icon: "feuerloescher", at: [34.99, 4.8] },
  ],
}
