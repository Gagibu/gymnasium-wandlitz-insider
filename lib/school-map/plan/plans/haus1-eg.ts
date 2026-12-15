// Haus 1, Erdgeschoss (Ebene 2) – nach Fluchtplan 2012 (01_Haus1/Haus1_EG-Ebene2_Fluchtplan_2012_Plan2v2.jpg).
// Local metres in CAMPUS_FRAME. Die Eingangshalle unterhalb von Haus 1 gehört zum Grundriss von Haus 2 (Foyer).
// Raumnummern 104–118 aus der isometrischen Übersicht (00_Uebersicht/Uebersicht_Raumnummern_isometrisch.jpg):
// Reihenfolge und Raumgrößen beider Zeilen stimmen mit dem Grundriss überein.
// 12/2026 ganz neu vermessen (Ausschnitt …_Plan2v2_Ausschnitt.jpg, Gegenprobe …_Plan1v2.jpg): Wandmitten der vier Ecken
// px (92, 91) (1586, 102) (92,5, 449) (1589, 459) → (0 | 10,33) (42,08 | 10,33) (0 | 0) (42,08 | 0), dazu die Wände des
// Vorbaus px 610 → 14,23 und px 872,5 → 22,43. Die Westwand liegt bei x 0 (vorher 1,65: damals war die Außentreppe in den
// Umriss eingerechnet). Das zeigen die Vektorgrafik des Nutzers (Dachkante im Satellitenbild x 0 … 42,08), das
// Infrarot-Luftbild (die Treppe liegt außerhalb des Dachs) und der Maßstab der Fluchtpläne (Westteil sonst 13 % gestaucht).

import { rect } from "../engine"
import { CAMPUS_FRAME } from "../frames"
import type { FloorPlan } from "../types"

