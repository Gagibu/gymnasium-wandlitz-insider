// Haus 3 (Ebene 0, im eigenen Plan "Erdgeschoss") – Räume, Türen und Schutzeinrichtungen nach
// 03_Haus3/Haus3_EG-Ebene1_Fluchtplan_2014_Plan2v2.jpg (+ …_Ausschnitt1–3.jpg).
// Größe und Lage nach den Luftbildern (Farbe und Color-Infrarot, 12/2026): Das Walmdach ist rund 35,9 × 14,6 m groß
// (Traufen bei x −4,6 / 30,55, y −13,1 / +1,5, schmaler Teil bis y −7,35, Knick bei x 14,2). Die Wände liegen
// 0,4 m innerhalb der Traufe (angenommener Dachüberstand). Der Umriss aus der Vektorgrafik war 38,7 × 16,8 m groß; der
// dunkle Streifen an der Nordseite, den er als Gebäude zeigte, ist Schlagschatten. Die Proportionen des Fluchtplans
// (Länge : Breite 2,5 bzw. 4,5) passen zu den neuen Maßen. In y teilen Nordräume 5,85 m, Flur 1,95 m (vom Nutzer
// bestätigt) und Südräume 6,0 m die Breite.
// Innen 12/2026 neu am Fluchtplan gemessen (vorher waren die Räume nur aus dem alten Umriss mitskaliert, die Querwände
// lagen bis 1,4 m daneben). Umrechnung des Fotos über die vier Außenecken (Homographie, Pixel → lokal, rund ±0,1 m):
//   (202, 271,8) → (30,15, −12,7); (187,3, 650) → (30,15, 1,1); (1146, 450,3) → (−4,22, −6,85); (1143, 666,4) → (−4,22, 1,1)
// Foto rechts = −x, Foto unten = +y. Die Querwände der Nord- und Südräume liegen in einer Flucht, ebenso die Stufe des
// Umrisses und die Wand 046/047 (x 14,4; die Traufe dort liegt im Luftbild bei x 13,6–13,9).
// Gang zu Haus 1 (12/2026): Wände nach dem Fluchtplan „Haus 1, Untergeschoss, Stand Juli 2026“, der ihre Ansätze an
// Haus 1 zeigt (x −0,95 und −2,83), bestätigt vom Plan 2014 (−0,9) und vom Luftbild (Dach 2,4–2,5 m breit); vorher
// 2,83 m breit. Rampen, Podest und Seitentüren nach 08_Erweiterung_2024/Erweiterung_EG_Fluchtplan_2024_Plan1.jpg, der
// Länge nach auf den Gang verteilt: y = 1,1 + (py − 113)·0,01102 (py im Ausschnitt; Hauswand py 113, Haus 1 py 1105).
// In den Plänen ist der Gang 11,3–12,1 m lang, zwischen den Umrissen von Haus 3 und Haus 1 bleiben hier 10,9 m.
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
  outline: [[[-4.22, -6.85], [-4.22, 1.1], [-2.83, 1.1], [-2.83, 12.06], [-0.92, 12.06], [-0.92, 1.1], [30.15, 1.1], [30.15, -12.7], [14.4, -12.7], [14.4, -6.85]]],
  rooms: [
    { key: "041", name: "Mathematik 041", label: "Mathe", number: "041", kind: "unterricht", windows: 4, poly: rect(24.7, -12.7, 30.15, -6.85) },
    {
      key: "043",
      name: "Politische Bildung 043",
      label: "PB",
      number: "043",
      kind: "unterricht",
      description: "In der Skizze mit „Pb“ beschriftet – vermutlich Politische Bildung.",
      windows: 5,
      poly: rect(19.38, -12.7, 24.7, -6.85),
    },
    { key: "045", name: "Mathematik 045", label: "Mathe", number: "045", kind: "unterricht", windows: 5, poly: rect(14.4, -12.7, 19.38, -6.85) },
    { key: "042", name: "Kursraum 042", label: "Kursraum", number: "042", kind: "unterricht", windows: 4, poly: rect(24.7, -4.9, 30.15, 1.1) },
    { key: "044", name: "Kursraum 044", label: "Kursraum", number: "044", kind: "unterricht", windows: 5, poly: rect(19.38, -4.9, 24.7, 1.1) },
    { key: "046", name: "Kursraum 046", label: "Kursraum", number: "046", kind: "unterricht", windows: 5, poly: rect(14.4, -4.9, 19.38, 1.1) },
    // 047–049: am Westende jedes Raums springt die Flurwand rund 0,3 m zurück, in dieser Nische sitzt die Tür
    { key: "047", name: "Kursraum 047", label: "Kursraum", number: "047", kind: "unterricht", windows: 5, poly: [[13.0, -4.9], [13.0, -4.6], [14.4, -4.6], [14.4, 1.1], [9.33, 1.1], [9.33, -4.9]] },
    {
      key: "048",
      name: "Raum mit Bühne 048",
      label: "Bühnenraum",
      number: "048",
      kind: "fachraum",
      description:
        "Raum mit Bühne (laut Skizze des Nutzers neben dem früheren Kostümraum), Raum 048 nach dem isometrischen Übersichtsplan.",
      windows: 5,
      poly: [[7.97, -4.9], [7.97, -4.6], [9.33, -4.6], [9.33, 1.1], [4.29, 1.1], [4.29, -4.9]],
    },
    {
      key: "049",
      name: "Lehrerzimmer 049",
      label: "Lehrerzimmer",
      number: "049",
      kind: "buero",
      description:
        "Raum 049, früher der Raum für die Theater-Kostüme. Die Kostüme sind inzwischen in Haus 5; der Raum ist vermutlich ein Lehrerzimmer (noch nicht bestätigt).",
      windows: 5,
      poly: [[2.93, -4.9], [2.93, -4.6], [4.29, -4.6], [4.29, 1.1], [-0.92, 1.1], [-0.92, -4.9]],
    },
    {
      key: "flur",
      name: "Flur",
      kind: "flur",
      windows: 4,
      poly: [
        [-2.54, -6.85], [30.15, -6.85], [30.15, -4.9], [14.4, -4.9], [14.4, -4.6], [13.0, -4.6], [13.0, -4.9], [9.33, -4.9], [9.33, -4.6], [7.97, -4.6], [7.97, -4.9],
        [4.29, -4.9], [4.29, -4.6], [2.93, -4.6], [2.93, -4.9], [-0.92, -4.9], [-0.92, 12.06], [-2.83, 12.06], [-2.83, 1.1], [-2.54, 1.1],
      ],
    },
    // zwischen den WCs liegt ein 0,26 m breiter Schacht (Doppelwand bei y −3,78 / −3,52, siehe walls)
    { key: "wc-1", name: "WC Herren", label: "WC-H", kind: "wc", windows: 2, poly: rect(-4.22, -3.78, -2.54, -0.68) },
    { key: "wc-2", name: "WC Damen", label: "WC-D", kind: "wc", windows: 2, poly: rect(-4.22, -6.85, -2.54, -3.78) },
    { key: "technik", name: "Technik", kind: "technik", windows: 1, poly: rect(-4.22, -0.68, -2.54, 1.1) },
  ],
  // Türen 12/2026 auf dem Gesamtfoto des Fluchtplans neu gemessen, Bänder nach den Ausschnitten 1–3: Die Räume nördlich
  // des Flurs (041/043/045) schlagen in den Raum, die Räume südlich (042–049) in den Flur.
  doors: [
    { hinge: [25.1, -6.85], close: [25.92, -6.85], into: [0, -1] }, // 041
    { hinge: [19.94, -6.85], close: [20.7, -6.85], into: [0, -1] }, // 043
    { hinge: [19.17, -6.85], close: [18.38, -6.85], into: [0, -1] }, // 045
    { hinge: [25.92, -4.9], close: [25.13, -4.9], into: [0, -1] }, // 042
    { hinge: [23.63, -4.9], close: [22.84, -4.9], into: [0, -1] }, // 044
    { hinge: [19.15, -4.9], close: [18.39, -4.9], into: [0, -1] }, // 046
    { hinge: [13.2, -4.6], close: [13.99, -4.6], into: [0, -1] }, // 047 (in der Nische, wie 048 und 049)
    { hinge: [8.15, -4.6], close: [8.89, -4.6], into: [0, -1] }, // 048
    { hinge: [3.08, -4.6], close: [3.85, -4.6], into: [0, -1] }, // 049
    { hinge: [-2.54, -6.22], close: [-2.54, -5.52], into: [1, 0] }, // WC Damen (schlägt in den Flur)
    { hinge: [-2.54, -1.05], close: [-2.54, -1.73], into: [1, 0] }, // WC Herren (schlägt in den Flur)
    { hinge: [-3.39, -0.68], close: [-2.68, -0.68], into: [0, -1] }, // Technik – laut Plan nur über den Vorraum WC Herren
    { hinge: [-2.67, -4.99], close: [-3.19, -4.99], into: [0, 1] }, // zwei Kabinen im WC Damen
    { hinge: [-3.38, -4.99], close: [-3.91, -4.99], into: [0, 1] },
    { hinge: [-3.38, -2.28], close: [-3.89, -2.28], into: [0, -1] }, // Kabine im WC Herren
    // Ausgang West: zweiflüglige Außentür, 0,8 m hinter der Fassade (Bögen neben dem Rettungszeichen sichtbar)
    { hinge: [29.33, -6.7], close: [29.33, -5.84], into: [1, 0] },
    { hinge: [29.33, -4.98], close: [29.33, -5.84], into: [1, 0] },
    // Flurtüren (zweiflüglig, schlagen in Fluchtrichtung): vor dem Ausgang West, am Ende der Nordräume, am Anfang des
    // Gangs zu Haus 1
    { hinge: [27.62, -6.85], close: [27.62, -5.87], into: [1, 0] },
    { hinge: [27.62, -4.9], close: [27.62, -5.87], into: [1, 0] },
    { hinge: [14.4, -6.85], close: [14.4, -5.87], into: [1, 0] },
    { hinge: [14.4, -4.9], close: [14.4, -5.87], into: [1, 0] },
    { hinge: [-2.54, 0.02], close: [-1.73, 0.02], into: [0, 1] },
    { hinge: [-0.92, 0.02], close: [-1.73, 0.02], into: [0, 1] },
    // Podest im Gang: in beiden Seitenwänden eine zweiflüglige Tür nach außen (2014 je ein Flügel). Links geht es ins
    // Freie, rechts seit der Erweiterung in den Flur der Mensa; dort verdeckt die grüne Fläche des Plans von 2024 die
    // Flügel, der Türrahmen ist aber derselbe wie links.
    { hinge: [-0.92, 5.75], close: [-0.92, 6.57], into: [1, 0] },
    { hinge: [-0.92, 7.39], close: [-0.92, 6.57], into: [1, 0] },
    { hinge: [-2.83, 5.75], close: [-2.83, 6.57], into: [-1, 0] },
    { hinge: [-2.83, 7.39], close: [-2.83, 6.57], into: [-1, 0] },
  ],
  openings: [
    // Ausgang West: offene Nische vor der Außentür, zum Vorplatz am Weg
    [[30.15, -6.85], [30.15, -4.9]],
    // Übergang zu Haus 1; die Flügel der Doppeltür gehören zur Wand von Haus 1 (haus1-ug.ts) und schlagen in den Gang
    [[-2.66, 12.06], [-1.16, 12.06]],
  ],
  noWindows: [
    // the corridor meets Haus 1 here
    [[-2.83, 12.06], [-0.92, 12.06]],
    // geschlossene Außenwände laut Fluchtplan: Stirnseite West, 041 und 042 neben der Querwand, 045 im Norden,
    // Stirnseiten des WC-Streifens
    [[30.15, -12.7], [30.15, -6.85]],
    [[30.15, -4.9], [30.15, 1.1]],
    [[24.7, -12.7], [25.74, -12.7]],
    [[24.7, 1.1], [25.63, 1.1]],
    [[14.4, -12.7], [19.38, -12.7]],
    [[-4.22, -6.85], [-2.54, -6.85]],
    [[-4.22, 1.1], [-2.83, 1.1]],
  ],
  walls: [
    // Pfosten der Außentür West
    [[29.33, -6.85], [29.33, -6.7]],
    [[29.33, -4.98], [29.33, -4.9]],
    // WC Damen: zwei Kabinen am Schacht
    [[-4.22, -4.99], [-2.54, -4.99]],
    [[-3.28, -4.99], [-3.28, -3.78]],
    // Schacht zwischen den WCs
    [[-4.22, -3.52], [-2.54, -3.52]],
    // WC Herren: Kabine in der Ecke
    [[-3.28, -3.52], [-3.28, -2.28], [-4.22, -2.28]],
  ],
  // Gang zu Haus 1: zwei Rampen mit einem Podest dazwischen (Keil-Symbole, beide steigen zu Haus 3)
  lines: [
    [[-2.6, 5.64], [-1.87, 1.1], [-1.15, 5.64]],
    [[-2.83, 5.64], [-0.92, 5.64]],
    [[-2.83, 7.4], [-0.92, 7.4]],
    [[-2.6, 11.09], [-1.87, 7.4], [-1.15, 11.09]],
    [[-2.83, 11.09], [-0.92, 11.09]],
  ],
  // Zeichen 12/2026 einzeln nachgesehen (Feuerlöscher und Brandmelder waren bis auf eins vertauscht)
  safety: [
    { icon: "feuerloescher", at: [26.17, -6.37] },
    { icon: "brandmelder", at: [28.9, -5.36] },
    { icon: "feuerloescher", at: [13.98, -6.37] },
    { icon: "brandmelder", at: [12.88, -6.37] },
    { icon: "feuerloescher", at: [-1.5, -6.37] },
    { icon: "brandmelder", at: [-2.06, -0.5] },
  ],
}
