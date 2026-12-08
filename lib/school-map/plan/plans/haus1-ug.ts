// Haus 1, Untergeschoss (Ebene 1) – nach 01_Haus1/Haus1_UG-Ebene1_Fluchtplan_2011_Plan1v2.jpg.
// Der Plan hängt um 180° gedreht: Foto oben = Süden (lokal −y), Foto rechts = Westen (lokal −x).
// Lage aus drei unabhängigen Merkmalen: der Gang mit den Treppenräumen liegt unter dem Foyer (Umriss "Foyer2"),
// der frühere Fachraum Musik (heute Kunst 2, 013) ragt genau wie der Vorbau von Haus 1 (x 14,23–22,43) 2,4 m nach Norden heraus, und die drei
// Ausgänge der Cafeteria liegen dort, wo der Gang von Haus 3 an Haus 1 anschließt.
// Umrechnung der Foto-Pixel (stückweise linear, Anker an diesen Merkmalen):
//   y = (py − 528)·0,03943 (Südwand py 528 → 0, Nordwand py 790 → 10,33)
//   x: px 693 → 22,43, px 881 → 14,23, px 1252 → 1,65 (Westwand von Haus 1 wie in EG/OG; die Außentreppe davor
//   reicht dort bis x 0), sonst 0,039 m/px
//   Gang: x = 27,94 − (px − 535)·0,04014, y = −(528 − py)·0,0375 (Querwand zum Verbinder bei −10,8,
//   wie auf dem Verbinder-Plan). Treppe im Gang nachgeprüft (12/2026) mit dem schärferen
//   09_Verbinder/Verbinder_UG-Ebene1_Fluchtplan_2011_Ausschnitt.jpg (y = −10,8 + (px − 1005)·0,0193,
//   x = 22,24 + (py − 265)·0,02327): Stufenband über die ganze Breite, dann der Lauf an der Westwand nach Norden
//   hinauf (Fluchtrichtung) bis zur Tür bei y −1,63.
// Westlich von Haus 1 liegt ein Kelleranbau (Lager, x −5,68 … 1,65) mit Außentreppe – auch die isometrische Übersicht
// zeigt das Untergeschoss dort länger als das Erdgeschoss.
// Ostteil (ab x 28,98) seit 12/2026 nach dem neuen Fluchtplan „Schulgebäude 1, Untergeschoss, Stand Juli 2026,
// Plan 1 von 2“ (Foto des Nutzers, gleiche Ausrichtung wie 2011): x = 22,43 + (1190 − px)/39,49 (Westwand der Halle
// px 1190, Ostwand px 414), y = (py − 844)/38,14 (Südwand py 844, Nordwand py 1238). Die Küche liegt danach auf 0,2 m
// dort, wo sie nach dem Plan von 2011 eingezeichnet war. Neu: Speiseraum, Flur nach Osten mit Ausgang, Kiosk,
// Umkleide und zwei WCs; die Halle mit den Stützen (Cafeteria) reicht bis zur Flurtür bei x 36,1.
// Local metres in CAMPUS_FRAME.

import { rect } from "../engine"
import { CAMPUS_FRAME } from "../frames"
import type { FloorPlan } from "../types"

