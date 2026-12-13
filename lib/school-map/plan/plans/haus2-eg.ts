// Foyer + Haus 2, Erdgeschoss (Ebene 2) – nach Fluchtplan 2026 (02_Haus2/Haus2_EG-Ebene2_Fluchtplan_2026_Plan1v3.jpg),
// Sporttrakt und kleine Turnhalle nach 06_Sporttrakt_kleine_Turnhalle/Sporttrakt_EG-Ebene2_Fluchtplan_2026.jpg.
// Local metres in CAMPUS_FRAME (x along Haus 1, y towards the north-west side = "up" on the photo).
// The map outline of the Sporttrakt includes its roofed walkway; the real wall is at x = 25.64 (x = 26.33 at the
// vestibule next to Haus 2).
// Raumnummern 120–134 aus der isometrischen Übersicht (00_Uebersicht/Uebersicht_Raumnummern_isometrisch.jpg);
// Sekretariat 120 und Schulleiter 121 bestätigt die Etagentafel.
// 12/2026 aus allen Fotos noch einmal neu aufgebaut und Wand für Wand verglichen (Pläne 1 und 3 von 3 sowie Sporttrakt
// 2026, dieselben Pläne von 2011, OG-Räume der Vektorgrafik): Querwände und Türen des Flügels sind jetzt an seinen eigenen
// Außenwänden (x 17,33 und 61,39) eingemessen; vorher hingen sie an der Ostwand des Foyers und lagen 0,2–0,5 m zu weit
// östlich. Die Vektorgrafik zeichnet das Foyer 0,45 m breiter als die Pläne, deshalb steht die Ostwand des
// Treppenraums (x 27,45, wie im OG) nicht genau in der Flucht der Foyerwand (x 27,94).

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
    // Haus 2 mit Sporttrakt und kleiner Turnhalle. Der Vorflur zwischen Treppenraum und Sporttrakt steht 0,7 m weiter
    // nach Osten vor als der Flur (alle fünf Pläne; 12/2026)
    [[17.33, -15.2], [27.94, -15.2], [27.94, -13.22], [29.89, -13.22], [29.89, -15.2], [61.39, -15.2], [61.39, -25.12], [26.33, -25.12], [26.33, -28.52], [25.64, -28.52], [25.64, -43.14], [28.75, -43.14], [28.75, -53.18], [8.32, -53.18], [8.32, -43.14], [19.42, -43.14], [19.42, -25.12], [17.33, -25.12]],
    // Foyer (Eingangshalle) zwischen Haus 1 und Haus 2
    [[29.89, 0], [29.89, -1.95], [27.94, -1.95], [27.94, -15.2], [22.24, -15.2], [22.24, 0]],
  ],
  // Geschlossene Wände. Zu jedem Stück hält die Karte 0,25 m Abstand; wo daneben ein Fenster liegt, endet das Stück
  // deshalb 0,25 m vor der Fensterkante des Plans.
  noWindows: [
    // end wall towards the Haus 5 connector (the connector itself is drawn by haus5-eg.ts); the stairwell has none either
    [[61.39, -25.12], [61.39, -15.2]],
    // Sekretariat nach Norden und Foyer
    [[17.33, -15.2], [27.94, -15.2]],
    // Schulleitung nach Süden
    [[17.33, -25.12], [19.42, -25.12]],
    // Foyer: Wand zu Haus 1, beiderseits des Haupteingangs (die schmalen Seitenfenster der Tür fehlen in der Karte) und
    // in der Mitte der Ostwand; daneben liegen jeweils zwei Fenster (Pläne 1 und 3 von 3, 2026)
    [[22.24, 0], [29.89, 0]],
    [[22.24, -7.15], [22.24, -4.4]],
    [[22.24, -11], [22.24, -8.54]],
    [[27.94, -9.05], [27.94, -6.3]],
    // Treppenhaus Ost hinter der Treppe, das Fenster liegt links neben dem Nordlauf
    [[59.04, -15.2], [61.39, -15.2]],
    // Südwand des Treppenraums neben dem Vorflur (hinter dem rechten Lauf)
    [[26.33, -25.12], [27.45, -25.12]],
    // kleine Turnhalle: Schmalseiten der Geräteräume und die beiden Enden ihrer Ostwand (Pläne 2026 und 2011)
    [[28.75, -53.18], [28.75, -51.4]],
    [[28.75, -44.95], [28.75, -43.14]],
    [[25.64, -53.18], [28.75, -53.18]],
    [[25.64, -43.14], [28.75, -43.14]],
  ],
  rooms: [
    { key: "foyer", name: "Foyer (Eingangshalle)", label: "Foyer", kind: "foyer", windows: 2, poly: rect(22.24, -15.2, 27.94, 0) },
    { key: "aufzug-foyer", name: "Aufzug Nord (Foyer)", kind: "aufzug", description: "Nördlicher Aufzug am Foyer, fährt über alle drei Ebenen (0–2). Im Brandfall nicht benutzen.", poly: rect(27.94, -1.95, 29.89, 0) },
    { key: "aufzug", name: "Aufzug Süd", kind: "aufzug", description: "Südlicher Aufzug an Haus 2, fährt nur zwischen Ebene 1 und Ebene 2. Im Brandfall nicht benutzen.", poly: rect(27.94, -15.2, 29.89, -13.22) },
    {
      key: "sekretariat",
      name: "Sekretariat mit Krankenzimmer",
      label: "Sekretariat",
      number: "120",
      kind: "buero",
      description: "Sekretariat (Raum 120) im Erdgeschoss von Haus 2; das Krankenzimmer gehört mit zum Sekretariat.",
      poly: rect(17.33, -20.16, 22.7, -15.2),
    },
    // Fensterzahlen (windows) nach Plan 1 von 3 (2026)
    { key: "schulleitung", name: "Schulleitung", number: "121", kind: "buero", poly: rect(17.33, -25.12, 22.7, -20.16) },
    { key: "flur", name: "Flur", kind: "flur", poly: [[22.7, -15.2], [27.45, -15.2], [27.45, -17.93], [57.62, -17.93], [57.62, -20.16], [27.45, -20.16], [27.45, -25.12], [22.7, -25.12]] },
    { key: "medienraum", name: "Medienraum", number: "123", kind: "unterricht", poly: rect(27.45, -17.93, 33.98, -15.2) },
    { key: "lehrmittel-1", name: "Lehrmittel", number: "124", kind: "lager", windows: 2, poly: rect(33.98, -17.93, 38.33, -15.2) },
    // M | W wie im OG (Skizze des Nutzers)
    { key: "wc-h", name: "WC Herren", label: "WC-H", number: "125", kind: "wc", windows: 2, poly: rect(38.33, -17.93, 42.7, -15.2) },
    { key: "wc-d", name: "WC Damen", label: "WC-D", number: "126", kind: "wc", windows: 3, poly: rect(42.7, -17.93, 48.72, -15.2) },
    { key: "lehrmittel-2", name: "Lehrmittel 2", label: "Lehrmittel", number: "127", kind: "lager", windows: 2, poly: rect(48.72, -17.93, 53.12, -15.2) },
    { key: "vorbereitung", name: "Vorbereitung", number: "128", kind: "lager", windows: 2, poly: rect(53.12, -17.93, 57.62, -15.2) },
    { key: "treppe-ost", name: "Treppenhaus Ost", label: "Treppe O", kind: "treppe", windows: 1, poly: rect(57.62, -20.16, 61.39, -15.2) },
    { key: "unterricht-1", name: "Allg. Unterricht 1", label: "Unterricht", number: "134", kind: "unterricht", windows: 4, poly: rect(27.45, -25.12, 34.0, -20.16) },
    { key: "unterricht-2", name: "Allg. Unterricht 2", label: "Unterricht", number: "133", kind: "unterricht", windows: 4, poly: rect(34.0, -25.12, 40.62, -20.16) },
    { key: "unterricht-3", name: "Allg. Unterricht 3", label: "Unterricht", number: "132", kind: "unterricht", windows: 4, poly: rect(40.62, -25.12, 47.4, -20.16) },
    { key: "unterricht-4", name: "Allg. Unterricht 4", label: "Unterricht", number: "131", kind: "unterricht", windows: 4, poly: rect(47.4, -25.12, 54.06, -20.16) },
    { key: "unterricht-5", name: "Allg. Unterricht 5", label: "Unterricht", number: "130", kind: "unterricht", windows: 4, poly: rect(54.06, -25.12, 61.39, -20.16) },
    // Sporttrakt (Fensterzahlen nach dem Plan von 2011, 2026 gleich)
    { key: "reinigung", name: "Reinigung", kind: "lager", windows: 2, poly: rect(19.42, -28.52, 22.7, -25.12) },
    { key: "flur-sporttrakt", name: "Flur Sporttrakt", label: "Flur", kind: "flur", poly: [[23.47, -43.14], [25.64, -43.14], [25.64, -28.52], [26.33, -28.52], [26.33, -25.12], [22.7, -25.12], [22.7, -28.52], [23.47, -28.52]] },
    { key: "umkleide-1", name: "Umkleide 1", label: "Umkleide", kind: "sonstiges", poly: rect(19.42, -43.14, 23.47, -41.53) },
    { key: "wc-sport-1", name: "WC Sporttrakt", label: "WC", kind: "wc", poly: rect(19.42, -41.53, 23.47, -40.28) },
    { key: "umkleide-2", name: "Umkleide 2", label: "Umkleide", kind: "sonstiges", windows: 2, poly: rect(19.42, -40.28, 23.47, -37.37) },
    { key: "technik-sport", name: "Technik Sporttrakt", label: "Technik", kind: "technik", poly: rect(21.7, -37.37, 23.47, -35.9) },
    { key: "wc-sport-2", name: "WC/Duschen 2", label: "WC", kind: "wc", windows: 2, poly: [[19.42, -37.37], [21.7, -37.37], [21.7, -35.9], [23.47, -35.9], [23.47, -34.45], [19.42, -34.45]] },
    // Umkleide 3 greift laut Plan 2026 am Flur um eine Achse nach Süden aus (L-Form)
    { key: "wc-sport-3", name: "WC/Duschen 3", label: "WC", kind: "wc", windows: 2, poly: [[19.42, -34.45], [23.47, -34.45], [23.47, -32.97], [21.7, -32.97], [21.7, -31.45], [19.42, -31.45]] },
    { key: "umkleide-3", name: "Umkleide 3", label: "Umkleide", kind: "sonstiges", windows: 2, poly: [[19.42, -31.45], [21.7, -31.45], [21.7, -32.97], [23.47, -32.97], [23.47, -28.52], [19.42, -28.52]] },
    // kleine Turnhalle: Wand zu den Geräteräumen in der Flucht der Flur-Ostwand, Trennwand bei y −46,15; die Halle selbst
    // ohne Fenster, ihre Außenwände laufen in beiden Plänen durch (2026 und 2011, 12/2026)
    { key: "turnhalle", name: "Kleine Turnhalle", label: "Turnhalle", number: "145", kind: "halle", windows: false, poly: rect(8.32, -53.18, 25.64, -43.14) },
    { key: "geraete-1", name: "Geräteraum 1", label: "Geräte", kind: "lager", windows: 4, poly: rect(25.64, -53.18, 28.75, -46.15) },
    { key: "geraete-2", name: "Geräteraum 2", label: "Geräte", kind: "lager", windows: 1, poly: rect(25.64, -46.15, 28.75, -43.14) },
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
    { hinge: [26.1, -15.2], close: [26.65, -15.2], into: [0, 1] },
    { hinge: [27.2, -15.2], close: [26.65, -15.2], into: [0, 1] },
    { hinge: [22.7, -18.42], close: [22.7, -19.35], into: [1, 0] }, // Sekretariat
    { hinge: [21.89, -20.16], close: [20.97, -20.16], into: [0, -1] }, // Sekretariat ↔ Schulleitung
    { hinge: [27.45, -18.39], close: [27.45, -19.32], into: [-1, 0] }, // Treppenraum ↔ Flur
    { hinge: [32.78, -17.93], close: [31.87, -17.93], into: [0, 1] }, // Medienraum
    { hinge: [34.92, -17.93], close: [35.84, -17.93], into: [0, 1] }, // Lehrmittel
    { hinge: [39.81, -17.93], close: [38.9, -17.93], into: [0, 1] }, // WC-H
    { hinge: [47.85, -17.93], close: [46.92, -17.93], into: [0, 1] }, // WC-D
    { hinge: [52.52, -17.93], close: [51.59, -17.93], into: [0, 1] }, // Lehrmittel 2
    { hinge: [55.98, -17.93], close: [55.06, -17.93], into: [0, 1] }, // Vorbereitung
    { hinge: [57.62, -19.98], close: [57.62, -19.08], into: [1, 0] }, // Flur ↔ Treppenhaus Ost
    { hinge: [61.39, -20.07], close: [61.39, -19.05], into: [1, 0] }, // Verbindungsgang zu Haus 5
    { hinge: [29.61, -20.16], close: [28.68, -20.16], into: [0, 1] }, // Unterricht 1 … 5
    { hinge: [36.2, -20.16], close: [35.27, -20.16], into: [0, 1] },
    { hinge: [42.89, -20.16], close: [41.97, -20.16], into: [0, 1] },
    { hinge: [49.51, -20.16], close: [48.59, -20.16], into: [0, 1] },
    { hinge: [56.26, -20.16], close: [55.33, -20.16], into: [0, 1] },
    { hinge: [24.35, -25.12], close: [25.01, -25.12], into: [0, -1] }, // Treppenraum ↔ Vorflur
    { hinge: [25.67, -25.12], close: [25.01, -25.12], into: [0, -1] },
    { hinge: [22.95, -25.12], close: [23.57, -25.12], into: [0, -1] }, // Fluchttreppe aus dem UG → Vorflur
    { hinge: [26.24, -24.8], close: [26.24, -24.17], into: [-1, 0] }, // Abstellraum unter dem rechten Lauf
    // Sporttrakt – Türen 12/2026 nach dem Plan 2026 (Sporttrakt_EG-Ebene2_Fluchtplan_2026.jpg) nachgemessen
    { hinge: [22.7, -27.7], close: [22.7, -26.75], into: [1, 0] }, // Reinigung
    { hinge: [26.33, -26.2], close: [26.33, -26.88], into: [1, 0] }, // Außentür (nach außen)
    { hinge: [26.33, -27.56], close: [26.33, -26.88], into: [1, 0] },
    { hinge: [24.12, -28.52], close: [25.06, -28.52], into: [0, 1] }, // Flurtür zum Sporttrakt
    { hinge: [23.47, -41.6], close: [23.47, -42.25], into: [-1, 0] }, // Umkleide 1
    { hinge: [22.7, -41.53], close: [22.0, -41.53], into: [0, 1] }, // WC (über Umkleide 1)
    { hinge: [23.47, -38.89], close: [23.47, -38.12], into: [-1, 0] }, // Umkleide 2
    { hinge: [21.61, -37.37], close: [20.92, -37.37], into: [0, 1] }, // WC/Duschen 2 (über Umkleide 2)
    { hinge: [21.86, -37.37], close: [22.55, -37.37], into: [0, 1] }, // Technik (über Umkleide 2)
    { hinge: [21.61, -31.45], close: [20.92, -31.45], into: [0, -1] }, // WC/Duschen 3 (über Umkleide 3)
    { hinge: [23.47, -29.62], close: [23.47, -30.42], into: [-1, 0] }, // Umkleide 3
    // kleine Turnhalle
    { hinge: [23.65, -43.14], close: [24.4, -43.14], into: [0, 1] }, // Halle -> Flur, zweiflügelig
    { hinge: [25.15, -43.14], close: [24.4, -43.14], into: [0, 1] },
    { hinge: [20.5, -53.18], close: [21.3, -53.18], into: [0, -1] }, // Notausgang (nach außen)
    { hinge: [22.1, -53.18], close: [21.3, -53.18], into: [0, -1] },
    { hinge: [25.64, -51.75], close: [25.64, -50.95], into: [-1, 0] }, // Geräteraum 1
    { hinge: [25.64, -44.56], close: [25.64, -45.35], into: [1, 0] }, // Geräteraum 2
  ],
  openings: [
    // Aufzugstüren, beide auf der Foyerseite (Pläne 2026)
    [[27.94, -0.96], [27.94, -1.82]],
    [[27.94, -13.66], [27.94, -14.55]],
    // Tor zwischen Halle und Geräteraum 1
    [[25.64, -48.92], [25.64, -47.36]],
  ],
  stairs: [
    // Foyer: Treppe aus dem UG an der Westwand, Austritt im Norden, am Südende Geländer. Lage nach den Plänen von 2011
    // (Haus 2) und 2012 (Haus 1), die gleich sind; die beiden Pläne von 2026 kürzen sie verschieden ab (2,0 und 3,3 m).
    { rect: [22.39, -6.04, 23.67, -2.5], up: "+y" },
    // Treppenraum: beide Läufe ins OG beginnen im Norden (Punkt = Antritt, Plan 2011) und steigen nach Süden; ab
    // y −22,65 liegen links darunter die Fluchttreppe aus dem UG (kommt am Südende an), rechts ein Abstellraum. Die
    // Pläne von 2026 zeichnen nur diesen südlichen Teil.
    { rect: [22.82, -24.95, 23.62, -20.95], up: "-y" },
    { rect: [26.34, -24.95, 27.34, -20.95], up: "-y" },
    // Treppenhaus Ost: die Treppe aus dem UG – Nordlauf nach Osten, Ostlauf nach Süden, Ankunft im EG am Südende
    // neben der Tür zum Verbindungsgang (Pläne 2026 und 2011). Im OG gibt es die Treppe laut Nutzer nicht mehr.
    { rect: [58.85, -16.53, 59.96, -15.35], up: "x" },
    { rect: [60.2, -19.04, 61.22, -16.6], up: "-y" },
  ],
  walls: [
    // Brandabschnitte im Flur: Wandstummel auf beiden Seiten, dazwischen 1,4 m offen (alle Pläne; 2011 bei x 40,6 noch
    // mit Tür)
    [[33.98, -17.93], [33.98, -18.29]],
    [[33.98, -19.72], [33.98, -20.16]],
    [[40.62, -17.93], [40.62, -18.29]],
    [[40.62, -19.72], [40.62, -20.16]],
    [[53.1, -17.93], [53.1, -18.29]],
    [[53.1, -19.72], [53.1, -20.16]],
    // neben der Tür Treppenraum ↔ Flur
    [[27.45, -17.93], [27.45, -18.39]],
    [[27.45, -19.32], [27.45, -20.16]],
    // Südwand des Treppenraums zwischen den Türen
    [[22.7, -25.12], [22.95, -25.12]],
    [[23.57, -25.12], [24.35, -25.12]],
    [[25.67, -25.12], [27.45, -25.12]],
    // Wände neben den beiden Läufen im Treppenraum (alle Pläne)
    [[23.72, -22.65], [23.72, -25.12]],
    [[26.24, -22.65], [26.24, -25.12]],
    // Treppenhaus Ost: Wange zwischen Durchgang und Ostlauf
    [[60.12, -17.38], [60.12, -19.16]],
    // Querwand mit Flurtür vor dem Sporttrakt
    [[23.47, -28.52], [24.12, -28.52]],
    [[25.06, -28.52], [25.64, -28.52]],
    // überdachter Gang: Seitenwand des Vorbaus vor der Außentür und die sieben Pfeiler (alle Pläne, Lage nach 2026)
    [[26.33, -28.45], [27.5, -28.45]],
    [[27.5, -25.12], [27.5, -25.9]],
    [[27.5, -27.98], [27.5, -29.13]],
    [[27.5, -30.98], [27.5, -32.14]],
    [[27.5, -33.87], [27.5, -35.0]],
    [[27.5, -36.71], [27.5, -37.84]],
    [[27.5, -39.6], [27.5, -40.73]],
    [[27.5, -41.99], [27.5, -43.14]],
  ],
  lines: [
    [[22.24, -5.56], [20.39, -5.56], [20.39, -10.13], [22.24, -10.13]],
    [[22.24, -5.79], [20.62, -5.79], [20.62, -9.9], [22.24, -9.9]],
    [[22.24, -6.05], [20.98, -6.05], [20.98, -9.61], [22.24, -9.61]],
    // Treppenhaus Ost: Eckpodest und Lauflinie der L-Treppe
    [[59.96, -16.53], [60.2, -16.53], [60.2, -16.6]],
    [[59, -15.94], [60.71, -15.94], [60.71, -16.75]],
    // Vordach vor dem Sporttrakt
    [[26.33, -25.12], [27.94, -25.12], [27.94, -43.14], [25.64, -43.14]],
    // Tor
    [[25.64, -48.92], [26.6, -48.92], [26.6, -47.36], [25.64, -47.36]],
  ],
  safety: [
    // 12/2026 nach Plan 1 von 3 (2026) nachgemessen; wo ein Schild mit einer Linie zum Gerät zeigt, gilt das Gerät.
    // Die Nummern in den Karten-IDs folgen der Reihenfolge – nichts einfügen oder löschen, neue Schilder ans Ende.
    { icon: "brandmelder", at: [24.46, -0.45] },
    { icon: "brandmelder", at: [24.4, 0.55] }, // Gegenstück auf der Haus-1-Seite derselben Wand
    { icon: "brandmelder", at: [23.24, -20.2] },
    { icon: "brandmelder", at: [26.9, -20.2] },
    { icon: "feuerloescher", at: [24.2, -24.65] },
    { icon: "brandmelder", at: [27.9, -19.72] },
    { icon: "feuerloescher", at: [28.7, -19.72] },
    { icon: "feuerloescher", at: [34.56, -19.6] },
    { icon: "brandmelder", at: [41.22, -18.47] },
    { icon: "feuerloescher", at: [42.1, -18.47] },
    { icon: "feuerloescher", at: [53.72, -18.46] },
    { icon: "brandmelder", at: [56.9, -19.6] },
    // Sporttrakt und kleine Turnhalle
    { icon: "feuerloescher", at: [23.96, -28.94] },
    { icon: "brandmelder", at: [25.75, -27.9] },
    { icon: "feuerloescher", at: [24.95, -42.65] },
    { icon: "brandmelder", at: [23.4, -43.9] },
    { icon: "brandmelder", at: [19.5, -52.4] },
    { icon: "feuerloescher", at: [26.15, -50.45] },
  ],
}
