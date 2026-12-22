// Außenanlagen: Höfe, Grünflächen, Sportflächen, Parkplätze und die beiden Straßen.
//
// Quelle (22.12.2026 alle Flächen neu eingemessen): amtliche Luftbilder der LGB Brandenburg (DOP20 vom 01.05.2026 in
// Farbe und Infrarot, dazu 2023, 2020 und 2017 für Stellen unter Bäumen und im Schatten) und die amtlichen Höhen
// (Gelände- und Oberflächenmodell) – alles nur angesehen, nichts heruntergeladen. © GeoBasis-DE/LGB, dl-de/by-2-0.
// Namen Hof 1–3, Sprintbahn, Beach-Volleyballfeld, Basketballplatz, Fahrradständer, Außentreppen, Zaun mit Toren und
// Feuerwehrstellplatz nach der Skizze des Nutzers (PDF „Gymnasium Wandlitz Karte“, 28.07.2026, Seite 8 und 9).
//
// Alle Ecken stehen in zwei gedrehten Achsensystemen, damit gerade Kanten gerade und rechte Winkel rechte Winkel sind
// (Punkt für Punkt nachgezeichnet sah es „krüppelig“ aus; Nutzer, 19.12.2026):
//   campus  Achsen der Gebäude (CAMPUS_FRAME): Ursprung an der Südecke von Haus 1, x nach Nordosten, y nach Nordwesten
//   langer  Achsen des Langen Grunds: Ursprung an der Zaunecke beim Tor an der Sporthalle, x an der Straße entlang nach
//           Osten, y zur Straße hin (im Schulgelände also negativ)
// Einfache Zahlenpaare sind Karteneinheiten. 1 Einheit = 1,302 m.
//
// Die Schule steht am Hang: das Gelände am Langen Grund liegt rund 3,5 m – ein Geschoss – tiefer als Hof 1. Jede Fläche
// sagt deshalb mit `ground`, auf welcher Ebene man auf ihr steht; die Karte zeichnet Flächen einer anderen Ebene blasser.
//
// Rand des Plans (19.12.2026): Der Zaun liegt auf der Grundstücksgrenze der Liegenschaftskarte (ALKIS der LGB, nur
// angesehen) – auf derselben Linie wechselt in der Hintergrundkarte die Farbe der Fläche, Plan und Karte schließen dort
// also ohne Streifen aneinander an. Die beiden Straßen zeichnet am Bildschirm allein die Hintergrundkarte (siehe STREETS);
// Zufahrten und Wege reichen genau bis an ihren Rand.

import { fromMap, rect, toMap } from "./plan/engine"
import { CAMPUS_FRAME } from "./plan/frames"
import type { Frame } from "./plan/types"
import type { BuildingData, Floor, OutdoorGround } from "./types"

type Vec = [number, number]

const r2 = (v: number) => Math.round(v * 100) / 100
const LANGER_FRAME: Frame = { origin: [28, 3.8], angle: -14.068 }
const inFrame = (frame: Frame, points: Vec[]) => points.map((p) => toMap(frame, p).map(r2) as Vec)
const campus = (...points: Vec[]) => inFrame(CAMPUS_FRAME, points)
const campusRect = (x1: number, y1: number, x2: number, y2: number) => campus(...rect(x1, y1, x2, y2))
const langer = (...points: Vec[]) => inFrame(LANGER_FRAME, points)
const langerRect = (x1: number, y1: number, x2: number, y2: number) => langer(...rect(x1, y1, x2, y2))

export type OutdoorKind =
  | "hof"
  | "gruen"
  | "sport"
  | "sand"
  | "fahrrad"
  | "treppe"
  | "parkplatz"
  | "strasse"
  | "weg"
  | "wirtschaft"
  | "muell"

// square signs drawn on the map (parking areas show "P" instead of their name)
export type OutdoorSign = "parkplatz" | "feuerwehr" | "bus"

export interface OutdoorArea {
  id: string
  name: string
  // short label on the map (parking and fire-brigade areas draw a sign instead)
  label: string
  // short name in search results and the info panel; defaults to the label
  shortName?: string
  kind: OutdoorKind
  // level one stands on here (1 = Ebene 0, 2 = Ebene 1), "hang": slope or steps between the two
  ground: OutdoorGround
  // hedges, shrubs and beds: routes go around them
  dense?: true
  description: string
  poly: Vec[]
  // further pieces of the same area (several beds, a strip on both sides of a passage)
  more?: Vec[][]
  labelAt?: Vec
  // label along the area (degrees) instead of level on screen, for long narrow areas
  labelAngle?: number
  // an extra sign inside the area (e.g. "F" for the fire-brigade area in Hof 3)
  sign?: { kind: OutdoorSign; at: Vec }
  // stairs with landings: the flights with steps, four corners each, first edge along a step (default: the whole area)
  flights?: Vec[][]
  // thin lines on the surface (edge of a paving pattern, kerbs)
  lines?: Vec[][]
}

// paths and driveways: centre line with a width, drawn under all other areas
export interface OutdoorPath {
  id: string
  name: string
  description: string
  ground: OutdoorGround
  line: Vec[]
  width: number
}

export interface Street {
  id: string
  name: string
  description: string
  ground: OutdoorGround
  // straight centre line (start, end) and carriageway width
  line: [Vec, Vec]
  width: number
  // name labels along the street, most important first (repeats are dropped when they would crowd), for drawings
  // without the background map
  labels: Vec[]
  // the same over the background map: it has names of its own, so these stay clear of them and only appear from `from`
  // screen pixels per map unit on
  overMap: { from: number; labels: Vec[] }
}

// Die beiden Straßen an der Schule, so wie die Hintergrundkarte sie zeichnet: Achse und Breite sind an ihren Kacheln
// gemessen (Stufen 18 und 19; die Wege aus OpenStreetMap liegen auf denselben Achsen). Am Bildschirm sind sie nur
// anklickbare Flächen über der Straße der Karte; als Fläche zeichnet der Plan sie nur ohne Hintergrundkarte (Druck, oder
// wenn die Kacheln nicht laden). Vorher lagen eigene, breitere Straßen nach dem Luftbild darüber: bis 3,4 Einheiten neben
// und leicht verdreht zu denen der Karte, sodass sich die Straße an beiden Enden zu gabeln schien (19.12.2026).
export const STREETS: Street[] = [
  {
    id: "langer-grund",
    name: "Langer Grund",
    description: "Straße nördlich der Schule am Zaun entlang; Zufahrt zum Parkplatz an der Sporthalle.",
    ground: 1,
    line: [[-41.62, 16.93], [160.2, -33.64]],
    width: 2.8,
    labels: [[60, -8.53], [10, 4.0], [115, -22.32]],
    // die Karte nennt ihn neben der Schule erst ab Stufe 16 abwärts (unter etwa 1,3 px je Einheit)
    overMap: { from: 1.3, labels: [[60, -8.53], [10, 4.0], [115, -22.32]] },
  },
  {
    id: "prenzlauer-chaussee",
    name: "Prenzlauer Chaussee",
    description:
      "Hauptstraße östlich der Schule mit der Zufahrt zum Parkplatz; auf Höhe des Sporttrakts liegt eine Bushaltestelle.",
    ground: 2,
    line: [[196.7, 19.15], [100.01, 153.74]],
    width: 3.3,
    labels: [[151.8, 81.7], [179.2, 43.5], [122.0, 123.1]],
    // der Name der Karte steht auf Höhe des Parkplatzes (x 143–161, auf Stufe 17 x 139–168)
    overMap: { from: 5, labels: [[179.2, 43.5], [122.0, 123.1]] },
  },
]

// Schulzaun (geschlossener Linienzug), nach der Skizze (rot). Seit 19.12.2026 liegt er auf der Grundstücksgrenze (ALKIS;
// das DOP20 zeigt Zaun, Hecke und Feldkante auf derselben Linie): am Langen Grund, an der Prenzlauer Chaussee, zu den
// Nachbarn und zum Feld je eine Gerade. Nur im Nordwesten springt er hinter den Parkplatz zurück.
export const FENCE: Vec[] = [
  [110.2, -17.1], [28.0, 3.8], [21.8, 7.4], [13.0, 14.9], [12.2, 21.1], [-2.0, 32.3], [2.6, 39.6], [-4.24, 45.49],
  [100.3, 137.1], [161.2, 52.9], [165.5, 47.3],
]

// point on the fence along the Prenzlauer Chaussee, by its x in campus axes
const onFence = (x: number): Vec => {
  const [ax, ay] = fromMap(CAMPUS_FRAME, FENCE[8])
  const [bx, by] = fromMap(CAMPUS_FRAME, FENCE[9])
  return campus([x, ay + ((x - ax) * (by - ay)) / (bx - ax)])[0]
}

