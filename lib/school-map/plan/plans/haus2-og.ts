// Haus 2, Obergeschoss (Ebene 3) – Wandlagen aus der Vektorgrafik des Nutzers (frühere Räume "Raum 1–17"),
// Raumnamen, Türen und Schutzeinrichtungen nach 02_Haus2/Haus2_OG-Ebene3_Fluchtplan_2011_Plan1v3_Foto2.jpg
// und …_Plan3v3_markiert.webp (Aula, Bühne).
// Local metres in CAMPUS_FRAME.
// Raumnummern 220–234 aus der isometrischen Übersicht (00_Uebersicht/Uebersicht_Raumnummern_isometrisch.jpg);
// Aula 236 laut Etagentafel.
// Stand laut Nutzer (12/2026): 221 ist der Kopierraum; 222 ist geteilt – die Westhälfte ist offen zum Aufzug
// (der südliche Aufzug fährt nur EG ↔ OG), die Osthälfte ist der „Raum der Stille“. Die Treppe am Ostende
// (Grenze zu Haus 5) gibt es im OG nicht mehr: dort ist eine halbhohe Mauer, dahinter Luftraum zum EG. Die Mauer steht
// dort, wo der Nutzer sie am 07.12.2026 orange in ein Bild der Karte eingezeichnet hat: quer durch den früheren
// Treppenraum bei y −17,1 (auf der Stufenlinie −17,1 der damals gezeichneten Treppe; vorher −17,86).
// 12/2026 nach dem Fluchtplan „Schulgebäude 5, Obergeschoss, Stand Juli 2026“ (zeigt das Ostende von Haus 2) und
// noch einmal nach …_Plan1v3_Ausschnitt.jpg: Der Flur ist rund 2,3 m breit, die Unterrichtsräume beginnen wie im EG
// bei y −20,16 (beide Pläne: Unterrichtsräume = halbe Hausbreite; vorher −19,23 aus den Vektor-Räumen). Der frühere
// Treppenraum Ost reicht wie im EG von x 57,62 bis zur Stirnwand, mit Tür vom Flur; die Treppe, die der Plan von 2026
// dort noch zeigt, gibt es laut Nutzer im OG nicht (halbhohe Mauer, dahinter Luftraum).
// 12/2026 aus allen Fotos noch einmal neu aufgebaut und Wand für Wand verglichen (Pläne 1 und 3 von 3 von 2011, Plan von
// 2026, Vektorgrafik des Nutzers, Infrarot-Luftbild):
// - Aula und Bühne waren 2,8 zu kurz (die Bühne war am Anfang nur geschätzt): Ihre Rückwand ist die Wand der kleinen
//   Turnhalle bei y −43,14. Plan 3 hat längs und quer denselben Maßstab (35 px je Einheit) und trifft damit genau den
//   Umriss in data.ts; Vektorgrafik und Luftbild passen dazu. Bühnenkante, Stufen, Seitentür, Notausgang und
//   Außentreppe liegen deshalb rund 2 weiter südlich.
// - Die Westwand von Flur und Treppenraum steht bei x 22,70 wie im EG (vorher 23,39; Pläne 2011: 22,45–22,56, EG-Plan
//   2026: 22,74). Türen, Läufe und Brüstungen im Treppenraum, beide Doppeltüren der Aula, Wandstummel im Flur,
//   Fensterzahlen und Schilder nach den Plänen von 2011, Tür von 228 nach dem Plan von 2026.
// Der Umriss ist am Aula-Flügel rund 0,5 breiter als alle Fotos (Ostwand dort bei x 27,3–27,55 statt 27,94). Er blieb,
// weil data.ts und das EG denselben Umriss haben; Maße an der Ostwand sind deshalb von dieser Wand aus abgetragen.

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
    [[17.33, -15.2], [27.94, -15.2], [27.94, -13.22], [29.89, -13.22], [29.89, -15.2], [61.39, -15.2], [61.39, -25.12], [27.94, -25.12], [27.94, -43.14], [19.42, -43.14], [19.42, -25.12], [17.33, -25.12]],
  ],
  noWindows: [
    // Stirnwand am Verbindungsgang zu Haus 5 (seit 2024); nördlich davon am früheren Treppenraum laut Plan 2011 geschlossen
    [[61.39, -25.12], [61.39, -15.2]],
    // Kopierraum nach Norden und 220 nach Süden
    [[17.33, -15.2], [22.7, -15.2]],
    [[17.33, -25.12], [19.42, -25.12]],
    // Rückwand der Bühne = Wand der kleinen Turnhalle
    [[19.42, -43.14], [27.94, -43.14]],
  ],
  rooms: [
    {
      key: "kopierraum",
      name: "Kopierraum",
      label: "Kopieren",
      number: "221",
      kind: "buero",
      description: "Kopierraum (Raum 221) im Obergeschoss von Haus 2; auf dem Fluchtplan von 2011 noch Lehrerarbeitsraum.",
      windows: 1,
      poly: rect(17.33, -17.86, 22.7, -15.2),
    },
    // Fensterzahlen (windows) nach den Plänen 1 und 3 von 3 (2011)
    { key: "unterricht-6", name: "Allg. Unterricht 6", label: "Unterricht", number: "220", kind: "unterricht", windows: 4, poly: rect(17.33, -25.12, 22.7, -17.86) },
    // Flur mit der offenen Westhälfte von 222 (vor dem Aufzug)
    {
      key: "flur",
      name: "Flur",
      kind: "flur",
      windows: 3,
      poly: [
        [22.7, -15.2], [30.44, -15.2], [30.44, -17.86], [57.62, -17.86], [57.62, -20.16], [22.7, -20.16],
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
      windows: 2,
      poly: rect(30.44, -17.86, 33.75, -15.2),
    },
    // auf dem Plan „Bodenzug.“ = Bodenzugang
    { key: "bodenzug", name: "Bodenzugang (Treppe zum Dachboden)", label: "Boden", number: "223", kind: "treppe", poly: rect(33.75, -17.86, 35.6, -15.2) },
    { key: "lehrmittel-1", name: "Lehrmittel", number: "224", kind: "lager", poly: rect(35.6, -17.86, 38.11, -15.2) },
    { key: "wc-h", name: "WC Herren", label: "WC-H", number: "225", kind: "wc", windows: 2, poly: rect(38.11, -17.86, 42.62, -15.2) },
    { key: "wc-d", name: "WC Damen", label: "WC-D", number: "226", kind: "wc", windows: 3, poly: rect(42.62, -17.86, 48.7, -15.2) },
    { key: "lehrmittel-2", name: "Lehrmittel 2", label: "Lehrmittel", number: "227", kind: "lager", windows: 2, poly: rect(48.7, -17.86, 53.2, -15.2) },
    { key: "vorbereitung", name: "Vorbereitung", number: "228", kind: "lager", windows: 2, poly: rect(53.2, -17.86, 57.62, -15.2) },
    {
      key: "vorraum-ost",
      name: "Vorraum am Verbindungsgang (früheres Treppenhaus Ost)",
      label: "Vorraum",
      kind: "flur",
      description: "Vorraum zwischen dem Flur von Haus 2 und dem Verbindungsgang nach Haus 5. Die Treppe Ost gibt es im Obergeschoss nicht mehr: hinter einer halbhohen Mauer ist es offen bis ins Erdgeschoss.",
      poly: rect(57.62, -20.16, 61.39, -17.1),
    },
    { key: "unterricht-1", name: "Allg. Unterricht 1", label: "Unterricht", number: "234", kind: "unterricht", windows: 4, poly: rect(27.45, -25.12, 33.75, -20.16) },
    { key: "unterricht-2", name: "Allg. Unterricht 2", label: "Unterricht", number: "233", kind: "unterricht", windows: 4, poly: rect(33.75, -25.12, 40.56, -20.16) },
    { key: "unterricht-3", name: "Allg. Unterricht 3", label: "Unterricht", number: "232", kind: "unterricht", windows: 4, poly: rect(40.56, -25.12, 47.19, -20.16) },
    { key: "unterricht-4", name: "Allg. Unterricht 4", label: "Unterricht", number: "231", kind: "unterricht", windows: 4, poly: rect(47.19, -25.12, 54.04, -20.16) },
    { key: "unterricht-5", name: "Allg. Unterricht 5", label: "Unterricht", number: "230", kind: "unterricht", windows: 4, poly: rect(54.04, -25.12, 61.39, -20.16) },
    { key: "treppenraum", name: "Treppenraum", kind: "treppe", windows: 2, poly: [[22.7, -20.16], [27.45, -20.16], [27.45, -25.12], [27.94, -25.12], [27.94, -28.26], [22.7, -28.26]] },
    { key: "technik-aula", name: "Technik Aula", label: "Technik", kind: "technik", windows: 2, poly: rect(19.42, -28.26, 22.7, -25.12) },
    // Fenster laut Plan: 8 nach Osten, 7 nach Westen (an der achten Stelle liegt der Notausgang)
    { key: "aula", name: "Aula", number: "236", kind: "halle", windows: 7, poly: rect(19.42, -39.8, 27.94, -28.26) },
    {
      key: "buehne",
      name: "Bühne",
      kind: "sonstiges",
      description: "Bühne an der Südseite der Aula: in der Mitte führen kleine Stufen hinauf. Eine Seitentür an der Ostecke geht in einen schmalen Gang neben der Bühne, mit Stufen auf die Bühne und einer Tür zum Bereich dahinter.",
      windows: 2,
      poly: rect(19.42, -43.14, 27.94, -39.8),
    },
  ],
  // Treppe Ost gibt es im OG nicht mehr: halbhohe Mauer, dahinter offen bis ins EG (Treppenhaus Ost)
  voids: [{ poly: rect(57.62, -17.1, 61.39, -15.2), label: "Luftraum" }],
  doors: [
    // Türen 12/2026 nach …_Plan1v3_Ausschnitt.jpg und …_Plan3v3_markiert.webp nachgemessen: Bandseite jeweils im Osten;
    // Kopierraum, 220 und die Tür zum Treppenraum schlagen in Fluchtrichtung auf.
    { hinge: [22.7, -16.3], close: [22.7, -17.2], into: [1, 0] }, // Kopierraum
    { hinge: [22.7, -18.9], close: [22.7, -19.78], into: [1, 0] }, // Unterricht 6
    { hinge: [32.7, -17.86], close: [31.9, -17.86], into: [0, 1] }, // Raum der Stille
    { hinge: [35.47, -17.86], close: [34.72, -17.86], into: [0, 1] }, // Bodenzugang
    { hinge: [37.45, -17.86], close: [36.61, -17.86], into: [0, 1] }, // Lehrmittel
    { hinge: [39.63, -17.86], close: [38.81, -17.86], into: [0, 1] }, // WC-H
    { hinge: [47.94, -17.86], close: [47.12, -17.86], into: [0, 1] }, // WC-D (am Ostende des Raums)
    { hinge: [52.62, -17.86], close: [51.86, -17.86], into: [0, 1] }, // Lehrmittel 2
    { hinge: [55.96, -17.86], close: [55.16, -17.86], into: [0, 1] }, // Vorbereitung (Plan 2026)
    { hinge: [57.62, -19.95], close: [57.62, -19.1], into: [1, 0] }, // Flur → Vorraum am Verbindungsgang (Plan 2026)
    { hinge: [61.39, -20.07], close: [61.39, -19.05], into: [1, 0] }, // Vorraum ↔ Verbindungsgang zu Haus 5 (wie in haus5-og.ts und im EG)
    { hinge: [29.51, -20.16], close: [28.7, -20.16], into: [0, 1] }, // Unterricht 1
    { hinge: [35.96, -20.16], close: [35.08, -20.16], into: [0, 1] }, // Unterricht 2
    { hinge: [42.71, -20.16], close: [41.86, -20.16], into: [0, 1] }, // Unterricht 3
    { hinge: [49.38, -20.16], close: [48.5, -20.16], into: [0, 1] }, // Unterricht 4
    { hinge: [56.27, -20.16], close: [55.37, -20.16], into: [0, 1] }, // Unterricht 5
    { hinge: [24.08, -20.16], close: [25.04, -20.16], into: [0, -1] }, // Flur → Treppenraum
    { hinge: [26.0, -20.16], close: [25.04, -20.16], into: [0, -1] },
    { hinge: [22.7, -26.9], close: [22.7, -26.1], into: [1, 0] }, // Technik Aula
    // Aula: zwei ungleiche Doppeltüren beiderseits eines Pfeilers, alle Flügel schlagen in Fluchtrichtung auf
    { hinge: [23.46, -28.26], close: [24.26, -28.26], into: [0, 1] },
    { hinge: [24.62, -28.26], close: [24.26, -28.26], into: [0, 1] },
    { hinge: [25.28, -28.26], close: [25.64, -28.26], into: [0, 1] },
    { hinge: [26.44, -28.26], close: [25.64, -28.26], into: [0, 1] },
    { hinge: [19.42, -39.67], close: [19.42, -38.64], into: [-1, 0], emergency: true }, // Notausgang Aula → Außentreppe
    { hinge: [27.3, -39.8], close: [26.56, -39.8], into: [0, 1] }, // Seitentür Aula ↔ Gang neben der Bühne (Ostecke)
    // Hintertür der Bühne: führt in den Bereich über den Geräteräumen der Turnhalle (dort endet der Plan), nicht ins
    // Freie. `emergency` sperrt sie für die Navigation – sonst gälte sie als Ausgang aus dem OG.
    { hinge: [26.44, -43.14], close: [27.15, -43.14], into: [0, -1], emergency: true },
  ],
  stairs: [
    // Treppenraum: die beiden Läufe aus dem EG kommen am Podest vor der Aula an (wie in haus2-eg.ts nach Süden hinauf);
    // zwischen ihnen gehen vier Stufen weiter hinauf zum Flur
    { rect: [22.85, -24.95, 23.86, -21.88], up: "-y" },
    { rect: [26.16, -24.95, 27.3, -21.88], up: "-y" },
    { rect: [24.02, -24.85, 26.0, -23.96], up: "+y" },
    // Bodenzugang: gewendelte Treppe an der Westwand, im Norden nach Westen, dann nach Süden hinauf
    { rect: [33.87, -16.24, 34.95, -15.48], up: "-x" },
    { rect: [33.87, -17.74, 34.54, -16.24], up: "-y" },
    // Außentreppe vor dem Notausgang der Aula (Podest am Ausgang, Lauf nach Norden hinunter)
    { rect: [17.6, -38.2, 18.6, -34.53], up: "-y" },
    // Stufen zur Bühne: zwei kurze Läufe nebeneinander in der Mitte, dazu vom Gang an der Ostwand hinauf
    { rect: [22.98, -39.8, 23.68, -39.39], up: "-y" },
    { rect: [23.68, -39.8, 24.38, -39.39], up: "-y" },
    { rect: [25.94, -42.99, 26.44, -42.41], up: "-x" },
  ],
  walls: [
    // halbhohe Mauer zum Luftraum über dem Treppenhaus Ost (Lage nach der Markierung des Nutzers)
    [[57.62, -17.1], [61.39, -17.1]],
    // Brandabschnitte im Flur: Wandstummel auf beiden Seiten, dazwischen 1,4 m offen (Pläne 2011, wie im EG; bei x 40,56
    // zeigt der Plan von 2011 noch eine Tür, im EG fehlt sie seit 2026)
    [[33.75, -17.86], [33.75, -18.28]],
    [[33.75, -19.69], [33.75, -20.16]],
    [[40.56, -17.86], [40.56, -18.3]],
    [[40.56, -19.69], [40.56, -20.16]],
    [[53.2, -17.86], [53.2, -18.3]],
    [[53.2, -19.74], [53.2, -20.16]],
    // Ecke Treppenraum / 234
    [[27.45, -19.5], [27.45, -20.16]],
    // Brüstungen um die beiden Läufe im Treppenraum
    [[22.7, -21.88], [23.94, -21.88], [23.94, -24.72]],
    [[27.45, -21.88], [26.08, -21.88], [26.08, -24.72]],
    // Wand zwischen der Bühne und dem Gang an der Ostwand
    [[26.44, -42.41], [26.44, -39.8]],
  ],
  openings: [
    // Bühnenkante: dünne Linie statt Wand, an beiden Enden ein kurzes Wandstück
    [[21.15, -39.8], [26.0, -39.8]],
    // Aufzugstür zur offenen Westhälfte von 222 (die anderen Seiten des Schachts liegen außen)
    [[28.47, -15.2], [29.36, -15.2]],
  ],
  lines: [
    [[21.15, -39.8], [26.0, -39.8]],
    // Podest der Außentreppe
    [[19.42, -40.01], [17.6, -40.01], [17.6, -38.2]],
    [[18.6, -38.2], [18.6, -38.37], [19.42, -38.37]],
  ],
  safety: [
    // 12/2026 nach den Plänen 1 und 3 von 3 (2011) nachgemessen. Die Nummern in den Karten-IDs folgen der Reihenfolge –
    // nichts einfügen oder löschen, neue Schilder ans Ende.
    { icon: "brandmelder", at: [23.25, -19.55] },
    { icon: "feuerloescher", at: [25.85, -19.58] },
    { icon: "feuerloescher", at: [34.35, -19.62] },
    { icon: "brandmelder", at: [41.05, -18.4] },
    { icon: "feuerloescher", at: [41.92, -18.4] },
    { icon: "feuerloescher", at: [53.75, -18.4] },
    { icon: "brandmelder", at: [56.88, -19.65] },
    { icon: "feuerloescher", at: [24.95, -27.45] }, // Pfeiler am Eingang der Aula
    { icon: "feuerloescher", at: [20.2, -39.36] },
    { icon: "brandmelder", at: [20.2, -38.2] },
    { icon: "feuerloescher", at: [27.15, -42.5] }, // Gang neben der Bühne
    { icon: "brandmelder", at: [26.72, -19.58] }, // neben dem Feuerlöscher vor dem Treppenraum
    { icon: "brandmelder", at: [24.95, -28.8] }, // Aula-Seite des Pfeilers am Eingang
  ],
}
