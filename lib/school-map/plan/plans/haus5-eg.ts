// Haus 5, Erdgeschoss (Ebene 2) – nach 05_Haus5/Haus5_EG-Ebene2_Fluchtplan_2026_Plan1v2.jpg und dem Plan von 2024
// (08_Erweiterung_2024/Erweiterung_EG_Fluchtplan_2024_Plan2.jpg mit zwei Ausschnitten).
// Foto rechts = +y (Richtung Haus 2), Foto unten = +x.
// 12.12.2026 neu vermessen: beide Fotos über die Außenecken perspektivisch entzerrt; sie geben die Wandachsen auf rund
// 0,1 gleich an (nur die Wand Theaterraum ↔ Unterricht auf 0,16; hier die Mitte) und stimmen mit den drei Fotos vom
// Obergeschoss überein. Vorher lagen vier Innenwände 0,5–1,1 zu weit östlich (ein Maßstab über das ganze schräge Foto).
// Nach der Skizze des Nutzers (PDF 28.07.2026, Seite 8): Musik = Raum 155, WCs unten = Herren; die Nummern 150–152
// der Ostseite sind noch nicht zugeordnet (laut Nutzer sind es dort nur zwei Räume, nicht drei).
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
    // Verbindungsgang: liegt im Norden an der Stirnwand des Haus-2-Flügels; Fenster laut beiden Plänen nur südlich
    // davon (y −30,4 … −29,0), in der Osthälfte der Stirnwand und als Band neben der Treppe
    [[61.39, -27.8], [61.39, -18.76]],
    [[61.39, -18.76], [62.2, -18.76]],
    [[64.7, -21.7], [64.7, -18.76]],
    [[64.7, -32], [64.7, -27.7]],
    // Elektro: only the window on the long side
    [[64.7, -32], [66.67, -32]],
    // auf beiden Plänen geschlossen: Nordwand am Eingang, Nordwand und Stirnwand des Musikraums, Stirnwand des
    // Theaterraums (dort jeweils nur die Außentür)
    [[55.59, -32], [61.39, -32]],
    [[45.24, -43.63], [51.57, -43.63]],
    [[45.24, -53.92], [51.57, -53.92]],
    [[60.66, -53.92], [66.67, -53.92]],
  ],
  rooms: [
    { key: "musik", name: "Fachraum Musik", label: "Musik", number: "155", kind: "fachraum", poly: rect(45.24, -53.92, 51.57, -43.63) },
    { key: "vorbereitung-musik", name: "Vorbereitung Musik", label: "Vorb. Musik", kind: "lager", windows: 5, poly: rect(51.57, -53.92, 57.43, -48.85) },
    {
      key: "ds-sammlung",
      name: "DS-Sammlung (Kostüme)",
      label: "DS-Sammlung",
      kind: "lager",
      windows: 2,
      description: "Sammlung für Darstellendes Spiel mit dem Kostümfundus (früher in Haus 3).",
      poly: rect(57.43, -53.92, 60.66, -48.85),
    },
    // Treppenflur, Flur und Eingangsflur; endet an der Haustür bei x 57,83
    { key: "flur", name: "Flur", kind: "flur", poly: [[51.57, -48.85], [60.66, -48.85], [60.66, -34.3], [64.6, -34.3], [64.6, -32], [57.83, -32], [57.83, -34.3], [58.8, -34.3], [58.8, -43.63], [51.57, -43.63]] },
    // vor der Haustür im Freien, überdacht vom Obergeschoss und nach Westen offen (bis 12/2026 als Teil des Flurs gezeichnet)
    {
      key: "eingang",
      name: "Überdachter Eingang",
      label: "Eingang",
      kind: "foyer",
      outside: true,
      windows: false,
      description: "Überdachter Platz vor der Haustür von Haus 5, unter der Sofaecke des Obergeschosses.",
      poly: rect(55.59, -34.3, 57.83, -32),
    },
    { key: "sammlung", name: "Sammlung", kind: "lager", poly: rect(55.59, -43.63, 58.8, -40.35) },
    // WC-Namen 12/2026 nach der Einrichtung im Plan von 2024 (Rollstuhlsymbol, Kabinen und Urinale, Waschbecken),
    // wie im Obergeschoss; die Schlüssel stammen noch von der alten Zuordnung
    { key: "wc-1", name: "WC barrierefrei", label: "WC", kind: "wc", poly: rect(55.59, -40.35, 58.8, -38.45) },
    { key: "wc-vorraum", name: "WC Herren (Kabinen)", label: "WC-H", kind: "wc", poly: rect(55.59, -38.45, 58.8, -36.15) },
    { key: "wc-2", name: "WC Herren", label: "WC-H", kind: "wc", poly: rect(55.59, -36.15, 58.8, -34.3) },
    {
      key: "theaterraum",
      name: "Theaterraum",
      label: "Theater",
      kind: "fachraum",
      description: "Theaterraum für Darstellendes Spiel (auf dem Fluchtplan Präsentationsraum) mit einer kleinen Bühne an der nördlichen Stirnseite.",
      poly: rect(60.66, -53.92, 66.67, -44.35),
    },
    {
      key: "buehne",
      name: "Bühne im Theaterraum",
      label: "Bühne",
      kind: "sonstiges",
      windows: false,
      description: "Kleine Bühne an der nördlichen Stirnseite des Theaterraums (Tiefe geschätzt).",
      poly: rect(60.66, -44.35, 66.67, -42.75),
    },
    { key: "unterricht", name: "Allg. Unterricht", label: "Unterricht", kind: "unterricht", poly: rect(60.66, -42.75, 66.67, -34.3) },
    { key: "elektro", name: "Elektro", kind: "technik", windows: 1, poly: rect(64.6, -34.3, 66.67, -32) },
    { key: "verbindungsgang", name: "Verbindungsgang zu Haus 2", label: "Verbindungsgang", kind: "flur", poly: rect(61.39, -32, 64.7, -18.76) },
  ],
  doors: [
    // gemessen am 12.12.2026 als Lücken in den Wänden der entzerrten Fotos (2026 und 2024 stimmen auf 0,2 überein)
    { hinge: [50.2, -53.92], close: [49.35, -53.92], into: [0, 1] }, // Musik, Außentür
    { hinge: [51.57, -48.6], close: [51.57, -47.7], into: [-1, 0] }, // Musik ↔ Flur
    { hinge: [51.57, -49.62], close: [51.57, -50.45], into: [1, 0] }, // Musik ↔ Vorbereitung Musik
    { hinge: [55.45, -48.85], close: [54.67, -48.85], into: [0, -1] }, // Vorbereitung Musik
    { hinge: [58.45, -48.85], close: [59.25, -48.85], into: [0, -1] }, // DS-Sammlung
    { hinge: [60.66, -49.62], close: [60.66, -50.45], into: [-1, 0] }, // DS-Sammlung ↔ Theaterraum
    { hinge: [60.66, -48.6], close: [60.66, -47.7], into: [1, 0] }, // Theaterraum
    { hinge: [61.38, -53.92], close: [62.3, -53.92], into: [0, 1] }, // Theaterraum, Außentür
    { hinge: [60.66, -38.62], close: [60.66, -39.43], into: [1, 0] }, // Allg. Unterricht
    { hinge: [58.8, -42.44], close: [58.8, -41.69], into: [-1, 0] }, // Sammlung
    { hinge: [58.8, -40.22], close: [58.8, -39.45], into: [1, 0] }, // WC barrierefrei (schlägt in den Flur)
    { hinge: [58.8, -35.85], close: [58.8, -35.1], into: [-1, 0] }, // WC Herren
    { hinge: [56.38, -36.15], close: [57.2, -36.15], into: [0, -1] }, // WC Herren ↔ Kabinen
    { hinge: [64.6, -33.71], close: [64.6, -32.93], into: [1, 0] }, // Elektro
    { hinge: [58.9, -42.87], close: [59.7, -42.87], into: [0, -1] }, // Flurtür zum Treppenflur (zweiflügelig)
    { hinge: [60.5, -42.87], close: [59.7, -42.87], into: [0, -1] },
    { hinge: [58.9, -34.93], close: [59.7, -34.93], into: [0, 1] }, // Flurtür zum Eingangsflur (zweiflügelig)
    { hinge: [60.5, -34.93], close: [59.7, -34.93], into: [0, 1] },
    { hinge: [57.83, -33.96], close: [57.83, -33.2], into: [-1, 0] }, // Haustür (zweiflügelig, nach außen)
    { hinge: [57.83, -32.44], close: [57.83, -33.2], into: [-1, 0] },
    { hinge: [51.7, -43.63], close: [52.46, -43.63], into: [0, 1] }, // Ausgang am Treppenflur (nach außen)
    { hinge: [53.22, -43.63], close: [52.46, -43.63], into: [0, 1] },
    { hinge: [61.39, -20.07], close: [61.39, -19.05], into: [1, 0] }, // Tür zum Treppenhaus Ost von Haus 2 (wie in haus2-eg.ts)
  ],
  openings: [
    // Bühnenkante im Theaterraum: nur eine dünne Linie statt einer Wand
    [[60.72, -44.35], [66.52, -44.35]],
    // Eingangsflur ↔ Verbindungsgang: offen, beide Pläne zeichnen hier weder Wand noch Tür
    [[61.47, -32], [64.54, -32]],
    // offene Westseite des überdachten Eingangs
    [[55.59, -34.15], [55.59, -32.15]],
  ],
  walls: [
    // Anschläge der beiden Flurtüren
    [[58.8, -42.87], [58.9, -42.87]],
    [[60.5, -42.87], [60.66, -42.87]],
    [[58.8, -34.93], [58.9, -34.93]],
    [[60.5, -34.93], [60.66, -34.93]],
  ],
  lines: [
    [[60.66, -44.35], [66.67, -44.35]],
    // Podeste zwischen den Läufen der beiden Treppen
    [[54.85, -45.65], [55.8, -45.65]],
    [[54.85, -46.97], [55.8, -46.97]],
    [[61.6, -24.4], [61.6, -23.26]],
    [[62.9, -24.4], [62.9, -23.26]],
  ],
  stairs: [
    // Haupttreppe: steigt nach Westen, mit Zwischenpodest (Plan 2024, beide Geschosse; 2026 nur schematisch)
    { rect: [55.8, -46.97, 59.1, -45.65], up: "-x" },
    { rect: [52.8, -46.97, 54.85, -45.65], up: "-x" },
    // Treppe im Verbindungsgang: steigt nach Norden ins Obergeschoss. Plan 2024: unten die ersten Stufen, der Rest über
    // dem Schnitt gestrichelt, im Obergeschoss dieselbe Treppe mit 23 Steigungen (Haupttreppe 25) – eine volle
    // Geschosshöhe, kein Höhenversatz. Der Plan von 2026 zeichnet sie nur schematisch und auf jedem Blatt an einer
    // anderen Stelle (hier −27,5 … −23,6, im Obergeschoss −25,9 … −22,5, bei Haus 2 −23,9 … −20,9).
    { rect: [61.6, -27.25, 62.9, -24.4], up: "+y" },
    { rect: [61.6, -23.26, 62.9, -21.5], up: "+y" },
  ],
  safety: [
    { icon: "brandmelder", at: [52.1, -47.1] },
    { icon: "feuerloescher", at: [57.0, -48.2] },
    { icon: "feuerloescher", at: [60.05, -35.5] },
    { icon: "feuerloescher", at: [65.9, -32.65] },
    { icon: "feuerloescher", at: [62.2, -22.1] },
    { icon: "brandmelder", at: [62.2, -20.75] },
  ],
}