export const haus1Ug: FloorPlan = {
  id: "h1-ug",
  replaces: ["haus1", "Foyer2", "L1oB"],
  buildingName: "Haus 1",
  floor: 1,
  frame: CAMPUS_FRAME,
  outline: [
    [
      [-5.68, 0], [22.24, 0], [22.24, -10.8], [27.94, -10.8], [27.94, -1.95], [29.89, -1.95], [29.89, 0], [42.08, 0], [42.08, 10.33], [22.43, 10.33],
      [22.43, 12.74], [14.23, 12.74], [14.23, 10.33], [1.65, 10.33], [1.65, 11.51], [-5.68, 11.51],
    ],
  ],
  noWindows: [
    // Gang unter dem Foyer: Westwand im Erdreich, Querwand zum Verbinder
    [[22.24, -10.8], [22.24, 0]],
    [[22.24, -10.8], [27.94, -10.8]],
    // Kelleranbau: Westwand ohne Fenster
    [[-5.68, 0], [-5.68, 11.51]],
    [[22.43, 10.33], [22.43, 12.74]],
    // Cafeteria-Nordwand: dort schließen der Gang zu Haus 3 und der Flur des Essenraums an
    [[23.77, 10.33], [28.92, 10.33]],
  ],
  rooms: [
    // Gang unter dem Foyer (Verbindung zu Haus 2 über den Verbinder)
    { key: "treppenraum-nord", name: "Treppenraum (am Haus 1)", label: "Treppenraum", kind: "treppe", poly: rect(22.24, -5.88, 27.94, 0) },
    { key: "treppenraum-sued", name: "Treppenraum (am Verbinder)", label: "Treppenraum", kind: "treppe", poly: rect(22.24, -10.8, 25.45, -5.88) },
    { key: "pumi", name: "Putzmittelraum", label: "Pumi", kind: "lager", poly: rect(25.45, -10.8, 27.94, -9.07) },
    { key: "wc-d", name: "WC Damen", label: "WC-D", kind: "wc", poly: rect(25.45, -9.07, 27.94, -5.88) },
    // nördlicher Aufzug (Foyer): fährt als einziger bis ins Untergeschoss, Tür zum Treppenraum
    { key: "aufzug", name: "Aufzug Nord (Foyer)", kind: "aufzug", description: "Nördlicher Aufzug am Foyer, fährt über alle drei Ebenen (0–2). Im Brandfall nicht benutzen.", poly: rect(27.94, -1.95, 29.89, 0) },
    // Mitteltrakt, Südreihe (Foto oben)
    // Nutzungen und Nummern nach der Skizze des Nutzers (PDF 28.07.2026, Seite 8): beide Vorbereitungsräume gehören
    // heute zu Kunst, der Werkstattbereich ist der Hausmeister; die großen Räume sind 011 (Kunst) und 013.
    {
      key: "vorb-kunst-2",
      name: "Vorbereitung Kunst 2",
      label: "Vorb. Kunst",
      kind: "lager",
      description: "Vorbereitungsraum für den zweiten Kunstraum (013); auf dem Fluchtplan von 2011 noch als Vorbereitung/Sammlung Musik eingetragen.",
      poly: rect(18.24, 0, 22.43, 3.37),
    },
    { key: "vorb-kunst", name: "Vorbereitung Kunst", label: "Vorb. Kunst", kind: "lager", poly: rect(14.23, 0, 18.24, 3.37) },
    { key: "serverraum", name: "Serverraum", kind: "technik", windows: 1, poly: [[14.23, 0], [14.23, 3.37], [12.31, 3.37], [12.31, 2.29], [11.35, 2.29], [11.35, 0]] },
    { key: "wc", name: "WC", kind: "wc", poly: rect(10.23, 0, 11.35, 2.29) },
    { key: "vorraum", name: "Vorraum", kind: "flur", poly: [[10.23, 0], [8.1, 0], [8.1, 3.37], [12.31, 3.37], [12.31, 2.29], [10.23, 2.29]] },
    { key: "werkstatt", name: "Hausmeister/Werkstatt", label: "Hausmeister", kind: "sonstiges", windows: 2, poly: [[1.65, 0], [8.1, 0], [8.1, 3.25], [7.48, 3.25], [7.48, 5.13], [1.65, 5.13]] },
    { key: "har-elektro", name: "HAR-Elektro (Hausanschlussraum)", label: "HAR-Elektro", kind: "technik", poly: rect(8.23, 3.37, 11.31, 5.13) },
    { key: "flur", name: "Flur", kind: "flur", poly: rect(11.31, 3.37, 22.43, 5.13) },
    // Nordreihe (Foto unten)
    {
      key: "kunst-2",
      name: "Fachraum Kunst 2 (013)",
      label: "Kunst 2",
      number: "013",
      kind: "fachraum",
      description:
        "Zweiter Kunstraum (Raum 013, vom Nutzer bestätigt). Auf dem Fluchtplan von 2011 war hier noch der Fachraum Musik; Musik ist inzwischen in Haus 5 (Raum 155).",
      poly: rect(14.23, 5.13, 22.43, 12.74),
    },
    { key: "kunst", name: "Fachraum Kunst 011", label: "Kunst", number: "011", kind: "fachraum", poly: [[4.92, 5.13], [7.48, 5.13], [7.48, 6.11], [8.23, 6.11], [8.23, 5.13], [14.23, 5.13], [14.23, 10.33], [4.92, 10.33]] },
    { key: "vorb-sammlung", name: "Vorbereitung/Sammlung", label: "Vorb./Sammlung", kind: "lager", poly: rect(1.65, 5.13, 4.92, 10.33) },
    // Ostteil: Halle mit Stützen (Cafeteria, Raum 002 laut Etagentafel „Cafeteria/Kiosk“), Küche, Speiseraum, Kiosk
    {
      key: "cafeteria",
      name: "Cafeteria",
      number: "002",
      kind: "halle",
      description:
        "Halle mit Stützen im Untergeschoss von Haus 1 (Raum 002, „Cafeteria/Kiosk“) am Gang unter dem Foyer; daneben Küche mit Essenausgabe, Speiseraum und Kiosk, drei Ausgänge ins Freie auf der Nordseite.",
      poly: [[22.43, 0], [36.1, 0], [36.1, 5.0], [28.98, 5.0], [28.98, 10.33], [22.43, 10.33]],
    },
    { key: "kueche", name: "Küche/Essenausgabe", label: "Küche", kind: "sonstiges", poly: rect(28.98, 5.0, 34.2, 10.33) },
    {
      key: "speiseraum",
      name: "Speiseraum",
      kind: "sonstiges",
      description: "Speiseraum am Ostende des Untergeschosses von Haus 1, neben der Küche mit Essenausgabe (Fluchtplan 2026).",
      poly: rect(34.2, 5.0, 42.08, 10.33),
    },
    { key: "flur-ost", name: "Flur Ost", label: "Flur", kind: "flur", poly: rect(36.1, 3.25, 42.08, 5.0) },
    { key: "kiosk", name: "Kiosk", kind: "sonstiges", description: "Kiosk an der Halle (Cafeteria) im Untergeschoss von Haus 1.", poly: rect(36.1, 0, 38.0, 3.25) },
    { key: "umkleide", name: "Umkleide", kind: "sonstiges", poly: rect(38.0, 0, 39.9, 3.25) },
    { key: "wc-ost-1", name: "WC", kind: "wc", poly: rect(39.9, 0, 42.08, 1.6) },
    { key: "wc-ost-2", name: "WC", kind: "wc", poly: rect(39.9, 1.6, 42.08, 3.25) },
    // Kelleranbau westlich von Haus 1
    { key: "lagerraum-1", name: "Lagerraum 1", label: "Lager", kind: "lager", poly: rect(-5.68, 0, 1.65, 2.84) },
    { key: "lager", name: "Lager", kind: "lager", poly: rect(-1.7, 2.84, 1.65, 11.51) },
    { key: "lagerraum-2", name: "Lagerraum 2", label: "Lager", kind: "lager", poly: rect(-5.68, 2.84, -1.7, 5.68) },
    { key: "lagerraum-3", name: "Lagerraum 3", label: "Lager", kind: "lager", poly: rect(-5.68, 5.68, -1.7, 8.64) },
    { key: "lagerraum-4", name: "Lagerraum 4", label: "Lager", kind: "lager", poly: rect(-5.68, 8.64, -1.7, 11.51) },
  ],
  doors: [
    // Gang
    { hinge: [25.33, -10.8], close: [24.37, -10.8], into: [0, 1] }, // vom Verbinder (Archiv)
    { hinge: [25.45, -10.57], close: [25.45, -9.97], into: [1, 0] }, // Pumi
    { hinge: [25.45, -7.61], close: [25.45, -8.29], into: [1, 0] }, // WC-D
    { hinge: [22.47, -1.63], close: [23.45, -1.63], into: [0, 1] }, // Tür am oberen Ende des Treppenlaufs
    // drei zweiflügelige Türen zur Cafeteria
    { hinge: [27.26, 0], close: [26.62, 0], into: [0, -1] },
    { hinge: [25.93, 0], close: [26.62, 0], into: [0, -1] },
    { hinge: [25.65, 0], close: [25.01, 0], into: [0, -1] },
    { hinge: [24.41, 0], close: [25.01, 0], into: [0, -1] },
    { hinge: [24.05, 0], close: [23.36, 0], into: [0, -1] },
    { hinge: [22.72, 0], close: [23.36, 0], into: [0, -1] },
    // Mitteltrakt
    { hinge: [22.43, 4.81], close: [22.43, 3.82], into: [1, 0] }, // Flur → Cafeteria
    { hinge: [20.03, 3.37], close: [20.9, 3.37], into: [0, -1] }, // Vorb. Kunst 2
    { hinge: [16.06, 3.37], close: [16.89, 3.37], into: [0, -1] }, // Vorb. Kunst
    { hinge: [12.57, 3.37], close: [13.21, 3.37], into: [0, -1] }, // Serverraum
    { hinge: [12.23, 3.37], close: [11.55, 3.37], into: [0, -1] }, // Vorraum
    { hinge: [10.23, 0.87], close: [10.23, 1.5], into: [-1, 0] }, // WC
    { hinge: [8.1, 2.64], close: [8.1, 1.85], into: [1, 0] }, // Werkstatt
    { hinge: [11.31, 3.82], close: [11.31, 4.65], into: [-1, 0] }, // HAR-Elektro
    { hinge: [12.53, 5.13], close: [13.21, 5.13], into: [0, -1] }, // Kunst
    { hinge: [20.03, 5.13], close: [20.82, 5.13], into: [0, -1] }, // Kunst 2 (013)
    { hinge: [4.92, 5.99], close: [4.92, 6.78], into: [1, 0] }, // Kunst ↔ Vorb./Sammlung
    { hinge: [2.56, 10.33], close: [3.31, 10.33], into: [0, 1] }, // Ausgang Vorb./Sammlung
    { hinge: [1.65, 3.51], close: [1.65, 4.34], into: [-1, 0] }, // Werkstatt → Lager
    { hinge: [34.0, 5.0], close: [33.2, 5.0], into: [0, 1] }, // Küche
    // Ostteil (Fluchtplan 2026)
    { hinge: [36.1, 4.95], close: [36.1, 4.1], into: [1, 0] }, // Flurtür zwischen Halle und Flur Ost
    { hinge: [38.2, 5.0], close: [39.0, 5.0], into: [0, 1] }, // Speiseraum
    { hinge: [36.2, 3.25], close: [36.95, 3.25], into: [0, -1] }, // Kiosk (auf dem Foto vom Standort-Zeichen verdeckt, angenommen)
    { hinge: [39.8, 3.25], close: [39.05, 3.25], into: [0, -1] }, // Umkleide
    { hinge: [39.95, 3.25], close: [40.75, 3.25], into: [0, -1] }, // WC (vorn)
    { hinge: [41.75, 1.6], close: [40.95, 1.6], into: [0, -1] }, // WC (hinten, durch das vordere)
    { hinge: [42.08, 4.95], close: [42.08, 4.1], into: [1, 0] }, // Ausgang Ost
    // Ausgänge der Cafeteria (zweiflügelig, nach außen)
    { hinge: [28.48, 10.33], close: [27.66, 10.33], into: [0, 1] },
    { hinge: [26.84, 10.33], close: [27.66, 10.33], into: [0, 1] },
    { hinge: [26.45, 10.33], close: [25.57, 10.33], into: [0, 1] },
    { hinge: [24.69, 10.33], close: [25.57, 10.33], into: [0, 1] },
    { hinge: [24.5, 10.33], close: [23.68, 10.33], into: [0, 1] },
    { hinge: [22.86, 10.33], close: [23.68, 10.33], into: [0, 1] },
    // Kelleranbau
    { hinge: [0.36, 2.84], close: [-0.42, 2.84], into: [0, 1] }, // Lagerraum 1
    { hinge: [-1.7, 3.75], close: [-1.7, 4.61], into: [1, 0] }, // Lagerraum 2
    { hinge: [-1.7, 6.78], close: [-1.7, 7.65], into: [1, 0] }, // Lagerraum 3
    { hinge: [-1.7, 9.82], close: [-1.7, 10.65], into: [1, 0] }, // Lagerraum 4
    { hinge: [1.26, 11.51], close: [0.48, 11.51], into: [0, 1] }, // Ausgang (zweiflügelig)
    { hinge: [-0.3, 11.51], close: [0.48, 11.51], into: [0, 1] },
  ],
  stairs: [
    // Stufenband über die ganze Gangbreite, dann der Lauf an der Westwand nach Norden hinauf bis zur Tür
    { rect: [22.36, -6.27, 25.38, -5.78], up: "y" },
    { rect: [22.47, -5.78, 23.52, -1.63], up: "+y" },
    // Außentreppe vor dem Ausgang des Kelleranbaus, steigt nach Westen
    { rect: [-5.68, 11.6, -0.3, 13.49], up: "-x" },
  ],
  walls: [
    // Treppenschacht im Treppenraum
    [[23.52, -5.78], [23.52, -1.63], [23.45, -1.63]],
    // Kabinen im WC-D
    [[26.86, -5.88], [26.86, -7.45], [25.45, -7.45]],
    [[26.86, -6.75], [25.45, -6.75]],
    // Mauerzunge in der Werkstatt
    [[5.72, 0], [5.72, 1.85]],
  ],
  lines: [
    // Podest vor dem Ausgang des Kelleranbaus
    [[1.35, 11.51], [1.35, 13.49], [-0.3, 13.49]],
  ],
  safety: [
    { icon: "feuerloescher", at: [24.9, -9.0] },
    { icon: "feuerloescher", at: [22.65, -0.95] },
    { icon: "brandmelder", at: [24.6, -1.05] },
    { icon: "brandmelder", at: [25.0, 0.9] },
    { icon: "feuerloescher", at: [21.5, 4.25] },
    { icon: "feuerloescher", at: [11.8, 3.85] },
    { icon: "feuerloescher", at: [11.8, 4.7] },
    { icon: "feuerloescher", at: [2.3, 2.6] },
    { icon: "feuerloescher", at: [0.9, 10.3] },
    { icon: "brandmelder", at: [32.6, 4.2] },
    { icon: "feuerloescher", at: [31.6, 4.2] },
    { icon: "brandmelder", at: [24.8, 9.6] },
    { icon: "feuerloescher", at: [41.6, 3.8] },
    { icon: "brandmelder", at: [39.6, 4.6] },
  ],
}
