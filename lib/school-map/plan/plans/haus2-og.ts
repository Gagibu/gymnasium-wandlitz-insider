// Haus 2, Obergeschoss (Ebene 3) – Wandlagen aus der Vektorgrafik des Nutzers (frühere Räume "Raum 1–17"),
// Raumnamen, Türen und Schutzeinrichtungen nach 02_Haus2/Haus2_OG-Ebene3_Fluchtplan_2011_Plan1v3_Foto2.jpg
// und …_Plan3v3_markiert.webp (Aula, Bühne). Türlagen sind aus den Fotos geschätzt.
// Local metres in CAMPUS_FRAME.
// Raumnummern 220–234 aus der isometrischen Übersicht (00_Uebersicht/Uebersicht_Raumnummern_isometrisch.jpg);
// Aula 236 laut Etagentafel.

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
    [[17.33, -15.2], [61.39, -15.2], [61.39, -25.12], [27.94, -25.12], [27.94, -40.3], [19.42, -40.3], [19.42, -25.12], [17.33, -25.12]],
  ],
  noWindows: [
    // Stirnwand am Verbindungsgang zu Haus 5 (seit 2024)
    [[61.39, -25.12], [61.39, -18.76]],
  ],
  openings: [
    // Durchgang zum Verbindungsgang von Haus 5 (Erweiterung_OG_Fluchtplan_2024_Plan5.jpg)
    [[61.39, -20.14], [61.39, -18.94]],
  ],
  rooms: [
    { key: "lehrerarbeitsraum", name: "Lehrerarbeitsraum", label: "Lehrerarbeit", number: "221", kind: "buero", poly: rect(17.33, -17.86, 23.39, -15.2) },
    { key: "unterricht-6", name: "Allg. Unterricht 6", label: "Unterricht", number: "220", kind: "unterricht", poly: rect(17.33, -25.12, 23.39, -17.86) },
    { key: "flur", name: "Flur", kind: "flur", poly: [[23.39, -15.2], [27.13, -15.2], [27.13, -17.86], [58.8, -17.86], [58.8, -19.23], [27.45, -19.23], [27.45, -20.02], [23.39, -20.02]] },
    { key: "kursraum", name: "Kursraum", number: "222", kind: "unterricht", poly: rect(27.13, -17.86, 33.75, -15.2) },
    { key: "bodenzug", name: "Bodenzug (Treppe zum Dachboden)", label: "Boden", number: "223", kind: "treppe", poly: rect(33.75, -17.86, 35.6, -15.2) },
    { key: "lehrmittel-1", name: "Lehrmittel", number: "224", kind: "lager", poly: rect(35.6, -17.86, 38.11, -15.2) },
    { key: "wc-h", name: "WC Herren", label: "WC-H", number: "225", kind: "wc", poly: rect(38.11, -17.86, 42.62, -15.2) },
    { key: "wc-d", name: "WC Damen", label: "WC-D", number: "226", kind: "wc", poly: rect(42.62, -17.86, 48.8, -15.2) },
    { key: "lehrmittel-2", name: "Lehrmittel 2", label: "Lehrmittel", number: "227", kind: "lager", poly: rect(48.8, -17.86, 53.2, -15.2) },
    { key: "vorbereitung", name: "Vorbereitung", number: "228", kind: "lager", poly: rect(53.2, -17.86, 58.8, -15.2) },
    // an der Stirnwand bis −20,16 wie im EG (Treppenhaus Ost) – dort mündet seit 2024 der Gang von Haus 5
    { key: "treppe-ost", name: "Treppenraum Ost", label: "Treppe", kind: "treppe", poly: rect(58.8, -20.16, 61.39, -15.2) },
    { key: "unterricht-1", name: "Allg. Unterricht 1", label: "Unterricht", number: "234", kind: "unterricht", poly: rect(27.45, -25.12, 33.75, -19.23) },
    { key: "unterricht-2", name: "Allg. Unterricht 2", label: "Unterricht", number: "233", kind: "unterricht", poly: rect(33.75, -25.12, 40.56, -19.23) },
    { key: "unterricht-3", name: "Allg. Unterricht 3", label: "Unterricht", number: "232", kind: "unterricht", poly: rect(40.56, -25.12, 47.19, -19.23) },
    { key: "unterricht-4", name: "Allg. Unterricht 4", label: "Unterricht", number: "231", kind: "unterricht", poly: rect(47.19, -25.12, 54.04, -19.23) },
    { key: "unterricht-5", name: "Allg. Unterricht 5", label: "Unterricht", number: "230", kind: "unterricht", poly: [[54.04, -25.12], [61.39, -25.12], [61.39, -20.16], [58.8, -20.16], [58.8, -19.23], [54.04, -19.23]] },
    { key: "treppenraum", name: "Treppenraum", kind: "treppe", poly: [[23.39, -20.02], [27.45, -20.02], [27.45, -25.12], [27.94, -25.12], [27.94, -28.26], [23.39, -28.26]] },
    { key: "technik-aula", name: "Technik Aula", label: "Technik", kind: "technik", poly: rect(19.42, -28.26, 23.39, -25.12) },
    { key: "aula", name: "Aula", number: "236", kind: "halle", poly: rect(19.42, -37.66, 27.94, -28.26) },
    { key: "buehne", name: "Bühne", kind: "sonstiges", poly: rect(19.42, -40.3, 27.94, -37.66) },
  ],
  doors: [
    { hinge: [23.39, -16.2], close: [23.39, -17.0], into: [-1, 0] }, // Lehrerarbeitsraum
    { hinge: [23.39, -18.6], close: [23.39, -19.4], into: [-1, 0] }, // Unterricht 6
    { hinge: [32.3, -17.86], close: [31.5, -17.86], into: [0, 1] }, // Kursraum
    { hinge: [34.9, -17.86], close: [34.2, -17.86], into: [0, 1] }, // Bodenzug
    { hinge: [37.2, -17.86], close: [36.5, -17.86], into: [0, 1] }, // Lehrmittel
    { hinge: [40.6, -17.86], close: [39.8, -17.86], into: [0, 1] }, // WC-H
    { hinge: [44.8, -17.86], close: [44.0, -17.86], into: [0, 1] }, // WC-D
    { hinge: [51.7, -17.86], close: [50.9, -17.86], into: [0, 1] }, // Lehrmittel 2
    { hinge: [56.3, -17.86], close: [55.5, -17.86], into: [0, 1] }, // Vorbereitung
    { hinge: [58.8, -18.15], close: [58.8, -18.95], into: [1, 0] }, // Treppenraum Ost
    { hinge: [29.0, -19.23], close: [28.2, -19.23], into: [0, 1] }, // Unterricht 1
    { hinge: [35.4, -19.23], close: [34.6, -19.23], into: [0, 1] }, // Unterricht 2
    { hinge: [42.2, -19.23], close: [41.4, -19.23], into: [0, 1] }, // Unterricht 3
    { hinge: [48.8, -19.23], close: [48.0, -19.23], into: [0, 1] }, // Unterricht 4
    { hinge: [55.6, -19.23], close: [54.8, -19.23], into: [0, 1] }, // Unterricht 5
    { hinge: [24.1, -20.02], close: [25.4, -20.02], into: [0, 1] }, // Treppenraum <-> Flur
    { hinge: [26.7, -20.02], close: [25.4, -20.02], into: [0, 1] },
    { hinge: [23.39, -26.4], close: [23.39, -27.2], into: [-1, 0] }, // Technik Aula
    { hinge: [24.4, -28.26], close: [25.3, -28.26], into: [0, -1] }, // Aula
    { hinge: [26.2, -28.26], close: [25.3, -28.26], into: [0, -1] },
    { hinge: [19.42, -38.4], close: [19.42, -39.3], into: [-1, 0] }, // Notausgang Bühne/Aula (nach außen)
  ],
  stairs: [
    { rect: [23.55, -24.9, 24.4, -21.5], up: "y" },
    { rect: [26.45, -24.9, 27.3, -21.5], up: "y" },
    { rect: [59.0, -18.9, 61.2, -15.5], up: "y" },
    { rect: [33.9, -17.6, 35.45, -15.45], up: "x" },
    // Außentreppe an der Bühne
    { rect: [17.6, -40.2, 19.3, -34.9], up: "y" },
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
    { icon: "feuerloescher", at: [20.2, -39.4] },
  ],
}
