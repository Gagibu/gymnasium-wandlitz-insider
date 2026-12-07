// Haus 3 (Ebene 1, im eigenen Plan "Erdgeschoss") – Wandlagen aus der Vektorgrafik des Nutzers,
// Türen und Schutzeinrichtungen nach 03_Haus3/Haus3_EG-Ebene1_Fluchtplan_2014_Plan2v2.jpg.
// Raumnummern und Nutzungen nach der Skizze des Nutzers (PDF „Gymnasium Wandlitz Karte“, 28.07.2026, Seite 8):
// oben 041 Mathe, 043 Pb (Politische Bildung?), 045 Mathe; unten 040, 042, 044, 046 „Raum mit Bühne“ und der
// Raum „Theater-Kostüme“; WC W (oben) und M (unten) am Gang zum Verbinder. Das passt zur Etagentafel (040–046).
// Der Fluchtplan von 2014 zeigt unten sechs Räume – die Skizze zeichnet die beiden Räume vor dem Kostümraum als einen
// Raum 046; die Trennwand ist deshalb weggelassen (offene Frage im Protokoll).
// Local metres in HAUS3_FRAME.

import { rect } from "../engine"
import { HAUS3_FRAME } from "../frames"
import type { FloorPlan } from "../types"

export const haus3Plan: FloorPlan = {
  id: "h3",
  replaces: ["haus3"],
  buildingName: "Haus 3",
  floor: 1,
  levelName: "Erdgeschoss",
  frame: HAUS3_FRAME,
  outline: [[[-4.22, -9.41], [-4.22, 0.84], [-2.83, 0.84], [-2.83, 12.06], [0, 12.06], [0, 0], [34.49, 0], [34.49, -16.77], [16.97, -16.77], [16.97, -9.41]]],
  rooms: [
    { key: "041", name: "Mathematik 041", label: "Mathe", number: "041", kind: "unterricht", poly: rect(28.65, -16.77, 34.49, -9.45) },
    {
      key: "043",
      name: "Politische Bildung 043",
      label: "PB",
      number: "043",
      kind: "unterricht",
      description: "In der Skizze mit „Pb“ beschriftet – vermutlich Politische Bildung.",
      poly: rect(23.14, -16.77, 28.65, -9.45),
    },
    { key: "045", name: "Mathematik 045", label: "Mathe", number: "045", kind: "unterricht", poly: rect(16.97, -16.77, 23.14, -9.45) },
    { key: "040", name: "Kursraum 040", label: "Kursraum", number: "040", kind: "unterricht", poly: rect(28.6, -7.6, 34.49, 0) },
    { key: "042", name: "Kursraum 042", label: "Kursraum", number: "042", kind: "unterricht", poly: rect(23.04, -7.6, 28.6, 0) },
    { key: "044", name: "Kursraum 044", label: "Kursraum", number: "044", kind: "unterricht", poly: rect(17.32, -7.6, 23.04, 0) },
    {
      key: "046",
      name: "Raum mit Bühne 046",
      label: "Bühnenraum",
      number: "046",
      kind: "fachraum",
      description:
        "Großer Raum mit Bühne. Auf dem Fluchtplan von 2014 sind es noch zwei Räume mit je einer Tür; die Skizze zeigt einen Raum.",
      poly: rect(6.52, -7.6, 17.32, 0),
    },
    {
      key: "kostueme",
      name: "Theater-Kostüme",
      label: "Kostüme",
      kind: "lager",
      description: "Raum für die Theater-Kostüme (laut Skizze), neben dem Raum mit Bühne.",
      poly: rect(-0.25, -7.6, 6.52, 0),
    },
    { key: "flur", name: "Flur", kind: "flur", poly: [[-2.54, -9.45], [34.49, -9.45], [34.49, -7.6], [-0.25, -7.6], [-0.25, 0], [0, 0], [0, 12.06], [-2.83, 12.06], [-2.83, 0.84], [-2.54, 0.84]] },
    { key: "wc-1", name: "WC Herren", label: "WC-H", kind: "wc", poly: rect(-4.22, -4.88, -2.54, -2.03) },
    { key: "wc-2", name: "WC Damen", label: "WC-D", kind: "wc", poly: rect(-4.22, -9.41, -2.54, -4.88) },
    { key: "technik", name: "Technik", kind: "technik", poly: rect(-4.22, -2.03, -2.54, 0.84) },
  ],
  doors: [
    { hinge: [33.6, -9.45], close: [32.7, -9.45], into: [0, 1] }, // 041
    { hinge: [28.0, -9.45], close: [27.1, -9.45], into: [0, 1] }, // 043
    { hinge: [22.5, -9.45], close: [21.6, -9.45], into: [0, 1] }, // 045
    { hinge: [33.6, -7.6], close: [32.7, -7.6], into: [0, -1] }, // 040
    { hinge: [28.0, -7.6], close: [27.1, -7.6], into: [0, -1] }, // 042
    { hinge: [22.4, -7.6], close: [21.5, -7.6], into: [0, -1] }, // 044
    { hinge: [16.7, -7.6], close: [15.8, -7.6], into: [0, -1] }, // 046 (beide Türen des Fluchtplans)
    { hinge: [11.7, -7.6], close: [10.8, -7.6], into: [0, -1] },
    { hinge: [5.9, -7.6], close: [5.0, -7.6], into: [0, -1] }, // Theater-Kostüme
    { hinge: [-2.54, -3.0], close: [-2.54, -3.8], into: [-1, 0] }, // WC Herren
    { hinge: [-2.54, -6.5], close: [-2.54, -7.3], into: [-1, 0] }, // WC Damen
    { hinge: [-2.54, -0.2], close: [-2.54, -1.0], into: [-1, 0] }, // Technik
    { hinge: [34.49, -9.35], close: [34.49, -8.52], into: [1, 0] }, // Notausgang Stirnseite (nach außen)
    { hinge: [34.49, -7.7], close: [34.49, -8.52], into: [1, 0] },
    { hinge: [-2.7, 6.5], close: [-1.42, 6.5], into: [0, 1] }, // Flurtür im Verbindungsgang
    { hinge: [-0.13, 6.5], close: [-1.42, 6.5], into: [0, 1] },
    { hinge: [-2.7, 12.06], close: [-1.42, 12.06], into: [0, 1] }, // Übergang zum Verbinder
    { hinge: [-0.13, 12.06], close: [-1.42, 12.06], into: [0, 1] },
  ],
  // the corridor meets the connector building here
  noWindows: [[[-2.83, 12.06], [0, 12.06]]],
  walls: [[[-2.83, 6.5], [-2.7, 6.5]], [[-0.13, 6.5], [0, 6.5]]],
  safety: [
    { icon: "brandmelder", at: [29.5, -8.5] },
    { icon: "brandmelder", at: [32.7, -6.9] },
    { icon: "brandmelder", at: [15.6, -8.5] },
    { icon: "feuerloescher", at: [14.4, -8.5] },
    { icon: "brandmelder", at: [-1.4, -8.5] },
    { icon: "feuerloescher", at: [-1.4, -1.6] },
  ],
}