// point on the near edge of a street straight across from p: paths end there, exactly at the edge
const atStreet = (id: string, [px, py]: Vec): Vec => {
  const s = STREETS.find((o) => o.id === id)
  if (!s) throw new Error(`Straße ${id} gibt es nicht`)
  const [[x1, y1], [x2, y2]] = s.line
  const len = Math.hypot(x2 - x1, y2 - y1)
  const n: Vec = [-(y2 - y1) / len, (x2 - x1) / len]
  const off = (px - x1) * n[0] + (py - y1) * n[1]
  const go = off - Math.sign(off) * (s.width / 2)
  return [r2(px - n[0] * go), r2(py - n[1] * go)]
}

// Zugangswege und Zufahrten: sie verbinden die Tore mit den Straßen und den Höfen. Innerhalb des Zauns ist der Boden
// gepflastert, wo keine andere Fläche liegt (siehe renderOutdoorAreas) – sichtbar sind die Wege dort als Lücke zwischen
// den Grünflächen.
export const OUTDOOR_PATHS: OutdoorPath[] = [
  {
    id: "weg-sporthalle-hof1",
    name: "Weg vom Langen Grund zu Hof 1",
    description:
      "Gepflasterter Zugang vom Langen Grund durch das Tor an der Sporthalle, zwischen Sporthalle und Haus 3 hindurch. Am Westausgang von Haus 3 führt er über zwei Außentreppen hinauf zu Hof 1.",
    ground: 1,
    // 3,5 breit, bis an den Vorplatz von Haus 3 (Kante der ersten Treppe)
    line: [...langer([-3.74, 2.79], [-3.74, -1.6]), ...campus([-12.93, 52.5], [-12.93, 30.3])],
    width: 3.5,
  },
  {
    id: "weg-parkplatz-sporthalle",
    name: "Weg vom Parkplatz an der Sporthalle",
    description: "Weg vom Schulparkplatz an der Sporthalle durch das Tor zum Zugang zwischen Sporthalle und Haus 3.",
    ground: 1,
    // beginnt im Parkplatz (der bis ans Tor reicht) und endet im Weg zwischen Sporthalle und Haus 3; Pflasterkanten am
    // DOP20: 2 breit, Hecke zur Hallenwand hin
    line: [[12.0, 17.05], [14.2, 16.6], [18.5, 13.2], [25.0, 8.1]],
    width: 2,
  },
  {
    id: "weg-hof1-prenzlauer",
    name: "Weg von Hof 1 zur Prenzlauer Chaussee",
    description:
      "Gepflasterter Weg von Hof 1 am Aula-Flügel von Haus 2 entlang, zwischen Parkplatz und Fahrradständer hindurch und durch das südliche Tor zur Prenzlauer Chaussee.",
    ground: 2,
    // schnurgerade von der Südspitze von Hof 1 bis zum Tor, dahinter senkrecht zur Straße
    line: [...campus([6.75, -43.14], [6.75, -80.2]), atStreet("prenzlauer-chaussee", campus([6.75, -80.2])[0])],
    width: 3.1,
  },
  {
    id: "weg-fahrrad-wirtschaftshof",
    name: "Weg am Zaun zum Wirtschaftshof",
    description: "Weg entlang des Zauns am Langen Grund, vom Fahrradständer bis zum Wirtschaftshof.",
    ground: 1,
    line: langer([61.4, -2.74], [75.76, -2.74]),
    width: 1.62,
  },
  {
    // die Kennung bleibt (Links). Ob hier auch die Feuerwehr fährt, sagt der Plan nicht: laut Nutzer „kompliziert, erstmal
    // weglassen“ (19.12.2026)
    id: "zufahrt-feuerwehr",
    name: "Weg vom nördlichen Tor zu Hof 3",
    description: "Weg von der Prenzlauer Chaussee durch das nördliche Tor an Haus 5 vorbei in Hof 3.",
    ground: 2,
    // vom Straßenrand (senkrecht) durchs Tor bis in Hof 3 hinein; beiderseits Rasen
    line: [
      atStreet("prenzlauer-chaussee", campus([51.9, -67.8])[0]),
      ...campus([51.9, -67.8], [51.18, -64.35], [43.58, -57.18]),
    ],
    width: 1.76,
  },
  {
    id: "zufahrt-parkplatz",
    name: "Weg vom südlichen Tor zum Parkplatz",
    description:
      "Kurzer Weg zwischen dem südlichen Tor an der Prenzlauer Chaussee und dem Parkplatz an der Feldschule; Autos fahren hauptsächlich durch das Tor am Ende der Sprintbahn.",
    ground: 2,
    // Das DOP20 zeigt am südlichen Tor keine Einfahrt, nur dieses gut 2 breite Pflasterband zwischen zwei Beeten
    line: campus([0, -76.43], [6, -76.43]),
    width: 2.14,
  },
  {
    id: "zufahrt-sprintbahn",
    name: "Zufahrt an der Sprintbahn",
    description:
      "Hauptzufahrt für Autos: von der Prenzlauer Chaussee durch das Tor am Ende der Sprintbahn zum Parkplatz an der Feldschule.",
    ground: 2,
    // Pflasterkanten am DOP20, hinter dem Tor senkrecht zur Straße; schließt an das Ende des Parkplatzes an. Das Tor
    // selbst steht rund 2 weiter innen als die Grundstücksgrenze, auf der hier der Zaun gezeichnet ist.
    line: [[104.25, 125.69], [109.22, 130.04], [113.04, 132.78]],
    width: 3.75,
  },
  {
    id: "zufahrt-wirtschaftshof",
    name: "Zufahrt zum Wirtschaftshof",
    description: "Zufahrt vom Langen Grund durch das Tor an der Nordostecke auf den Wirtschaftshof.",
    ground: 1,
    // so breit wie die Pflasterfläche am Tor
    line: [[105.67, -15.88], [105.03, -18.41]],
    width: 5.67,
  },
  {
    id: "zufahrt-parkplatz-nw",
    name: "Zufahrt zum Parkplatz an der Sporthalle",
    description: "Zufahrt vom Langen Grund zum Parkplatz an der Sporthalle.",
    ground: 1,
    line: [[-17.2, 15.27], [-17.92, 12.43]],
    width: 4,
  },
]

// Boden innerhalb des Zauns, der auf Ebene 0 liegt (Langer Grund, Haus 3, Garten, Wirtschaftshof und der tiefe Gang um die
// Sporthalle); der Rest liegt auf Ebene 1. Die Grenze folgt den Stützmauern, Treppen und Böschungen.
export const LOWER_GROUND: Vec[] = [
  ...FENCE.slice(0, 6),
  ...campus(
    [-48.5, 54.15], [-48.5, 15], [-18.85, 15], [-18.85, 27.1], [-14.6, 27.1], [-14.6, 24.74], [-10.45, 24.74], [-10.45, 16.1],
    [-7.27, 16.1], [-7.27, 19.4], [-4.95, 19.4], [-4.95, 11.5], [0, 11.5], [0, 5], [27.94, 5], [27.94, -6.05], [48.3, -7.5],
    [48.3, -15.2], [61.39, -15.2], [61.39, -18.76], [64.7, -18.76]
  ),
  [139.0, 16.44],
]

// Stützmauern und Geländer: hier geht es nicht hindurch (Höhenunterschied, auch für die Navigation). Lage nach dem DOP20,
// Höhenunterschied nach dem Oberflächenmodell.
export const OUTDOOR_WALLS: { id: string; line: Vec[] }[] = [
  // der Gang um die Sporthalle liegt an der Südostseite 2 m, am Feldrand bis 2 m unter dem Gelände; weiter um den
  // Vorplatz der Sporthalle, 1,5 m unter dem Vorplatz von Haus 3
  { id: "sporthalle", line: campus([-48.5, 42], [-48.5, 15], [-18.85, 15], [-18.85, 27.1], [-14.6, 27.1], [-14.6, 33.9]) },
  // der Wirtschaftshof liegt 1,5 m unter der Böschung hinter Haus 2
  { id: "wirtschaftshof", line: campus([28.1, -6.05], [48.3, -7.5], [48.3, -11.9]) },
  // Terrasse über dem Kelleranbau von Haus 1, darunter die Ausgänge von Ebene 0
  { id: "kelleranbau", line: campus([-4.95, 11.5], [0, 11.5]) },
  // Rampe und Podest am Foyer: Geländer
  { id: "rampe", line: campus([10.8, -3.5], [19.45, -3.5], [19.45, -5.6], [18.25, -5.6]) },
  { id: "podest", line: campus([18.25, -9.9], [22.24, -9.9]) },
  // niedrige Mauern in der Grünfläche an der Stirnseite von Haus 3
  { id: "haus3", line: campus([-9.8, 32.5], [-9.8, 41.5], [-6.5, 42.4]) },
  { id: "haus3-nord", line: campus([-11.18, 47.2], [-8, 48.2]) },
]

