// Haus 1, Obergeschoss (Ebene 3) – nach Fluchtplan 2026 (01_Haus1/Haus1_OG-Ebene3_Fluchtplan_2026_Plan2v2.jpg).
// Local metres in CAMPUS_FRAME (x along Haus 1, y towards the north-west side = "up" on the photo).
// Raumnummern 203–215 aus der isometrischen Übersicht (00_Uebersicht/Uebersicht_Raumnummern_isometrisch.jpg).
// 209 ist dort durch eine Spiegelung verdeckt und aus der Reihenfolge erschlossen; die beiden kleinen Räume
// 211/212 liegen im Bereich der Sammlung Biologie (im Fluchtplan ein Raum) und sind deshalb nicht vergeben.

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
    [[1.65, 0], [42.08, 0], [42.08, 10.33], [22.43, 10.33], [22.43, 12.74], [14.23, 12.74], [14.23, 10.33], [1.65, 10.33]],
    // lift shaft in front of the building (towards the foyer)
    rect(27.94, -1.95, 29.89, 0),
  ],
  noWindows: [[[1.65, 0], [1.65, 10.33]]],
  rooms: [
    // Außentreppe vor der Westwand (12/2026 nach dem Plan 2026 neu gezeichnet, wie im EG)
    {
      key: "treppe-west",
      name: "Außentreppe West",
      label: "Treppe W",
      kind: "treppe",
      outside: true,
      emergency: true,
      windows: false,
      description: "Außentreppe vor der Westwand von Haus 1: vom Notausgang am Westende des Flurs im Obergeschoss führen zwei Läufe hinunter zum Erdgeschoss und weiter ins Freie.",
      poly: rect(-0.3, 5.27, 1.65, 10.33),
    },
    { key: "lehrmittel", name: "Lehrmittel", number: "206", kind: "lager", poly: rect(1.65, 7.66, 3.8, 10.33) },
    // Herren/Damen wie im EG (108/110; „M | W“ laut Nutzer auf beiden Etagen)
    { key: "wc-h", name: "WC Herren", label: "WC-H", number: "207", kind: "wc", poly: rect(3.8, 7.66, 8.01, 10.33) },
    { key: "aufgang-boden", name: "Aufgang Boden", label: "Boden", number: "208", kind: "treppe", poly: rect(8.01, 7.66, 9.8, 10.33) },
    { key: "wc-d", name: "WC Damen", label: "WC-D", number: "209", kind: "wc", poly: rect(9.8, 7.66, 14.23, 10.33) },
    { key: "informatik", name: "Fachraum Informatik", label: "Informatik", number: "210", kind: "fachraum", poly: rect(14.23, 7.66, 22.43, 12.74) },
    { key: "treppe-mitte", name: "Treppenhaus", kind: "treppe", poly: rect(22.43, 7.66, 29.06, 10.33) },
    { key: "sammlung-bio", name: "Sammlung Biologie", label: "Sammlung", kind: "lager", poly: rect(29.06, 7.66, 34.12, 10.33) },
    { key: "biologie", name: "Fachraum Biologie", label: "Biologie", number: "213", kind: "fachraum", poly: rect(34.12, 5.32, 42.08, 10.33) },
    { key: "flur", name: "Flur", kind: "flur", poly: [[1.65, 7.66], [34.12, 7.66], [34.12, 5.32], [29.89, 5.32], [29.89, 0], [27.94, 0], [27.94, 5.32], [1.65, 5.32]] },
    { key: "unterricht-1", name: "Allg. Unterricht 1", label: "Unterricht", number: "205", kind: "unterricht", poly: rect(1.65, 0, 8.62, 5.32) },
    { key: "unterricht-2", name: "Allg. Unterricht 2", label: "Unterricht", number: "204", kind: "unterricht", poly: rect(8.62, 0, 15.42, 5.32) },
    { key: "demo-chemie", name: "Demo Chemie", number: "203", kind: "fachraum", poly: rect(15.42, 0, 22.28, 5.32) },
    { key: "vorbereitung-chemie", name: "Vorbereitung Chemie", label: "Vorbereitung", kind: "lager", poly: rect(22.28, 0, 27.94, 5.32) },
    { key: "sammlung-chemie", name: "Sammlung Chemie", label: "Sammlung", kind: "lager", poly: rect(29.89, 0, 32.25, 5.32) },
    { key: "chemie", name: "Fachraum Chemie", label: "Chemie", number: "215", kind: "fachraum", poly: rect(32.25, 0, 42.08, 5.32) },
    { key: "aufzug", name: "Aufzug Nord (Foyer)", kind: "aufzug", description: "Nördlicher Aufzug am Foyer, fährt über alle drei Ebenen (0–2). Im Brandfall nicht benutzen.", poly: rect(27.94, -1.95, 29.89, 0) },
  ],
  doors: [
    { hinge: [3.59, 7.66], close: [3, 7.66], into: [0, 1] },
    { hinge: [7.66, 7.66], close: [7.07, 7.66], into: [0, 1] },
    { hinge: [9.58, 7.66], close: [9.01, 7.66], into: [0, 1] },
    { hinge: [14.06, 7.66], close: [13.5, 7.66], into: [0, 1] },
    { hinge: [18.99, 7.66], close: [19.7, 7.66], into: [0, 1] },
    { hinge: [1.65, 7.05], close: [1.65, 6.25], into: [-1, 0] },
    { hinge: [30.92, 7.66], close: [30.19, 7.66], into: [0, 1] },
    { hinge: [34.12, 9.94], close: [34.12, 9.16], into: [-1, 0] }, // Biologie → Sammlung (Anschlag oben, 12/2026)
    { hinge: [34.12, 6.11], close: [34.12, 6.85], into: [-1, 0] },
    { hinge: [21.85, 6.06], close: [21.85, 6.87], into: [1, 0] },
    { hinge: [28.94, 6.08], close: [28.94, 6.88], into: [-1, 0] }, // Flur → Treppenhaus (Anschlag unten, 12/2026)
    { hinge: [3.76, 5.32], close: [3.19, 5.32], into: [0, 1] },
    { hinge: [10.71, 5.32], close: [10.14, 5.32], into: [0, 1] },
    { hinge: [17.39, 5.32], close: [16.78, 5.32], into: [0, 1] },
    { hinge: [21.53, 5.32], close: [20.9, 5.32], into: [0, 1] },
    { hinge: [23.23, 5.32], close: [23.91, 5.32], into: [0, 1] },
    { hinge: [22.28, 4.77], close: [22.28, 4.08], into: [1, 0] },
    { hinge: [33.37, 5.32], close: [32.67, 5.32], into: [0, 1] },
    { hinge: [29.89, 4.33], close: [29.89, 5.07], into: [1, 0] },
    { hinge: [32.25, 0.57], close: [32.25, 1.31], into: [-1, 0] },
  ],
  stairs: [
    // Außentreppe West: zwei Läufe mit Wendepodest im Norden, Stufen am Südende
    { rect: [-0.3, 7.66, 0.62, 9.51], up: "y" },
    { rect: [0.75, 7.66, 1.65, 9.51], up: "y" },
    { rect: [-0.3, 5.27, 1.65, 5.81], up: "y" },
    { rect: [8.18, 7.79, 8.66, 10.14], up: "y" },
    { rect: [22.53, 8.36, 23.88, 9.2], up: "y" },
    { rect: [27.54, 8.36, 28.89, 9.2], up: "y" },
  ],
  walls: [
    [[21.85, 7.66], [21.85, 6.87]],
    [[21.85, 6.06], [21.85, 5.32]],
    [[28.94, 7.66], [28.94, 6.8]],
    [[28.94, 5.98], [28.94, 5.32]],
  ],
  lines: [[[22.48, 9.27], [28.94, 9.27]]],
  safety: [
    { icon: "feuerloescher", at: [2.11, 7.47] },
    { icon: "brandmelder", at: [11.2, 7.22] },
    { icon: "feuerloescher", at: [7.58, 5.79] },
    { icon: "feuerloescher", at: [19.38, 5.74] },
    { icon: "brandmelder", at: [22.32, 7.27] },
    { icon: "feuerloescher", at: [21.8, 3.21] },
    { icon: "feuerloescher", at: [22.96, 4.77] },
    { icon: "brandmelder", at: [28.48, 7.42] },
    { icon: "feuerloescher", at: [28.02, 5.76] },
    { icon: "feuerloescher", at: [34.72, 8.8] },
    { icon: "feuerloescher", at: [34.74, 4.75] },
  ],
}
