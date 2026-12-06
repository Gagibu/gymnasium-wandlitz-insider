// Haus 5, Erdgeschoss (Ebene 2) – nach 05_Haus5/Haus5_EG-Ebene2_Fluchtplan_2026_Plan1v2.jpg.
// Foto rechts = +y (Richtung Haus 2), Foto unten = +x. Erste Fassung aus einer Übersichtsaufnahme gemessen;
// Türlagen geschätzt. Local metres in CAMPUS_FRAME.

import { rect } from "../engine"
import { CAMPUS_FRAME } from "../frames"
import type { FloorPlan } from "../types"

export const haus5Eg: FloorPlan = {
  id: "h5-eg",
  replaces: ["haus5"],
  buildingName: "Haus 5",
  floor: 2,
  frame: CAMPUS_FRAME,
  outline: [[[64.7, -18.76], [61.39, -18.76], [61.39, -32], [55.59, -32], [55.59, -43.63], [45.24, -43.63], [45.24, -53.92], [66.67, -53.92], [66.67, -32], [64.7, -32]]],
  // the connector meets the end of the Haus 2 wing here
  noWindows: [[[61.39, -18.76], [64.7, -18.76]]],
  rooms: [
    { key: "musik", name: "Fachraum Musik", label: "Musik", kind: "fachraum", poly: rect(45.24, -53.92, 52.07, -43.63) },
    { key: "vorbereitung-musik", name: "Vorbereitung Musik", label: "Vorb. Musik", kind: "lager", poly: rect(52.07, -53.92, 58.15, -48.72) },
    { key: "ds-sammlung", name: "DS-Sammlung", label: "DS-Sammlung", kind: "lager", poly: rect(58.15, -53.92, 61.75, -48.72) },
    { key: "flur", name: "Flur", kind: "flur", poly: [[52.07, -48.72], [61.75, -48.72], [61.75, -33.98], [64.66, -33.98], [64.66, -32], [55.59, -32], [55.59, -33.98], [59.48, -33.98], [59.48, -43.63], [52.07, -43.63]] },
    { key: "sammlung", name: "Sammlung", kind: "lager", poly: rect(55.59, -43.63, 59.48, -40.25) },
    { key: "wc-1", name: "WC", kind: "wc", poly: rect(55.59, -40.25, 59.48, -38.31) },
    { key: "wc-vorraum", name: "Vorraum WC", label: "Vorraum", kind: "wc", poly: rect(55.59, -38.31, 59.48, -36.12) },
    { key: "wc-2", name: "WC 2", label: "WC", kind: "wc", poly: rect(55.59, -36.12, 59.48, -33.98) },
    { key: "praesentationsraum", name: "Präsentationsraum", label: "Präsentation", kind: "unterricht", poly: rect(61.75, -53.92, 66.67, -42.65) },
    { key: "unterricht", name: "Allg. Unterricht", label: "Unterricht", kind: "unterricht", poly: rect(61.75, -42.65, 66.67, -33.98) },
    { key: "elektro", name: "Elektro", kind: "technik", poly: rect(64.66, -33.98, 66.67, -32) },
    { key: "verbindungsgang", name: "Verbindungsgang zu Haus 2", label: "Verbindungsgang", kind: "flur", poly: rect(61.39, -32, 64.7, -18.76) },
  ],
  doors: [
    { hinge: [52.07, -46.5], close: [52.07, -45.6], into: [-1, 0] }, // Musik
    { hinge: [54.5, -48.72], close: [55.4, -48.72], into: [0, -1] }, // Vorbereitung Musik
    { hinge: [59.5, -48.72], close: [60.4, -48.72], into: [0, -1] }, // DS-Sammlung
    { hinge: [61.75, -45.5], close: [61.75, -44.6], into: [1, 0] }, // Präsentationsraum
    { hinge: [61.75, -36.5], close: [61.75, -35.6], into: [1, 0] }, // Allg. Unterricht
    { hinge: [59.48, -42.5], close: [59.48, -41.6], into: [-1, 0] }, // Sammlung
    { hinge: [59.48, -39.7], close: [59.48, -39.0], into: [-1, 0] }, // WC
    { hinge: [59.48, -35.6], close: [59.48, -34.9], into: [-1, 0] }, // WC 2
    { hinge: [64.66, -33.6], close: [64.66, -32.8], into: [1, 0] }, // Elektro
    { hinge: [52.3, -43.63], close: [52.85, -43.63], into: [0, 1] }, // Ausgang am Treppenflur (nach außen)
    { hinge: [53.4, -43.63], close: [52.85, -43.63], into: [0, 1] },
    { hinge: [55.59, -33.7], close: [55.59, -32.85], into: [-1, 0] }, // Ausgang am Flurstich (nach außen)
    { hinge: [55.59, -32.1], close: [55.59, -32.85], into: [-1, 0] },
  ],
  stairs: [
    { rect: [52.5, -46.53, 58.4, -45.45], up: "x" },
    { rect: [61.5, -27.5, 64.6, -24.2], up: "y" },
  ],
  safety: [
    { icon: "brandmelder", at: [53.3, -47.6] },
    { icon: "feuerloescher", at: [58.2, -48.0] },
    { icon: "feuerloescher", at: [60.3, -35.2] },
    { icon: "feuerloescher", at: [62.3, -21.9] },
    { icon: "brandmelder", at: [63.6, -20.4] },
  ],
}
