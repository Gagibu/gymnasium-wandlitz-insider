// Außenanlagen: Höfe, Grünflächen, Sportflächen, Parkplätze und die beiden Straßen.
// Quelle: Luftbild (Google Maps, vom Nutzer am 07.12.2026 geschickt, 1231 × 981 px, Norden oben).
// Luftbild-Pixel → Karte über eine Ähnlichkeitstransformation, angepasst an 17 Gebäudeecken (Restfehler ≤ 2,4 m):
//   x = a·px − b·py + tx,  y = b·px + a·py + ty
//   a = 0,168486, b = −0,000540, tx = −22,653, ty = −28,248  (5,94 px/m, Drehung −0,18°)
// Höfe, die an Gebäude grenzen, folgen den Umrissen aus `data.ts`; Flächen unter Gebäuden blendet die Karte aus.
// Straßen: Mittellinie durch die Straßennamen des Luftbilds, an beiden Enden 20 m über das Luftbild hinaus
// verlängert; Breite geschätzt. Alle Werte in Karteneinheiten (≈ m).
// Abgleich mit der Skizze des Nutzers (PDF „Gymnasium Wandlitz Karte“, 28.07.2026, Seite 8 mit Legende auf Seite 9):
// Namen Hof 1–3, Sprintbahn, Beach-Volleyballfeld, Basketballplatz, Fahrradständer, Außentreppen, Zaun mit Toren und
// Feuerwehrstellplatz. Die Seiten der PDF liegen über einem gedrehten Luftbild; das wurde per Merkmalsabgleich (SIFT,
// 1651 Punkte, Restfehler 0,5 px) auf das Luftbild oben bezogen, die farbigen Striche der Skizze sind so umgerechnet
// (Mittellinie der Striche, Gebäudeecken der Skizze treffen die Karte auf ≤ 1,5 m).

import type { BuildingData, Floor } from "./types"

type Vec = [number, number]

export type OutdoorKind = "hof" | "gruen" | "sport" | "sand" | "fahrrad" | "treppe" | "feuerwehr" | "parkplatz" | "strasse"

export interface OutdoorArea {
  id: string
  name: string
  // short label on the map (parking and fire-brigade areas draw a sign instead)
  label: string
  // short name in search results and the info panel; defaults to the label
  shortName?: string
  kind: OutdoorKind
  description: string
  poly: Vec[]
  labelAt?: Vec
  // label along the area (degrees) instead of level on screen, for long narrow areas
  labelAngle?: number
}

export interface Street {
  id: string
  name: string
  description: string
  // straight centre line (start, end) and carriageway width
  line: [Vec, Vec]
  width: number
  // name labels along the street, most important first (repeats are dropped when they would crowd)
  labels: Vec[]
}

