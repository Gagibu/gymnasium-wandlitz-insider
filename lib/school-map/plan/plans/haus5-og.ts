// Haus 5, Obergeschoss (Ebene 3) – nach 08_Erweiterung_2024/Erweiterung_OG_Fluchtplan_2024_Plan5.jpg (+ Ausschnitte 1–4)
// und dem Fluchtplan „Schulgebäude 5, Obergeschoss, Stand Juli 2026“ (Pläne 1 und 2, Fotos des Nutzers).
// Die „Erweiterung 2024“ Plan 2 (EG) und Plan 5 (OG) ist Haus 5: der rote Bau in beiden Übersichtsplänen hängt am
// Ostende des Haus-2-Flügels, Verbindungsgang (Breite x 61,39–64,7), L-Form und Treppenlage stimmen mit `haus5-eg.ts`.
// Ausrichtung: Foto links = lokal +y (Richtung Haus 2), Foto oben = lokal +x (gegenüber dem EG-Foto um 180° gedreht).
// 12.12.2026 neu vermessen (drei Fotos perspektivisch entzerrt, siehe `haus5-eg.ts`): die Wände liegen genau über denen
// des Erdgeschosses. Vom Plan von 2026 stammen die Raumnamen (zweimal Allg. Unterricht mit mobiler Trennwand, Sammlung,
// Elektro, Heizung statt der vermuteten Nebentreppe, Lehrerzimmer, Informatik) sowie Feuerlöscher und Brandmelder; der
// von 2024 hat nur Möbel und Symbole. Wo Wände und Türen sich widersprechen, gilt der von 2024, denn der von 2026 ist
// offenbar über die Zeichnung des Erdgeschosses gelegt: Trennwand der Teeküche und die Türen von Lehrerzimmer, Teeküche
// und Sammlung liegen dort auf 0,15 genau auf der Wand und den Türen der DS-Sammlung und der Sammlung im EG.
// Die Heizung ist 2026 schmaler gezeichnet (Wand bei y −35,46 statt −35,75); das klärt der Nutzer vor Ort.
// Nach der Skizze des Nutzers (PDF 28.07.2026, Seite 8): Raum über dem Musikraum = Informatik 255, WCs oben = Damen.
// Die Skizze nennt außerdem 250–252 für die Ostseite – noch nicht zugeordnet (laut Nutzer sind es dort nur zwei Räume).
// Stand laut Nutzer (12/2026): Gruppen- und Konferenzraum trennt eine mobile Wand; der Besprechungsraum ist ein
// Lehrerzimmer mit kleiner Teeküche hinter der Trennwand; den „Nebenraum“ neben der Treppe gibt es nicht – dort ist
// Luftraum zum Treppenflur im EG; am Westende des Flurs steht die Sofaecke („Temu-Sofa“); im Verbindungsgang liegen
// Rampe (Osthälfte) und Treppe (Westhälfte) nebeneinander.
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
    // Verbindungsgang: liegt im Norden an der Stirnwand des Haus-2-Flügels; Fenster wie im EG
    [[61.39, -27.8], [61.39, -18.76]],
    [[61.39, -18.76], [62.2, -18.76]],
    [[64.7, -21.7], [64.7, -18.76]],
    [[64.7, -32], [64.7, -27.7]],
    // Elektro: nur das Fenster an der Längsseite
    [[64.7, -32], [66.67, -32]],
    // auf allen Plänen geschlossen: Nordwand des Flurs am Verbindungsgang, Nordwand der Informatik; in den Stirnwänden
    // von Informatik und Unterricht (Ost) sitzt jeweils nur ein Fenster
    [[55.59, -32], [61.39, -32]],
    [[45.24, -43.63], [51.57, -43.63]],
    [[45.24, -53.92], [48.2, -53.92]],
    [[63.2, -53.92], [66.67, -53.92]],
  ],
  rooms: [
    { key: "technik", name: "Elektro", kind: "technik", windows: 1, poly: rect(64.6, -34.3, 66.67, -32) },
    {
      key: "nebentreppe",
      name: "Heizung",
      kind: "technik",
      description: "Heizungsraum (Fluchtplan 2026); auf dem Plan von 2024 war hier eine schmale Treppe eingezeichnet.",
      poly: rect(60.66, -35.77, 66.67, -34.3),
    },
    // reicht zwischen den Wänden bis zur zurückgesetzten Flurtür
    { key: "vorflur", name: "Flur am Verbindungsgang", label: "Flur", kind: "flur", poly: [[58.8, -34.93], [60.66, -34.93], [60.66, -34.3], [64.6, -34.3], [64.6, -32], [58.8, -32]] },
    {
      key: "sofaecke",
      name: "Sofaecke („Temu-Sofa“)",
      label: "Temu-Sofa",
      kind: "flur",
      description: "Sitzecke mit Sofa am Westende des Flurs im Obergeschoss von Haus 5 – unter Schülern als „Temu-Sofa“ bekannt.",
      poly: rect(55.59, -34.3, 58.8, -32),
    },
    { key: "flur", name: "Flur", kind: "flur", poly: rect(58.8, -42.87, 60.66, -34.93) },
    {
      key: "gruppenraum",
      name: "Allg. Unterricht (West)",
      label: "Unterricht",
      kind: "unterricht",
      description: "Allgemeiner Unterrichtsraum; mit einer mobilen Trennwand zum Nachbarraum hin kombinierbar (früher als Gruppenraum geführt).",
      poly: rect(60.66, -43.85, 66.67, -35.77),
    },
    {
      key: "konferenzraum",
      name: "Allg. Unterricht (Ost)",
      label: "Unterricht",
      kind: "unterricht",
      description: "Allgemeiner Unterrichtsraum; mit einer mobilen Trennwand zum Nachbarraum hin kombinierbar (früher als Konferenzraum geführt).",
      poly: rect(60.66, -53.92, 66.67, -43.85),
    },
    { key: "wc-1", name: "WC Damen", label: "WC-D", kind: "wc", poly: rect(55.59, -36.15, 58.8, -34.3) },
    { key: "wc-2", name: "WC Damen (Kabinen)", label: "WC-D", kind: "wc", poly: rect(55.59, -38.45, 58.8, -36.15) },
    { key: "wc-3", name: "WC barrierefrei", label: "WC", kind: "wc", poly: rect(55.59, -40.35, 58.8, -38.45) },
    { key: "wc-4", name: "Sammlung", kind: "lager", description: "Sammlungsraum (Fluchtplan 2026; auf dem Plan von 2024 als WC gezeichnet).", poly: rect(55.59, -43.63, 58.8, -40.35) },
    {
      key: "treppenhaus",
      name: "Treppenhaus",
      label: "Treppe",
      kind: "treppe",
      poly: [[58.8, -42.87], [60.66, -42.87], [60.66, -48.85], [51.57, -48.85], [51.57, -45.65], [58.8, -45.65]],
    },
    {
      key: "lehrerzimmer",
      name: "Lehrerzimmer mit Teeküche",
      label: "Lehrerzimmer",
      kind: "buero",
      windows: 7,
      description: "Lehrerzimmer mit Besprechungstisch; hinter der Trennwand eine kleine Teeküche, dort ist laut Fluchtplan auch Erste-Hilfe-Material.",
      poly: rect(51.57, -53.92, 60.66, -48.85),
    },
    {
      key: "unterricht",
      name: "Informatik 255",
      label: "Informatik",
      number: "255",
      kind: "fachraum",
      description: "Informatikraum (laut Skizze des Nutzers); auf dem Fluchtplan mit Schulbänken gezeichnet, direkt über dem Musikraum 155.",
      poly: rect(45.24, -53.92, 51.57, -43.63),
    },
    { key: "verbindungsgang", name: "Verbindungsgang zu Haus 2", label: "Verbindungsgang", kind: "flur", poly: rect(61.39, -32, 64.7, -18.76) },
  ],
  // über dem Treppenflur des EG offen (auf dem Fluchtplan ein Raum ohne Tür)
  voids: [{ poly: rect(51.57, -45.65, 58.8, -43.63), label: "Luftraum" }],
  // mobile Trennwand zwischen Gruppen- und Konferenzraum
  partitions: [[[60.72, -43.85], [66.52, -43.85]]],
  doors: [
    // gemessen am 12.12.2026 als Lücken in den Wänden der entzerrten Fotos
    { hinge: [64.6, -33.7], close: [64.6, -32.92], into: [1, 0] }, // Elektro (Plan 2026)
    { hinge: [64.2, -34.3], close: [63.36, -34.3], into: [0, 1] }, // Heizung
    { hinge: [60.5, -34.93], close: [59.7, -34.93], into: [0, 1] }, // Flurtür (zweiflügelig)
    { hinge: [58.9, -34.93], close: [59.7, -34.93], into: [0, 1] },
    { hinge: [60.66, -36.54], close: [60.66, -37.32], into: [1, 0] }, // Gruppenraum
    { hinge: [60.66, -41.08], close: [60.66, -41.99], into: [1, 0] }, // Gruppenraum, Türblatt neben einem festen Glasteil (2024)
    { hinge: [60.66, -48.57], close: [60.66, -47.65], into: [1, 0] }, // Konferenzraum (vom Treppenhaus)
    { hinge: [60.66, -50.4], close: [60.66, -49.58], into: [-1, 0] }, // Konferenzraum ↔ Teeküche
    { hinge: [58.8, -35.85], close: [58.8, -35.1], into: [-1, 0] }, // WC
    { hinge: [56.42, -36.15], close: [57.22, -36.15], into: [0, -1] }, // WC ↔ WC (Kabinen)
    { hinge: [58.8, -40.2], close: [58.8, -39.44], into: [1, 0] }, // WC barrierefrei (schlägt in den Flur; 2024 halb unter einem Schild)
    { hinge: [58.8, -41.08], close: [58.8, -41.81], into: [-1, 0] }, // Sammlung
    { hinge: [60.5, -42.87], close: [59.7, -42.87], into: [0, -1] }, // Flurtür zum Treppenhaus (zweiflügelig)
    { hinge: [58.9, -42.87], close: [59.7, -42.87], into: [0, -1] },
    { hinge: [58.2, -48.85], close: [57.42, -48.85], into: [0, -1] }, // Lehrerzimmer
    { hinge: [51.57, -49.6], close: [51.57, -50.42], into: [1, 0] }, // Lehrerzimmer ↔ Informatik
    { hinge: [51.57, -48.55], close: [51.57, -47.67], into: [-1, 0] }, // Informatik
    { hinge: [61.39, -20.07], close: [61.39, -19.05], into: [1, 0] }, // Tür zu Haus 2 (Vorraum am Verbindungsgang), wie im EG
  ],
  openings: [
    // Sofaecke: offen zum Flur (Raumgrenze nur für die Beschriftung)
    [[58.8, -32.16], [58.8, -34.2]],
    // Flur am Verbindungsgang ↔ Verbindungsgang: offen, beide Pläne zeichnen hier weder Wand noch Tür
    [[61.47, -32], [64.54, -32]],
    // Glasfront vor dem Luftraum
    [[51.75, -43.63], [55.3, -43.63]],
  ],
  walls: [
    // Trennwand zur Teeküche im Lehrerzimmer
    [[58.87, -50.53], [58.87, -53.92]],
  ],
  stairs: [
    // Haupttreppe mit Zwischenpodest: steigt nach Westen und endet vor der Wand zur Informatik
    { rect: [55.8, -46.97, 58.8, -45.65], up: "-x" },
    { rect: [52.8, -46.97, 54.85, -45.65], up: "-x" },
    // Treppe im Verbindungsgang (Westhälfte, neben der Rampe): kommt aus dem EG und steigt zu Haus 2 hin (Lauflinie
    // im Plan von 2024; siehe `haus5-eg.ts`)
    { rect: [61.6, -27.25, 62.9, -24.4], up: "+y" },
    { rect: [61.6, -23.26, 62.9, -21.5], up: "+y" },
  ],
  lines: [
    // Podeste zwischen den Läufen der beiden Treppen
    [[54.85, -45.65], [55.8, -45.65]],
    [[54.85, -46.97], [55.8, -46.97]],
    [[61.6, -24.4], [61.6, -23.26]],
    [[62.9, -24.4], [62.9, -23.26]],
    // Rampe im Verbindungsgang (Osthälfte): Rahmen und Keil mit der Spitze oben (bei Haus 5), Lage nach dem Plan von
    // 2024. Sie gleicht aus, dass das OG von Haus 5 zwei Steigungen höher liegt als das von Haus 2.
    [[64.5, -21.96], [63.05, -21.96], [63.05, -27.2], [64.5, -27.2]],
    [[64.5, -21.96], [63.78, -27.2], [63.05, -21.96]],
    // Glasfront vor dem Luftraum
    [[51.75, -43.57], [55.3, -43.57]],
    [[51.75, -43.69], [55.3, -43.69]],
  ],
  safety: [
    { icon: "feuerloescher", at: [65.9, -32.65] },
    { icon: "feuerloescher", at: [65.95, -34.95] },
    { icon: "feuerloescher", at: [60.05, -35.5] },
    { icon: "feuerloescher", at: [57.05, -48.2] },
    { icon: "feuerloescher", at: [62.2, -28.0] },
    { icon: "brandmelder", at: [62.2, -20.9] },
    { icon: "brandmelder", at: [52.1, -47.1] },
  ],
}
