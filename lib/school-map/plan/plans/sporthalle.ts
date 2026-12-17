// Neubau-Sporthalle (Ebene 1, im eigenen Plan "EG") – nach
// 07_Sporthalle_Neubau/Sporthalle-Neubau_EG_Fluchtplan_2022_Ausschnitt.jpg (Außentüren der Halle nach dem Gesamtfoto).
// Foto rechts = +x (Eingangsseite → Hallenrückwand), Foto oben = +y. Umrechnung der Ausschnitt-Pixel:
// x = (px − 155)·0,01938, y = (1866 − py)·0,01908 (Außenmaße 26,65 × 35,4 m aus dem Karten-Umriss).
// Der Plan hat keine Raumbezeichnungen; die Namen sind aus den Symbolen abgeleitet (Duschen, WC, Erste Hilfe,
// Geräte). Der Karten-Umriss enthält vor der Glasfassade ein Vordach (y 13,12 … 18,09), gezeichnet als Linie.
// Local metres in SPORTHALLE_FRAME.

import { rect } from "../engine"
import { SPORTHALLE_FRAME } from "../frames"
import type { FloorPlan } from "../types"

export const sporthalleEg: FloorPlan = {
  id: "sh",
  replaces: ["building1"],
  buildingName: "Sporthalle",
  buildingOf: "der Sporthalle",
  floor: 1,
  levelName: "Erdgeschoss",
  frame: SPORTHALLE_FRAME,
  outline: [[[0, 0], [26.65, 0], [26.65, 35.4], [0, 35.4], [0, 22.71], [-2.83, 22.71], [-2.83, 18.09], [0, 18.09]]],
  rooms: [
    // Halle
    { key: "halle", name: "Sporthalle", label: "Sporthalle", kind: "halle", poly: rect(8.76, 0, 26.65, 35.4) },
    // Eingang
    { key: "windfang", name: "Windfang (Eingang)", label: "Windfang", kind: "foyer", poly: rect(-2.83, 18.09, 0, 22.71) },
    { key: "foyer", name: "Foyer und Flur", label: "Foyer", kind: "foyer", poly: [[0, 12.9], [8.76, 12.9], [8.76, 15.0], [4.75, 15.0], [4.75, 20.43], [8.76, 20.43], [8.76, 22.44], [0, 22.44]] },
    // Umkleidetrakt oben (Foto oben)
    { key: "nebenraum-1", name: "Nebenraum (Zugang von außen)", label: "Nebenraum", kind: "lager", poly: rect(0, 32.93, 3.68, 35.4) },
    { key: "nebenraum-2", name: "Nebenraum 2", kind: "lager", poly: rect(3.68, 34.16, 5.0, 35.4) },
    { key: "nebenraum-3", name: "Nebenraum 3", kind: "lager", poly: rect(3.68, 32.93, 5.0, 34.16) },
    { key: "duschen-1", name: "Duschen und WC (Umkleiden 1/2)", label: "Duschen", kind: "wc", poly: rect(0, 28.83, 5.0, 32.93) },
    { key: "umkleide-1", name: "Umkleide 1", label: "Umkleide", kind: "sonstiges", windows: 1, poly: rect(0, 22.44, 2.62, 28.83) },
    { key: "umkleide-2", name: "Umkleide 2", label: "Umkleide", kind: "sonstiges", windows: 1, poly: rect(2.62, 22.44, 5.0, 28.83) },
    { key: "geraeteraum-1", name: "Geräteraum 1", label: "Geräteraum", kind: "lager", poly: rect(5.0, 27.02, 8.76, 35.4) },
    { key: "wc-1", name: "WC", kind: "wc", poly: rect(5.0, 22.44, 6.8, 27.02) },
    { key: "wc-2", name: "WC 2", label: "WC", kind: "wc", poly: rect(6.8, 22.44, 8.76, 27.02) },
    // Mittelblock am Foyer – 12/2026 nach dem Ausschnitt (py 1081 / 875) und Foto 3 nachgemessen: Südwand bei y 15,0
    // (vorher 14,62), Wand WC 3 / WC barrierefrei bei y 18,87 (vorher 18,53)
    { key: "wc-3", name: "WC 3", label: "WC", kind: "wc", poly: rect(4.75, 18.87, 6.88, 20.43) },
    { key: "wc-barrierefrei", name: "WC (barrierefrei)", label: "WC", kind: "wc", poly: rect(4.75, 16.71, 6.88, 18.87) },
    { key: "nebenraum-4", name: "Nebenraum 4", kind: "lager", poly: rect(4.75, 15.0, 6.88, 16.71) },
    { key: "sanitaetsraum", name: "Sanitätsraum (Erste Hilfe, Notruftelefon)", label: "Sanität", kind: "sonstiges", poly: rect(6.88, 15.0, 8.76, 20.43) },
    // Umkleidetrakt unten (Foto unten)
    { key: "umkleide-3", name: "Umkleide 3", label: "Umkleide", kind: "sonstiges", windows: 1, poly: rect(0, 6.41, 2.62, 12.9) },
    { key: "umkleide-4", name: "Umkleide 4", label: "Umkleide", kind: "sonstiges", windows: 1, poly: rect(2.62, 6.41, 5.0, 12.9) },
    { key: "duschen-2", name: "Duschen und WC (Umkleiden 3/4)", label: "Duschen", kind: "wc", poly: rect(0, 2.5, 5.0, 6.41) },
    { key: "nebenraum-5", name: "Nebenraum 5 (Zugang von außen)", label: "Nebenraum", kind: "lager", poly: rect(0, 0, 5.0, 2.5) },
    { key: "wc-4", name: "WC 4", label: "WC", kind: "wc", poly: rect(5.0, 8.32, 6.8, 12.9) },
    { key: "wc-5", name: "WC 5", label: "WC", kind: "wc", poly: rect(6.8, 8.32, 8.76, 12.9) },
    { key: "geraeteraum-2", name: "Geräteraum 2", label: "Geräteraum", kind: "lager", poly: rect(5.0, 0, 8.76, 8.32) },
  ],
  doors: [
    // Halle: Türen zu den Fluren und zweiflügelige Notausgänge (nach außen)
    { hinge: [8.76, 20.5], close: [8.76, 21.4], into: [-1, 0] },
    { hinge: [8.76, 14.52], close: [8.76, 13.7], into: [-1, 0] },
    { hinge: [26.65, 31.8], close: [26.65, 32.6], into: [1, 0] },
    { hinge: [26.65, 33.4], close: [26.65, 32.6], into: [1, 0] },
    { hinge: [26.65, 1.4], close: [26.65, 2.1], into: [1, 0] },
    { hinge: [26.65, 2.8], close: [26.65, 2.1], into: [1, 0] },
    // oberer Trakt
    { hinge: [0, 34.65], close: [0, 33.69], into: [-1, 0] }, // Nebenraum, Außentür
    // 12/2026 nachgemessen: Nebenraum 2/3 sind schmaler (Wand bei x 3,68), ihre Türen schlagen in den Nebenraum auf;
    // die Duschtüren haben die Bänder am Mittelsteg zwischen den Umkleiden.
    { hinge: [3.68, 35.09], close: [3.68, 34.27], into: [-1, 0] }, // Nebenraum 2
    { hinge: [3.68, 33.12], close: [3.68, 33.95], into: [-1, 0] }, // Nebenraum 3
    { hinge: [2.5, 28.83], close: [1.7, 28.83], into: [0, -1] }, // Duschen ↔ Umkleide 1
    { hinge: [2.74, 28.83], close: [3.54, 28.83], into: [0, -1] }, // Duschen ↔ Umkleide 2
    { hinge: [0.48, 22.44], close: [1.36, 22.44], into: [0, 1] }, // Umkleide 1
    { hinge: [4.85, 22.44], close: [3.97, 22.44], into: [0, 1] }, // Umkleide 2
    { hinge: [5.23, 22.44], close: [5.91, 22.44], into: [0, 1] }, // WC
    { hinge: [7.17, 22.44], close: [7.85, 22.44], into: [0, 1] }, // WC 2
    // Mittelblock
    { hinge: [6.22, 20.43], close: [5.42, 20.43], into: [0, 1] }, // WC 3 (schlägt in den Flur)
    { hinge: [7.17, 20.43], close: [7.98, 20.43], into: [0, -1] }, // Sanitätsraum
    { hinge: [4.75, 17.92], close: [4.75, 17.14], into: [-1, 0] }, // WC barrierefrei
    { hinge: [5.39, 15.0], close: [6.1, 15.0], into: [0, 1] }, // Nebenraum 4 (Wand 12/2026 nach y 15,0)
    // unterer Trakt
    { hinge: [0.39, 12.9], close: [1.36, 12.9], into: [0, -1] }, // Umkleide 3
    { hinge: [4.85, 12.9], close: [3.97, 12.9], into: [0, -1] }, // Umkleide 4
    { hinge: [5.33, 12.9], close: [5.91, 12.9], into: [0, -1] }, // WC 4
    { hinge: [7.95, 12.9], close: [7.27, 12.9], into: [0, -1] }, // WC 5
    { hinge: [2.5, 6.41], close: [1.7, 6.41], into: [0, 1] }, // Duschen ↔ Umkleide 3
    { hinge: [2.74, 6.41], close: [3.54, 6.41], into: [0, 1] }, // Duschen ↔ Umkleide 4
    { hinge: [2.85, 0], close: [1.85, 0], into: [0, -1] }, // Nebenraum 5, Außentür
  ],
  openings: [
    // Eingang: Glastüren des Windfangs (vermutlich Schiebetüren, auf dem Plan ohne Türblatt)
    [[-2.4, 18.09], [-0.6, 18.09]],
    [[0, 20.6], [0, 22.2]],
    // Tore der Geräteräume zur Halle
    [[8.76, 33.69], [8.76, 31.22]],
    [[8.76, 30.74], [8.76, 28.35]],
    [[8.76, 6.89], [8.76, 4.69]],
    [[8.76, 4.03], [8.76, 1.64]],
  ],
  // ausziehbare Tribünen an der Hallenrückwand
  stairs: [
    { rect: [23.62, 22.42, 26.16, 25.68], up: "x" },
    { rect: [23.62, 17.69, 26.16, 21.77], up: "x" },
    { rect: [23.62, 13.95, 26.16, 17.21], up: "x" },
    { rect: [23.62, 9.39, 26.16, 13.3], up: "x" },
  ],
  lines: [
    // Vordach vor der Glasfassade
    [[0, 13.12], [-2.83, 13.12], [-2.83, 18.09]],
  ],
  safety: [
    // am Eingang (auf dem Foto neben dem Windfang)
    { icon: "brandmelder", at: [-2.1, 22.05] },
    { icon: "feuerloescher", at: [-1.1, 22.05] },
    { icon: "feuerloescher", at: [8.04, 27.69] },
    { icon: "feuerloescher", at: [7.66, 21.06] },
    { icon: "brandmelder", at: [9.59, 20.11] },
    { icon: "feuerloescher", at: [7.66, 13.85] },
    { icon: "brandmelder", at: [9.67, 15.24] },
    { icon: "feuerloescher", at: [8.08, 7.56] },
    { icon: "feuerloescher", at: [0.97, 1.74] },
    { icon: "brandmelder", at: [25.72, 31.0] },
    { icon: "brandmelder", at: [25.83, 3.55] },
  ],
}
