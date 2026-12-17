// Verbinder, Untergeschoss (Ebene 1) – nach 09_Verbinder/Verbinder_UG-Ebene1_Fluchtplan_2011_Foto2.webp.
// Foto rechts = Norden (lokal +y, Richtung Haus 1), Foto unten = Osten (+x) – gleiche Ausrichtung wie der
// Übersichtsplan auf dem Foto. Der Keller liegt unter dem Westende von Haus 2 und reicht nach Norden bis an den
// Gang unter dem Foyer (Querwand bei y −10,8, wie auf dem Haus-1-Plan). Umrechnung der Foto-Pixel (stückweise linear):
//   y: px 680 → −25,13, px 792 → −20,16, px 913 → −15,2, px 1021 → −10,8 (westlich von px 680: 0,0397 m/px)
//   x: py 355 → 17,33, py 468 → 22,24, py 607 → 27,94, py 768 → 35,16
// Außenwände an den Umriss "Archiv" der Vektorgrafik angepasst; der Südteil endet laut Foto schon bei y −28,8.
// Die Nordhälfte östlich von x 27,94 ist laut Plan „nicht unterkellert“. Der Gang zwischen Heizung und Vorraum ist
// die Fluchttreppe ins EG (ein Lauf nach Süden hinauf, siehe 12/2026 unten). Nachgeprüft (12/2026) mit …_Ausschnitt.jpg: am Nordende
// des Gangs eine Tür zu einem Podest, das offen in den Ostteil der Heizung übergeht (dort die Treppe hinunter in die
// Heizung) – das ist der Zugang zur Heizung; eine Tür vom Podest ins große Archiv gibt es nicht. Die Tür von Archiv 3
// liegt am Ostende des Flurs, die von Archiv 4 schlägt in den Flur.
// 12/2026 aus den Fotos neu aufgebaut und verglichen (Foto2, …_Ausschnitt.jpg, neuer Plan Haus 2 EG):
// - Fluchttreppe: eine durchgehende Treppe (Punkt = Antritt am Nordende an der Tür zum Podest, Pfeil am Südende;
//   das Notausgangsschild verdeckt nur die Mitte, Stufenabstand an beiden Enden gleich). Sie führt ins EG und kommt dort
//   am Südende des Treppenraums unter dessen linkem Lauf an (haus2-eg.ts); zwei kurze Stufengruppen mit ebenem
//   Mittelteil reichten für ein ganzes Geschoss nicht.
// - Technikraum/BMZ: die Trennwand liegt in der Flucht der Wand zwischen Heizung und Fluchttreppe (py 483 ≙ x 22,75,
//   vorher 23,55); die Tür schlägt in die BMZ. Die Südostwand der BMZ steht bei x 26,33 (py 562–575) – das ist die
//   echte Ostwand des Sporttrakts (haus2-eg.ts: der Umriss bis x 27,94 enthält den überdachten Gang); dazwischen liegt
//   auf dem Foto ein leerer, nicht unterkellerter Streifen. Umriss dort deshalb auf x 26,33 gesetzt.
// - Tür BMZ → Vorraum: Band am Westende (Türblatt auf dem Foto oben, py 541), vorher vertauscht.
// - Kleine Treppe zwischen Technikraum und Heizung: Stufen quer zur Wand (Laufrichtung y), in der Südwand von Haus 2
//   dort eine Öffnung (py 417–440); die Feuerlöscher stehen am Zeiger im Technikraum bzw. am Podest in der Heizung.
// Local metres in CAMPUS_FRAME.

import { rect } from "../engine"
import { CAMPUS_FRAME } from "../frames"
import type { FloorPlan } from "../types"

