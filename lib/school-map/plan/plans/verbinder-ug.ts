// Verbinder, Untergeschoss (Ebene 1) – nach 09_Verbinder/Verbinder_UG-Ebene1_Fluchtplan_2011_Foto2.webp.
// Foto rechts = Norden (lokal +y, Richtung Haus 1), Foto unten = Osten (+x) – gleiche Ausrichtung wie der
// Übersichtsplan auf dem Foto. Der Keller liegt unter dem Westende von Haus 2 und reicht nach Norden bis an den
// Gang unter dem Foyer (Querwand bei y −10,8, wie auf dem Haus-1-Plan). Umrechnung der Foto-Pixel (stückweise linear):
//   y: px 680 → −25,13, px 792 → −20,16, px 913 → −15,2, px 1021 → −10,8 (westlich von px 680: 0,0397 m/px)
//   x: py 355 → 17,33, py 468 → 22,24, py 607 → 27,94, py 768 → 35,16
// Außenwände an den Umriss "Archiv" der Vektorgrafik angepasst; der Südteil endet laut Foto schon bei y −28,8.
// Die Nordhälfte östlich von x 27,94 ist laut Plan „nicht unterkellert“. Der Gang zwischen Heizung und Vorraum ist
// der Fluchtweg (Stufen an beiden Enden, nach Süden hinauf). Nachgeprüft (12/2026) mit …_Ausschnitt.jpg: am Nordende
// des Gangs eine Tür zu einem Podest, das offen in den Ostteil der Heizung übergeht (dort die Treppe hinunter in die
// Heizung) – das ist der Zugang zur Heizung; eine Tür vom Podest ins große Archiv gibt es nicht. Die Tür von Archiv 3
// liegt am Ostende des Flurs, die von Archiv 4 schlägt in den Flur.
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
      [22.24, -10.8], [27.94, -10.8], [27.94, -20.16], [35.16, -20.16], [35.16, -25.13], [27.94, -25.13], [27.94, -28.8],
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
    { key: "technikraum", name: "Technikraum", kind: "technik", poly: rect(19.42, -28.8, 23.55, -25.13) },
    {
      key: "bmz",
      name: "Brandmeldezentrale (BMZ/SAA)",
      label: "BMZ/SAA",
      kind: "technik",
      description: "Brandmeldezentrale und Sprachalarmanlage im Untergeschoss des Verbinders.",
      poly: rect(23.55, -28.8, 27.94, -25.13),
    },
  ],
  doors: [
    { hinge: [23.1, -15.2], close: [24.13, -15.2], into: [0, 1] }, // Archiv 2 → Archiv 1
    { hinge: [25.6, -20.16], close: [24.66, -20.16], into: [0, 1] }, // Flur → Archiv 2
    { hinge: [23.69, -21.36], close: [22.66, -21.36], into: [0, 1] }, // Fluchtweg → Podest vor der Heizung
    { hinge: [24.86, -21.94], close: [25.77, -21.94], into: [0, -1] }, // Flur → Vorraum
    { hinge: [26.09, -25.13], close: [25.27, -25.13], into: [0, 1] }, // BMZ → Vorraum
    { hinge: [23.55, -26.84], close: [23.55, -25.92], into: [-1, 0] }, // BMZ → Technikraum
    { hinge: [31.4, -21.94], close: [30.6, -21.94], into: [0, -1] }, // Archiv 3
    { hinge: [31.53, -21.7], close: [31.53, -20.45], into: [-1, 0] }, // Archiv 4 (schlägt in den Flur)
  ],
  // Podest am Nordende des Fluchtwegs: offen zum Ostteil der Heizung
  openings: [[[22.61, -21.3], [22.61, -20.3]]],
  stairs: [
    // Fluchtweg: Stufen am Südende (nach Süden hinauf, Pfeil auf dem Plan) und vor der Tür zum Podest
    { rect: [22.68, -25.1, 23.65, -24.24], up: "-y" },
    { rect: [22.68, -22.24, 23.65, -21.36], up: "y" },
    // Treppe vom Podest hinunter in die Heizung (Lauflinie steigt zum Podest hin)
    { rect: [20.16, -21.4, 21.03, -20.4], up: "+x" },
    { rect: [20.02, -25.04, 21.02, -24.46], up: "x" },
  ],
  safety: [
    { icon: "feuerloescher", at: [23.7, -15.9] },
    { icon: "feuerloescher", at: [21.9, -22.3] },
    { icon: "feuerloescher", at: [18.3, -24.6] },
    { icon: "feuerloescher", at: [24.3, -21.05] },
    { icon: "feuerloescher", at: [29.8, -21.05] },
  ],
}