export const OUTDOOR_AREAS: OutdoorArea[] = [
  {
    id: "schulhof",
    name: "Hof 1 (Schulhof)",
    label: "Hof 1",
    kind: "hof",
    description:
      "Großer Pausenhof (Hof 1) zwischen Haus 1, dem Foyer, Haus 2 und der Feldschule; im südlichen Teil stehen Bäume.",
    poly: [
      [63.37, 35.42], [69.91, 43.41], [87.12, 29.33], [96.75, 41.09], [92.95, 44.2], [99.23, 51.87],
      [100.85, 50.56], [112.26, 64.5], [103.68, 71.53], [94.52, 79.56], [83.29, 65.85], [81.94, 64.2],
      [77.84, 59.19], [71.96, 52.32], [64.34, 43.08], [60.5, 37.5],
    ],
    labelAt: [84, 47],
  },
  {
    id: "innenhof",
    name: "Hof 3 (Innenhof mit Sammelplatz)",
    label: "Hof 3",
    kind: "hof",
    description:
      "Hof 3 zwischen Haus 2, dem Sporttrakt und Haus 5 mit halbrundem Platz und Beeten, zur Prenzlauer Chaussee hin offen. Laut Fluchtplan der Erweiterung 2024 liegt hier der Sammelplatz; an der Südwestecke von Haus 5 ist der Feuerwehrstellplatz.",
    poly: [
      [107.45, 45.16], [133.32, 23.96], [137.69, 29.29], [133.2, 32.96], [140.57, 41.96], [132.56, 48.52],
      [139.07, 56.48], [125.84, 66.35], [119.49, 58.58], [118.83, 59.06],
    ],
    labelAt: [126, 44],
  },
  {
    id: "garten-h3",
    name: "Garten zwischen Haus 1 und Haus 3",
    label: "Garten",
    kind: "gruen",
    description: "Grünfläche zwischen Haus 3 und Haus 1.",
    poly: [
      [74.16, 11.07], [81.8, 20.4], [80.72, 21.21], [79.19, 19.35], [72.85, 24.54], [74.37, 26.41],
      [63.37, 35.42], [47.47, 32.92],
    ],
    labelAt: [66, 24.5],
  },
  {
    id: "hof-nord",
    name: "Hof nördlich von Haus 2",
    label: "Hof",
    kind: "gruen",
    description: "Grünfläche mit Wegen zwischen Haus 1, Foyer, Haus 2 und Haus 5.",
    poly: [
      [102.47, 16.76], [93.04, 24.48], [94.27, 25.99], [92.77, 27.22], [99.91, 35.95], [101.41, 34.71],
      [102.66, 36.25], [127.04, 16.29], [129.3, 19.04], [131.86, 16.95], [131.6, 15.9], [102.8, 16],
    ],
    labelAt: [110, 22],
  },
  {
    id: "kleinspielfeld",
    name: "Hof 2 (Ballsportplatz)",
    label: "Hof 2",
    kind: "sport",
    description:
      "Ballsportplatz (Kleinspielfeld) mit rotem Kunststoffbelag, etwa 22 × 26 m, markiert unter anderem für Basketball.",
    poly: [[56.1, 44.3], [69.6, 61.3], [50.3, 78.7], [35.4, 60.9]],
  },
  {
    id: "beachvolleyball",
    name: "Beach-Volleyballfeld",
    label: "Beachvolleyball",
    kind: "sand",
    description: "Sandfeld für Beach-Volleyball zwischen Hof 2, der Feldschule und der Sprintbahn.",
    poly: [[56.0, 87.3], [69.4, 77.1], [81.0, 91.9], [69.8, 101.8]],
  },
  {
    id: "laufbahn",
    name: "Sprintbahn",
    label: "Sprintbahn",
    kind: "sport",
    description: "Gerade Kunststoff-Laufbahn (Sprintbahn, rund 90 m lang) am Feldrand südwestlich der Schule.",
    poly: [[28.4, 62.6], [97.6, 125.4], [94.9, 128.4], [25.7, 65.6]],
    labelAngle: 42.2,
  },
  {
    id: "basketball",
    name: "Basketballplatz",
    label: "Basketball",
    kind: "sport",
    description: "Kleiner Basketballplatz südlich von Haus 5, nahe der Prenzlauer Chaussee.",
    poly: [[130.5, 70.2], [135.6, 76.9], [142.2, 71.8], [137.2, 65.2]],
  },
  {
    id: "fahrrad-nord",
    name: "Fahrradständer am Langen Grund",
    label: "Fahrradständer",
    kind: "fahrrad",
    description: "Lange Reihe Fahrradständer am Weg entlang des Langen Grunds, nördlich von Haus 3.",
    poly: [[31.2, 6.4], [32.3, 10.4], [86.2, -3.5], [85.1, -7.4]],
    labelAngle: -14.4,
  },
  {
    id: "fahrrad-sued",
    name: "Fahrradständer an der Prenzlauer Chaussee",
    label: "Fahrradständer",
    kind: "fahrrad",
    description: "Fahrradständer südlich von Haus 5 am Weg zur Prenzlauer Chaussee, neben dem Basketballplatz.",
    poly: [[121.5, 93.9], [126.0, 90.6], [123.8, 87.5], [134.3, 79.2], [132.4, 76.4], [117.1, 88.0]],
    labelAt: [126.9, 82.8],
    labelAngle: -37.2,
  },
  {
    id: "treppe-h3-stirnseite",
    name: "Außentreppe am Notausgang von Haus 3",
    label: "Treppe",
    shortName: "Außentreppe",
    kind: "treppe",
    description:
      "Außentreppe vor dem Notausgang an der Stirnseite von Haus 3, am Weg zwischen Sporthalle und Haus 3 (Lage nach der Skizze, auf dem Luftbild erkennbar).",
    poly: [[39.71, 29.88], [42.87, 27.3], [40.27, 24.12], [37.12, 26.71]],
  },
  {
    id: "treppe-h3-suedwest",
    name: "Außentreppe an der Südwestecke von Haus 3",
    label: "Treppe",
    shortName: "Außentreppe",
    kind: "treppe",
    description:
      "Außentreppe an der Südwestecke von Haus 3 auf dem Weg zwischen Sporthalle und Schulhof (Lage nach der Skizze, auf dem Luftbild erkennbar).",
    poly: [[49.44, 35.61], [52.0, 33.52], [48.39, 29.11], [45.83, 31.2]],
  },
  {
    id: "feuerwehr",
    name: "Feuerwehrstellplatz",
    label: "F",
    shortName: "Feuerwehrstellplatz",
    kind: "feuerwehr",
    description:
      "Stellplatz für die Feuerwehr in Hof 3 an der Südwestecke von Haus 5 (laut Skizze; Größe der Fläche nicht bekannt).",
    poly: [[135.25, 53.58], [138.42, 57.45], [134.55, 60.62], [131.38, 56.75]],
  },
  {
    id: "parkplatz-sued",
    name: "Parkplatz an der Prenzlauer Chaussee",
    label: "P",
    shortName: "Parkplatz",
    kind: "parkplatz",
    description:
      "Parkplatz südlich der Feldschule mit Zufahrt von der Prenzlauer Chaussee; an der Südwestseite führt ein Weg entlang der Sprintbahn zum Tor an der Zufahrt.",
    poly: [
      [73.5, 100.7], [102.1, 77.6], [122.4, 103.4], [106.3, 121.3], [111.9, 128.6], [108.5, 131.1], [102.9, 124.1],
    ],
    labelAt: [98, 103],
  },
  {
    id: "parkplatz-nw",
    name: "Parkplatz am Langen Grund",
    label: "P",
    shortName: "Parkplatz",
    kind: "parkplatz",
    description: "Parkplatz westlich der Sporthalle mit Zufahrt vom Langen Grund, außerhalb des Schulzauns.",
    poly: [[-22.5, 13.4], [10.8, 11.1], [11.7, 20.5], [6.5, 25.9], [-0.9, 30], [-22.5, 30]],
    labelAt: [-6, 21],
  },
]