export const verbinderUg: FloorPlan = {
  id: "vb-ug",
  replaces: ["Archiv"],
  buildingName: "Verbinder",
  buildingOf: "des Verbinders",
  floor: 1,
  frame: CAMPUS_FRAME,
  outline: [
    [
      [22.24, -10.8], [27.94, -10.8], [27.94, -20.16], [35.16, -20.16], [35.16, -25.13], [26.33, -25.13], [26.33, -28.8],
      [19.42, -28.8], [19.42, -25.13], [17.33, -25.13], [17.33, -15.2], [22.24, -15.2],
    ],
  ],
  noWindows: [
    // Gang unter dem Foyer und Wände zum nicht unterkellerten Teil von Haus 2
    [[22.24, -15.2], [22.24, -10.8]],
    [[22.24, -10.8], [27.94, -10.8]],
    [[27.94, -20.16], [27.94, -15.2]],
    [[27.94, -20.16], [35.16, -20.16]],
    [[35.16, -25.13], [35.16, -20.16]],
  ],
  rooms: [
    { key: "archiv-1", name: "Archiv 1", label: "Archiv", kind: "lager", poly: rect(22.24, -15.2, 27.94, -10.8) },
    { key: "archiv-2", name: "Archiv 2", label: "Archiv", kind: "lager", description: "Großer Archivraum mit Pfeilern im Untergeschoss des Verbinders.", poly: rect(17.33, -20.16, 27.94, -15.2) },
    { key: "heizung", name: "Heizung", kind: "technik", poly: rect(17.33, -25.13, 22.61, -20.16) },
    { key: "treppe", name: "Treppe (Fluchtweg)", label: "Treppe", kind: "treppe", poly: rect(22.61, -25.13, 23.84, -20.16) },
    { key: "vorraum", name: "Vorraum", kind: "flur", poly: rect(23.84, -25.13, 27.94, -21.94) },
    { key: "flur", name: "Flur", kind: "flur", poly: rect(23.84, -21.94, 31.53, -20.16) },
    { key: "archiv-3", name: "Archiv 3", label: "Archiv", kind: "lager", poly: rect(27.94, -25.13, 31.53, -21.94) },
    { key: "archiv-4", name: "Archiv 4", label: "Archiv", kind: "lager", poly: rect(31.53, -25.13, 35.16, -20.16) },
    { key: "technikraum", name: "Technikraum", kind: "technik", poly: rect(19.42, -28.8, 22.75, -25.13) },
    {
      key: "bmz",
      name: "Brandmeldezentrale (BMZ/SAA)",
      label: "BMZ/SAA",
      kind: "technik",
      description: "Brandmeldezentrale und Sprachalarmanlage im Untergeschoss des Verbinders.",
      poly: rect(22.75, -28.8, 26.33, -25.13),
    },
  ],
  doors: [
    { hinge: [23.1, -15.2], close: [24.13, -15.2], into: [0, 1] }, // Archiv 2 → Archiv 1
    { hinge: [25.6, -20.16], close: [24.66, -20.16], into: [0, 1] }, // Flur → Archiv 2
    { hinge: [23.69, -21.36], close: [22.66, -21.36], into: [0, 1] }, // Fluchtweg → Podest vor der Heizung
    { hinge: [24.86, -21.94], close: [25.77, -21.94], into: [0, -1] }, // Flur → Vorraum
    { hinge: [25.27, -25.13], close: [26.09, -25.13], into: [0, 1] }, // BMZ → Vorraum
    { hinge: [22.75, -26.84], close: [22.75, -25.92], into: [1, 0] }, // BMZ → Technikraum (schlägt in die BMZ)
    { hinge: [31.4, -21.94], close: [30.6, -21.94], into: [0, -1] }, // Archiv 3
    { hinge: [31.53, -21.7], close: [31.53, -20.45], into: [-1, 0] }, // Archiv 4 (schlägt in den Flur)
  ],
  openings: [
    // Podest am Nordende des Fluchtwegs: offen zum Ostteil der Heizung
    [[22.61, -21.3], [22.61, -20.3]],
    // Technikraum ↔ Heizung: Wandöffnung an der kleinen Treppe (Foto py 417–440; 12/2026, bitte vor Ort prüfen)
    [[20.0, -25.13], [21.0, -25.13]],
  ],
  stairs: [
    // Fluchttreppe ins EG: ein Lauf vom Antritt an der Tür zum Podest nach Süden hinauf (12/2026, vorher zwei kurze
    // Stufengruppen); liegt unter dem linken Lauf des Treppenraums im EG
    { rect: [22.68, -25.1, 23.65, -21.36], up: "-y" },
    // Treppe vom Podest hinunter in die Heizung (Lauflinie steigt zum Podest hin)
    { rect: [20.16, -21.4, 21.03, -20.4], up: "+x" },
    // Stufen vom Technikraum durch die Wandöffnung hinunter in die Heizung (Stufenlinien quer zur Wand, 12/2026). Die
    // Richtung folgt aus der Höhenlage: die Heizung liegt tiefer als Flur, BMZ und Technikraum (Treppe am Podest)
    { rect: [20.02, -25.04, 21.02, -24.46], up: "-y" },
  ],
  safety: [
    { icon: "feuerloescher", at: [23.7, -15.9] },
    // Heizung: am Podest neben der Treppe (Foto px 778, py 460; 12/2026, vorher 1,5 m weiter südlich)
    { icon: "feuerloescher", at: [21.9, -20.8] },
    // Technikraum: Standort am Ende der Zeigerlinie des Schilds (Foto px 662, py 421; 12/2026, vorher in der Heizung)
    { icon: "feuerloescher", at: [20.2, -25.85] },
    { icon: "feuerloescher", at: [24.3, -21.05] },
    { icon: "feuerloescher", at: [29.8, -21.05] },
  ],
}
