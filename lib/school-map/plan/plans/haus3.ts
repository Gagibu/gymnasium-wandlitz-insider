// Haus 3 (Ebene 0, im eigenen Plan "Erdgeschoss") – Türen und Schutzeinrichtungen nach
// 03_Haus3/Haus3_EG-Ebene1_Fluchtplan_2014_Plan2v2.jpg.
// Größe und Lage nach den Luftbildern (Farbe und Color-Infrarot, 12/2026): Das Walmdach ist rund 35,9 × 14,6 m groß
// (Traufen bei x −4,6 / 30,55, y −13,1 / +1,5, schmaler Teil bis y −7,35, Knick bei x 14,2). Die Wände liegen
// 0,4 m innerhalb der Traufe (angenommener Dachüberstand). Der Umriss aus der Vektorgrafik war 38,7 × 16,8 m groß; der
// dunkle Streifen an der Nordseite, den er als Gebäude zeigte, ist Schlagschatten. Die Proportionen des Fluchtplans
// (Länge : Breite 2,5 bzw. 4,5) passen zu den neuen Maßen. Der Gang zum Verbinder (x −2,83 … 0) bleibt, wo er war.
// Die Räume wurden mitskaliert: in x mit 0,874 (x > 0), in y nach den Anteilen des Fluchtplans (Nordräume 5,85 m,
// Flur 1,95 m, Südräume 6,0 m); Türen behalten ihre Breite.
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
  outline: [[[-4.22, -6.85], [-4.22, 1.6], [-2.83, 1.6], [-2.83, 12.06], [0, 12.06], [0, 1.1], [30.15, 1.1], [30.15, -12.7], [14.83, -12.7], [14.83, -6.85]]],
  rooms: [
    { key: "041", name: "Mathematik 041", label: "Mathe", number: "041", kind: "unterricht", poly: rect(25.04, -12.7, 30.15, -6.85) },
    {
      key: "043",
      name: "Politische Bildung 043",
      label: "PB",
      number: "043",
      kind: "unterricht",
      description: "In der Skizze mit „Pb“ beschriftet – vermutlich Politische Bildung.",
      poly: rect(20.23, -12.7, 25.04, -6.85),
    },
    { key: "045", name: "Mathematik 045", label: "Mathe", number: "045", kind: "unterricht", poly: rect(14.83, -12.7, 20.23, -6.85) },
    { key: "042", name: "Kursraum 042", label: "Kursraum", number: "042", kind: "unterricht", poly: rect(25.0, -4.9, 30.15, 1.1) },
    { key: "044", name: "Kursraum 044", label: "Kursraum", number: "044", kind: "unterricht", poly: rect(20.14, -4.9, 25.0, 1.1) },
    { key: "046", name: "Kursraum 046", label: "Kursraum", number: "046", kind: "unterricht", poly: rect(15.14, -4.9, 20.14, 1.1) },
    { key: "047", name: "Kursraum 047", label: "Kursraum", number: "047", kind: "unterricht", poly: rect(10.77, -4.9, 15.14, 1.1) },
    {
      key: "048",
      name: "Raum mit Bühne 048",
      label: "Bühnenraum",
      number: "048",
      kind: "fachraum",
      description:
        "Raum mit Bühne (laut Skizze des Nutzers neben dem früheren Kostümraum), Raum 048 nach dem isometrischen Übersichtsplan.",
      poly: rect(5.7, -4.9, 10.77, 1.1),
    },
    {
      key: "049",
      name: "Lehrerzimmer 049",
      label: "Lehrerzimmer",
      number: "049",
      kind: "buero",
      description:
        "Raum 049, früher der Raum für die Theater-Kostüme. Die Kostüme sind inzwischen in Haus 5; der Raum ist vermutlich ein Lehrerzimmer (noch nicht bestätigt).",
      poly: rect(-0.25, -4.9, 5.7, 1.1),
    },
    { key: "flur", name: "Flur", kind: "flur", poly: [[-2.54, -6.85], [30.15, -6.85], [30.15, -4.9], [-0.25, -4.9], [-0.25, 1.1], [0, 1.1], [0, 12.06], [-2.83, 12.06], [-2.83, 1.6], [-2.54, 1.6]] },
    { key: "wc-1", name: "WC Herren", label: "WC-H", kind: "wc", poly: rect(-4.22, -2.75, -2.54, -0.5) },
    { key: "wc-2", name: "WC Damen", label: "WC-D", kind: "wc", poly: rect(-4.22, -6.85, -2.54, -2.75) },
    { key: "technik", name: "Technik", kind: "technik", poly: rect(-4.22, -0.5, -2.54, 1.6) },
  ],
  // Türen nach den Ausschnitten 1–3 des Fluchtplans (der Plan ist gegenüber der Karte um 180° gedreht), relativ
  // zu den Raumwänden übertragen: Die Räume nördlich des Flurs (041/043/045) haben ihre Tür am Raumende und
  // schlagen in den Raum, die Räume südlich (042–049) schlagen in den Flur.
  doors: [
    { hinge: [25.41, -6.85], close: [26.25, -6.85], into: [0, -1] }, // 041
    { hinge: [20.71, -6.85], close: [21.53, -6.85], into: [0, -1] }, // 043
    { hinge: [20.0, -6.85], close: [19.15, -6.85], into: [0, -1] }, // 045
    { hinge: [26.09, -4.9], close: [25.28, -4.9], into: [0, -1] }, // 042
    { hinge: [23.99, -4.9], close: [23.17, -4.9], into: [0, -1] }, // 044
    { hinge: [19.96, -4.9], close: [19.13, -4.9], into: [0, -1] }, // 046
    { hinge: [14.09, -4.9], close: [14.9, -4.9], into: [0, -1] }, // 047
    { hinge: [9.58, -4.9], close: [10.44, -4.9], into: [0, -1] }, // 048
    { hinge: [4.34, -4.9], close: [5.2, -4.9], into: [0, -1] }, // 049
    { hinge: [-2.54, -6.11], close: [-2.54, -5.26], into: [1, 0] }, // WC Damen (schlägt in den Flur)
    { hinge: [-2.54, -0.8], close: [-2.54, -1.6], into: [1, 0] }, // WC Herren (schlägt in den Flur)
    { hinge: [-3.48, -0.5], close: [-2.67, -0.5], into: [0, -1] }, // Technik – laut Plan nur über den Vorraum WC Herren
    // Flurtüren (zweiflüglig, schlagen in Fluchtrichtung): vor dem Ausgang West, am Ende der Nordräume, vor dem
    // Gang zum Verbinder
    { hinge: [27.62, -6.85], close: [27.62, -5.87], into: [1, 0] },
    { hinge: [27.62, -4.9], close: [27.62, -5.87], into: [1, 0] },
    { hinge: [14.77, -6.85], close: [14.77, -5.87], into: [1, 0] },
    { hinge: [14.77, -4.9], close: [14.77, -5.87], into: [1, 0] },
    { hinge: [-2.54, 0.78], close: [-1.4, 0.78], into: [0, 1] },
    { hinge: [-0.25, 0.78], close: [-1.4, 0.78], into: [0, 1] },
    { hinge: [-2.7, 7.01], close: [-1.42, 7.01], into: [0, 1] }, // Flurtür im Verbindungsgang
    { hinge: [-0.13, 7.01], close: [-1.42, 7.01], into: [0, 1] },
    { hinge: [-2.7, 12.06], close: [-1.42, 12.06], into: [0, 1] }, // Übergang zum Verbinder
    { hinge: [-0.13, 12.06], close: [-1.42, 12.06], into: [0, 1] },
  ],
  // Ausgang West: offene Nische vor der Flurtür (im Plan ohne Türflügel gezeichnet), zum Vorplatz am Weg
  openings: [[[30.15, -6.85], [30.15, -4.9]]],
  // the corridor meets the connector building here
  noWindows: [[[-2.83, 12.06], [0, 12.06]]],
  walls: [[[-2.83, 7.01], [-2.7, 7.01]], [[-0.13, 7.01], [0, 7.01]]],
  safety: [
    { icon: "brandmelder", at: [25.79, -5.85] },
    { icon: "brandmelder", at: [28.59, -4.35] },
    { icon: "brandmelder", at: [13.64, -5.85] },
    { icon: "feuerloescher", at: [12.59, -5.85] },
    { icon: "brandmelder", at: [-1.4, -5.85] },
    { icon: "feuerloescher", at: [-1.4, -0.16] },
  ],
}
