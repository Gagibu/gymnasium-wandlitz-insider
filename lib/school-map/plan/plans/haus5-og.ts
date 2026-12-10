// Haus 5, Obergeschoss (Ebene 3) – nach 08_Erweiterung_2024/Erweiterung_OG_Fluchtplan_2024_Plan5.jpg (+ Ausschnitte 1–4).
// Die „Erweiterung 2024“ Plan 2 (EG) und Plan 5 (OG) ist Haus 5: der rote Bau in beiden Übersichtsplänen hängt am
// Ostende des Haus-2-Flügels, Verbindungsgang (Breite x 61,39–64,7), L-Form und Treppenlage stimmen mit `haus5-eg.ts`.
// Ausrichtung: Foto links = lokal +y (Richtung Haus 2), Foto oben = lokal +x (gegenüber dem EG-Foto um 180° gedreht).
// Umrechnung der Foto-Pixel (stückweise linear, Anker an den Außenwänden des EG-Umrisses):
//   y: px 565 → −18,76 (Gangende), 740 → −25,12 (Stirnwand Haus 2), 925 → −32, 1223 → −43,63, 1454 → −53,92
//   x: py 298 → 66,67, 557 → 55,59, 816 → 45,24
// Die Wände der WC-Reihe treffen die EG-Wände (−33,98 / −36,12 / −38,31 / −40,25) auf ±0,2 m und sind darauf gerundet.
// Der Plan hat keine Raumnamen – Namen aus Möblierung und Symbolen abgeleitet (Tischgruppen, Konferenztisch,
// Teeküche, Schulbänke, WC-Symbole). Der große Raum oben ist durch eine gestrichelte (mobile?) Trennwand geteilt.
// Nach der Skizze des Nutzers (PDF 28.07.2026, Seite 8): Raum über dem Musikraum = Informatik 255, WCs oben = Damen.
// Die Skizze nennt außerdem 250–252 für die Ostseite (der Plan zeigt dort nur zwei Räume) – noch nicht zugeordnet.
// Stand laut Nutzer (12/2026): Gruppen- und Konferenzraum trennt eine mobile Wand; der Besprechungsraum ist ein
// Lehrerzimmer mit kleiner Teeküche hinter der Trennwand; den „Nebenraum“ neben der Treppe gibt es nicht – dort ist
// Luftraum zum Treppenflur im EG; am Westende des Flurs steht die Sofaecke („Temu-Sofa“).
// 12/2026 nach dem neuen Fluchtplan „Schulgebäude 5, Obergeschoss, Stand Juli 2026“ (Pläne 1 und 2, Fotos des Nutzers):
// Raumnamen Elektro, Heizung (statt der vermuteten Nebentreppe), zweimal Allg. Unterricht (mobile Trennwand),
// Sammlung; Tür zum Elektroraum. Im Verbindungsgang liegen nebeneinander eine Rampe (Nordhälfte, Keil-Symbol) und
// eine Treppe (Südhälfte), beide bei y −22,4 … −25,8 (Foto-x 610 … 762,5, y = −18,76 − (px − 446,75)/44,8).
// Local metres in CAMPUS_FRAME.

import { rect } from "../engine"
import { CAMPUS_FRAME } from "../frames"
import type { FloorPlan } from "../types"