// Zu steil für Rollstühle und Kinderwagen, ohne dass dort Stufen lägen (Höhenmodell; nur für Routen ohne Treppen, die
// Böschungen – grüne Flächen mit `ground: "hang"` – kommen dazu)
export const STEEP_GROUND: Vec[][] = [
  // Westende der Grünfläche zwischen Haus 1 und Haus 3 samt Platz: von Hof 1 (57,3 m) hinunter auf 56 m
  campusRect(-8, 15.7, 1.5, 21.24),
  campusRect(-4.95, 11.5, -2.3, 15.7),
  // Streifen neben der Treppe an der Stirnseite von Haus 3: 1,5 m Unterschied zum Weg darunter
  campusRect(-11.18, 30.3, -6.38, 42.4),
]

// points along a circle in campus axes (degrees, counted like the axes: 0 = +x, 90 = +y)
const arc = (cx: number, cy: number, r: number, from: number, to: number): Vec[] =>
  Array.from({ length: 25 }, (_, i) => {
    const t = ((from + ((to - from) * i) / 24) * Math.PI) / 180
    return [cx + r * Math.cos(t), cy + r * Math.sin(t)]
  })

export const OUTDOOR_AREAS: OutdoorArea[] = [
  // ---------- Hof 1 ----------
  {
    id: "schulhof",
    name: "Hof 1 (Schulhof)",
    label: "Hof 1",
    kind: "hof",
    ground: 2,
    description:
      "Großer Pausenhof (Hof 1) zwischen Haus 1, dem Foyer, Haus 2 und der Feldschule; im südlichen Teil stehen Bäume. Im Westen reicht das Pflaster als Terrasse über den Keller von Haus 1 bis an den Weg zur Sporthalle.",
    // Nordwesten: das Dach des Kelleranbaus (x −7,33 … 0) ist eine Terrasse auf der Höhe des Hofs, davor das Pflaster bis
    // zur Treppe an Haus 3. Süden: Rasen vor der Feldschule ausgespart (gruen-feldschule-rand)
    poly: campus(
      [-10.45, 16.1], [-7.27, 16.1], [-7.27, 19.4], [-4.95, 19.4], [-4.95, 11.5], [0, 11.5], [0, 0], [22.24, 0], [22.24, -15.2],
      [17.33, -15.2], [17.33, -25.13], [19.42, -25.13], [19.42, -43.14], [5.2, -43.14], [5.2, -38.4], [2.6, -30.5], [0.6, -25.85],
      [-3.85, -25.85], [-3.85, -17.2], [-11.48, -17.2], [-11.48, -15.4], [-3.75, -15.4], [-7.55, -6.85], [-11.48, -6.85],
      [-11.48, -4.8], [-8.9, -4.8], [-8.7, -4.3], [-10.45, -1.3]
    ),
    labelAt: [84, 47],
  },
  {
    id: "rampe-foyer",
    name: "Rampe am Foyer",
    label: "Rampe",
    kind: "weg",
    ground: 2,
    description:
      "Rampe an Haus 1 entlang zum Podest vor der Hofseite des Foyers – der Weg ohne Stufen von Hof 1 ins Gebäude. Auf den Luftbildern seit 2023 zu sehen, vorher gab es dort nur Stufen.",
    // rund 13 m lang, 1,7 m breit; das Oberflächenmodell steigt darauf gleichmäßig um einen halben Meter
    poly: campus([10.8, -2.2], [20.95, -2.2], [20.95, -5.6], [19.45, -5.6], [19.45, -3.5], [10.8, -3.5]),
    labelAt: campus([15.2, -2.85])[0],
    labelAngle: -39.3,
  },
  {
    id: "podest-foyer",
    name: "Podest am Foyer",
    label: "",
    shortName: "Podest",
    kind: "weg",
    ground: 2,
    description: "Podest vor der Hofseite des Foyers, erreichbar über Stufen oder die Rampe an Haus 1.",
    poly: campusRect(19, -9.9, 22.24, -5.6),
  },
  {
    id: "treppe-foyer",
    name: "Stufen am Foyer",
    label: "",
    shortName: "Außentreppe",
    kind: "treppe",
    ground: 2,
    description: "Stufen von Hof 1 zum Podest vor der Hofseite des Foyers; daneben führt eine Rampe hinauf.",
    poly: campus([18.25, -5.6], [18.25, -9.9], [19, -9.9], [19, -5.6]),
  },
  {
    id: "beet-haus1",
    name: "Beet an Haus 1",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    dense: true,
    ground: 2,
    description: "Beet mit Hecke an der Hofseite von Haus 1 und am Foyer.",
    poly: campus([0.3, 0], [22.24, 0], [22.24, -5.6], [20.95, -5.6], [20.95, -2.2], [2.5, -2.2], [0.3, -1]),
  },
  {
    id: "gruen-feldschule",
    name: "Rasenstück an der Feldschule",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    ground: 2,
    description: "Kleine Rasenfläche zwischen Hof 2, Hof 1 und der Feldschule.",
    // Südrand gut 1,8 vor der Wand der Feldschule (davor ein schmaler gepflasterter Streifen von Hof 1)
    poly: campus([-11.48, -6.85], [-7.55, -6.85], [-3.75, -15.4], [-11.48, -15.4]),
  },

  // ---------- Hof 3 ----------
  {
    id: "innenhof",
    name: "Hof 3 (Feuerwehrstellplatz und Sammelplatz)",
    label: "Hof 3",
    kind: "hof",
    ground: 2,
    description:
      "Hof 3 zwischen Haus 2, dem Sporttrakt und Haus 5 mit halbrundem Platz und Beeten. Der ganze Hof ist Feuerwehrstellplatz. Laut Fluchtplan der Erweiterung 2024 liegt hier auch der Sammelplatz.",
    poly: campus(
      [27.94, -25.13], [61.39, -25.13], [61.39, -32], [55.55, -32], [55.55, -43.65], [45.2, -43.65], [45.2, -53.9], [44, -55.2],
      [44.3, -56.65], [42.85, -57.7], [41.6, -57.4], [39.9, -59.3], [39.3, -59.3], [39.3, -56.1], [28.6, -56.1], [28.6, -53.1],
      [28.75, -53.1], [28.75, -43.14], [27.94, -43.14]
    ),
    labelAt: [126, 44],
    sign: { kind: "feuerwehr", at: campus([36.2, -50])[0] },
    // Pflasterkante des halbrunden Platzes, von Haus 2 bis zum Sporttrakt
    lines: [campus(...arc(31.2, -28.3, 14.95, 11.5, -80.6))],
  },
  {
    id: "beete-hof3",
    name: "Beete und Rasen in Hof 3",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    dense: true,
    ground: 2,
    description: "Rasen im Winkel zwischen Haus 2 und Haus 5 und drei Beete in Hof 3.",
    poly: campusRect(45.85, -31.05, 61.39, -25.13),
    more: [campusRect(48.65, -40.3, 52.2, -33.2), campusRect(40.2, -51.85, 43.3, -45.75), campusRect(53.5, -40.3, 55.55, -34.2)],
  },

  // ---------- zwischen Haus 1 und Haus 3 ----------
  {
    id: "garten-h3",
    name: "Grünfläche zwischen Haus 1 und Haus 3",
    // ohne Namen auf der Karte (laut Nutzer kein eigener Name und kein Pausenbereich)
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    ground: 1,
    description:
      "Grünfläche mit Bäumen zwischen Haus 3 und Haus 1; kein Pausenbereich. Sie fällt vom Weg an der Stirnseite von Haus 3 nach Osten um rund 2,5 m ab, bis auf die Höhe von Ebene 0.",
    poly: campus(
      [24.69, 21.24], [24.69, 10.33], [22.42, 10.33], [22.42, 12.74], [14.23, 12.74], [14.23, 10.33], [0, 10.33], [0, 11.5],
      [-4.95, 11.5], [-4.95, 19.4], [-7.27, 19.4], [-7.27, 16.1], [-8, 16.1], [-8, 24.74], [-6.38, 24.74], [-6.38, 21.24]
    ),
    labelAt: [66, 24.5],
  },
  {
    id: "platz-h3",
    name: "Platz an der Südseite von Haus 3",
    label: "",
    shortName: "Platz",
    kind: "hof",
    ground: "hang",
    description: "Befestigter Platz in der Grünfläche zwischen Haus 1 und Haus 3, am Weg zu Hof 1.",
    poly: campusRect(-4.95, 15.7, 1.5, 19.4),
  },
  {
    id: "ausgang-haus1-west",
    name: "Platz vor den westlichen Ausgängen von Haus 1",
    label: "",
    shortName: "Ausgang Haus 1",
    kind: "weg",
    ground: 1,
    description: "Gepflasterte Fläche auf Ebene 0 vor den beiden Ausgängen an der Westecke von Haus 1; Stufen führen nach Norden hinauf.",
    poly: campus([-2.3, 11.5], [0, 11.5], [0, 10.33], [2.7, 10.33], [2.7, 13.4], [-2.3, 13.4]),
  },
  {
    id: "treppe-haus1-west",
    name: "Außentreppe an der Westecke von Haus 1",
    label: "",
    shortName: "Außentreppe",
    kind: "treppe",
    ground: "hang",
    description: "Stufen von den westlichen Ausgängen auf Ebene 0 hinauf zum Platz an Haus 3.",
    // DOP20 2023: Stufenkanten im Schatten; das Gelände steigt hier um gut 1 m. Die Außentreppe der Fluchtpläne (nach
    // Westen hinauf zum Weg) ist auf dem Bild von 2020 noch da, seit 2023 liegen dort Pflaster und ein Beet
    poly: campus([-1.4, 13.4], [1.5, 13.4], [1.5, 15.7], [-1.4, 15.7]),
  },

  // ---------- Mensa, Wirtschaftshof, Langer Grund ----------
  {
    id: "aussen-essbereich",
    name: "Außen-Essbereich der Mensa",
    label: "Außen-Essbereich",
    shortName: "Außen-Essbereich",
    kind: "hof",
    ground: 1,
    description:
      "Eingefasster Bereich nördlich des Vorraums der Mensa mit Tür zum Speisesaal; im Sommer wird hier draußen gegessen.",
    // Mensa-Plan (lokal x 26,65–30,52, y 17,53–21,94 im CAMPUS_FRAME) auf die Karte umgerechnet; Ecke am WC-Trakt von
    // Haus 3 ausgespart (Wände von Haus 3, Gang und Vorraum 12/2026 nach den Fluchtplänen und dem Luftbild)
    poly: [[77.083, 10.099], [78.12, 9.25], [77.68, 8.71], [79.6, 7.14], [82.389, 10.55], [79.433, 12.97]],
  },
  {
    id: "terrasse-mensa",
    name: "Terrasse der Mensa",
    label: "",
    shortName: "Terrasse",
    kind: "hof",
    ground: 1,
    description: "Gepflasterte Terrasse vor den Glastüren des Speisesaals an der Seite zum Wirtschaftshof.",
    poly: campusRect(40.41, 11.4, 43.7, 23),
  },
  {
    id: "wirtschaftshof",
    name: "Wirtschaftshof",
    label: "Wirtschaftshof",
    kind: "wirtschaft",
    ground: 1,
    description:
      "Wirtschaftshof mit Zufahrt vom Langen Grund durch das Tor an der Nordostecke: Lieferverkehr, Parkplatz und Müllplatz. Er liegt auf der Höhe von Ebene 0; eine Mauer trennt ihn von der höheren Böschung hinter Haus 2.",
    poly: [
      ...langer([77.28, 0.26], [82.96, 0.28], [81.56, -2.48], [86.3, -5.2], [81.2, -13.6], [78.9, -17.9], [74.4, -17]),
      ...campus(
        [48.7, 6.1], [52.7, 6.1], [52.7, 2.75], [52.1, 2.75], [52.1, -7.5], [48.3, -7.5], [27.94, -6.05], [27.94, -1.95],
        [29.89, -1.95], [29.89, 0], [42.08, 0], [42.08, 10.33], [43.7, 11.4]
      ),
      ...langer([67.6, -18.8]),
    ],
    labelAt: [103, -2],
    labelAngle: -77,
  },
  {
    id: "parkplatz-wirtschaftshof",
    name: "Parkplatz auf dem Wirtschaftshof",
    label: "P",
    shortName: "Parkplatz",
    kind: "parkplatz",
    ground: 1,
    description: "Parkplatz auf dem eingezäunten Wirtschaftshof, Zufahrt vom Langen Grund.",
    poly: campusRect(48.1, -7.5, 52.1, 2.75),
  },
  {
    id: "muellplatz",
    name: "Müllplatz",
    label: "Müll",
    shortName: "Müllplatz",
    kind: "muell",
    ground: 1,
    description: "Müllplatz (Müllboxen) auf dem Wirtschaftshof.",
    poly: campusRect(48.7, 2.75, 52.7, 6.1),
  },
  {
    id: "gruen-wirtschaftshof",
    name: "Grünfläche am Wirtschaftshof",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    ground: 1,
    description: "Rasen mit Bäumen zwischen dem Wirtschaftshof, Haus 2 und dem Zaun zu den Nachbargrundstücken, auf der Höhe von Ebene 0.",
    poly: [
      ...langer([82.96, 0.28]), [110.2, -17.1], [139.0, 16.44],
      ...campus(
        [64.7, -18.76], [61.39, -18.76], [61.39, -15.2], [48.3, -15.2], [48.3, -7.5], [52.1, -7.5], [52.1, 2.75], [52.7, 2.75],
        [52.7, 6.1], [48.7, 6.1]
      ),
      ...langer([74.4, -17], [78.9, -17.9], [81.2, -13.6], [86.3, -5.2], [81.56, -2.48]),
    ],
  },
  {
    id: "hang-haus2",
    name: "Böschung hinter Haus 2",
    label: "",
    shortName: "Böschung",
    kind: "gruen",
    dense: true,
    ground: "hang",
    description:
      "Bewachsene Böschung an der Nordseite von Haus 2: Sie fällt vom Foyer (Höhe von Ebene 1) nach Osten auf die Höhe von Ebene 0 ab und endet zum Wirtschaftshof an einer Mauer.",
    poly: campus([27.94, -6.05], [48.3, -7.5], [48.3, -15.2], [29.89, -15.2], [29.89, -13.22], [27.94, -13.22]),
  },
  {
    id: "gruen-langer-grund",
    name: "Grünfläche am Langen Grund",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    ground: 1,
    description:
      "Rasen mit einzelnen Bäumen zwischen den Fahrradständern am Langen Grund, Haus 3 und der Mensa, östlich der Mensa bis an den Wirtschaftshof.",
    // zwei Buchten für Bäume in der Reihe der Fahrradständer; Südrand an den Gebäudewänden
    poly: [
      ...langer(
        [5.1, -6.7], [22.25, -6.7], [22.25, -5], [25.6, -5], [25.6, -6.7], [41.4, -6.7], [41.4, -5], [44.1, -5], [44.1, -6.7],
        [58.3, -6.7], [58.3, -5.16], [61.4, -5.16], [61.4, -3.55], [75.345, -3.55], [67.6, -18.8]
      ),
      ...campus(
        [43.7, 11.4], [43.7, 23], [40.41, 23], [40.41, 22.84], [30.54, 22.85], [30.52, 21.94], [28, 21.93], [27.99, 29.19],
        [9.37, 29.19], [9.37, 35.04], [-6.38, 35.04], [-6.38, 30.3], [-11.18, 30.3], [-11.18, 47.2]
      ),
    ],
  },
  {
    id: "gruen-zaun-nord",
    name: "Grünstreifen am Zaun zum Langen Grund",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    dense: true,
    ground: 1,
    description:
      "Hecke, Sträucher und Bäume zwischen dem Zaun am Langen Grund und den Fahrradständern bzw. dem Weg zum Wirtschaftshof, am Tor bei der Sporthalle ein Beet.",
    poly: [
      ...langer([77.28, 0.26]), [28.0, 3.8],
      ...langer([-0.45, -0.13], [-0.45, -3.8], [1.9, -3.8], [1.9, -1.95], [61.4, -1.95], [76.17, -1.93]),
    ],
    more: [langerRect(-1.1, -6.7, 0.35, -5.2)],
  },
  {
    id: "fahrrad-nord",
    name: "Fahrradständer am Langen Grund",
    label: "Fahrradständer",
    kind: "fahrrad",
    ground: 1,
    description:
      "Lange Reihe Fahrradständer (beidseitig, rund 75 m) am Zaun entlang des Langen Grunds, nördlich von Haus 3 und Haus 1.",
    poly: langer(
      [1.9, -1.95], [61.4, -1.95], [61.4, -5.16], [58.3, -5.16], [58.3, -6.7], [44.1, -6.7], [44.1, -5], [41.4, -5], [41.4, -6.7],
      [25.6, -6.7], [25.6, -5], [22.25, -5], [22.25, -6.7], [1.9, -6.7]
    ),
    labelAngle: -14.07,
  },

  // ---------- Sporthalle und Haus 3 ----------
  {
    id: "vorplatz-sporthalle",
    name: "Vorplatz der Sporthalle",
    label: "",
    shortName: "Vorplatz",
    kind: "weg",
    ground: 1,
    description:
      "Gepflasterter Platz vor dem Eingang der Sporthalle auf der Höhe von Ebene 0; eine Mauer trennt ihn vom höheren Vorplatz an Haus 3.",
    poly: campus([-19.98, 27.1], [-14.6, 27.1], [-14.6, 41.67], [-18.65, 41.67], [-18.65, 53.91], [-19.98, 53.93]),
  },
  {
    id: "gang-sporthalle",
    name: "Gang um die Sporthalle",
    label: "",
    shortName: "Gang",
    kind: "weg",
    ground: 1,
    description:
      "Schmaler gepflasterter Gang rund um die Sporthalle auf der Höhe von Ebene 0, an der Südostseite 2 m unter dem Gelände. Hierher führen die Notausgänge der großen Halle.",
    poly: campus(
      [-18.85, 27.1], [-18.85, 15], [-48.5, 15], [-48.5, 54.15], [-30.52, 53.82], [-30.15, 54.17], [-25.46, 54.01], [-19.98, 53.93],
      [-19.98, 53.2], [-46.62, 53.2], [-46.62, 17.79], [-19.98, 17.79], [-19.98, 27.1]
    ),
  },
  {
    id: "vorplatz-h3",
    name: "Vorplatz am Westausgang von Haus 3",
    label: "",
    shortName: "Vorplatz",
    kind: "weg",
    ground: 1,
    description:
      "Gepflasterter Platz vor dem Westausgang (Notausgang) von Haus 3, rund 1,5 m über dem Vorplatz der Sporthalle: Eine Treppe führt hinunter zum Weg vom Langen Grund, eine zweite an der Stirnwand hinauf zu Hof 1.",
    poly: campusRect(-14.6, 24.74, -6.38, 30.3),
  },
  {
    id: "treppe-h3-stirnseite",
    name: "Außentreppe am Notausgang von Haus 3",
    label: "Treppe",
    shortName: "Außentreppe",
    kind: "treppe",
    ground: "hang",
    description:
      "Außentreppe im Weg zwischen Sporthalle und Haus 3: vom Langen Grund hinauf zum Vorplatz am Notausgang an der Stirnseite von Haus 3.",
    poly: campus([-14.6, 30.3], [-11.18, 30.3], [-11.18, 33.9], [-14.6, 33.9]),
  },
  {
    id: "treppe-h3-suedwest",
    name: "Außentreppe an der Südwestecke von Haus 3",
    label: "Treppe",
    shortName: "Außentreppe",
    kind: "treppe",
    ground: "hang",
    description:
      "Außentreppe an der Südwestecke von Haus 3: vom Vorplatz am Westausgang in drei Läufen mit Absätzen hinauf zu Hof 1.",
    poly: campus([-10.45, 24.74], [-8, 24.74], [-8, 16.1], [-10.45, 16.1]),
    flights: [
      campus([-10.45, 24.74], [-8, 24.74], [-8, 23.1], [-10.45, 23.1]),
      campus([-10.45, 21.3], [-8, 21.3], [-8, 19.8], [-10.45, 19.8]),
      campus([-10.45, 17.1], [-8, 17.1], [-8, 16.1], [-10.45, 16.1]),
    ],
  },
  {
    id: "gruen-sporthalle-eingang",
    name: "Beet am Eingang der Sporthalle",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    dense: true,
    ground: 1,
    description: "Beet zwischen dem Gehweg an der Sporthalle und dem Weg vom Tor am Langen Grund.",
    poly: campusRect(-18.65, 41.67, -14.68, 53.9),
  },
  {
    id: "gruen-sporthalle",
    name: "Grünstreifen an der Sporthalle und der Sprintbahn",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    dense: true,
    ground: "hang",
    description:
      "Hecken und Gehölze am Feldrand zwischen Sporthalle, Sprintbahn und Schulzaun sowie zwischen der Sporthalle und Hof 2, am Ende der Sprintbahn bis zum Tor an der Parkplatzzufahrt und als Streifen zwischen Sprintbahn und Parkplatz. Neben der Sporthalle fällt das Gelände um rund 3,5 m ab.",
    // außen bis zum Zaun an der Feldkante; zur Sporthalle hin bis an die Mauer des tiefen Gangs; an Hof 2 entlang ein
    // Heckenstreifen bis zum Durchgang nach Hof 1. Neben der Sprintbahn bleibt ein gepflasterter Streifen frei
    poly: [
      [-2.0, 32.3], [2.6, 39.6], [-4.24, 45.49], [100.3, 137.1], [105.78, 129.52], [103.02, 127.1],
      ...campus([-33.83, -47.2], [-35.6, -45.1]),
      [98.0, 124.76], [97.15, 125.35], [95.2, 127.65], [26.2, 67.3], [25.3, 66.5], [29.0, 62.45], [30.0, 62.5],
      ...campus(
        [-37.78, 9.44], [-11.48, 9.44], [-11.48, -4.8], [-8.9, -4.8], [-8.7, -4.3], [-10.45, -1.3], [-10.45, 24.74], [-14.6, 24.74],
        [-14.6, 27.1], [-18.85, 27.1], [-18.85, 15], [-48.5, 15], [-48.5, 54.15]
      ),
    ],
  },
  // Schulgrund außerhalb des Zauns im Nordwesten: reicht bis an die Grundstücksgrenze, also genau bis dahin, wo die
  // Hintergrundkarte von Wohn- auf Ackerfläche wechselt (19.12.2026)
  {
    id: "gruen-parkplatz-nw",
    name: "Grünfläche am Parkplatz an der Sporthalle",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    dense: true,
    ground: 1,
    description: "Hecken, Sträucher und Bäume rund um den Parkplatz an der Sporthalle, zwischen dem Langen Grund, dem Feld und dem Schulzaun.",
    // steht vor dem Parkplatz in der Liste, damit der als Loch ausgespart wird. Die Spitze der Grundstücksgrenze im Westen
    // (−33,9; 19,5) ist abgeschnitten, sonst verdeckt die Fläche dort das halbe Baumsymbol der Hintergrundkarte
    poly: [
      [-31.3, 18.84], [9.9, 8.4], [22.92, 5.09], [23.29, 6.54], [21.8, 7.4], [13.0, 14.9], [12.2, 21.1], [-2.0, 32.3],
      [2.6, 39.6], [-4.24, 45.49], [-31.3, 21.78],
    ],
  },
  {
    id: "gruen-tor-sporthalle",
    name: "Grünstreifen am Weg zum Parkplatz an der Sporthalle",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    dense: true,
    ground: 1,
    description: "Sträucher zwischen dem Schulzaun und dem Weg vom Parkplatz an der Sporthalle.",
    poly: [[20.8, 8.25], [20.9, 10.04], [17.88, 12.41], [13.77, 15.67], [12.88, 15.85], [13.0, 14.9]],
  },
  {
    id: "hecke-sporthalle",
    name: "Hecke an der Nordwestseite der Sporthalle",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    dense: true,
    ground: 1,
    description: "Schmale Hecke zwischen der Sporthalle und dem Weg vom Parkplatz.",
    poly: [
      [23.6, 10.47], [19.12, 13.99], [14.63, 17.53], [12.61, 17.95], [12.27, 20.6], [16.0, 17.75], [23.9, 11.45],
    ],
  },
  {
    id: "parkplatz-nw",
    name: "Parkplatz an der Sporthalle",
    label: "P",
    shortName: "Parkplatz",
    kind: "parkplatz",
    ground: 1,
    description:
      "Schulparkplatz westlich der Sporthalle mit Zufahrt vom Langen Grund; er liegt außerhalb des Schulzauns, ein Tor führt zum Weg zwischen Sporthalle und Haus 3.",
    // im Norden bis an die Grundstücksgrenze (dort beginnt die Zufahrt), im Osten bis ans Tor
    poly: [
      ...langer(
        [-44.64, -0.13], [-48.63, -0.13], [-48.63, -2.5], [-53.7, -2.5], [-53.7, -8.5], [-52.1, -11.1], [-49.23, -11.1], [-49.23, -15.2],
        [-25.63, -15.2], [-25.63, -11.1], [-19.79, -11.1], [-19.79, -9.98]
      ),
      [12.61, 17.95], [12.88, 15.85],
      ...langer([-19.79, -8.01], [-19.79, -2.5], [-44.64, -2.5]),
    ],
    labelAt: [-6, 21],
  },
  {
    id: "beete-parkplatz-nw",
    name: "Beete auf dem Parkplatz an der Sporthalle",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    dense: true,
    ground: 1,
    description: "Schmale Beete mit Bäumen zwischen den Stellplätzen.",
    poly: langerRect(-49.8, -6.3, -48.63, -2.5),
    more: [
      langerRect(-44.64, -6.3, -43.2, -2.5), langerRect(-27.7, -6.3, -26.2, -2.5), langerRect(-41.6, -15.2, -40.5, -11),
      langerRect(-32.8, -15.2, -31.35, -11),
    ],
  },

  // ---------- Hof 2 und Sportanlagen ----------
  {
    id: "kleinspielfeld",
    name: "Hof 2 (Ballsportplatz)",
    label: "Hof 2",
    kind: "sport",
    ground: 2,
    description:
      "Ballsportplatz (Kleinspielfeld) mit rotem Kunststoffbelag, rund 34 × 31 m, markiert unter anderem für Basketball.",
    poly: campusRect(-37.78, -14.42, -11.48, 9.44),
  },
  {
    id: "gruen-hof2",
    name: "Grünstreifen an Hof 2 und der Weitsprunganlage",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    dense: true,
    ground: 2,
    description:
      "Rasen- und Heckenstreifen zwischen dem Ballsportplatz (Hof 2) und der Weitsprung-Anlaufbahn, Hecke an der Südseite von Hof 2 mit einem Durchgang zum Beach-Volleyballfeld.",
    poly: [
      [30.0, 62.5], [33.15, 65.5],
      ...campus([-38.93, -15.84], [-24.45, -15.84], [-24.45, -14.42], [-37.78, -14.42], [-37.78, 9.44]),
    ],
    more: [
      campusRect(-23.1, -15.84, -18.4, -14.42),
      campus([-38.71, -17.2], [-35.6, -17.2], [-35.6, -25], [-37.47, -25]),
    ],
  },
  {
    id: "platz-beachvolleyball",
    name: "Platz am Beach-Volleyballfeld",
    label: "",
    shortName: "Platz",
    kind: "hof",
    ground: 2,
    description: "Gepflasterter Platz zwischen Hof 2 und dem Beach-Volleyballfeld mit zwei quadratischen Einfassungen.",
    poly: campusRect(-35.6, -25, -20.7, -15.84),
    lines: [
      campus([-34.8, -24.1], [-31.7, -24.1], [-31.7, -20.7], [-34.8, -20.7], [-34.8, -24.1]),
      campus([-25.9, -24.1], [-22.9, -24.1], [-22.9, -20.7], [-25.9, -20.7], [-25.9, -24.1]),
    ],
  },
  {
    id: "beachvolleyball",
    name: "Beach-Volleyballfeld",
    label: "Beachvolleyball",
    kind: "sand",
    ground: 2,
    description:
      "Sandfeld für Beach-Volleyball zwischen Hof 2, der Feldschule und der Sprintbahn; die Weitsprung-Anlaufbahn endet in diesem Sand.",
    // rundherum ein gepflasterter Rand von gut 1 m; im Westen der Zwickel an der Anlaufbahn
    poly: campus([-35.95, -25], [-21.75, -25], [-21.75, -44.1], [-35.95, -44.1], [-39, -25.5]),
  },
  {
    id: "laufbahn",
    name: "Sprintbahn",
    label: "Sprintbahn",
    kind: "sport",
    ground: 2,
    description:
      "Gerade Kunststoff-Laufbahn (Sprintbahn, rund 120 m lang) am Feldrand südwestlich der Schule; an ihrer Nordostseite ein gepflasterter Streifen mit der Weitsprung-Anlaufbahn.",
    // nur die drei roten Bahnen; bis zur Anlaufbahn und zur Hecke am Parkplatz liegt Pflaster (DOP20, 19.12.2026)
    poly: [[27.9, 64.75], [97.15, 125.35], [95.2, 127.65], [26.2, 67.3]],
    labelAngle: 41.2,
  },
  {
    id: "weitsprung",
    name: "Weitsprung-Anlaufbahn",
    label: "Weitsprung",
    kind: "sport",
    ground: 2,
    description: "Anlaufbahn für den Weitsprung (rund 40 m) neben der Sprintbahn; sie endet im Sand des Beach-Volleyballfelds.",
    poly: [[32.33, 66.33], ...campus([-38.51, -24.3], [-37.58, -24.3]), [33.15, 65.5]],
    labelAngle: 41.5,
  },
  {
    id: "basketball",
    name: "Basketballplatz",
    label: "Basketball",
    kind: "sport",
    ground: 2,
    description:
      "Eingezäunter Basketballplatz südlich von Hof 3 zwischen dem Weg vom nördlichen Tor und den Fahrradständern: ein dunkles Spielfeld von rund 12 × 11 m, davor ein heller Streifen.",
    poly: campusRect(29.9, -67.6, 39.3, -56.1),
    // Kante des dunklen Belags
    lines: [campus([29.9, -59.3], [39.3, -59.3])],
  },

  // ---------- an der Prenzlauer Chaussee ----------
  {
    id: "gruen-haus5",
    name: "Grünfläche an Haus 5",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    ground: 2,
    description:
      "Rasen mit Bäumen östlich und südlich von Haus 5 zwischen dem Haus, dem Zaun zur Prenzlauer Chaussee und dem Weg vom nördlichen Tor zu Hof 3.",
    poly: [
      [139.0, 16.44], [165.5, 47.3], [161.2, 52.9], onFence(52.76),
      ...campus(
        [52.6, -67.8], [51.7, -63.6], [44.3, -56.65], [44, -55.2], [45.2, -53.9], [66.66, -53.92], [66.67, -32], [64.7, -32],
        [64.7, -18.76]
      ),
    ],
  },
  {
    id: "gruen-prenzlauer",
    name: "Rasen an der Prenzlauer Chaussee",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    ground: 2,
    description:
      "Rasen mit Bäumen zwischen dem Weg vom nördlichen Tor, den Fahrradständern vor dem Aula-Flügel und dem Zaun zur Prenzlauer Chaussee bis zum südlichen Tor; er umgibt den Basketballplatz auf drei Seiten.",
    // an der vierten Seite reicht das Pflaster von Hof 3 bis an den Basketballplatz
    poly: [
      onFence(51.42),
      ...campus(
        [51.2, -67.8], [50.66, -65.1], [42.85, -57.7], [41.6, -57.4], [39.9, -59.3], [39.3, -59.3], [39.3, -67.6], [29.9, -67.6],
        [29.9, -59.3], [28.6, -59.3], [28.6, -69.2], [14.9, -69.2], [14.9, -72.5], [8.3, -72.5]
      ),
      onFence(8.3),
    ],
  },
  {
    id: "fahrrad-sued",
    name: "Fahrradständer an der Prenzlauer Chaussee",
    label: "Fahrradständer",
    kind: "fahrrad",
    ground: 2,
    description:
      "Fahrradständer auf der gepflasterten Fläche vor dem Aula-Flügel von Haus 2, zwischen dem Weg von Hof 1 zur Prenzlauer Chaussee und dem Basketballplatz; in der Mitte ein großes Beet mit Nadelbäumen.",
    // laut Nutzer (12/2026) gehört die ganze Pflasterfläche dazu
    poly: campus([8.3, -53.07], [28.6, -53.07], [28.6, -69.2], [14.9, -69.2], [14.9, -72.5], [8.3, -72.5]),
    labelAt: campus([17.8, -66.9])[0],
    labelAngle: -39.3,
  },
  {
    id: "beete-fahrrad-sued",
    name: "Beete an den Fahrradständern vor dem Aula-Flügel",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    dense: true,
    ground: 2,
    description: "Großes Beet mit Nadelbäumen zwischen den Fahrradständern, dazu eine kleine Hecke und Grünstreifen an der Wand der kleinen Sporthalle.",
    poly: campusRect(10, -64.55, 25.5, -58.55),
    more: [campusRect(8.6, -70.7, 9.95, -67.8), campusRect(8.4, -54.45, 20.5, -53.07), campusRect(22.1, -54.45, 28.5, -53.07)],
  },
  {
    id: "gruen-feldschule-rand",
    name: "Grünfläche rund um die Feldschule",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    ground: 2,
    description:
      "Rasen, Hecken und Bäume an der Südwest-, Südost- und Nordostseite der Feldschule bis an Hof 1, entlang des Parkplatzes bis zum Beachvolleyballfeld und als Beete zwischen dem Parkplatz und dem Weg zur Prenzlauer Chaussee.",
    // vor der Nordostseite Rasen vom Eingang der Feldschule bis zum Parkplatz; seine Kante zu Hof 1 läuft leicht schräg
    poly: campus(
      [-20.7, -17], [-18.4, -17], [-18.4, -43.56], [-3.85, -43.56], [-3.85, -25.85], [0.6, -25.85], [2.6, -30.5], [5.2, -38.4],
      [5.2, -52.2], [3.65, -52.2], [3.65, -51.35], [2.07, -51.35], [2.07, -47.2], [-33.83, -47.2], [-35.6, -45.1], [-20.7, -45.1]
    ),
    more: [campusRect(3.65, -66.8, 5.2, -54.4), campusRect(2.9, -75.35, 5.2, -69)],
  },
  {
    id: "gruen-parkplatz-sued",
    name: "Grünstreifen am Parkplatz an der Feldschule",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    dense: true,
    ground: 2,
    description: "Bäume und Sträucher zwischen dem Parkplatz an der Feldschule und dem Zaun zur Prenzlauer Chaussee.",
    poly: [
      ...campus([0, -77.5], [5.2, -77.5]), onFence(5.2), [107.99, 126.47], [105.48, 124.28],
      ...campus([-26.15, -70.3], [-23.2, -70.3], [-23.2, -74.35], [-21.8, -74.35], [-21.8, -79.2], [0, -79.2]),
    ],
  },
  {
    id: "parkplatz-sued",
    name: "Parkplatz an der Prenzlauer Chaussee",
    label: "P",
    shortName: "Parkplatz",
    kind: "parkplatz",
    ground: 2,
    description:
      "Parkplatz südlich der Feldschule; Autos fahren von der Prenzlauer Chaussee durch das Tor am Ende der Sprintbahn herein, zu Fuß kommt man auch durch das südliche Tor hierher.",
    // Achsen der Feldschule, nur die Fahrspur zum Tor läuft parallel zur Sprintbahn
    poly: [
      ...campus(
        [-33.83, -47.2], [2.07, -47.2], [2.07, -51.35], [3.65, -51.35], [3.65, -69], [2.9, -69], [2.9, -74.35], [0, -74.35],
        [0, -79.2], [-21.8, -79.2], [-21.8, -74.35], [-23.2, -74.35], [-23.2, -70.3], [-26.15, -70.3]
      ),
      [105.48, 124.28], [103.02, 127.1],
    ],
    labelAt: campus([-14.5, -53.6])[0],
  },
  {
    id: "beete-parkplatz-sued",
    name: "Beete auf dem Parkplatz an der Feldschule",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    dense: true,
    ground: 2,
    description: "Schmale Beete mit Bäumen zwischen den Reihen der Stellplätze.",
    // Mittelinsel mit den Querbeeten zwischen den Stellplätzen, der Streifen vor der letzten Reihe und einzelne Querbeete
    poly: campus(
      [-29.2, -56.1], [-27.5, -65.6], [-26.5, -65.6], [-27.18, -61.8], [-17.1, -61.8], [-17.1, -65.6], [-16.3, -65.6], [-16.3, -61.8],
      [-6.6, -61.8], [-6.6, -65.6], [-5.8, -65.6], [-5.8, -61.8], [0.1, -61.8], [0.1, -65.6], [0.73, -65.6], [0.73, -56.1],
      [-0.6, -56.1], [-0.6, -60], [-6.6, -60], [-6.6, -56], [-7.4, -56], [-7.4, -60], [-15.5, -60], [-15.5, -56], [-16.3, -56],
      [-16.3, -60], [-27.5, -60], [-28.2, -56.1]
    ),
    more: [
      campus(
        [-21.8, -75.3], [-21.8, -74.35], [-17.1, -74.35], [-17.1, -70.3], [-16.3, -70.3], [-16.3, -74.35], [-6.6, -74.35], [-6.6, -70.3],
        [-5.8, -70.3], [-5.8, -74.35], [-2.1, -74.35], [-2.1, -75.3]
      ),
      campusRect(-29.4, -51.3, -28.6, -47.2), campusRect(-16.3, -51.3, -15.5, -47.2), campusRect(-7.4, -51.3, -6.6, -47.2),
      campusRect(0.1, -74.35, 0.75, -70.3),
    ],
  },
  {
    id: "bushaltestelle",
    name: "Bushaltestelle „Wandlitz, Gymnasium“",
    label: "",
    shortName: "Bushaltestelle",
    kind: "weg",
    ground: 2,
    description:
      "Bushaltestelle „Wandlitz, Gymnasium“ an der Prenzlauer Chaussee auf der Seite der Schule, zwischen den beiden Toren an der Straße; die Haltestelle der Gegenrichtung liegt gegenüber. Als Start einer Route zeigt die Karte den Weg von hier zu jedem Raum.",
    // Lage entlang der Straße nach OpenStreetMap (Bussteig, Knoten 52,75047° N 13,46779° O) und dem DOP20: ein 10 m
    // langer Streifen. Quer zur Straße liegt er am Rand der Straße, wie die Hintergrundkarte sie zeichnet – dort ist sie
    // schmaler als die Fahrbahn im Luftbild, die Haltestelle stünde sonst frei daneben (19.12.2026)
    poly: [[145.24, 87.94], [142.8, 86.19], [138.06, 92.63], [140.5, 94.38]],
    sign: { kind: "bus", at: [141.65, 90.29] },
  },
]

