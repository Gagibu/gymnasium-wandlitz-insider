// Haus 1, Untergeschoss (Ebene 1) – nach 01_Haus1/Haus1_UG-Ebene1_Fluchtplan_2011_Plan1v2.jpg.
// Der Plan hängt um 180° gedreht: Foto oben = Süden (lokal −y), Foto rechts = Westen (lokal −x).
// Lage aus drei unabhängigen Merkmalen: der Gang mit den Treppenräumen liegt unter dem Foyer (Umriss "Foyer2"),
// der frühere Fachraum Musik (heute Kunst 2, 013) ragt genau wie der Vorbau von Haus 1 (x 14,23–22,43) 2,4 m nach Norden heraus, und die drei
// Ausgänge der Cafeteria liegen dort, wo der Gang von Haus 3 an Haus 1 anschließt.
// Umrechnung der Foto-Pixel (stückweise linear, Anker an diesen Merkmalen):
//   y = (py − 528)·0,03943 (Südwand py 528 → 0, Nordwand py 790 → 10,33)
//   x: px 693 → 22,43, px 879 → 14,23, px 1247 → 0 (Westwand von Haus 1), px 1435 → −7,33, alles Wandmitten. Bis
//   13.12.2026 galt die Westwand als x 1,65 (die Außentreppe davor war in den Umriss eingerechnet), damit war der Westteil
//   um 12 % gestaucht. Mit x 0 haben alle Teile denselben Maßstab (0,0382 … 0,0392 m je Pixel), der Schacht und die Wand
//   x 7,13 stehen genau unter denen im EG, und der Kelleranbau endet an der Westkante der Terrasse im Luftbild (x −7,2)
//   Gang: x = 27,94 − (px − 535)·0,04014, y = −(528 − py)·0,0375 (Querwand zum Verbinder bei −10,8,
//   wie auf dem Verbinder-Plan). Treppe und WC im Gang 12/2026 auf drei Plänen neu gemessen: 2011 (dieses Foto), 2011 im
//   schärferen 09_Verbinder/Verbinder_UG-Ebene1_Fluchtplan_2011_Ausschnitt.jpg (x = 22,24 + (py − 258)·0,02167,
//   y = −10,8 + (px − 1005)·0,01849 – die Südwand von Haus 1 liegt dort bei px 1588) und 2026 (Foto siehe Ostteil,
//   x = 27,94 − (px − 953,5)·0,02801, y = −(843,5 − py)·0,0246). Nebeneinander liegen im Westen die Treppe ins Foyer
//   (beginnt auf der Verbinder-Seite und steigt nach Norden) und im Osten drei Stufen, die nach Süden steigen: Die
//   Verbinder-Seite des Gangs liegt höher als die Seite an Haus 1.
// Westlich von Haus 1 liegt ein Kelleranbau (Lager, x −7,33 … 0) mit Außentreppe – auch die isometrische Übersicht
// zeigt das Untergeschoss dort länger als das Erdgeschoss. Auf seinem Dach liegt die Terrasse am Ausgang West.
// Ostteil (ab x 28,87) seit 12/2026 nach dem neuen Fluchtplan „Schulgebäude 1, Untergeschoss, Stand Juli 2026,
// Plan 1 von 2“ (Foto des Nutzers, gleiche Ausrichtung wie 2011): x = 22,43 + (1190 − px)/39,49 (Westwand der Halle
// px 1190, Ostwand px 414), y = (py − 844)/37,85 (Südwand py 844, Nordwand py 1235). Die Küche liegt danach auf 0,2 m
// dort, wo sie nach dem Plan von 2011 eingezeichnet war. Neu: Speiseraum, Flur nach Osten mit Ausgang, Kiosk,
// Umkleide und zwei WCs; die Halle mit den Stützen (Cafeteria) reicht bis zur Flurtür bei x 36,1.
// Local metres in CAMPUS_FRAME.

import { rect } from "../engine"
import { CAMPUS_FRAME } from "../frames"
import type { FloorPlan } from "../types"

