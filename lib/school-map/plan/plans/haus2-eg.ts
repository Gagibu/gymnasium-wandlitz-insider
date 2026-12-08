// Foyer + Haus 2, Erdgeschoss (Ebene 2) – nach Fluchtplan 2026 (02_Haus2/Haus2_EG-Ebene2_Fluchtplan_2026_Plan1v3.jpg),
// Sporttrakt und kleine Turnhalle nach 06_Sporttrakt_kleine_Turnhalle/Sporttrakt_EG-Ebene2_Fluchtplan_2026.jpg.
// Local metres in CAMPUS_FRAME (x along Haus 1, y towards the north-west side = "up" on the photo).
// The map outline of the Sporttrakt includes its roofed walkway; the real wall is at x = 25.64.
// Raumnummern 120–134 aus der isometrischen Übersicht (00_Uebersicht/Uebersicht_Raumnummern_isometrisch.jpg);
// Sekretariat 120 und Schulleiter 121 bestätigt die Etagentafel.

import { rect } from "../engine"
import { CAMPUS_FRAME } from "../frames"
import type { FloorPlan } from "../types"

export const haus2Eg: FloorPlan = {
  id: "h2-eg",
  replaces: ["haus2", "foyer"],
  buildingName: "Haus 2",
  floor: 2,
  frame: CAMPUS_FRAME,
  outline: [
    // Haus 2
    [[17.33, -15.2], [27.94, -15.2], [27.94, -13.22], [29.89, -13.22], [29.89, -15.2], [61.39, -15.2], [61.39, -25.12], [25.64, -25.12], [25.64, -43.14], [28.75, -43.14], [28.75, -53.18], [8.32, -53.18], [8.32, -43.14], [19.42, -43.14], [19.42, -25.12], [17.33, -25.12]],
    // Foyer (Eingangshalle) zwischen Haus 1 und Haus 2
    [[29.89, 0], [29.89, -1.95], [27.94, -1.95], [27.94, -15.2], [22.24, -15.2], [22.24, 0]],
  ],
  noWindows: [
    // end wall towards the Haus 5 connector (the connector itself is drawn by haus5-eg.ts)
    [[61.39, -25.12], [61.39, -18.76]],
    [[22.24, -15.2], [27.94, -15.2]],
    [[22.24, 0], [29.89, 0]],
  ],
  rooms: [
    { key: "foyer", name: "Foyer (Eingangshalle)", label: "Foyer", kind: "foyer", poly: rect(22.24, -15.2, 27.94, 0) },
    { key: "aufzug-foyer", name: "Aufzug Nord (Foyer)", kind: "aufzug", description: "Nördlicher Aufzug am Foyer, fährt über alle drei Ebenen (0–2). Im Brandfall nicht benutzen.", poly: rect(27.94, -1.95, 29.89, 0) },
    { key: "aufzug", name: "Aufzug Süd", kind: "aufzug", description: "Südlicher Aufzug an Haus 2, fährt nur zwischen Ebene 1 und Ebene 2. Im Brandfall nicht benutzen.", poly: rect(27.94, -15.2, 29.89, -13.22) },
    {
      key: "sekretariat",
      name: "Sekretariat mit Krankenzimmer",
      label: "Sekretariat",
      number: "120",
      kind: "buero",
      description: "Sekretariat (Raum 120) im Erdgeschoss von Haus 2; das Krankenzimmer gehört mit zum Sekretariat.",
      poly: rect(17.33, -20.16, 22.24, -15.2),
    },
    { key: "schulleitung", name: "Schulleitung", number: "121", kind: "buero", poly: rect(17.33, -25.12, 22.24, -20.16) },
    { key: "flur", name: "Flur", kind: "flur", poly: [[22.24, -15.2], [27.94, -15.2], [27.94, -18.21], [57.62, -18.21], [57.62, -20.16], [27.94, -20.16], [27.94, -25.12], [22.24, -25.12]] },
    { key: "medienraum", name: "Medienraum", number: "123", kind: "unterricht", poly: rect(27.94, -18.21, 34.34, -15.2) },
    { key: "lehrmittel-1", name: "Lehrmittel", number: "124", kind: "lager", poly: rect(34.34, -18.21, 38.64, -15.2) },
    // M | W wie im OG (Skizze des Nutzers)
    { key: "wc-h", name: "WC Herren", label: "WC-H", number: "125", kind: "wc", poly: rect(38.64, -18.21, 42.94, -15.2) },
    { key: "wc-d", name: "WC Damen", label: "WC-D", number: "126", kind: "wc", poly: rect(42.94, -18.21, 47.98, -15.2) },
    { key: "lehrmittel-2", name: "Lehrmittel 2", label: "Lehrmittel", number: "127", kind: "lager", poly: rect(47.98, -18.21, 53.23, -15.2) },
    { key: "vorbereitung", name: "Vorbereitung", number: "128", kind: "lager", poly: rect(53.23, -18.21, 57.62, -15.2) },
    { key: "treppe-ost", name: "Treppenhaus Ost", label: "Treppe O", kind: "treppe", poly: rect(57.62, -20.16, 61.39, -15.2) },
    { key: "unterricht-1", name: "Allg. Unterricht 1", label: "Unterricht", number: "134", kind: "unterricht", poly: rect(27.94, -25.12, 34.34, -20.16) },
    { key: "unterricht-2", name: "Allg. Unterricht 2", label: "Unterricht", number: "133", kind: "unterricht", poly: rect(34.34, -25.12, 40.92, -20.16) },
    { key: "unterricht-3", name: "Allg. Unterricht 3", label: "Unterricht", number: "132", kind: "unterricht", poly: rect(40.92, -25.12, 47.6, -20.16) },
    { key: "unterricht-4", name: "Allg. Unterricht 4", label: "Unterricht", number: "131", kind: "unterricht", poly: rect(47.6, -25.12, 54.27, -20.16) },
    { key: "unterricht-5", name: "Allg. Unterricht 5", label: "Unterricht", number: "130", kind: "unterricht", poly: rect(54.27, -25.12, 61.39, -20.16) },
    // Sporttrakt
    { key: "reinigung", name: "Reinigung", kind: "lager", poly: rect(19.42, -28.52, 22.24, -25.12) },
    { key: "flur-sporttrakt", name: "Flur Sporttrakt", label: "Flur", kind: "flur", poly: [[23.47, -43.14], [25.64, -43.14], [25.64, -25.12], [22.24, -25.12], [22.24, -28.52], [23.47, -28.52]] },
    { key: "umkleide-1", name: "Umkleide 1", label: "Umkleide", kind: "sonstiges", poly: rect(19.42, -43.14, 23.47, -41.53) },
    { key: "wc-sport-1", name: "WC Sporttrakt", label: "WC", kind: "wc", poly: rect(19.42, -41.53, 23.47, -40.28) },
    { key: "umkleide-2", name: "Umkleide 2", label: "Umkleide", kind: "sonstiges", poly: rect(19.42, -40.28, 23.47, -37.37) },
    { key: "technik-sport", name: "Technik Sporttrakt", label: "Technik", kind: "technik", poly: rect(21.55, -37.37, 23.47, -35.9) },
    { key: "wc-sport-2", name: "WC/Duschen 2", label: "WC", kind: "wc", poly: [[19.42, -37.37], [21.55, -37.37], [21.55, -35.9], [23.47, -35.9], [23.47, -34.45], [19.42, -34.45]] },
    // Umkleide 3 greift laut Plan 2026 am Flur um eine Achse nach Süden aus (L-Form)
    { key: "wc-sport-3", name: "WC/Duschen 3", label: "WC", kind: "wc", poly: [[19.42, -34.45], [23.47, -34.45], [23.47, -32.97], [21.47, -32.97], [21.47, -31.45], [19.42, -31.45]] },
    { key: "umkleide-3", name: "Umkleide 3", label: "Umkleide", kind: "sonstiges", poly: [[19.42, -31.45], [21.47, -31.45], [21.47, -32.97], [23.47, -32.97], [23.47, -28.52], [19.42, -28.52]] },
    // kleine Turnhalle
    { key: "turnhalle", name: "Kleine Turnhalle", label: "Turnhalle", number: "145", kind: "halle", poly: rect(8.32, -53.18, 25.9, -43.14) },
    { key: "geraete-1", name: "Geräteraum 1", label: "Geräte", kind: "lager", poly: rect(25.9, -53.18, 28.75, -45.94) },
    { key: "geraete-2", name: "Geräteraum 2", label: "Geräte", kind: "lager", poly: rect(25.9, -45.94, 28.75, -43.14) },
  ],
  doors: [
    { hinge: [22.48, 0], close: [23.16, 0], into: [0, -1] },
    { hinge: [23.85, 0], close: [23.16, 0], into: [0, -1] },
    { hinge: [26.07, 0], close: [26.75, 0], into: [0, -1] },
    { hinge: [27.43, 0], close: [26.75, 0], into: [0, -1] },
    { hinge: [22.24, -7.15], close: [22.24, -7.85], into: [-1, 0] },
    { hinge: [22.24, -8.54], close: [22.24, -7.85], into: [-1, 0] },
    { hinge: [22.82, -15.2], close: [23.39, -15.2], into: [0, 1] },
    { hinge: [23.95, -15.2], close: [23.39, -15.2], into: [0, 1] },
    { hinge: [24.6, -15.2], close: [25.13, -15.2], into: [0, 1] },
    { hinge: [25.66, -15.2], close: [25.13, -15.2], into: [0, 1] },
    { hinge: [26.2, -15.2], close: [26.77, -15.2], into: [0, 1] },
    { hinge: [27.33, -15.2], close: [26.77, -15.2], into: [0, 1] },
    { hinge: [22.24, -18.39], close: [22.24, -19.29], into: [1, 0] },
    { hinge: [21.65, -20.16], close: [20.77, -20.16], into: [0, -1] },
    { hinge: [27.94, -18.39], close: [27.94, -19.32], into: [-1, 0] },
    { hinge: [33.12, -18.21], close: [32.23, -18.21], into: [0, 1] },
    { hinge: [35.28, -18.21], close: [36.17, -18.21], into: [0, 1] },
    { hinge: [40.09, -18.21], close: [39.2, -18.21], into: [0, 1] },
    { hinge: [47.98, -18.21], close: [47.09, -18.21], into: [0, 1] },
    { hinge: [52.64, -18.21], close: [51.75, -18.21], into: [0, 1] },
    { hinge: [56.05, -18.21], close: [55.16, -18.21], into: [0, 1] },
    { hinge: [57.62, -19.98], close: [57.62, -19.08], into: [1, 0] },
    { hinge: [61.39, -20.07], close: [61.39, -19.05], into: [1, 0] },
    { hinge: [29.94, -20.16], close: [28.97, -20.16], into: [0, 1] },
    { hinge: [36.47, -20.16], close: [35.64, -20.16], into: [0, 1] },
    { hinge: [43.15, -20.16], close: [42.26, -20.16], into: [0, 1] },
    { hinge: [49.67, -20.16], close: [48.78, -20.16], into: [0, 1] },
    { hinge: [56.41, -20.16], close: [55.52, -20.16], into: [0, 1] },
    { hinge: [24.36, -25.12], close: [25.09, -25.12], into: [0, -1] },
    { hinge: [25.83, -25.12], close: [25.09, -25.12], into: [0, -1] },
    { hinge: [22.69, -25.12], close: [23.54, -25.12], into: [0, -1] },
    // Sporttrakt
    // Sporttrakt – Türen 12/2026 nach dem Plan 2026 (Sporttrakt_EG-Ebene2_Fluchtplan_2026.jpg) nachgemessen
    { hinge: [22.24, -27.75], close: [22.24, -26.85], into: [1, 0] }, // Reinigung
    { hinge: [25.64, -26.3], close: [25.64, -26.95], into: [1, 0] }, // Außentür (nach außen)
    { hinge: [25.64, -27.6], close: [25.64, -26.95], into: [1, 0] },
    { hinge: [23.6, -28.52], close: [24.62, -28.52], into: [0, 1] }, // Flurtür zum Sporttrakt
    { hinge: [23.47, -41.6], close: [23.47, -42.25], into: [-1, 0] }, // Umkleide 1
    { hinge: [22.7, -41.53], close: [22.0, -41.53], into: [0, 1] }, // WC (über Umkleide 1)
    { hinge: [23.47, -38.89], close: [23.47, -38.12], into: [-1, 0] }, // Umkleide 2
    { hinge: [21.47, -37.37], close: [20.73, -37.37], into: [0, 1] }, // WC/Duschen 2 (über Umkleide 2)
    { hinge: [21.77, -37.37], close: [22.47, -37.37], into: [0, 1] }, // Technik (über Umkleide 2)
    { hinge: [21.42, -31.45], close: [20.66, -31.45], into: [0, -1] }, // WC/Duschen 3 (über Umkleide 3)
    { hinge: [23.47, -29.62], close: [23.47, -30.42], into: [-1, 0] }, // Umkleide 3
    // kleine Turnhalle
    { hinge: [23.7, -43.14], close: [24.6, -43.14], into: [0, 1] }, // Halle -> Flur
    { hinge: [20.8, -53.18], close: [21.58, -53.18], into: [0, -1] }, // Notausgang (nach außen)
    { hinge: [22.36, -53.18], close: [21.58, -53.18], into: [0, -1] },
    { hinge: [25.9, -51.72], close: [25.9, -50.94], into: [-1, 0] }, // Geräteraum 1
    { hinge: [25.9, -44.51], close: [25.9, -45.21], into: [1, 0] }, // Geräteraum 2
  ],
  // Tor zwischen Halle und Geräteraum 1
  openings: [[[25.9, -48.65], [25.9, -47.08]]],
  stairs: [
    { rect: [22.38, -4.78, 23.51, -2.84], up: "y" },
    { rect: [22.65, -24.91, 23.61, -22.62], up: "y" },
    { rect: [26.54, -24.91, 27.7, -22.62], up: "y" },
    { rect: [60.2, -18.96, 61.24, -15.41], up: "y" },
  ],
  walls: [
    [[27.94, -18.21], [27.94, -18.39]],
    [[27.94, -19.32], [27.94, -20.16]],
    [[22.24, -25.12], [22.69, -25.12]],
    [[23.54, -25.12], [24.36, -25.12]],
    [[25.83, -25.12], [27.94, -25.12]],
    // Querwand mit Flurtür vor dem Sporttrakt
    [[24.62, -28.52], [25.64, -28.52]],
  ],
  lines: [
    [[22.24, -5.56], [20.39, -5.56], [20.39, -10.13], [22.24, -10.13]],
    [[22.24, -5.79], [20.62, -5.79], [20.62, -9.9], [22.24, -9.9]],
    [[22.24, -6.05], [20.98, -6.05], [20.98, -9.61], [22.24, -9.61]],
    // Vordach vor dem Sporttrakt
    [[25.64, -25.12], [27.94, -25.12], [27.94, -43.14], [25.64, -43.14]],
    // Tor
    [[25.9, -48.65], [27.0, -48.65], [27.0, -47.08], [25.9, -47.08]],
  ],
  safety: [
    { icon: "brandmelder", at: [23.98, -0.5] },
    { icon: "brandmelder", at: [24.67, -0.39] },
    { icon: "brandmelder", at: [23.13, -20.19] },
    { icon: "brandmelder", at: [27.08, -19.72] },
    { icon: "feuerloescher", at: [24.36, -22.35] },
    { icon: "brandmelder", at: [27.76, -20.27] },
    { icon: "feuerloescher", at: [28.91, -19.8] },
    { icon: "feuerloescher", at: [34.9, -19.56] },
    { icon: "brandmelder", at: [41.59, -18.7] },
    { icon: "feuerloescher", at: [42.27, -18.73] },
    { icon: "feuerloescher", at: [53.86, -18.45] },
    { icon: "brandmelder", at: [57, -19.59] },
    // Sporttrakt und kleine Turnhalle
    { icon: "feuerloescher", at: [23.96, -28.94] },
    { icon: "brandmelder", at: [25.0, -27.9] },
    { icon: "feuerloescher", at: [24.9, -42.4] },
    { icon: "brandmelder", at: [23.4, -43.9] },
    { icon: "brandmelder", at: [19.98, -52.35] },
    { icon: "feuerloescher", at: [26.4, -50.18] },
  ],
}