export const haus1Eg: FloorPlan = {
  id: "h1-eg",
  replaces: ["haus1"],
  buildingName: "Haus 1",
  floor: 2,
  frame: CAMPUS_FRAME,
  outline: [[[0, 0], [42.08, 0], [42.08, 10.33], [22.43, 10.33], [22.43, 12.74], [14.23, 12.74], [14.23, 10.33], [0, 10.33]]],
  // the foyer (Eingangshalle) is attached here; the west wall, the east wall of the physics room and the east side of
  // the projecting part have no windows
  noWindows: [
    [[22.24, 0], [29.89, 0]],
    [[0, 0], [0, 10.33]],
    [[42.08, 0], [42.08, 5.24]],
    [[22.43, 10.33], [22.43, 12.74]],
  ],
  rooms: [
    // Außentreppe vor der Westwand (12/2026 neu vermessen, in EG und OG gleich): Podest am Ausgang, nach Süden zwei Stufen
    // ins Freie, nach Norden zwei Läufe mit Wendepodest zum OG. Maße nach dem Plan 2012 (2,13 m breit); der OG-Plan 2011
    // zeigt 2,18 m und die Trennwand der Läufe an derselben Stelle, nur der Plan 2026 zeichnet die Treppe 1,87 m schmal
    {
      key: "treppe-west",
      name: "Außentreppe West",
      label: "Treppe W",
      kind: "treppe",
      outside: true,
      emergency: true,
      windows: false,
      description: "Außentreppe vor der Westwand von Haus 1: vom Notausgang am Westende des Flurs im Erdgeschoss führen ein paar Stufen nach Süden ins Freie, zwei Läufe nach Norden hinauf zum Obergeschoss.",
      poly: rect(-2.13, 5.33, 0, 10.51),
    },
    { key: "lehrmittel-1", name: "Lehrmittel", number: "107", kind: "lager", poly: rect(0, 7.79, 2.19, 10.33) },
    { key: "wc-h", name: "WC Herren", label: "WC-H", number: "108", kind: "wc", windows: 3, poly: rect(2.19, 7.79, 7.14, 10.33) },
    { key: "lehrmittel-2", name: "Lehrmittel 2", label: "Lehrmittel", number: "109", kind: "lager", poly: rect(7.14, 7.79, 8.99, 10.33) },
    { key: "wc-d", name: "WC Damen", label: "WC-D", number: "110", kind: "wc", windows: 3, poly: rect(8.99, 7.79, 14.23, 10.33) },
    { key: "stellv-schulleiter", name: "Stellv. Schulleiter", label: "Stellv. SL", number: "111", kind: "buero", poly: rect(14.23, 7.79, 18.44, 12.74) },
    { key: "oberstufenkoordinator", name: "Oberstufenkoordinator", label: "Oberst.-Koord.", number: "112", kind: "buero", poly: rect(18.44, 7.79, 22.43, 12.74) },
    // mit der Nische vor der verglasten Wand zum Flur West (die Tür sitzt 0,58 m westlich der Foyerwand)
    {
      key: "foyer",
      name: "Foyer Haus 1",
      label: "Foyer",
      kind: "foyer",
      windows: 3,
      poly: [[22.43, 0], [28.91, 0], [28.91, 10.33], [22.43, 10.33], [22.43, 7.79], [21.85, 7.79], [21.85, 5.24], [22.43, 5.24]],
    },
    { key: "beratung-1", name: "Beratungsraum 1", label: "Beratung", number: "114", kind: "buero", poly: rect(28.91, 7.79, 32.16, 10.33) },
    { key: "beratung-2", name: "Beratungsraum 2", label: "Beratung", number: "115", kind: "buero", windows: 2, poly: rect(32.16, 7.79, 35.97, 10.33) },
    { key: "lehrerzimmer", name: "Lehrerzimmer", number: "116", kind: "buero", windows: 2, poly: rect(35.97, 5.24, 42.08, 10.33) },
    { key: "flur-west", name: "Flur West", label: "Flur", kind: "flur", poly: [[0, 5.24], [6.43, 5.24], [6.43, 5.73], [7.36, 5.73], [7.36, 5.24], [21.85, 5.24], [21.85, 7.79], [0, 7.79]] },
    { key: "flur-ost", name: "Flur Ost", label: "Flur", kind: "flur", poly: rect(28.91, 5.24, 35.97, 7.79) },
    // am Nordende der Wand zwischen 106 und 105 steht der massive Schacht (siehe voids)
    { key: "unterricht-1", name: "Allg. Unterricht 1", label: "Unterricht", number: "106", kind: "unterricht", poly: [[0, 0], [7.11, 0], [7.11, 2.7], [6.43, 2.7], [6.43, 5.24], [0, 5.24]] },
    { key: "unterricht-2", name: "Allg. Unterricht 2", label: "Unterricht", number: "105", kind: "unterricht", poly: [[7.11, 0], [14.23, 0], [14.23, 5.24], [7.36, 5.24], [7.36, 3.14], [7.11, 3.14]] },
    { key: "unterricht-3", name: "Allg. Unterricht 3", label: "Unterricht", number: "104", kind: "unterricht", windows: 3, poly: rect(14.23, 0, 22.43, 5.24) },
    { key: "vorbereitung-physik", name: "Vorbereitung Physik", label: "Vorb. Physik", number: "118", kind: "lager", poly: rect(28.91, 0, 32.4, 5.24) },
    { key: "physik", name: "Fachraum Physik", label: "Physik", number: "117", kind: "fachraum", windows: 4, poly: rect(32.4, 0, 42.08, 5.24) },
  ],
  // massiver Schacht (auf dem Plan schwarz, vermutlich Schornstein), ragt 0,5 m in den Flur; er steht an derselben Stelle
  // auch im UG (Schacht neben der Werkstatt) und im OG (Plan 2026)
  voids: [{ poly: [[6.43, 2.7], [7.11, 2.7], [7.11, 3.14], [7.36, 3.14], [7.36, 5.73], [6.43, 5.73]] }],
  // Türen 12/2026 auf beiden Fotos stark vergrößert nachgemessen. Anschlag: Das Türblatt ist die gerade Linie, der Bogen
  // endet an der Schließkante – bei 104 und 118 sitzt das Band an der Ostseite
  doors: [
    { hinge: [1.97, 7.79], close: [1.31, 7.79], into: [0, 1] }, // 107
    { hinge: [6.54, 7.79], close: [5.87, 7.79], into: [0, 1] }, // 108 WC-H
    { hinge: [8.78, 7.79], close: [8.12, 7.79], into: [0, 1] }, // 109
    { hinge: [13.94, 7.79], close: [13.28, 7.79], into: [0, 1] }, // 110 WC-D
    { hinge: [17.96, 7.79], close: [17.12, 7.79], into: [0, 1] }, // 111
    { hinge: [18.84, 7.79], close: [19.58, 7.79], into: [0, 1] }, // 112
    { hinge: [18.44, 8.98], close: [18.44, 9.69], into: [-1, 0] }, // Verbindungstür 112 → 111
    { hinge: [30.99, 7.79], close: [30.22, 7.79], into: [0, 1] }, // 114
    { hinge: [34.4, 7.79], close: [33.76, 7.79], into: [0, 1] }, // 115
    { hinge: [35.97, 6.06], close: [35.97, 6.96], into: [-1, 0] }, // 116 Lehrerzimmer (schlägt in den Flur)
    { hinge: [2.05, 5.24], close: [1.28, 5.24], into: [0, 1] }, // 106
    { hinge: [9.2, 5.24], close: [8.47, 5.24], into: [0, 1] }, // 105
    { hinge: [16.52, 5.24], close: [15.73, 5.24], into: [0, 1] }, // 104
    { hinge: [30.95, 5.24], close: [30.21, 5.24], into: [0, 1] }, // 118
    { hinge: [34.35, 5.24], close: [33.58, 5.24], into: [0, 1] }, // 117
    { hinge: [32.4, 4.77], close: [32.4, 3.98], into: [1, 0] }, // 118 → 117
    { hinge: [21.85, 6.04], close: [21.85, 6.91], into: [1, 0] }, // Flur → Foyer (in der verglasten Wand)
    { hinge: [28.91, 6.96], close: [28.91, 6.06], into: [-1, 0] }, // Foyer → Flur Ost
    // Ausgang zur Außentreppe West: Glaselement y 5,75 … 7,6, die Tür in der Mitte (Anschlag auf dem Plan nicht gezeichnet,
    // wie im OG Band an der Nordseite angenommen)
    { hinge: [0, 7.11], close: [0, 6.24], into: [-1, 0] },
  ],
  stairs: [
    // Treppe im Foyer: Antritt im Westen mit drei Stufen nach Norden, der lange Lauf an der Nordwand nach Osten hinauf,
    // drei Stufen nach Süden – Austritt im OG an der Ostseite (Schnittlinie auf dem Plan im Westen)
    { rect: [22.43, 8.52, 23.96, 9.02], up: "y" },
    { rect: [24.1, 9.16, 27.39, 10.33], up: "+x" },
    { rect: [27.6, 8.55, 28.91, 9.07], up: "y" },
    // Außentreppe West: erster Lauf außen hinauf zum Wendepodest, zweiter Lauf an der Hauswand zum OG (Schnittlinie auf
    // dem Plan im äußeren Lauf); vor dem Podest zwei Stufen nach Süden ins Freie
    { rect: [-2.13, 7.64, -1.28, 9.63], up: "+y" },
    { rect: [-1.09, 7.64, -0.15, 9.63], up: "-y" },
    { rect: [-2.13, 5.33, -0.15, 5.77], up: "y" },
  ],
  walls: [
    // zwei kurze Mauerstücke an der Flur-Nordwand (im Raum 112) und der Flur-Südwand
    [[19.98, 7.79], [19.98, 8.12]],
    [[20.03, 5.24], [20.03, 5.74]],
    // Mauervorlagen im Vorbau in der Flucht der Nordwand
    [[14.23, 10.33], [14.82, 10.33]],
    [[21.77, 10.33], [22.43, 10.33]],
    // massiver Pfeiler in der Südwestecke des Lehrerzimmers (steht im UG an derselben Stelle im Speiseraum)
    [[35.97, 5.83], [36.58, 5.83], [36.58, 5.24]],
  ],
  safety: [
    { icon: "feuerloescher", at: [0.72, 7.2] },
    { icon: "feuerloescher", at: [7.8, 5.77] },
    { icon: "brandmelder", at: [10.55, 7.2] },
    { icon: "feuerloescher", at: [17.38, 5.75] },
    { icon: "brandmelder", at: [22.93, 4.97] },
    { icon: "brandmelder", at: [28.52, 4.97] },
    { icon: "feuerloescher", at: [29.46, 5.78] },
    // Das Zeichen im Physikraum (Helm mit Flammen) ist kein Brandmelder, sondern laut Legende des OG-Plans 2011 eine
    // Löschdecke. Die Karte kennt dafür kein Zeichen; in den Fachräumen darüber zeigt der Plan von 2026 an den Stellen der
    // Löschdecken Feuerlöscher – deshalb hier ebenso (offene Frage an den Nutzer)
    { icon: "feuerloescher", at: [34.85, 4.45] },
  ],
}