export interface Gate {
  name: string
  line: [Vec, Vec]
}

// Tore werden nicht von Hand gezeichnet: ein Tor ist das Stück Zaun, das der Weg bzw. die Zufahrt kreuzt. So liegen Tor
// und Weg immer genau übereinander (12/2026; vorher waren einzelne Tore bis 1,5 neben ihrer Zufahrt, zu schmal oder neben
// dem Zaun).
const GATE_SPECS: { name: string; path: string }[] = [
  { name: "Tor am Langen Grund (Einfahrt Wirtschaftshof)", path: "zufahrt-wirtschaftshof" },
  { name: "Tor am Langen Grund (bei der Sporthalle)", path: "weg-sporthalle-hof1" },
  { name: "Tor zum Parkplatz an der Sporthalle", path: "weg-parkplatz-sporthalle" },
  { name: "Tor an der Prenzlauer Chaussee (Nord)", path: "zufahrt-feuerwehr" },
  { name: "Tor an der Prenzlauer Chaussee (Süd)", path: "weg-hof1-prenzlauer" },
  { name: "Tor an der Parkplatzzufahrt", path: "zufahrt-sprintbahn" },
]

// area the map can be panned over: the extent of the aerial (the point in the middle of the view stays inside)
export const WORLD_BOUNDS = { minX: -22.6, minY: -28.2, maxX: 184.8, maxY: 137 } as const

