// Mensa (im Fluchtplan „Essenraum“, Erweiterung 2024; Name nach der Skizze des Nutzers), Erdgeschoss = Ebene 1 – nach 08_Erweiterung_2024/Erweiterung_EG_Fluchtplan_2024_Plan1.jpg
// (+ …_Plan1_Ausschnitt.jpg). Der rote Bau im Übersichtsplan liegt nördlich von Haus 1 neben dem Gang zu Haus 3 –
// das ist der Umriss "essenraum" der Vektorgrafik (Speisesaal 9,9 × 7,5 m wie auf dem Foto, Seitenverhältnis 1,29/1,32).
// Foto oben = lokal +y (Norden, weg von Haus 1), Foto rechts = +x. Links neben dem Flur der Gang zu Haus 3 (grau,
// x 23,77–26,6); der Flur endet an der Nordwand von Haus 1 genau vor dem Ostausgang der Cafeteria (Haus 1 UG) → Ebene 1.
// Umrechnung (Vollbild): x = 30,52 + (px − 574)·0,02875 (Speisesaal; Flur x 26,65–28,92 nach dem Umriss),
// y = 22,85 − (py − 335)·0,02781. Die Oberkante des Vorraums liegt auf dem Foto 0,5 m tiefer (y 17,54) als im
// Umriss (18,07) – übernommen wurde der Umriss.
// Nördlich des Vorraums zeigt der Plan einen grau gezeichneten, umbauten Bereich mit Tür zum Speisesaal (vermutlich ein
// Innenhof zwischen Speisesaal, Gang und Haus 3); er liegt außerhalb aller Umrisse und ist nicht gezeichnet.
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
  outline: [[[26.65, 10.33], [28.92, 10.33], [28.92, 15.34], [40.41, 15.34], [40.41, 22.85], [30.52, 22.85], [30.52, 18.07], [26.65, 18.07]]],
  noWindows: [
    // an Haus 1 und am Gang zu Haus 3
    [[26.65, 10.33], [28.92, 10.33]],
    [[26.65, 10.33], [26.65, 18.07]],
    // massive (schwarz gezeichnete) Wände
    [[26.65, 18.07], [30.52, 18.07]],
    [[30.52, 18.07], [30.52, 22.85]],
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
      description: "Flur zwischen Speisesaal und Cafeteria (Haus 1, Untergeschoss) mit Ausgang ins Freie.",
      poly: [[26.65, 10.33], [28.92, 10.33], [28.92, 15.34], [30.52, 15.34], [30.52, 18.07], [26.65, 18.07]],
    },
  ],
  doors: [
    { hinge: [30.52, 16.87], close: [30.52, 15.87], into: [1, 0] }, // Flur → Speisesaal
    { hinge: [28.92, 14.59], close: [28.92, 13.7], into: [1, 0] }, // Ausgang am Flur
    { hinge: [30.52, 18.55], close: [30.52, 19.3], into: [-1, 0] }, // Speisesaal → umbauter Bereich (Innenhof?)
    // Ausgänge zur Terrasse (zwei zweiflügelige, eine einflügelige Tür)
    { hinge: [40.41, 20.8], close: [40.41, 20.06], into: [1, 0] },
    { hinge: [40.41, 19.32], close: [40.41, 20.06], into: [1, 0] },
    { hinge: [40.41, 19.27], close: [40.41, 18.53], into: [1, 0] },
    { hinge: [40.41, 17.79], close: [40.41, 18.53], into: [1, 0] },
    { hinge: [40.41, 17.05], close: [40.41, 17.73], into: [1, 0] },
  ],
  lines: [
    // Terrasse/Vordach vor dem Speisesaal (dünne Linie auf dem Plan)
    [[28.92, 13.7], [43.23, 13.7], [43.23, 22.85], [40.41, 22.85]],
  ],
  safety: [
    { icon: "feuerloescher", at: [31.0, 18.0] },
    { icon: "feuerloescher", at: [39.7, 15.9] },
  ],
}