// Schulzaun (geschlossener Linienzug) und Tore darin, nach der Skizze (rot / dunkelgrün).
export const FENCE: Vec[] = [
  [110.3, -17.3], [28.0, 4.4], [21.8, 7.4], [13.0, 14.9], [12.2, 21.1], [-2.0, 32.3], [2.6, 39.6], [-7.6, 48.4],
  [98.2, 137.4], [105.3, 129.9], [106.8, 126.7], [163.6, 49.8],
]

export interface Gate {
  name: string
  line: [Vec, Vec]
}

export const GATES: Gate[] = [
  { name: "Tor am Langen Grund (Nordostecke)", line: [[110.2, -17.3], [102.5, -15.3]] },
  { name: "Tor am Langen Grund (bei der Sporthalle)", line: [[27.6, 4.6], [21.8, 7.4]] },
  { name: "Tor zum Parkplatz an der Sporthalle", line: [[12.9, 15.6], [12.5, 19.0]] },
  { name: "Tor an der Prenzlauer Chaussee (Nord)", line: [[151.8, 65.7], [153.4, 63.7]] },
  { name: "Tor an der Prenzlauer Chaussee (Süd)", line: [[122.8, 105.1], [126.3, 100.2]] },
  { name: "Tor an der Parkplatzzufahrt", line: [[105.0, 130.2], [106.3, 127.7]] },
]