export const streetPolygon = ({ line: [[x1, y1], [x2, y2]], width }: Street): Vec[] => {
  const len = Math.hypot(x2 - x1, y2 - y1)
  const nx = (-(y2 - y1) / len) * (width / 2)
  const ny = ((x2 - x1) / len) * (width / 2)
  return [
    [x1 + nx, y1 + ny],
    [x2 + nx, y2 + ny],
    [x2 - nx, y2 - ny],
    [x1 - nx, y1 - ny],
  ]
}

export const streetAngle = ({ line: [[x1, y1], [x2, y2]] }: Street) => (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI

// the two sides of a path: its centre line moved to the left and to the right, mitred at the bends
const pathSides = ({ line, width }: OutdoorPath): [Vec[], Vec[]] => {
  const half = width / 2
  const normal = (a: Vec, b: Vec): Vec => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1])
    return [-(b[1] - a[1]) / len, (b[0] - a[0]) / len]
  }
  const offsets = line.map((p, i): Vec => {
    const n0 = i > 0 ? normal(line[i - 1], p) : normal(p, line[i + 1])
    const n1 = i < line.length - 1 ? normal(p, line[i + 1]) : n0
    const mx = n0[0] + n1[0]
    const my = n0[1] + n1[1]
    // miter length 1 / cos(half the bend), limited for sharp bends
    const k = Math.min(2, 2 / Math.max(0.5, mx * n0[0] + my * n0[1] + mx * n1[0] + my * n1[1]))
    return [mx * k * half, my * k * half]
  })
  const left = line.map(([x, y], i): Vec => [x + offsets[i][0], y + offsets[i][1]])
  const right = line.map(([x, y], i): Vec => [x - offsets[i][0], y - offsets[i][1]])
  return [left, right]
}

