// Haus 2, Untergeschoss (Ebene 1) – nach 02_Haus2/Haus2_UG-Ebene1_Fluchtplan_2011_Foto2.webp (Ostende des Flügels).
// Foto unten = Ostende (lokal +x), Foto rechts = Nordseite (+y). Umrechnung der Foto-Pixel (Original):
// x = 61,39 − (870 − py)·0,05314 (Anker: Bibliothek-Oberkante py 508 ≙ 42,13 wie der Umriss "Bibliothek" in data.ts),
// y = −25,12 + (px − 650)·0,0514. Die Südhälfte des Flügels ist laut Plan "nicht unterkellert". Der Keller beginnt im
// Westen an der dicken Querwand vor der Mediathek (x 36,95); die Wände darüber hinaus gehören zum nicht unterkellerten
// Teil – der Verbinder-Plan zeigt die Nordhälfte zwischen x 27,4 und 35,4 ausdrücklich als „nicht unterkellert“, und
// die Vektorgrafik führt den Bereich als "zaub" (ausgegraut). Mediathek 038 und Bibliothek 039 laut Etagentafel.
// Local metres in CAMPUS_FRAME.

import { rect } from "../engine"
import { CAMPUS_FRAME } from "../frames"
import type { FloorPlan } from "../types"

export const haus2Ug: FloorPlan = {
  id: "h2-ug",
  replaces: ["Bibliothek"],
  buildingName: "Haus 2",
  floor: 1,
  frame: CAMPUS_FRAME,
  outline: [[[36.95, -20.16], [52.36, -20.16], [52.36, -25.12], [61.39, -25.12], [61.39, -15.2], [36.95, -15.2]]],
  noWindows: [
    // Wände zum nicht unterkellerten Teil
    [[36.95, -20.16], [36.95, -15.2]],
    [[36.95, -20.16], [52.36, -20.16]],
    [[52.36, -25.12], [52.36, -20.16]],
  ],
  rooms: [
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
    { hinge: [53.45, -17.1], close: [54.85, -17.1], into: [0, 1] }, // Flur → Windfang
    { hinge: [53.6, -15.2], close: [54.85, -15.2], into: [0, 1] }, // Ausgang (nach außen)
  ],
  // Windfang ↔ Treppenhaus: der grüne Fluchtweg geht ohne Wand vom Windfang in den Gang vor dem ersten Lauf über, also
  // offen angenommen (Navigation 12/2026; ohne den Durchgang war die Treppe im UG von nirgends erreichbar – bitte vor
  // Ort prüfen)
  openings: [[[55.25, -16.3], [55.25, -15.28]]],
  // L-Treppe am Ostende hinauf ins EG (dieselbe Treppe wie "Treppenhaus Ost" in haus2-eg.ts). 12/2026 nachgemessen:
  // die Stufen an der Nordwand beginnen erst bei py 800 (x 57,65), davor liegt ein ebener Gang (vorher ab x 55,5 als
  // Treppe gezeichnet); Eckpodest im Nordosten, der Ostlauf steigt nach Süden. Ende des Nordlaufs und der Ostlauf wie im
  // Plan von 2026 (EG), damit beide Ebenen dieselbe Treppe zeigen (UG-Foto: Ostlauf 0,35 m weiter westlich, im Rahmen
  // der Messgenauigkeit).
  stairs: [
    { rect: [57.65, -16.3, 59.96, -15.4], up: "x" },
    { rect: [60.2, -19.04, 61.1, -16.6], up: "-y" },
  ],
  safety: [
    { icon: "feuerloescher", at: [51.9, -18.2] },
    { icon: "feuerloescher", at: [51.9, -17.2] },
    // auf dem Foto außen an der Nordwand vor der Bibliothek, nach innen gesetzt
    { icon: "brandmelder", at: [51.9, -15.75] },
  ],
}