export const STREETS: Street[] = [
  {
    id: "langer-grund",
    name: "Langer Grund",
    description: "Straße nördlich der Schule am Zaun entlang; Zufahrt zum Parkplatz an der Sporthalle.",
    line: [[-41.9, 15.4], [160.7, -33.5]],
    width: 5,
    labels: [[60, -9.2], [10, 2.9], [115, -22.5]],
  },
  {
    id: "prenzlauer-chaussee",
    name: "Prenzlauer Chaussee",
    description:
      "Hauptstraße östlich der Schule mit der Zufahrt zum Parkplatz; auf Höhe des Sporttrakts liegt eine Bushaltestelle.",
    line: [[196.9, 19.3], [98.6, 152.7]],
    width: 9,
    labels: [[149.2, 84], [174.3, 50], [122.7, 120]],
  },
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

const polygonPath = (poly: Vec[]) =>
  `M ${poly.map(([x, y]) => `${+x.toFixed(2)},${+y.toFixed(2)}`).join(" L ")} Z`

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
  d: string
  label: string
  labels: Vec[]
  // label direction along the street or area (degrees); without it the label stays level on screen
  angle?: number
  // rough size of the area (√area), decides whether the label fits
  span: number
  // step lines of outdoor stairs
  steps?: string
}

export const OUTDOOR_ID_PREFIX = "aussen-"

// lines across a four-cornered stair, parallel to its first edge, about every 0.4 m
const stairSteps = (poly: Vec[]) => {
  const [p0, p1, p2, p3] = poly
  const n = Math.max(2, Math.round(Math.hypot(p3[0] - p0[0], p3[1] - p0[1]) / 0.4))
  const at = (a: Vec, b: Vec, t: number) => `${+(a[0] + (b[0] - a[0]) * t).toFixed(2)},${+(a[1] + (b[1] - a[1]) * t).toFixed(2)}`
  return Array.from({ length: n - 1 }, (_, i) => `M ${at(p0, p3, (i + 1) / n)} L ${at(p1, p2, (i + 1) / n)}`).join(" ")
}

const fencePath = `M ${FENCE.map(([x, y]) => `${x},${y}`).join(" L ")} Z`
export const fenceShape = {
  d: fencePath,
  gates: GATES.map((g) => ({ name: g.name, d: `M ${g.line[0][0]},${g.line[0][1]} L ${g.line[1][0]},${g.line[1][1]}` })),
}

export const outdoorShapes: OutdoorShape[] = [
  ...STREETS.map((s) => {
    const poly = streetPolygon(s)
    return {
      id: OUTDOOR_ID_PREFIX + s.id,
      name: s.name,
      kind: "strasse" as const,
      d: polygonPath(poly),
      label: s.name,
      labels: s.labels,
      angle: streetAngle(s),
      span: Infinity,
    }
  }),
  ...OUTDOOR_AREAS.map((a) => ({
    id: OUTDOOR_ID_PREFIX + a.id,
    name: a.name,
    kind: a.kind,
    d: polygonPath(a.poly),
    label: a.label,
    labels: [a.labelAt ?? centroid(a.poly)],
    angle: a.labelAngle,
    // narrow areas with a label along them offer their length, all others roughly their width
    span: a.labelAngle === undefined ? Math.sqrt(polygonArea(a.poly)) : 0.8 * diameter(a.poly),
    steps: a.kind === "treppe" && a.poly.length === 4 ? stairSteps(a.poly) : undefined,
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
  })),
  ...OUTDOOR_AREAS.map((a) => ({
    id: OUTDOOR_ID_PREFIX + a.id,
    name: a.name,
    shortName: a.shortName ?? a.label,
    description: a.description,
    rooms: [],
    ariaLabel: a.name,
    geometry: { kind: "path" as const, d: polygonPath(a.poly) },
    floors: allFloors(),
    style: "outdoor" as const,
  })),
]
