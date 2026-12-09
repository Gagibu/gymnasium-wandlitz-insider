// Haus 2, Obergeschoss (Ebene 3) – Wandlagen aus der Vektorgrafik des Nutzers (frühere Räume "Raum 1–17"),
// Raumnamen, Türen und Schutzeinrichtungen nach 02_Haus2/Haus2_OG-Ebene3_Fluchtplan_2011_Plan1v3_Foto2.jpg
// und …_Plan3v3_markiert.webp (Aula, Bühne). Türlagen sind aus den Fotos geschätzt.
// Local metres in CAMPUS_FRAME.
// Raumnummern 220–234 aus der isometrischen Übersicht (00_Uebersicht/Uebersicht_Raumnummern_isometrisch.jpg);
// Aula 236 laut Etagentafel.
// Stand laut Nutzer (12/2026): 221 ist der Kopierraum; 222 ist geteilt – die Westhälfte ist offen zum Aufzug
// (der südliche Aufzug fährt nur EG ↔ OG), die Osthälfte ist der „Raum der Stille“. Die Treppe am Ostende
// (Grenze zu Haus 5) gibt es im OG nicht mehr: dort ist eine halbhohe Mauer, dahinter Luftraum zum EG.
// Aula/Bühne: Außentreppe, Notausgang, Bühnenstufen, Seiten- und Hintertür nach …_Plan3v3_Ausschnitt_Aula.jpg
// (Maßstab entlang der Aula 0,0104 m/px, quer 0,0158 m/px; Bühnenkante bei −37,66 wie bisher).
// 12/2026 nach dem Fluchtplan „Schulgebäude 5, Obergeschoss, Stand Juli 2026“ (zeigt das Ostende von Haus 2) und
// noch einmal nach …_Plan1v3_Ausschnitt.jpg: Der Flur ist rund 2,3 m breit, die Unterrichtsräume beginnen wie im EG
// bei y −20,16 (beide Pläne: Unterrichtsräume = halbe Hausbreite; vorher −19,23 aus den Vektor-Räumen). Der frühere
// Treppenraum Ost reicht wie im EG von x 57,62 bis zur Stirnwand, mit Tür vom Flur; die Treppe, die der Plan von 2026
// dort noch zeigt, gibt es laut Nutzer im OG nicht (halbhohe Mauer, dahinter Luftraum).

import { rect } from "../engine"
import { CAMPUS_FRAME } from "../frames"
import type { FloorPlan } from "../types"