// outline of a path
export const pathPolygon = (p: OutdoorPath): Vec[] => {
  const [left, right] = pathSides(p)
  return [...left, ...right.reverse()]
}

// direction of a straight path or the longest leg of a bent one (degrees), for its label
const pathAngle = ({ line }: OutdoorPath) => {
  let best = 0
  let angle = 0
  for (let i = 0; i + 1 < line.length; i++) {
    const [x1, y1] = line[i]
    const [x2, y2] = line[i + 1]
    const len = Math.hypot(x2 - x1, y2 - y1)
    if (len > best) {
      best = len
      angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI
    }
  }
  return angle
}

const fenceSegments = FENCE.map((p, i): [Vec, Vec] => [p, FENCE[(i + 1) % FENCE.length]])

// points where the polygon's outline crosses the fence (an edge ending on the fence counts once)
const fenceCrossings = (poly: Vec[]): Vec[] => {
  const out: Vec[] = []
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length]
    for (const [a, b] of fenceSegments) {
      const rx = q[0] - p[0]
      const ry = q[1] - p[1]
      const sx = b[0] - a[0]
      const sy = b[1] - a[1]
      const den = rx * sy - ry * sx
      if (Math.abs(den) < 1e-12) continue
      const t = ((a[0] - p[0]) * sy - (a[1] - p[1]) * sx) / den
      const u = ((a[0] - p[0]) * ry - (a[1] - p[1]) * rx) / den
      if (t < -1e-9 || t > 1 + 1e-9 || u < -1e-9 || u > 1 + 1e-9) continue
      const x: Vec = [p[0] + t * rx, p[1] + t * ry]
      if (!out.some((o) => Math.hypot(o[0] - x[0], o[1] - x[1]) < 0.01)) out.push(x)
    }
  })
  return out
}