export const haus5Og: FloorPlan = {
  id: "h5-og",
  replaces: ["haus5"],
  buildingName: "Haus 5",
  floor: 3,
  frame: CAMPUS_FRAME,
  outline: [[[64.7, -18.76], [61.39, -18.76], [61.39, -32], [55.59, -32], [55.59, -43.63], [45.24, -43.63], [45.24, -53.92], [66.67, -53.92], [66.67, -32], [64.7, -32]]],
  noWindows: [
    // der Gang liegt an der Stirnwand von Haus 2
    [[61.39, -25.12], [61.39, -18.76]],
  ],
  rooms: [
    { key: "technik", name: "Elektro", kind: "technik", windows: 1, poly: rect(64.7, -33.98, 66.67, -32) },
    {
      key: "nebentreppe",
      name: "Heizung",
      kind: "technik",
      description: "Heizungsraum (Fluchtplan 2026); auf dem Plan von 2024 war hier eine schmale Treppe eingezeichnet.",
      poly: rect(60.77, -35.77, 66.67, -33.98),
    },
    { key: "vorflur", name: "Flur am Verbindungsgang", label: "Flur", kind: "flur", poly: rect(58.6, -33.98, 64.7, -32) },
    {
      key: "sofaecke",
      name: "Sofaecke („Temu-Sofa“)",
      label: "Temu-Sofa",
      kind: "flur",
      description: "Sitzecke mit Sofa am Westende des Flurs im Obergeschoss von Haus 5 – unter Schülern als „Temu-Sofa“ bekannt.",
      poly: rect(55.59, -33.98, 58.6, -32),
    },
    { key: "flur", name: "Flur", kind: "flur", poly: rect(58.88, -43.63, 60.77, -33.98) },
    {
      key: "gruppenraum",
      name: "Allg. Unterricht (West)",
      label: "Unterricht",
      kind: "unterricht",
      description: "Allgemeiner Unterrichtsraum; mit einer mobilen Trennwand zum Nachbarraum hin kombinierbar (früher als Gruppenraum geführt).",
      poly: rect(60.77, -43.63, 66.67, -35.77),
    },
    {
      key: "konferenzraum",
      name: "Allg. Unterricht (Ost)",
      label: "Unterricht",
      kind: "unterricht",
      description: "Allgemeiner Unterrichtsraum; mit einer mobilen Trennwand zum Nachbarraum hin kombinierbar (früher als Konferenzraum geführt).",
      poly: rect(60.77, -53.92, 66.67, -43.63),
    },
    { key: "wc-1", name: "WC Damen", label: "WC-D", kind: "wc", poly: rect(55.59, -36.12, 58.88, -33.98) },
    { key: "wc-2", name: "WC Damen (Kabinen)", label: "WC-D", kind: "wc", poly: rect(55.59, -38.31, 58.88, -36.12) },
    { key: "wc-3", name: "WC barrierefrei", label: "WC", kind: "wc", poly: rect(55.59, -40.25, 58.88, -38.31) },
    { key: "wc-4", name: "Sammlung", kind: "lager", description: "Sammlungsraum (Fluchtplan 2026; auf dem Plan von 2024 als WC gezeichnet).", poly: rect(55.59, -43.63, 58.88, -40.25) },
    {
      key: "treppenhaus",
      name: "Treppenhaus",
      label: "Treppe",
      kind: "treppe",
      poly: [[60.77, -43.63], [60.77, -48.98], [51.43, -48.98], [51.43, -45.5], [58.88, -45.5], [58.88, -43.63]],
    },
    {
      key: "lehrerzimmer",
      name: "Lehrerzimmer mit Teeküche",
      label: "Lehrerzimmer",
      kind: "buero",
      description: "Lehrerzimmer mit Besprechungstisch; hinter der Trennwand eine kleine Teeküche.",
      poly: rect(51.43, -53.92, 60.77, -48.98),
    },
    {
      key: "unterricht",
      name: "Informatik 255",
      label: "Informatik",
      number: "255",
      kind: "fachraum",
      description: "Informatikraum (laut Skizze des Nutzers); auf dem Fluchtplan mit Schulbänken gezeichnet, direkt über dem Musikraum 155.",
      poly: rect(45.24, -53.92, 51.43, -43.63),
    },
    { key: "verbindungsgang", name: "Verbindungsgang zu Haus 2", label: "Verbindungsgang", kind: "flur", poly: rect(61.39, -32, 64.7, -18.76) },
  ],
  // über dem Treppenflur des EG offen (auf dem Fluchtplan ein Raum ohne Tür)
  voids: [{ poly: rect(51.43, -45.5, 58.88, -43.63), label: "Luftraum" }],
  // mobile Trennwand zwischen Gruppen- und Konferenzraum
  partitions: [[[60.83, -43.63], [66.52, -43.63]]],
  doors: [
    { hinge: [64.7, -33.69], close: [64.7, -33.04], into: [1, 0] }, // Elektro (Plan 2026)
    { hinge: [64.23, -33.98], close: [63.5, -33.98], into: [0, 1] }, // Heizung
    { hinge: [60.51, -33.98], close: [59.78, -33.98], into: [0, -1] }, // Flurtür (zweiflügelig)
    { hinge: [59.06, -33.98], close: [59.78, -33.98], into: [0, -1] },
    { hinge: [60.77, -36.47], close: [60.77, -37.2], into: [1, 0] }, // Gruppenraum
    { hinge: [60.77, -41.73], close: [60.77, -40.91], into: [1, 0] }, // Gruppenraum
    { hinge: [60.77, -48.62], close: [60.77, -47.6], into: [1, 0] }, // Konferenzraum (vom Treppenhaus)
    { hinge: [60.77, -50.49], close: [60.77, -49.64], into: [-1, 0] }, // Konferenzraum ↔ Teeküche
    { hinge: [58.88, -35.72], close: [58.88, -35.03], into: [-1, 0] }, // WC
    { hinge: [56.49, -36.12], close: [57.19, -36.12], into: [0, -1] }, // WC ↔ WC (Kabinen)
    { hinge: [58.88, -41.61], close: [58.88, -40.91], into: [-1, 0] }, // Sammlung
    { hinge: [60.6, -43.63], close: [59.83, -43.63], into: [0, 1] }, // Flurtür zum Treppenhaus (zweiflügelig)
    { hinge: [59.06, -43.63], close: [59.83, -43.63], into: [0, 1] },
    { hinge: [58.16, -48.98], close: [57.26, -48.98], into: [0, -1] }, // Lehrerzimmer
    { hinge: [51.43, -49.84], close: [51.43, -50.53], into: [1, 0] }, // Lehrerzimmer ↔ Informatik
    { hinge: [51.43, -48.71], close: [51.43, -47.73], into: [-1, 0] }, // Unterricht
  ],
  openings: [
    // Sofaecke: offen zum Flur (Raumgrenze nur für die Beschriftung)
    [[58.6, -32.16], [58.6, -33.9]],
    [[58.88, -39.33], [58.88, -40.13]], // WC barrierefrei (Schiebetür, ohne Türblatt gezeichnet)
    [[61.39, -20.14], [61.39, -18.94]], // Durchgang zu Haus 2 (Treppenraum Ost)
    // Flur am Verbindungsgang ↔ Verbindungsgang: offen angenommen wie im EG (Navigation 12/2026, bitte prüfen)
    [[61.47, -32], [64.62, -32]],
  ],
  walls: [
    // Trennwand zur Teeküche im Lehrerzimmer
    [[58.88, -50.72], [58.88, -53.92]],
  ],
  stairs: [
    { rect: [52.59, -46.92, 58.88, -45.63], up: "x" },
    // Treppe im Verbindungsgang (Südhälfte, neben der Rampe), steigt laut Lauflinie des Plans von 2024 zu Haus 2 hin
    { rect: [61.54, -25.8, 62.85, -22.4], up: "+y" },
  ],
  // Rampe im Verbindungsgang (Nordhälfte): Rahmen und Keil wie auf dem Fluchtplan von 2026
  lines: [
    [[64.55, -22.4], [62.85, -22.4], [62.85, -25.8], [64.55, -25.8]],
    [[64.55, -22.4], [63.7, -25.8], [62.85, -22.4]],
  ],
  safety: [
    { icon: "feuerloescher", at: [65.6, -33.0] },
    { icon: "feuerloescher", at: [65.6, -34.85] },
    { icon: "feuerloescher", at: [59.9, -35.6] },
    { icon: "feuerloescher", at: [54.6, -48.0] },
    { icon: "feuerloescher", at: [62.6, -28.0] },
    { icon: "brandmelder", at: [62.0, -20.8] },
  ],
}