export const haus2Og: FloorPlan = {
  id: "h2-og",
  replaces: ["haus2"],
  buildingName: "Haus 2",
  floor: 3,
  frame: CAMPUS_FRAME,
  outline: [
    [[17.33, -15.2], [27.94, -15.2], [27.94, -13.22], [29.89, -13.22], [29.89, -15.2], [61.39, -15.2], [61.39, -25.12], [27.94, -25.12], [27.94, -40.3], [19.42, -40.3], [19.42, -25.12], [17.33, -25.12]],
  ],
  noWindows: [
    // Stirnwand am Verbindungsgang zu Haus 5 (seit 2024)
    [[61.39, -25.12], [61.39, -18.76]],
  ],
  // Durchgang zum Verbindungsgang von Haus 5 (Erweiterung_OG_Fluchtplan_2024_Plan5.jpg): siehe openings unten
  rooms: [
    {
      key: "kopierraum",
      name: "Kopierraum",
      label: "Kopieren",
      number: "221",
      kind: "buero",
      description: "Kopierraum (Raum 221) im Obergeschoss von Haus 2; auf dem Fluchtplan von 2011 noch Lehrerarbeitsraum.",
      poly: rect(17.33, -17.86, 23.39, -15.2),
    },
    { key: "unterricht-6", name: "Allg. Unterricht 6", label: "Unterricht", number: "220", kind: "unterricht", poly: rect(17.33, -25.12, 23.39, -17.86) },
    // Flur mit der offenen Westhälfte von 222 (vor dem Aufzug)
    {
      key: "flur",
      name: "Flur",
      kind: "flur",
      poly: [
        [23.39, -15.2], [30.44, -15.2], [30.44, -17.86], [57.62, -17.86], [57.62, -20.16], [23.39, -20.16],
      ],
    },
    { key: "aufzug", name: "Aufzug Süd", kind: "aufzug", description: "Südlicher Aufzug an Haus 2, fährt nur zwischen Ebene 1 und Ebene 2. Im Brandfall nicht benutzen.", poly: rect(27.94, -15.2, 29.89, -13.22) },
    {
      key: "raum-der-stille",
      name: "Raum der Stille",
      label: "R. d. Stille",
      number: "222",
      kind: "sonstiges",
      description: "Raum der Stille (Osthälfte von Raum 222, früher Kursraum). Die Westhälfte ist heute offen und gehört zum Flur vor dem Aufzug.",
      poly: rect(30.44, -17.86, 33.75, -15.2),
    },
    { key: "bodenzug", name: "Bodenzug (Treppe zum Dachboden)", label: "Boden", number: "223", kind: "treppe", poly: rect(33.75, -17.86, 35.6, -15.2) },
    { key: "lehrmittel-1", name: "Lehrmittel", number: "224", kind: "lager", poly: rect(35.6, -17.86, 38.11, -15.2) },
    { key: "wc-h", name: "WC Herren", label: "WC-H", number: "225", kind: "wc", poly: rect(38.11, -17.86, 42.62, -15.2) },
    { key: "wc-d", name: "WC Damen", label: "WC-D", number: "226", kind: "wc", poly: rect(42.62, -17.86, 48.8, -15.2) },
    { key: "lehrmittel-2", name: "Lehrmittel 2", label: "Lehrmittel", number: "227", kind: "lager", poly: rect(48.8, -17.86, 53.2, -15.2) },
    { key: "vorbereitung", name: "Vorbereitung", number: "228", kind: "lager", poly: rect(53.2, -17.86, 57.62, -15.2) },
    {
      key: "vorraum-ost",
      name: "Vorraum am Verbindungsgang (früheres Treppenhaus Ost)",
      label: "Vorraum",
      kind: "flur",
      description: "Vorraum zwischen dem Flur von Haus 2 und dem Verbindungsgang nach Haus 5. Die Treppe Ost gibt es im Obergeschoss nicht mehr: hinter einer halbhohen Mauer ist es offen bis ins Erdgeschoss.",
      poly: rect(57.62, -20.16, 61.39, -17.86),
    },
    { key: "unterricht-1", name: "Allg. Unterricht 1", label: "Unterricht", number: "234", kind: "unterricht", poly: rect(27.45, -25.12, 33.75, -20.16) },
    { key: "unterricht-2", name: "Allg. Unterricht 2", label: "Unterricht", number: "233", kind: "unterricht", poly: rect(33.75, -25.12, 40.56, -20.16) },
    { key: "unterricht-3", name: "Allg. Unterricht 3", label: "Unterricht", number: "232", kind: "unterricht", poly: rect(40.56, -25.12, 47.19, -20.16) },
    { key: "unterricht-4", name: "Allg. Unterricht 4", label: "Unterricht", number: "231", kind: "unterricht", poly: rect(47.19, -25.12, 54.04, -20.16) },
    { key: "unterricht-5", name: "Allg. Unterricht 5", label: "Unterricht", number: "230", kind: "unterricht", poly: rect(54.04, -25.12, 61.39, -20.16) },
    { key: "treppenraum", name: "Treppenraum", kind: "treppe", poly: [[23.39, -20.16], [27.45, -20.16], [27.45, -25.12], [27.94, -25.12], [27.94, -28.26], [23.39, -28.26]] },
    { key: "technik-aula", name: "Technik Aula", label: "Technik", kind: "technik", poly: rect(19.42, -28.26, 23.39, -25.12) },
    { key: "aula", name: "Aula", number: "236", kind: "halle", poly: rect(19.42, -37.66, 27.94, -28.26) },
    {
      key: "buehne",
      name: "Bühne",
      kind: "sonstiges",
      description: "Bühne an der Südseite der Aula: kleine Stufen in der Mitte, eine Seitentür an der Ostecke und eine Hintertür mit Stufen.",
      poly: rect(19.42, -40.3, 27.94, -37.66),
    },
  ],
  // Treppe Ost gibt es im OG nicht mehr: halbhohe Mauer, dahinter offen bis ins EG (Treppenhaus Ost)
  voids: [{ poly: rect(57.62, -17.86, 61.39, -15.2), label: "Luftraum" }],
  doors: [
    // Türen 12/2026 nach …_Plan1v3_Ausschnitt.jpg nachgemessen (je Raum zwischen den Wänden interpoliert):
    // Bandseite jeweils im Osten; Kopierraum, 220 und die Treppenhaustür schlagen in Fluchtrichtung auf.
    { hinge: [23.39, -16.23], close: [23.39, -17.13], into: [1, 0] }, // Kopierraum
    { hinge: [23.39, -18.75], close: [23.39, -19.6], into: [1, 0] }, // Unterricht 6
    { hinge: [32.7, -17.86], close: [31.9, -17.86], into: [0, 1] }, // Raum der Stille
    { hinge: [35.47, -17.86], close: [34.72, -17.86], into: [0, 1] }, // Bodenzug
    { hinge: [37.45, -17.86], close: [36.61, -17.86], into: [0, 1] }, // Lehrmittel
    { hinge: [39.63, -17.86], close: [38.81, -17.86], into: [0, 1] }, // WC-H
    { hinge: [47.94, -17.86], close: [47.12, -17.86], into: [0, 1] }, // WC-D (am Ostende des Raums)
    { hinge: [52.62, -17.86], close: [51.86, -17.86], into: [0, 1] }, // Lehrmittel 2
    { hinge: [56.41, -17.86], close: [55.64, -17.86], into: [0, 1] }, // Vorbereitung
    { hinge: [57.62, -19.95], close: [57.62, -19.1], into: [1, 0] }, // Flur → Vorraum am Verbindungsgang (Plan 2026)
    { hinge: [29.51, -20.16], close: [28.7, -20.16], into: [0, 1] }, // Unterricht 1
    { hinge: [35.96, -20.16], close: [35.08, -20.16], into: [0, 1] }, // Unterricht 2
    { hinge: [42.71, -20.16], close: [41.86, -20.16], into: [0, 1] }, // Unterricht 3
    { hinge: [49.38, -20.16], close: [48.5, -20.16], into: [0, 1] }, // Unterricht 4
    { hinge: [56.27, -20.16], close: [55.37, -20.16], into: [0, 1] }, // Unterricht 5
    { hinge: [24.55, -20.16], close: [25.4, -20.16], into: [0, -1] }, // Flur → Treppenraum
    { hinge: [26.25, -20.16], close: [25.4, -20.16], into: [0, -1] },
    { hinge: [23.39, -26.4], close: [23.39, -27.2], into: [-1, 0] }, // Technik Aula
    { hinge: [24.4, -28.26], close: [25.3, -28.26], into: [0, -1] }, // Aula
    { hinge: [26.2, -28.26], close: [25.3, -28.26], into: [0, -1] },
    { hinge: [19.42, -37.5], close: [19.42, -36.7], into: [-1, 0], emergency: true }, // Notausgang Aula → Außentreppe
    { hinge: [27.7, -37.66], close: [26.5, -37.66], into: [0, 1] }, // Seitentür Aula ↔ Bühne (Ostecke)
    { hinge: [26.6, -40.3], close: [27.75, -40.3], into: [0, -1] }, // Hintertür der Bühne
  ],
  stairs: [
    { rect: [23.55, -24.9, 24.4, -21.5], up: "y" },
    { rect: [26.45, -24.9, 27.3, -21.5], up: "y" },
    { rect: [33.9, -17.6, 35.45, -15.45], up: "x" },
    // Außentreppe vor dem Notausgang der Aula (Podest am Ausgang, Lauf nach Norden hinunter)
    { rect: [16.9, -36.34, 18.0, -33.42], up: "-y" },
    // kleine Stufen vor der Bühnenmitte und an der Hintertür
    { rect: [22.9, -37.66, 24.6, -37.06], up: "y" },
    { rect: [26.05, -40.3, 26.5, -39.62], up: "y" },
  ],
  walls: [
    // halbhohe Mauer zum Luftraum über dem Treppenhaus Ost
    [[57.62, -17.86], [61.39, -17.86]],
  ],
  // Bühnenkante: dünne Linie statt Wand (nur neben der Seitentür ein kurzes Wandstück)
  openings: [[[19.57, -37.66], [26.35, -37.66]], [[61.39, -20.14], [61.39, -18.94]]],
  lines: [
    [[19.42, -37.66], [26.4, -37.66]],
    // Podest der Außentreppe
    [[19.42, -37.8], [16.9, -37.8], [16.9, -36.34]],
    [[18.0, -36.34], [19.42, -36.34]],
  ],
  safety: [
    { icon: "brandmelder", at: [23.9, -18.6] },
    { icon: "feuerloescher", at: [26.4, -18.6] },
    { icon: "feuerloescher", at: [34.4, -18.8] },
    { icon: "brandmelder", at: [41.0, -18.8] },
    { icon: "feuerloescher", at: [42.3, -18.8] },
    { icon: "feuerloescher", at: [53.7, -18.8] },
    { icon: "brandmelder", at: [56.9, -18.8] },
    { icon: "feuerloescher", at: [25.1, -27.4] },
    { icon: "feuerloescher", at: [20.05, -37.2] },
    { icon: "brandmelder", at: [20.05, -36.3] },
    { icon: "feuerloescher", at: [27.3, -39.9] },
  ],
}