export const GATES: Gate[] = GATE_SPECS.map(({ name, path }) => {
  const p = OUTDOOR_PATHS.find((o) => o.id === path)
  if (!p) throw new Error(`Tor „${name}“: Weg ${path} gibt es nicht`)
  const ends = fenceCrossings(pathPolygon(p))
  if (ends.length !== 2) throw new Error(`Tor „${name}“: ${ends.length} statt 2 Schnittpunkte mit dem Zaun`)
  return { name, line: [ends[0].map(r2) as Vec, ends[1].map(r2) as Vec] }
})

const linePath = (line: Vec[]) => `M ${line.map(([x, y]) => `${+x.toFixed(2)},${+y.toFixed(2)}`).join(" L ")}`
const polygonPath = (poly: Vec[]) => `${linePath(poly)} Z`

const signedArea = (poly: Vec[]) =>
  poly.reduce((s, [x1, y1], i) => {
    const [x2, y2] = poly[(i + 1) % poly.length]
    return s + x1 * y2 - x2 * y1
  }, 0) / 2

// point inside a polygon or within 5 cm of its edge
const insideOrOn = ([px, py]: Vec, poly: Vec[]) => {
  let hit = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) hit = !hit
    const L2 = (xj - xi) ** 2 + (yj - yi) ** 2
    const t = L2 ? Math.max(0, Math.min(1, ((px - xi) * (xj - xi) + (py - yi) * (yj - yi)) / L2)) : 0
    if (Math.hypot(px - (xi + t * (xj - xi)), py - (yi + t * (yj - yi))) < 0.05) return true
  }
  return hit
}

