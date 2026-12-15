// Mensa (im Fluchtplan „Essenraum“, Erweiterung 2024; Name nach der Skizze des Nutzers), Erdgeschoss = Ebene 1 – nach 08_Erweiterung_2024/Erweiterung_EG_Fluchtplan_2024_Plan1.jpg
// (+ …_Plan1_Ausschnitt.jpg). Der rote Bau im Übersichtsplan liegt nördlich von Haus 1 neben dem Gang zu Haus 3 –
// das ist der Umriss "essenraum" der Vektorgrafik (Speisesaal 9,9 × 7,5 m wie auf dem Foto, Seitenverhältnis 1,29/1,32).
// Foto oben = lokal +y (Norden, weg von Haus 1), Foto rechts = +x. Links neben dem Flur der Gang zu Haus 3 (grau,
// x 23,77–26,6); der Flur endet an der Nordwand von Haus 1 genau vor dem Ostausgang der Cafeteria (Haus 1 UG) → Ebene 1.
// Umrechnung (Vollbild): x = 30,52 + (px − 574)·0,02875 (Speisesaal; Flur x 26,65–28,92 nach dem Umriss),
// y = 22,85 − (py − 335)·0,02781. Schärfer ist der Ausschnitt (12/2026 nachgemessen): x = 30,52 + (px − 545)·0,0117,
// y = 22,85 − (py − 35)·0,01145.
// Nordwand des Vorraums 12/2026 auf y 17,53 gelegt: so zeigen sie Ausschnitt und Vollbild, und im Luftbild liegt die
// Dachkante dort bei 17,75–17,86; der alte Umriss (18,07) lag 0,5 m zu weit im Hof.
// Nördlich des Vorraums zeigt der Plan einen grau gezeichneten, umbauten Bereich mit Tür zum Speisesaal (Innenhof
// zwischen Speisesaal, Gang und Haus 3, in outdoor.ts der Außen-Essbereich).
// Am Podest des Gangs zu Haus 3 hat der Flur eine Tür zum Gang (Flügel und Band in haus3.ts, hier nur die Öffnung).
// Local metres in CAMPUS_FRAME.

import { rect } from "../engine"
import { CAMPUS_FRAME } from "../frames"
import type { FloorPlan } from "../types"

export const essenraumEg: FloorPlan = {
  id: "essen",
  replaces: ["essenraum"],
  buildingName: "Mensa",
  buildingOf: "der Mensa",
  levelName: "Erdgeschoss",
  floor: 1,
  frame: CAMPUS_FRAME,
  outline: [[[26.65, 10.33], [28.92, 10.33], [28.92, 15.34], [40.41, 15.34], [40.41, 22.85], [30.52, 22.85], [30.52, 17.53], [26.65, 17.53]]],
  noWindows: [
    // an Haus 1 und am Gang zu Haus 3
    [[26.65, 10.33], [28.92, 10.33]],
    [[26.65, 10.33], [26.65, 17.53]],
    // massive (schwarz gezeichnete) Wände
    [[26.65, 17.53], [30.52, 17.53]],
    [[30.52, 17.53], [30.52, 22.85]],
    [[28.92, 15.34], [40.41, 15.34]],
  ],
  rooms: [
    {
      key: "speisesaal",
      name: "Speisesaal",
      kind: "halle",
      description: "Speisesaal der Mensa (im Fluchtplan „Essenraum“), Erweiterung von 2024, mit Tischreihen und Ausgängen zur Terrasse; über den Flur mit der Cafeteria im Untergeschoss von Haus 1 verbunden.",
      poly: rect(30.52, 15.34, 40.41, 22.85),
    },
    {
      key: "flur",
      name: "Flur",
      kind: "flur",
      description: "Flur zwischen Speisesaal und Cafeteria (Haus 1, Untergeschoss) mit Ausgang ins Freie und Tür zum Gang nach Haus 3.",
      poly: [[26.65, 10.33], [28.92, 10.33], [28.92, 15.34], [30.52, 15.34], [30.52, 17.53], [26.65, 17.53]],
    },
  ],
  doors: [
    { hinge: [30.52, 16.87], close: [30.52, 15.87], into: [1, 0] }, // Flur → Speisesaal
    { hinge: [28.92, 14.59], close: [28.92, 13.7], into: [1, 0] }, // Ausgang am Flur
    { hinge: [30.52, 18.28], close: [30.52, 19.0], into: [-1, 0] }, // Speisesaal → Innenhof (Außen-Essbereich), 12/2026 nachgemessen
    // Ausgänge zur Terrasse (zwei zweiflügelige, eine einflügelige Tür)
    { hinge: [40.41, 20.8], close: [40.41, 20.06], into: [1, 0] },
    { hinge: [40.41, 19.32], close: [40.41, 20.06], into: [1, 0] },
    { hinge: [40.41, 19.27], close: [40.41, 18.53], into: [1, 0] },
    { hinge: [40.41, 17.79], close: [40.41, 18.53], into: [1, 0] },
    // einflügelig, Band oben (12/2026: vorher falsch herum)
    { hinge: [40.41, 17.78], close: [40.41, 17.05], into: [1, 0] },
  ],
  // Durchgang vom Gang zu Haus 3 (Podest zwischen den Rampen)
  openings: [[[26.65, 14.95], [26.65, 16.59]]],
  lines: [
    // Terrasse/Vordach vor dem Speisesaal (dünne Linie auf dem Plan), 12/2026 nach dem Ausschnitt nachgemessen
    [[28.92, 13.8], [42.75, 13.8], [42.75, 22.85], [40.41, 22.85]],
    // zwei Stufenblöcke an der Terrassenkante, je in der Mitte geteilt
    [[34.72, 13.8], [34.72, 13.39], [37.03, 13.39], [37.03, 13.8]],
    [[35.87, 13.8], [35.87, 13.39]],
    [[40.38, 13.8], [40.38, 13.39], [42.71, 13.39], [42.71, 13.8]],
    [[41.55, 13.8], [41.55, 13.39]],
  ],
  safety: [
    { icon: "feuerloescher", at: [31.0, 18.0] },
    { icon: "feuerloescher", at: [39.7, 15.9] },
  ],
}
