// Haus 3 (Ebene 0, im eigenen Plan "Erdgeschoss") – Wandlagen aus der Vektorgrafik des Nutzers,
// Türen und Schutzeinrichtungen nach 03_Haus3/Haus3_EG-Ebene1_Fluchtplan_2014_Plan2v2.jpg.
// Raumnummern nach dem isometrischen Übersichtsplan (00_Uebersicht/Uebersicht_Raumnummern_isometrisch.jpg),
// den der Nutzer am 07.12.2026 als maßgeblich genannt hat: oben 041, 043, 045; unten 042, 044, 046, 047, 048, 049
// (sechs Räume wie auf dem Fluchtplan – die Trennwand vor dem Kostümraum gibt es noch).
// Nutzungen nach der Skizze des Nutzers (PDF „Gymnasium Wandlitz Karte“, Seite 8): 041 und 045 Mathe, 043 Politische
// Bildung, der Raum mit Bühne neben dem früheren Kostümraum. Die Kostüme sind inzwischen in Haus 5; 049 ist laut
// Nutzer vermutlich ein Lehrerzimmer (offene Frage im Protokoll). WC W (oben) und M (unten) am Gang zum Verbinder.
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
    { key: "042", name: "Kursraum 042", label: "Kursraum", number: "042", kind: "unterricht", poly: rect(28.6, -7.6, 34.49, 0) },
    { key: "044", name: "Kursraum 044", label: "Kursraum", number: "044", kind: "unterricht", poly: rect(23.04, -7.6, 28.6, 0) },
    { key: "046", name: "Kursraum 046", label: "Kursraum", number: "046", kind: "unterricht", poly: rect(17.32, -7.6, 23.04, 0) },
    { key: "047", name: "Kursraum 047", label: "Kursraum", number: "047", kind: "unterricht", poly: rect(12.32, -7.6, 17.32, 0) },
    {
      key: "048",
      name: "Raum mit Bühne 048",
      label: "Bühnenraum",
      number: "048",
      kind: "fachraum",
      description:
        "Raum mit Bühne (laut Skizze des Nutzers neben dem früheren Kostümraum), Raum 048 nach dem isometrischen Übersichtsplan.",
      poly: rect(6.52, -7.6, 12.32, 0),
    },
    {
      key: "049",
      name: "Lehrerzimmer 049",
      label: "Lehrerzimmer",
      number: "049",
      kind: "buero",
      description:
        "Raum 049, früher der Raum für die Theater-Kostüme. Die Kostüme sind inzwischen in Haus 5; der Raum ist vermutlich ein Lehrerzimmer (noch nicht bestätigt).",
      poly: rect(-0.25, -7.6, 6.52, 0),
    },
    { key: "flur", name: "Flur", kind: "flur", poly: [[-2.54, -9.45], [34.49, -9.45], [34.49, -7.6], [-0.25, -7.6], [-0.25, 0], [0, 0], [0, 12.06], [-2.83, 12.06], [-2.83, 0.84], [-2.54, 0.84]] },
    { key: "wc-1", name: "WC Herren", label: "WC-H", kind: "wc", poly: rect(-4.22, -4.88, -2.54, -2.03) },
    { key: "wc-2", name: "WC Damen", label: "WC-D", kind: "wc", poly: rect(-4.22, -9.41, -2.54, -4.88) },
    { key: "technik", name: "Technik", kind: "technik", poly: rect(-4.22, -2.03, -2.54, 0.84) },
  ],
  // Türen nach den Ausschnitten 1–3 des Fluchtplans (der Plan ist gegenüber der Karte um 180° gedreht), relativ
  // zu den Raumwänden übertragen: Die Räume nördlich des Flurs (041/043/045) haben ihre Tür am Raumende und
  // schlagen in den Raum, die Räume südlich (042–049) schlagen in den Flur.
  doors: [
    { hinge: [29.07, -9.45], close: [29.91, -9.45], into: [0, -1] }, // 041
    { hinge: [23.69, -9.45], close: [24.51, -9.45], into: [0, -1] }, // 043
    { hinge: [22.88, -9.45], close: [22.03, -9.45], into: [0, -1] }, // 045
    { hinge: [29.85, -7.6], close: [29.04, -7.6], into: [0, -1] }, // 042
    { hinge: [27.44, -7.6], close: [26.62, -7.6], into: [0, -1] }, // 044
    { hinge: [22.83, -7.6], close: [22.0, -7.6], into: [0, -1] }, // 046
    { hinge: [16.12, -7.6], close: [16.93, -7.6], into: [0, -1] }, // 047
    { hinge: [10.96, -7.6], close: [11.82, -7.6], into: [0, -1] }, // 048
    { hinge: [4.96, -7.6], close: [5.82, -7.6], into: [0, -1] }, // 049
    { hinge: [-2.54, -8.75], close: [-2.54, -7.9], into: [1, 0] }, // WC Damen (schlägt in den Flur)
    { hinge: [-2.54, -2.41], close: [-2.54, -3.21], into: [1, 0] }, // WC Herren (schlägt in den Flur)
    { hinge: [-3.48, -2.03], close: [-2.67, -2.03], into: [0, -1] }, // Technik – laut Plan nur über den Vorraum WC Herren
    // Flurtüren (zweiflüglig, schlagen in Fluchtrichtung): vor dem Ausgang West, am Ende der Nordräume, vor dem
    // Gang zum Verbinder
    { hinge: [31.6, -9.45], close: [31.6, -8.52], into: [1, 0] },
    { hinge: [31.6, -7.6], close: [31.6, -8.52], into: [1, 0] },
    { hinge: [16.9, -9.45], close: [16.9, -8.52], into: [1, 0] },
    { hinge: [16.9, -7.6], close: [16.9, -8.52], into: [1, 0] },
    { hinge: [-2.54, -0.4], close: [-1.4, -0.4], into: [0, 1] },
    { hinge: [-0.25, -0.4], close: [-1.4, -0.4], into: [0, 1] },
    { hinge: [-2.7, 6.5], close: [-1.42, 6.5], into: [0, 1] }, // Flurtür im Verbindungsgang
    { hinge: [-0.13, 6.5], close: [-1.42, 6.5], into: [0, 1] },
    { hinge: [-2.7, 12.06], close: [-1.42, 12.06], into: [0, 1] }, // Übergang zum Verbinder
    { hinge: [-0.13, 12.06], close: [-1.42, 12.06], into: [0, 1] },
  ],
  // Ausgang West: offene Nische vor der Flurtür (im Plan ohne Türflügel gezeichnet)
  openings: [[[34.49, -9.45], [34.49, -7.6]]],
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