// all pieces of an area
export const areaPolys = (a: OutdoorArea): Vec[][] => [a.poly, ...(a.more ?? [])]

// A piece that lies completely inside an area listed before it (parking and waste place in the Wirtschaftshof, beds in a
// courtyard) is cut out of that area: hovering or selecting the larger one leaves it out, and paved pieces (kind "weg",
// drawn with the paths below all areas) show through. Inside means all corners inside or on the outline and the centre
// inside – an area that only borders the earlier one from outside (all its corners on that outline, like the lawn in a
// notch of Hof 1) stays a separate area.
const liesInside = (inner: Vec[], outer: Vec[]) =>
  inner.every((p) => insideOrOn(p, outer)) && insideOrOn(centroid(inner), outer)

// pieces of later areas cut out of one piece of an area; one inside another is gone with it already
export const holesIn = (a: OutdoorArea, piece: Vec[]): Vec[][] => {
  const inside = OUTDOOR_AREAS.slice(OUTDOOR_AREAS.indexOf(a) + 1)
    .flatMap(areaPolys)
    .filter((p) => liesInside(p, piece))
  return inside.filter((p) => !inside.some((q) => q !== p && liesInside(p, q)))
}

const areaPath = (a: OutdoorArea) =>
  areaPolys(a)
    .flatMap((piece) => {
      // holes run against the outline's direction, so the default (nonzero) fill rule leaves them open
      const ccw = signedArea(piece) > 0
      return [piece, ...holesIn(a, piece).map((h) => (signedArea(h) > 0 === ccw ? [...h].reverse() : h))]
    })
    .map(polygonPath)
    .join(" ")

const centroid = (poly: Vec[]): Vec => {
  let a = 0
  let cx = 0
  let cy = 0
  poly.forEach(([x1, y1], i) => {
    const [x2, y2] = poly[(i + 1) % poly.length]
    const f = x1 * y2 - x2 * y1
    a += f
    cx += (x1 + x2) * f
    cy += (y1 + y2) * f
  })
  return [cx / (3 * a), cy / (3 * a)]
}

const diameter = (poly: Vec[]) =>
  Math.max(...poly.flatMap(([x1, y1]) => poly.map(([x2, y2]) => Math.hypot(x2 - x1, y2 - y1))))

const polygonArea = (poly: Vec[]) =>
  Math.abs(poly.reduce((s, [x1, y1], i) => {
    const [x2, y2] = poly[(i + 1) % poly.length]
    return s + x1 * y2 - x2 * y1
  }, 0)) / 2

// everything the map draws for the outdoor layer
export interface OutdoorShape {
  id: string
  name: string
  kind: OutdoorKind
  ground: OutdoorGround
  d: string
  label: string
  labels: Vec[]
  // streets: the labels over the background map (see Street)
  overMap?: Street["overMap"]
  // label direction along the street or area (degrees); without it the label stays level on screen
  angle?: number
  // rough size of the area (√area), decides whether the label fits
  span: number
  // paths: their two long sides – the ends stay open, so a driveway runs into the street without a line across
  sides?: string
  // step lines of outdoor stairs, thin lines on the surface
  steps?: string
  lines?: string
  // square sign drawn at a point (besides the parking signs, which replace the label)
  sign?: { kind: OutdoorSign; at: Vec }
}

export const OUTDOOR_ID_PREFIX = "aussen-"

// lines across a flight of four corners, parallel to its first edge, about every 0.5 m (both ends are edges of steps)
const stairSteps = (poly: Vec[]) => {
  const [p0, p1, p2, p3] = poly
  const n = Math.max(2, Math.round(Math.hypot(p3[0] - p0[0], p3[1] - p0[1]) / 0.4))
  const at = (a: Vec, b: Vec, t: number) => `${+(a[0] + (b[0] - a[0]) * t).toFixed(2)},${+(a[1] + (b[1] - a[1]) * t).toFixed(2)}`
  return Array.from({ length: n + 1 }, (_, i) => `M ${at(p0, p3, i / n)} L ${at(p1, p2, i / n)}`).join(" ")
}

const fencePath = `M ${FENCE.map(([x, y]) => `${x},${y}`).join(" L ")} Z`
export const fenceShape = {
  d: fencePath,
  gates: GATES.map((g) => ({ name: g.name, d: `M ${g.line[0][0]},${g.line[0][1]} L ${g.line[1][0]},${g.line[1][1]}` })),
}

// ground inside the fence, and the part of it on Ebene 0
export const lowerGroundPath = polygonPath(LOWER_GROUND)
export const wallPaths = OUTDOOR_WALLS.map((w) => ({ id: w.id, d: linePath(w.line) }))

// Is this ground on the shown level? Slopes and steps belong to both levels they join; from Ebene 2 one looks down on
// everything.
export const onLevel = (ground: OutdoorGround, floor: Floor) => (ground === "hang" ? floor !== 3 : ground === floor)

export const outdoorShapes: OutdoorShape[] = [
  ...STREETS.map((s) => {
    const poly = streetPolygon(s)
    return {
      id: OUTDOOR_ID_PREFIX + s.id,
      name: s.name,
      kind: "strasse" as const,
      ground: s.ground,
      d: polygonPath(poly),
      label: s.name,
      labels: s.labels,
      overMap: s.overMap,
      angle: streetAngle(s),
      span: Infinity,
    }
  }),
  // paths first, so courtyards and other areas lie on top of them
  ...OUTDOOR_PATHS.map((p) => ({
    id: OUTDOOR_ID_PREFIX + p.id,
    name: p.name,
    kind: "weg" as const,
    ground: p.ground,
    d: polygonPath(pathPolygon(p)),
    sides: pathSides(p).map(linePath).join(" "),
    // paths are explained by their info card, not by a label on the map
    label: "",
    labels: [],
    angle: pathAngle(p),
    span: 0,
  })),
  ...OUTDOOR_AREAS.map((a) => ({
    id: OUTDOOR_ID_PREFIX + a.id,
    name: a.name,
    kind: a.kind,
    ground: a.ground,
    d: areaPath(a),
    label: a.label,
    labels: [a.labelAt ?? centroid(a.poly)],
    angle: a.labelAngle,
    // narrow areas with a label along them offer their length, all others roughly their width
    span: a.labelAngle === undefined ? Math.sqrt(polygonArea(a.poly)) : 0.8 * diameter(a.poly),
    steps: a.kind === "treppe" ? (a.flights ?? [a.poly]).map(stairSteps).join(" ") : undefined,
    lines: a.lines?.map(linePath).join(" "),
    sign: a.sign,
  })),
]

const allFloors = (): Record<Floor, { visual: "none"; clickable: true }> => ({
  1: { visual: "none", clickable: true },
  2: { visual: "none", clickable: true },
  3: { visual: "none", clickable: true },
})

// outdoor areas take part in selection and search like buildings; the map draws them in its own layer
export const outdoorBuildings: BuildingData[] = [
  ...STREETS.map((s) => ({
    id: OUTDOOR_ID_PREFIX + s.id,
    name: s.name,
    shortName: s.name,
    description: s.description,
    rooms: [],
    ariaLabel: s.name,
    geometry: { kind: "path" as const, d: polygonPath(streetPolygon(s)) },
    floors: allFloors(),
    style: "outdoor" as const,
    ground: s.ground,
  })),
  ...OUTDOOR_PATHS.map((p) => ({
    id: OUTDOOR_ID_PREFIX + p.id,
    name: p.name,
    shortName: p.name,
    description: p.description,
    rooms: [],
    ariaLabel: p.name,
    geometry: { kind: "path" as const, d: polygonPath(pathPolygon(p)) },
    floors: allFloors(),
    style: "outdoor" as const,
    ground: p.ground,
  })),
  ...OUTDOOR_AREAS.map((a) => ({
    id: OUTDOOR_ID_PREFIX + a.id,
    name: a.name,
    shortName: a.shortName ?? a.label,
    description: a.description,
    rooms: [],
    ariaLabel: a.name,
    geometry: { kind: "path" as const, d: areaPath(a) },
    floors: allFloors(),
    style: "outdoor" as const,
    ground: a.ground,
  })),
]