export const haus1Ug: FloorPlan = {
  id: "h1-ug",
  replaces: ["haus1", "Foyer2"],
  buildingName: "Haus 1",
  floor: 1,
  frame: CAMPUS_FRAME,
  outline: [
    [
      [-7.33, 0], [22.24, 0], [22.24, -10.8], [27.94, -10.8], [27.94, -1.95], [29.89, -1.95], [29.89, 0], [42.08, 0], [42.08, 10.33], [22.43, 10.33],
      [22.43, 12.74], [14.23, 12.74], [14.23, 10.33], [0, 10.33], [0, 11.51], [-7.33, 11.51],
    ],
  ],
  noWindows: [
    // Gang unter dem Foyer: Westwand im Erdreich, Querwand zum Verbinder
    [[22.24, -10.8], [22.24, 0]],
    [[22.24, -10.8], [27.94, -10.8]],
    // Kelleranbau: Westwand ohne Fenster; Lagerraum 1 und 4 haben nur je ein Fenster im Ostteil ihrer Außenwand
    [[-7.33, 0], [-7.33, 11.51]],
    [[-7.33, 0], [-3.95, 0]],
    [[-7.33, 11.51], [-4.75, 11.51]],
    [[0, 10.33], [0, 11.51]],
    // Werkstatt: ein Fenster auf jeder Seite der Mauerzunge
    [[0, 0], [1.41, 0]],
    [[4.02, 0], [5.26, 0]],
    // Kunst: geschlossene Wandstücke zwischen den sechs Fenstern
    [[6.57, 10.33], [7.51, 10.33]],
    [[10.69, 10.33], [10.86, 10.33]],
    // Kunst 2: Seitenwände des Vorbaus (das Westfenster von 2011 fehlt auf dem Plan von 2026)
    [[22.43, 10.33], [22.43, 12.74]],
    [[14.23, 10.33], [14.23, 12.74]],
    // Cafeteria-Nordwand: dort schließen der Gang zu Haus 3 und der Flur des Essenraums an; Küche und Speiseraum haben
    // zwei und drei Fenster, die Ecken sind geschlossen (Plan 2026)
    [[23.77, 10.33], [29.8, 10.33]],
    [[40.25, 10.33], [42.08, 10.33]],
    // WC an der Umkleide: Südwand geschlossen, nur ein kleines Fenster nach Osten (Plan 2026)
    [[39.9, 0], [42.08, 0]],
  ],
  rooms: [
    // Gang unter dem Foyer (Verbindung zu Haus 2 über den Verbinder)
    { key: "treppenraum-nord", name: "Treppenraum (am Haus 1)", label: "Treppenraum", kind: "treppe", windows: 2, poly: rect(22.24, -5.88, 27.94, 0) },
    { key: "treppenraum-sued", name: "Treppenraum (am Verbinder)", label: "Treppenraum", kind: "treppe", poly: rect(22.24, -10.8, 25.45, -5.88) },
    { key: "pumi", name: "Putzmittelraum", label: "Pumi", kind: "lager", poly: rect(25.45, -10.8, 27.94, -9.07) },
    { key: "wc-d", name: "WC Damen", label: "WC-D", kind: "wc", windows: 2, poly: rect(25.45, -9.07, 27.94, -5.88) },
    // nördlicher Aufzug (Foyer): fährt als einziger bis ins Untergeschoss, Tür zum Treppenraum
    { key: "aufzug", name: "Aufzug Nord (Foyer)", kind: "aufzug", description: "Nördlicher Aufzug am Foyer, fährt über alle drei Ebenen (0–2). Im Brandfall nicht benutzen.", poly: rect(27.94, -1.95, 29.89, 0) },
    // Nummern 004–006, 008, 012, 014 und 015: isometrische Übersicht (nicht maßstäblich, aber die Räume liegen dort in
    // derselben Reihenfolge; 011 und 013 daraus hat der Nutzer bestätigt). Unsicher und darum nicht eingetragen: 007
    // (wohl HAR-Elektro) und 017, 019, 020 (wohl WC, Umkleide, Kiosk)
    // Mitteltrakt, Südreihe (Foto oben)
    // Nutzungen und Nummern nach der Skizze des Nutzers (PDF 28.07.2026, Seite 8): beide Vorbereitungsräume gehören
    // heute zu Kunst, der Werkstattbereich ist der Hausmeister; die großen Räume sind 011 (Kunst) und 013.
    {
      key: "vorb-kunst-2",
      name: "Vorbereitung Kunst 2",
      label: "Vorb. Kunst",
      number: "004",
      kind: "lager",
      description: "Vorbereitungsraum für den zweiten Kunstraum (013); auf dem Fluchtplan von 2011 noch als Vorbereitung/Sammlung Musik eingetragen.",
      poly: rect(18.24, 0, 22.43, 3.37),
    },
    { key: "vorb-kunst", name: "Vorbereitung Kunst", label: "Vorb. Kunst", number: "005", kind: "lager", poly: rect(14.23, 0, 18.24, 3.37) },
    { key: "serverraum", name: "Serverraum", number: "006", kind: "technik", windows: 1, poly: [[14.23, 0], [14.23, 3.37], [12.06, 3.37], [12.06, 2.29], [10.86, 2.29], [10.86, 0]] },
    { key: "wc", name: "WC", kind: "wc", windows: 1, poly: rect(9.61, 0, 10.86, 2.29) },
    { key: "vorraum", name: "Vorraum", kind: "flur", poly: [[9.61, 0], [7.13, 0], [7.13, 3.37], [12.06, 3.37], [12.06, 2.29], [9.61, 2.29]] },
    { key: "werkstatt", name: "Hausmeister/Werkstatt", label: "Hausmeister", number: "008", kind: "sonstiges", windows: 1, poly: [[0, 0], [7.13, 0], [7.13, 3.25], [6.52, 3.25], [6.52, 5.13], [0, 5.13]] },
    { key: "har-elektro", name: "HAR-Elektro (Hausanschlussraum)", label: "HAR-Elektro", kind: "technik", poly: rect(7.31, 3.37, 10.86, 5.13) },
    // Ostende 12/2026 berichtigt: Die Flurtür sitzt bei x 21,8, davor bleibt eine Nische der Halle (Pläne 2011 und 2026)
    { key: "flur", name: "Flur", kind: "flur", poly: rect(10.86, 3.37, 21.8, 5.13) },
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
    { key: "kunst", name: "Fachraum Kunst 011", label: "Kunst", number: "011", kind: "fachraum", windows: 2, poly: [[3.53, 5.13], [6.52, 5.13], [6.52, 5.65], [7.31, 5.65], [7.31, 5.13], [14.23, 5.13], [14.23, 10.33], [3.53, 10.33]] },
    { key: "vorb-sammlung", name: "Vorbereitung/Sammlung", label: "Vorb./Sammlung", number: "012", kind: "lager", poly: rect(0, 5.13, 3.53, 10.33) },
    // Ostteil: Halle mit Stützen (Cafeteria, Raum 002 laut Etagentafel „Cafeteria/Kiosk“), Küche, Speiseraum, Kiosk
    {
      key: "cafeteria",
      name: "Cafeteria",
      number: "002",
      kind: "halle",
      description:
        "Halle mit Stützen im Untergeschoss von Haus 1 (Raum 002, „Cafeteria/Kiosk“) am Gang unter dem Foyer; daneben Küche mit Essenausgabe, Speiseraum und Kiosk, auf der Nordseite drei Doppeltüren: zur Mensa, zum Gang nach Haus 3 und ins Freie.",
      poly: [[22.43, 0], [36.1, 0], [36.1, 5.19], [28.87, 5.19], [28.87, 10.33], [22.43, 10.33], [22.43, 5.13], [21.8, 5.13], [21.8, 3.37], [22.43, 3.37]],
    },
    // Küche und Speiseraum 12/2026 nachgemessen (Plan 2026): Südwand y 5,19 statt 5,0, Zwischenwand x 34,31 statt 34,2
    { key: "kueche", name: "Küche/Essenausgabe", label: "Küche", number: "014", kind: "sonstiges", poly: rect(28.87, 5.19, 34.31, 10.33) },
    {
      key: "speiseraum",
      name: "Speiseraum",
      number: "015",
      kind: "sonstiges",
      description: "Speiseraum am Ostende des Untergeschosses von Haus 1, neben der Küche mit Essenausgabe (Fluchtplan 2026).",
      poly: rect(34.31, 5.19, 42.08, 10.33),
    },
    { key: "flur-ost", name: "Flur Ost", label: "Flur", kind: "flur", poly: rect(36.1, 3.25, 42.08, 5.19) },
    { key: "kiosk", name: "Kiosk", kind: "sonstiges", description: "Kiosk an der Halle (Cafeteria) im Untergeschoss von Haus 1.", poly: rect(36.1, 0, 38.0, 3.25) },
    { key: "umkleide", name: "Umkleide", kind: "sonstiges", poly: rect(38.0, 0, 39.9, 3.25) },
    // zwei WCs mit je einer Kabine an der Ostwand: das südliche hängt an der Umkleide, das nördliche am Flur
    { key: "wc-ost-1", name: "WC", kind: "wc", poly: rect(39.9, 0, 42.08, 1.72) },
    { key: "wc-ost-2", name: "WC", kind: "wc", poly: rect(39.9, 1.72, 42.08, 3.25) },
    // Kelleranbau westlich von Haus 1
    { key: "lagerraum-1", name: "Lagerraum 1", label: "Lager", kind: "lager", poly: rect(-7.33, 0, 0, 2.84) },
    { key: "lager", name: "Lager", kind: "lager", windows: 1, poly: rect(-3.52, 2.84, 0, 11.51) },
    { key: "lagerraum-2", name: "Lagerraum 2", label: "Lager", kind: "lager", poly: rect(-7.33, 2.84, -3.52, 5.72) },
    { key: "lagerraum-3", name: "Lagerraum 3", label: "Lager", kind: "lager", poly: rect(-7.33, 5.72, -3.52, 8.82) },
    { key: "lagerraum-4", name: "Lagerraum 4", label: "Lager", kind: "lager", windows: 1, poly: rect(-7.33, 8.82, -3.52, 11.51) },
  ],
  // massiver Schacht zwischen Werkstatt, HAR-Elektro und Kunst (auf den Plänen schwarz gefüllt), geht durch alle Geschosse
  voids: [{ poly: [[6.52, 3.25], [7.13, 3.25], [7.13, 3.37], [7.31, 3.37], [7.31, 5.65], [6.52, 5.65]] }],
  doors: [
    // Gang
    { hinge: [25.16, -10.8], close: [24.29, -10.8], into: [0, 1] }, // vom Verbinder (Archiv)
    { hinge: [25.45, -10.57], close: [25.45, -9.97], into: [1, 0] }, // Pumi
    { hinge: [25.45, -7.61], close: [25.45, -8.29], into: [1, 0] }, // WC-D
    { hinge: [27.6, -7.43], close: [26.98, -7.43], into: [0, -1] }, // WC-D: Vorraum ↔ Kabinen
    { hinge: [26.93, -7.25], close: [26.93, -6.84], into: [-1, 0] }, // zwei Kabinen
    { hinge: [26.93, -6.58], close: [26.93, -6.18], into: [-1, 0] },
    { hinge: [22.66, -2.12], close: [23.45, -2.12], into: [0, 1] }, // unter dem Ende der Treppe (vermutlich Abstellraum)
    // drei zweiflügelige Türen zur Cafeteria (Mittel aus drei Plänen, je 1,40 m breit)
    { hinge: [27.4, 0], close: [26.7, 0], into: [0, -1] },
    { hinge: [26.0, 0], close: [26.7, 0], into: [0, -1] },
    { hinge: [25.71, 0], close: [25.01, 0], into: [0, -1] },
    { hinge: [24.31, 0], close: [25.01, 0], into: [0, -1] },
    { hinge: [24.01, 0], close: [23.31, 0], into: [0, -1] },
    { hinge: [22.61, 0], close: [23.31, 0], into: [0, -1] },
    // Mitteltrakt
    { hinge: [21.8, 4.74], close: [21.8, 3.93], into: [1, 0] }, // Flur → Cafeteria
    { hinge: [20.03, 3.37], close: [20.9, 3.37], into: [0, -1] }, // Vorb. Kunst 2
    { hinge: [16.06, 3.37], close: [16.89, 3.37], into: [0, -1] }, // Vorb. Kunst
    { hinge: [12.35, 3.37], close: [13.08, 3.37], into: [0, -1] }, // Serverraum
    { hinge: [11.97, 3.37], close: [11.2, 3.37], into: [0, -1] }, // Vorraum
    { hinge: [9.61, 0.74], close: [9.61, 1.47], into: [-1, 0] }, // WC
    { hinge: [7.13, 2.64], close: [7.13, 1.85], into: [1, 0] }, // Werkstatt
    { hinge: [10.86, 3.82], close: [10.86, 4.65], into: [-1, 0] }, // HAR-Elektro
    { hinge: [12.31, 5.13], close: [13.08, 5.13], into: [0, -1] }, // Kunst
    { hinge: [20.03, 5.13], close: [20.82, 5.13], into: [0, -1] }, // Kunst 2 (013)
    { hinge: [3.53, 6.04], close: [3.53, 6.83], into: [1, 0] }, // Kunst ↔ Vorb./Sammlung
    { hinge: [0.88, 10.33], close: [1.69, 10.33], into: [0, 1] }, // Ausgang Vorb./Sammlung
    { hinge: [0, 3.51], close: [0, 4.34], into: [-1, 0] }, // Werkstatt → Lager
    { hinge: [34.0, 5.19], close: [33.2, 5.19], into: [0, 1] }, // Küche
    // Ostteil (Fluchtplan 2026, 12/2026 stark vergrößert nachgemessen)
    { hinge: [36.1, 4.74], close: [36.1, 3.94], into: [1, 0] }, // Flurtür zwischen Halle und Flur Ost
    { hinge: [38.09, 5.19], close: [38.85, 5.19], into: [0, 1] }, // Speiseraum
    // Kiosk: zur Halle hin, vom Nutzer bestätigt (09.12.2026); die genaue Stelle nach dem Plan von 2026: Lücke und
    // Türblatt direkt neben der Wand zur Umkleide (Schlossseite halb vom Standort-Zeichen verdeckt), bei 36,1 … 37,0 ist
    // die Wand geschlossen
    { hinge: [37.83, 3.25], close: [37.1, 3.25], into: [0, -1] },
    { hinge: [39.8, 3.25], close: [39.14, 3.25], into: [0, -1] }, // Umkleide
    { hinge: [40.1, 3.25], close: [40.75, 3.25], into: [0, -1] }, // WC am Flur
    { hinge: [39.9, 0.98], close: [39.9, 1.53], into: [-1, 0] }, // WC an der Umkleide
    { hinge: [40.38, 1.72], close: [40.9, 1.72], into: [0, -1] }, // zwischen den beiden WCs
    { hinge: [41.23, 1.52], close: [41.23, 0.94], into: [1, 0] }, // Kabine im WC an der Umkleide
    { hinge: [41.23, 1.89], close: [41.23, 2.42], into: [1, 0] }, // Kabine im WC am Flur
    { hinge: [42.08, 3.98], close: [42.08, 4.76], into: [1, 0] }, // Ausgang Ost (Band an der Südseite)
    // Ausgänge der Cafeteria (zweiflügelig, nach außen; 12/2026 nachgemessen, Pläne 2011 und 2026 auf 0,1 m gleich)
    { hinge: [28.36, 10.33], close: [27.61, 10.33], into: [0, 1] },
    { hinge: [26.86, 10.33], close: [27.61, 10.33], into: [0, 1] },
    { hinge: [26.42, 10.33], close: [25.67, 10.33], into: [0, 1] },
    { hinge: [24.93, 10.33], close: [25.67, 10.33], into: [0, 1] },
    { hinge: [24.55, 10.33], close: [23.81, 10.33], into: [0, 1] },
    { hinge: [23.08, 10.33], close: [23.81, 10.33], into: [0, 1] },
    // Kelleranbau
    { hinge: [-1.43, 2.84], close: [-2.23, 2.84], into: [0, 1] }, // Lagerraum 1
    { hinge: [-3.52, 3.75], close: [-3.52, 4.61], into: [1, 0] }, // Lagerraum 2
    { hinge: [-3.52, 6.85], close: [-3.52, 7.67], into: [1, 0] }, // Lagerraum 3
    { hinge: [-3.52, 10.51], close: [-3.52, 9.72], into: [1, 0] }, // Lagerraum 4 (Band an der Nordseite)
    { hinge: [-0.55, 11.51], close: [-1.33, 11.51], into: [0, 1] }, // Ausgang (zweiflügelig)
    { hinge: [-2.11, 11.51], close: [-1.33, 11.51], into: [0, 1] },
  ],
  openings: [
    // Aufzugtür zum Gang (Plan 2026), Lage wie im Foyer darüber
    [[27.94, -1.82], [27.94, -0.96]],
    // zwischen den beiden Treppenräumen steht keine Wand, nur Stufen über die ganze Breite (für die Navigation mit
    // `steps` in nav/links.ts eingetragen)
    [[22.39, -5.88], [25.39, -5.88]],
  ],
  stairs: [
    // Treppe ins Foyer: beginnt auf der Verbinder-Seite, bis y −5,0 breiter, dann zwischen Westwand und Treppenwand. Die
    // letzte Stufe liegt 2011 bei y −2,57 (2026 bis zur Stirnwand schematisch durchgezeichnet). Bei y −5,88 geteilt, damit
    // in jedem der beiden Treppenräume ein Stück liegt (Wegpunkte der Navigation)
    { rect: [22.39, -6.41, 23.89, -5.88], up: "y" },
    { rect: [22.39, -5.88, 23.89, -5.0], up: "y" },
    { rect: [22.39, -5.0, 23.65, -2.6], up: "+y" },
    // drei Stufen daneben zwischen den beiden Treppenräumen, steigen nach Süden (Laufpfeil auf den Plänen von 2011)
    { rect: [23.89, -6.32, 25.39, -5.88], up: "-y" },
    // Außentreppe vor dem Ausgang des Kelleranbaus: erst das Podest (siehe lines), dann die Stufen nach Westen hinauf bis
    // zur Gebäudeecke
    { rect: [-7.48, 11.66, -3.88, 13.78], up: "-x" },
  ],
  walls: [
    // Wand neben dem oberen Teil der Treppe und Stirnwand mit der Tür darunter
    [[23.71, -5.0], [23.71, -2.12], [23.45, -2.12]],
    [[22.24, -2.12], [22.66, -2.12]],
    // WC-D: Wand zwischen Vorraum und Kabinen, zwei Kabinen
    [[25.45, -7.43], [27.94, -7.43]],
    [[26.93, -7.43], [26.93, -5.88]],
    [[25.45, -6.73], [26.93, -6.73]],
    // Mauerzunge in der Werkstatt
    [[4.43, 0], [4.43, 1.81]],
    // Kunst: Mauerstücke am Schacht und gegenüber an der Nordwand (Pläne 2011 und 2026)
    [[7.13, 5.65], [7.13, 6.08]],
    [[7.13, 9.56], [7.13, 10.33]],
    // Kabinen in den beiden WCs im Osten, massiver Pfeiler an der Südwand des Speiseraums (Plan 2026)
    [[41.23, 0], [41.23, 3.25]],
    [[36.05, 5.19], [36.05, 5.8], [36.76, 5.8], [36.76, 5.19]],
  ],
  lines: [
    // zwei Stufen rings um den Ausgang Ost (Plan 2026)
    [[42.08, 3.47], [43.23, 3.47], [43.23, 5.24], [42.08, 5.24]],
    [[42.08, 3.67], [42.98, 3.67], [42.98, 5.01], [42.08, 5.01]],
    // Podest der Außentreppe am Kelleranbau
    [[-3.88, 13.78], [-2.06, 13.78], [-2.06, 11.66]],
  ],
  safety: [
    { icon: "feuerloescher", at: [24.9, -9.0] },
    { icon: "feuerloescher", at: [22.65, -0.95] },
    { icon: "brandmelder", at: [24.16, -1.15] },
    { icon: "brandmelder", at: [24.16, 0.5] },
    // Nummer 3 war bis 12/2026 der Löscher am Ostende des Flurs; den zeigt der Plan von 2026 nicht mehr. Damit die
    // anderen ihre Nummer (= ID auf der Karte) behalten, steht der am Ausgang Ost an seiner Stelle
    { icon: "feuerloescher", at: [41.6, 3.8] },
    { icon: "feuerloescher", at: [11.48, 3.85] },
    { icon: "feuerloescher", at: [11.48, 4.7] },
    { icon: "feuerloescher", at: [0.74, 2.6] },
    { icon: "feuerloescher", at: [-0.6, 10.85] },
    { icon: "brandmelder", at: [31.9, 4.65] },
    { icon: "feuerloescher", at: [31.1, 4.65] },
    { icon: "brandmelder", at: [24.8, 9.6] },
    { icon: "brandmelder", at: [39.6, 4.6] },
  ],
}
