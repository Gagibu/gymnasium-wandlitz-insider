// Haus 5, Erdgeschoss (Ebene 2) – nach 05_Haus5/Haus5_EG-Ebene2_Fluchtplan_2026_Plan1v2.jpg.
// Foto rechts = +y (Richtung Haus 2), Foto unten = +x. Wände aus einer Übersichtsaufnahme, Türen,
// Treppe und Schutzeinrichtungen im Haupttrakt am 06.12.2026, der Verbindungsgang am 07.12.2026 mit Rasterausschnitten
// nachgemessen. Nach der Skizze des Nutzers (PDF 28.07.2026, Seite 8): Musik = Raum 155, WCs unten = Herren; die
// Nummern 150–152 der Ostseite (der Plan zeigt dort nur zwei Räume) sind noch nicht zugeordnet.
// Stand laut Nutzer (12/2026): der Präsentationsraum ist der Theaterraum mit einer kleinen Bühne an der nördlichen
// Stirnseite; in der DS-Sammlung liegt der Kostümfundus (früher in Haus 3).
// Local metres in CAMPUS_FRAME.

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
  noWindows: [
    // the connector runs along the end wall of the Haus 2 wing and ends there
    [[61.39, -25.12], [61.39, -18.76]],
    [[61.39, -18.76], [64.7, -18.76]],
    // Elektro: only the window on the long side
    [[64.7, -32], [66.67, -32]],
  ],
  rooms: [
    { key: "musik", name: "Fachraum Musik", label: "Musik", number: "155", kind: "fachraum", poly: rect(45.24, -53.92, 52.07, -43.63) },
    { key: "vorbereitung-musik", name: "Vorbereitung Musik", label: "Vorb. Musik", kind: "lager", poly: rect(52.07, -53.92, 58.15, -48.72) },
    {
      key: "ds-sammlung",
      name: "DS-Sammlung (Kostüme)",
      label: "DS-Sammlung",
      kind: "lager",
      description: "Sammlung für Darstellendes Spiel mit dem Kostümfundus (früher in Haus 3).",
      poly: rect(58.15, -53.92, 61.75, -48.72),
    },
    { key: "flur", name: "Flur", kind: "flur", poly: [[52.07, -48.72], [61.75, -48.72], [61.75, -33.98], [64.66, -33.98], [64.66, -32], [55.59, -32], [55.59, -33.98], [59.48, -33.98], [59.48, -43.63], [52.07, -43.63]] },
    { key: "sammlung", name: "Sammlung", kind: "lager", poly: rect(55.59, -43.63, 59.48, -40.25) },
    { key: "wc-1", name: "WC Herren", label: "WC-H", kind: "wc", poly: rect(55.59, -40.25, 59.48, -38.31) },
    { key: "wc-vorraum", name: "Vorraum WC Herren", label: "Vorraum", kind: "wc", poly: rect(55.59, -38.31, 59.48, -36.12) },
    { key: "wc-2", name: "WC Herren 2", label: "WC-H", kind: "wc", poly: rect(55.59, -36.12, 59.48, -33.98) },
    {
      key: "theaterraum",
      name: "Theaterraum",
      label: "Theater",
      kind: "fachraum",
      description: "Theaterraum für Darstellendes Spiel (auf dem Fluchtplan Präsentationsraum) mit einer kleinen Bühne an der nördlichen Stirnseite.",
      poly: rect(61.75, -53.92, 66.67, -44.25),
    },
    {
      key: "buehne",
      name: "Bühne im Theaterraum",
      label: "Bühne",
      kind: "sonstiges",
      windows: false,
      description: "Kleine Bühne an der nördlichen Stirnseite des Theaterraums (Tiefe geschätzt).",
      poly: rect(61.75, -44.25, 66.67, -42.65),
    },
    { key: "unterricht", name: "Allg. Unterricht", label: "Unterricht", kind: "unterricht", poly: rect(61.75, -42.65, 66.67, -33.98) },
    { key: "elektro", name: "Elektro", kind: "technik", windows: 1, poly: rect(64.66, -33.98, 66.67, -32) },
    { key: "verbindungsgang", name: "Verbindungsgang zu Haus 2", label: "Verbindungsgang", kind: "flur", poly: rect(61.39, -32, 64.7, -18.76) },
  ],
  doors: [
    // gemessen am 06.12.2026 mit grid-crop (Foto-Pixel → Meter: y = −53,92 + (px − 262)·0,03468, x = 45,24 + (py − 240)·0,03596)
    { hinge: [50.67, -53.92], close: [49.77, -53.92], into: [0, 1] }, // Musik, Außentür
    { hinge: [52.07, -48.49], close: [52.07, -47.62], into: [-1, 0] }, // Musik ↔ Flur
    { hinge: [52.07, -49.48], close: [52.07, -50.35], into: [1, 0] }, // Musik ↔ Vorbereitung Musik
    { hinge: [56.21, -48.72], close: [55.31, -48.72], into: [0, -1] }, // Vorbereitung Musik
    { hinge: [61.2, -48.72], close: [60.3, -48.72], into: [0, -1] }, // DS-Sammlung
    { hinge: [61.75, -48.2], close: [61.75, -47.37], into: [1, 0] }, // Theaterraum
    { hinge: [62.1, -53.92], close: [63.0, -53.92], into: [0, 1] }, // Theaterraum, Außentür
    { hinge: [61.75, -38.45], close: [61.75, -39.2], into: [1, 0] }, // Allg. Unterricht
    { hinge: [59.48, -42.3], close: [59.48, -41.44], into: [-1, 0] }, // Sammlung
    { hinge: [59.48, -40.08], close: [59.48, -39.32], into: [1, 0] }, // WC (schlägt in den Flur)
    { hinge: [59.48, -35.75], close: [59.48, -34.88], into: [-1, 0] }, // WC 2
    { hinge: [57.86, -36.12], close: [56.96, -36.12], into: [0, -1] }, // WC 2 ↔ Vorraum
    { hinge: [64.66, -33.45], close: [64.66, -32.7], into: [1, 0] }, // Elektro
    { hinge: [59.48, -43.63], close: [60.6, -43.63], into: [0, 1] }, // Flurtür (zweiflügelig)
    { hinge: [61.75, -43.63], close: [60.6, -43.63], into: [0, 1] },
    { hinge: [59.48, -33.98], close: [60.6, -33.98], into: [0, -1] }, // Flurtür am Flurstich (zweiflügelig)
    { hinge: [61.75, -33.98], close: [60.6, -33.98], into: [0, -1] },
    { hinge: [58.4, -33.98], close: [58.4, -32.99], into: [-1, 0] }, // Tür im Flurstich (zweiflügelig)
    { hinge: [58.4, -32], close: [58.4, -32.99], into: [-1, 0] },
    { hinge: [52.2, -43.63], close: [53.0, -43.63], into: [0, 1] }, // Ausgang am Treppenflur (nach außen)
    { hinge: [53.8, -43.63], close: [53.0, -43.63], into: [0, 1] },
    { hinge: [55.59, -33.7], close: [55.59, -32.85], into: [-1, 0] }, // Ausgang am Flurstich (nach außen)
    { hinge: [55.59, -32.1], close: [55.59, -32.85], into: [-1, 0] },
    // Verbindungsgang (Ausschnitt px 820–1420 / py 480–860; y = −32 + (px − 894)·0,0331, x = 61,39 + (py − 705)·0,043)
    { hinge: [61.39, -20.07], close: [61.39, -19.05], into: [1, 0] }, // Tür zum Treppenhaus Ost von Haus 2 (wie in haus2-eg.ts)
  ],
  // Bühnenkante im Theaterraum: nur eine dünne Linie statt einer Wand
  openings: [
    [[61.81, -44.25], [66.52, -44.25]],
    // Flurstich ↔ Verbindungsgang: der Gang setzt den Flur nach Süden fort, offen angenommen (Navigation 12/2026;
    // ohne den Durchgang führten Wege aus dem Gang außen herum – bitte vor Ort prüfen)
    [[61.47, -32], [64.58, -32]],
  ],
  lines: [[[61.75, -44.25], [66.67, -44.25]]],
  stairs: [
    { rect: [52.2, -46.5, 59.5, -45.3], up: "x" },
    // zwei kurze Läufe im Verbindungsgang (Höhenversatz zu Haus 2)
    { rect: [61.45, -27.25, 62.85, -25.7], up: "y" },
    { rect: [61.45, -24.9, 62.85, -23.35], up: "y" },
  ],
  safety: [
    { icon: "brandmelder", at: [52.7, -47.2] },
    { icon: "feuerloescher", at: [57.7, -48.0] },
    { icon: "feuerloescher", at: [60.6, -35.2] },
    { icon: "feuerloescher", at: [66.1, -32.5] },
    { icon: "feuerloescher", at: [62.2, -22.0] },
    { icon: "brandmelder", at: [62.2, -20.75] },
  ],
}
