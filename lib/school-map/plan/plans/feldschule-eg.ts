// Feldschule (Haus 4), Erdgeschoss (Ebene 2) – Wandlagen und Raumnummern aus der Vektorgrafik des Nutzers,
// Türen, Windfang und Schutzeinrichtungen nach 04_Haus4_Feldschule/Haus4_EG-Ebene2_Fluchtplan.jpg.
// Local metres in FELDSCHULE_FRAME.

import { rect } from "../engine"
import { FELDSCHULE_FRAME } from "../frames"
import type { FloorPlan } from "../types"

export const feldschuleEg: FloorPlan = {
  id: "fs-eg",
  replaces: ["building2"],
  buildingName: "Feldschule",
  floor: 2,
  frame: FELDSCHULE_FRAME,
  outline: [[[0, 0], [26.33, 0], [26.33, -14.53], [0, -14.53]]],
  rooms: [
    { key: "050", name: "Unterrichtsraum 050", label: "Unterricht", number: "050", kind: "unterricht", poly: rect(0, -5.92, 6.83, 0), description: "Unterrichtsraum / Klassenraum 050, mit einer teilbaren Wand mit Raum 051 kombinierbar." },
    { key: "051", name: "Unterrichtsraum 051", label: "Unterricht", number: "051", kind: "unterricht", poly: rect(6.83, -5.92, 13.2, 0), description: "Unterrichtsraum / Klassenraum 051, mit einer teilbaren Wand mit Raum 050 kombinierbar." },
    { key: "065", name: "WC Jungen", label: "WC-Ju", number: "065", kind: "wc", poly: rect(13.2, -5.17, 15.15, 0) },
    { key: "063", name: "WC Mädchen", label: "WC-Mä", number: "063", kind: "wc", poly: rect(15.15, -5.17, 17.5, 0) },
    { key: "062", name: "WC Lehrer (barrierefrei)", label: "WC-Le", number: "062", kind: "wc", poly: rect(17.5, -5.17, 18.74, -3.28) },
    { key: "061", name: "Hausmeister / Haustechnik", label: "HA-Technik", number: "061", kind: "technik", windows: 1, poly: [[17.5, -3.28], [18.74, -3.28], [18.74, -5.17], [19.91, -5.17], [19.91, 0], [17.5, 0]] },
    { key: "052", name: "Unterrichtsraum 052", label: "Unterricht", number: "052", kind: "unterricht", poly: rect(19.91, -5.92, 26.33, 0) },
    { key: "056", name: "Vorbereitungsraum", label: "Vorbereitung", number: "056", kind: "lager", poly: rect(0, -8.63, 4.67, -5.92) },
    { key: "058", name: "Lehrerzimmer", number: "058", kind: "buero", poly: rect(22.12, -8.63, 26.33, -5.92) },
    { key: "flur", name: "Flur", kind: "flur", poly: [[4.67, -5.92], [13.2, -5.92], [13.2, -5.17], [19.91, -5.17], [19.91, -5.92], [22.12, -5.92], [22.12, -8.63], [19.91, -8.63], [19.91, -13.2], [17.48, -13.2], [17.48, -8.63], [4.67, -8.63]] },
    { key: "windfang", name: "Windfang (Eingang)", label: "Windfang", kind: "foyer", poly: rect(17.48, -14.53, 19.91, -13.2) },
    { key: "053", name: "Unterrichtsraum 053", label: "Unterricht", number: "053", kind: "unterricht", poly: rect(19.91, -14.53, 26.33, -8.63) },
    { key: "054", name: "Unterrichtsraum 054", label: "Unterricht", number: "054", kind: "unterricht", poly: rect(6.82, -14.53, 13.15, -8.63) },
    { key: "055", name: "Unterrichtsraum 055", label: "Unterricht", number: "055", kind: "unterricht", poly: rect(0, -14.53, 6.82, -8.63) },
    { key: "057", name: "Musikschule Barnim", label: "Musikschule", number: "057", kind: "sonstiges", poly: [[13.15, -14.53], [17.48, -14.53], [17.48, -8.63], [16.17, -8.63], [16.17, -9.96], [13.15, -9.96]] },
    { key: "067", name: "Putzmittelraum", label: "Putzmittel", number: "067", kind: "lager", windows: false, poly: rect(13.15, -9.96, 16.17, -8.63) },
  ],
  // mobile Trennwand zwischen 050 und 051
  partitions: [[[6.83, -0.15], [6.83, -5.86]]],
  doors: [
    // Türen 12/2026 nach …_Fluchtplan_Ausschnitt.jpg nachgemessen (Foto unten = +x, rechts = +y): die Klassenraumtüren
    // schlagen in die Klassenräume auf, 051 liegt am Südende des Raums, die Windfangtür schlägt in Fluchtrichtung auf.
    { hinge: [5.63, -5.92], close: [4.85, -5.92], into: [0, 1] }, // 050
    { hinge: [11.55, -5.92], close: [12.34, -5.92], into: [0, 1] }, // 051
    { hinge: [20.97, -5.92], close: [21.81, -5.92], into: [0, 1] }, // 052
    { hinge: [5.63, -8.63], close: [4.85, -8.63], into: [0, -1] }, // 055
    { hinge: [8.0, -8.63], close: [8.8, -8.63], into: [0, -1] }, // 054
    { hinge: [20.97, -8.63], close: [21.81, -8.63], into: [0, -1] }, // 053
    { hinge: [4.67, -7.0], close: [4.67, -7.8], into: [-1, 0] }, // Vorbereitung
    { hinge: [22.12, -7.88], close: [22.12, -7.02], into: [1, 0] }, // Lehrerzimmer
    { hinge: [17.22, -8.63], close: [16.36, -8.63], into: [0, -1] }, // Musikschule
    { hinge: [13.83, -8.63], close: [14.5, -8.63], into: [0, -1] }, // Putzmittel
    { hinge: [13.43, -5.17], close: [14.15, -5.17], into: [0, 1] }, // WC Jungen
    { hinge: [17.22, -5.17], close: [16.45, -5.17], into: [0, 1] }, // WC Mädchen (Vorraum, Südende)
    { hinge: [18.59, -5.17], close: [17.85, -5.17], into: [0, 1] }, // WC Lehrer
    { hinge: [19.75, -5.17], close: [18.96, -5.17], into: [0, -1] }, // Hausmeister
    { hinge: [17.72, -14.53], close: [18.79, -14.53], into: [0, -1] }, // Eingang (nach außen)
    { hinge: [19.86, -14.53], close: [18.79, -14.53], into: [0, -1] },
    { hinge: [17.85, -13.2], close: [18.7, -13.2], into: [0, -1] }, // Flur -> Windfang
    { hinge: [19.55, -13.2], close: [18.7, -13.2], into: [0, -1] },
  ],
  safety: [
    { icon: "feuerloescher", at: [4.84, -6.4] },
    { icon: "brandmelder", at: [9.23, -8.15] },
    { icon: "feuerloescher", at: [18.1, -11.2] },
    { icon: "brandmelder", at: [19.2, -9.6] },
  ],
}
