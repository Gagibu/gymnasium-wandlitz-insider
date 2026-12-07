// Haus 2, Untergeschoss (Ebene 1) – nach 02_Haus2/Haus2_UG-Ebene1_Fluchtplan_2011_Foto2.webp (Ostende des Flügels).
// Foto unten = Ostende (lokal +x), Foto rechts = Nordseite (+y). Umrechnung der Foto-Pixel (Original):
// x = 61,39 − (870 − py)·0,05314 (Anker: Bibliothek-Oberkante py 508 ≙ 42,13 wie der Umriss "Bibliothek" in data.ts),
// y = −25,12 + (px − 650)·0,0514. Die Südhälfte des Flügels ist laut Plan "nicht unterkellert"; das Westende des
// Kellerraums ist auf dem Foto abgeschnitten und bis zum Verbinder (x = 27,94, wie Umriss "zaub") verlängert.
// Mediathek 038 und Bibliothek 039 laut Etagentafel. Local metres in CAMPUS_FRAME.

import { rect } from "../engine"
import { CAMPUS_FRAME } from "../frames"
import type { FloorPlan } from "../types"

export const haus2Ug: FloorPlan = {
  id: "h2-ug",
  replaces: ["Bibliothek", "zaub"],
  buildingName: "Haus 2",
  floor: 1,
  frame: CAMPUS_FRAME,
  outline: [[[27.94, -20.16], [52.36, -20.16], [52.36, -25.12], [61.39, -25.12], [61.39, -15.2], [27.94, -15.2]]],
  noWindows: [
    // Anschluss an den Verbinder und Wände zum nicht unterkellerten Teil
    [[27.94, -20.16], [27.94, -15.2]],
    [[27.94, -20.16], [52.36, -20.16]],
    [[52.36, -25.12], [52.36, -20.16]],
  ],
  rooms: [
    {
      key: "kellerraum",
      name: "Kellerraum",
      kind: "lager",
      description: "Raum im Untergeschoss von Haus 2; auf dem Fluchtplan nur teilweise dargestellt.",
      poly: rect(27.94, -20.16, 36.95, -15.2),
    },
    { key: "mediathek", name: "Mediathek", number: "038", kind: "sonstiges", poly: rect(36.95, -20.16, 42.15, -15.2) },
    { key: "bibliothek", name: "Bibliothek", number: "039", kind: "sonstiges", poly: rect(42.15, -18.85, 52.68, -15.2) },
    { key: "flur", name: "Flur", kind: "flur", poly: [[42.15, -20.16], [55.25, -20.16], [55.25, -17.1], [52.68, -17.1], [52.68, -18.85], [42.15, -18.85]] },
    { key: "windfang", name: "Windfang (Ausgang)", label: "WF", kind: "foyer", poly: rect(52.68, -17.1, 55.25, -15.2) },
    { key: "wc-1", name: "WC", kind: "wc", poly: rect(55.25, -20.16, 59.21, -18.23) },
    { key: "wc-2", name: "WC 2", label: "WC", kind: "wc", poly: rect(55.25, -18.23, 59.21, -16.38) },
    { key: "treppe", name: "Treppenhaus", label: "Treppe", kind: "treppe", poly: [[55.25, -16.38], [59.21, -16.38], [59.21, -20.16], [61.39, -20.16], [61.39, -15.2], [55.25, -15.2]] },
    { key: "schuelerraum", name: "Schülerraum", kind: "sonstiges", poly: rect(52.36, -25.12, 61.39, -20.16) },
  ],
  doors: [
    { hinge: [42.15, -19.95], close: [42.15, -19.0], into: [-1, 0] }, // Mediathek
    { hinge: [44.5, -18.85], close: [45.8, -18.85], into: [0, 1] }, // Bibliothek
    { hinge: [53.21, -20.16], close: [54.43, -20.16], into: [0, -1] }, // Schülerraum
    { hinge: [55.25, -19.95], close: [55.25, -19.25], into: [1, 0] }, // WC
    { hinge: [55.25, -18.2], close: [55.25, -17.5], into: [1, 0] }, // WC 2
    { hinge: [53.3, -17.1], close: [54.5, -17.1], into: [0, 1] }, // Flur → Windfang
    { hinge: [53.6, -15.2], close: [54.85, -15.2], into: [0, 1] }, // Ausgang (nach außen)
  ],
  // zweiläufige Treppe am Ostende (Lage aus dem Foto, grob)
  stairs: [
    { rect: [55.5, -16.3, 61.1, -15.4], up: "x" },
    { rect: [59.4, -19.1, 61.1, -16.4], up: "y" },
  ],
  safety: [
    { icon: "feuerloescher", at: [51.9, -18.2] },
    { icon: "feuerloescher", at: [51.9, -17.2] },
    // auf dem Foto außen an der Nordwand vor der Bibliothek, nach innen gesetzt
    { icon: "brandmelder", at: [51.9, -15.75] },
  ],
}
