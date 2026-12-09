// Haus 1, Erdgeschoss (Ebene 2) – nach Fluchtplan 2012 (01_Haus1/Haus1_EG-Ebene2_Fluchtplan_2012_Plan2v2.jpg).
// Local metres in CAMPUS_FRAME. Die Eingangshalle unterhalb von Haus 1 gehört zum Grundriss von Haus 2 (Foyer).
// Raumnummern 104–118 aus der isometrischen Übersicht (00_Uebersicht/Uebersicht_Raumnummern_isometrisch.jpg):
// Reihenfolge und Raumgrößen beider Zeilen stimmen mit dem Grundriss überein.

import { rect } from "../engine"
import { CAMPUS_FRAME } from "../frames"
import type { FloorPlan } from "../types"

export const haus1Eg: FloorPlan = {
  id: "h1-eg",
  replaces: ["haus1"],
  buildingName: "Haus 1",
  floor: 2,
  frame: CAMPUS_FRAME,
  outline: [[[1.65, 0], [42.08, 0], [42.08, 10.33], [22.43, 10.33], [22.43, 12.74], [14.23, 12.74], [14.23, 10.33], [1.65, 10.33]]],
  // the foyer (Eingangshalle) is attached here; the west wall has no windows
  noWindows: [
    [[22.24, 0], [29.89, 0]],
    [[1.65, 0], [1.65, 10.33]],
  ],
  rooms: [
    // Außentreppe vor der Westwand (12/2026 nach dem Ausschnitt des Plans 2012 neu gezeichnet, 2 m breit): Podest am
    // Ausgang, nach Süden ein paar Stufen ins Freie, nach Norden zwei Läufe mit Wendepodest zum OG
    {
      key: "treppe-west",
      name: "Außentreppe West",
      label: "Treppe W",
      kind: "treppe",
      outside: true,
      emergency: true,
      windows: false,
      description: "Außentreppe vor der Westwand von Haus 1: vom Notausgang am Westende des Flurs im Erdgeschoss führen ein paar Stufen nach Süden ins Freie, zwei Läufe nach Norden hinauf zum Obergeschoss.",
      poly: rect(-0.3, 4.78, 1.65, 10.33),
    },
    { key: "lehrmittel-1", name: "Lehrmittel", number: "107", kind: "lager", poly: rect(1.65, 7.79, 3.75, 10.33) },
    { key: "wc-h", name: "WC Herren", label: "WC-H", number: "108", kind: "wc", poly: rect(3.75, 7.79, 7.81, 10.33) },
    { key: "lehrmittel-2", name: "Lehrmittel 2", label: "Lehrmittel", number: "109", kind: "lager", poly: rect(7.81, 7.79, 9.8, 10.33) },
    { key: "wc-d", name: "WC Damen", label: "WC-D", number: "110", kind: "wc", poly: rect(9.8, 7.79, 14.23, 10.33) },
    { key: "stellv-schulleiter", name: "Stellv. Schulleiter", label: "Stellv. SL", number: "111", kind: "buero", poly: rect(14.23, 7.79, 18.44, 12.74) },
    { key: "oberstufenkoordinator", name: "Oberstufenkoordinator", label: "Oberst.-Koord.", number: "112", kind: "buero", poly: rect(18.44, 7.79, 22.43, 12.74) },
    { key: "foyer", name: "Foyer Haus 1", label: "Foyer", kind: "foyer", poly: rect(22.43, 0, 29.06, 10.33) },
    { key: "beratung-1", name: "Beratungsraum 1", label: "Beratung", number: "114", kind: "buero", poly: rect(29.06, 7.79, 32.36, 10.33) },
    { key: "beratung-2", name: "Beratungsraum 2", label: "Beratung", number: "115", kind: "buero", poly: rect(32.36, 7.79, 35.97, 10.33) },
    { key: "lehrerzimmer", name: "Lehrerzimmer", number: "116", kind: "buero", poly: rect(35.97, 5.24, 42.08, 10.33) },
    { key: "flur-west", name: "Flur West", label: "Flur", kind: "flur", poly: rect(1.65, 5.24, 22.43, 7.79) },
    { key: "flur-ost", name: "Flur Ost", label: "Flur", kind: "flur", poly: rect(29.06, 5.24, 35.97, 7.79) },
    { key: "unterricht-1", name: "Allg. Unterricht 1", label: "Unterricht", number: "106", kind: "unterricht", poly: rect(1.65, 0, 8.01, 5.24) },
    { key: "unterricht-2", name: "Allg. Unterricht 2", label: "Unterricht", number: "105", kind: "unterricht", poly: rect(8.01, 0, 14.52, 5.24) },
    { key: "unterricht-3", name: "Allg. Unterricht 3", label: "Unterricht", number: "104", kind: "unterricht", poly: rect(14.52, 0, 22.43, 5.24) },
    { key: "vorbereitung-physik", name: "Vorbereitung Physik", label: "Vorb. Physik", number: "118", kind: "lager", poly: rect(29.06, 0, 32.78, 5.24) },
    { key: "physik", name: "Fachraum Physik", label: "Physik", number: "117", kind: "fachraum", poly: rect(32.78, 0, 42.08, 5.24) },
  ],
  // Türen 12/2026 Raum für Raum nachgemessen (Lage relativ zu den Raumwänden des Fotos, Anschlag und
  // Aufschlagrichtung wie gezeichnet)
  doors: [
    { hinge: [3.45, 7.79], close: [2.78, 7.79], into: [0, 1] }, // 107
    { hinge: [7.36, 7.79], close: [6.7, 7.79], into: [0, 1] }, // 108 WC-H
    { hinge: [9.64, 7.79], close: [9.04, 7.79], into: [0, 1] }, // 109
    { hinge: [13.94, 7.79], close: [13.28, 7.79], into: [0, 1] }, // 110 WC-D
    { hinge: [17.96, 7.79], close: [17.12, 7.79], into: [0, 1] }, // 111
    { hinge: [18.98, 7.79], close: [19.82, 7.79], into: [0, 1] }, // 112
    { hinge: [18.44, 9.07], close: [18.44, 9.85], into: [-1, 0] }, // Verbindungstür 112 → 111
    { hinge: [31.16, 7.79], close: [30.4, 7.79], into: [0, 1] }, // 114
    { hinge: [34.4, 7.79], close: [33.76, 7.79], into: [0, 1] }, // 115
    { hinge: [35.97, 6.06], close: [35.97, 6.96], into: [-1, 0] }, // 116 Lehrerzimmer (schlägt in den Flur)
    { hinge: [3.4, 5.24], close: [2.62, 5.24], into: [0, 1] }, // 106
    { hinge: [9.96, 5.24], close: [9.2, 5.24], into: [0, 1] }, // 105
    { hinge: [15.76, 5.24], close: [16.6, 5.24], into: [0, 1] }, // 104
    { hinge: [30.46, 5.24], close: [31.22, 5.24], into: [0, 1] }, // 118
    { hinge: [34.58, 5.24], close: [33.82, 5.24], into: [0, 1] }, // 117
    { hinge: [32.78, 4.85], close: [32.78, 4.19], into: [1, 0] }, // 118 → 117
    { hinge: [22.43, 6.04], close: [22.43, 7.0], into: [1, 0] }, // Flur → Foyer
    { hinge: [29.06, 6.91], close: [29.06, 5.95], into: [-1, 0] }, // Foyer → Flur Ost
    { hinge: [1.65, 6.42], close: [1.65, 7.51], into: [-1, 0] }, // Ausgang zur Außentreppe West
  ],
  stairs: [
    { rect: [23.18, 8.37, 28.85, 10.13], up: "y" },
    // Außentreppe West: zwei Läufe zum OG, Stufen nach Süden ins Freie
    { rect: [-0.3, 7.79, 0.62, 9.62], up: "y" },
    { rect: [0.75, 7.79, 1.65, 9.62], up: "y" },
    { rect: [-0.3, 4.78, 1.65, 5.35], up: "y" },
  ],
  safety: [
    { icon: "feuerloescher", at: [2.48, 7.28] },
    { icon: "feuerloescher", at: [8.57, 5.75] },
    { icon: "brandmelder", at: [11.27, 7.28] },
    { icon: "feuerloescher", at: [17.38, 5.75] },
    { icon: "brandmelder", at: [22.93, 4.97] },
    { icon: "brandmelder", at: [28.52, 4.97] },
    { icon: "feuerloescher", at: [29.9, 5.75] },
    { icon: "brandmelder", at: [35.02, 4.5] },
  ],
}
