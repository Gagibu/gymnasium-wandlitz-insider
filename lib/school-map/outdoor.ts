// Außenanlagen: Höfe, Grünflächen, Sportflächen, Parkplätze und die beiden Straßen.
// Quelle: Luftbild (Google Maps, vom Nutzer am 07.12.2026 geschickt, 1231 × 981 px, Norden oben).
// Luftbild-Pixel → Karte über eine Ähnlichkeitstransformation, angepasst an 17 Gebäudeecken (Restfehler ≤ 2,4 m):
//   x = a·px − b·py + tx,  y = b·px + a·py + ty
//   a = 0,168486, b = −0,000540, tx = −22,653, ty = −28,248  (5,94 px/m, Drehung −0,18°)
// Höfe, die an Gebäude grenzen, folgen den Umrissen aus `data.ts`; Flächen unter Gebäuden blendet die Karte aus.
// Straßen: Mittellinie durch die Straßennamen des Luftbilds, an beiden Enden 20 m über das Luftbild hinaus
// verlängert; Breite geschätzt. Alle Werte in Karteneinheiten (≈ m).

import type { BuildingData, Floor } from "./types"

type Vec = [number, number]

export type OutdoorKind = "hof" | "gruen" | "sport" | "parkplatz" | "strasse"

export interface OutdoorArea {
  id: string
  name: string
  // short label on the map ("P" draws a parking sign)
  label: string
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
    name: "Schulhof",
    label: "Schulhof",
    kind: "hof",
    description:
      "Großer Pausenhof zwischen Haus 1, dem Foyer, Haus 2 und der Feldschule; im südlichen Teil stehen Bäume.",
    poly: [
      [63.37, 35.42], [69.91, 43.41], [87.12, 29.33], [96.75, 41.09], [92.95, 44.2], [99.23, 51.87],
      [100.85, 50.56], [112.26, 64.5], [103.68, 71.53], [94.52, 79.56], [83.29, 65.85], [81.94, 64.2],
      [77.84, 59.19], [71.96, 52.32], [64.34, 43.08], [60.5, 37.5],
    ],
    labelAt: [84, 47],
  },
  {
    id: "innenhof",
    name: "Innenhof mit Sammelplatz",
    label: "Innenhof",
    kind: "hof",
    description:
      "Hof zwischen Haus 2, dem Sporttrakt und Haus 5 mit halbrundem Platz und Beeten, zur Prenzlauer Chaussee hin offen. Laut Fluchtplan der Erweiterung 2024 liegt hier der Sammelplatz.",
    poly: [
      [107.45, 45.16], [133.32, 23.96], [137.69, 29.29], [133.2, 32.96], [140.57, 41.96], [132.56, 48.52],
      [139.07, 56.48], [125.84, 66.35], [119.49, 58.58], [118.83, 59.06],
    ],
    labelAt: [126, 44],
  },
  {
    id: "hof-fs",
    name: "Hof an der Feldschule",
    label: "Hof",
    kind: "hof",
    description: "Freifläche zwischen Kleinspielfeld, Feldschule und Laufbahn.",
    poly: [[52.8, 79.5], [67, 68.2], [84.2, 88.8], [73.5, 100.7]],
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
    name: "Kleinspielfeld",
    label: "Kleinspielfeld",
    kind: "sport",
    description: "Kleinspielfeld mit rotem Kunststoffbelag (etwa 22 × 26 m), markiert unter anderem für Basketball.",
    poly: [[56.1, 44.3], [69.6, 61.3], [50.3, 78.7], [35.4, 60.9]],
  },
  {
    id: "laufbahn",
    name: "Laufbahn",
    label: "Laufbahn",
    kind: "sport",
    description: "Gerade Kunststoff-Laufbahn (Sprintstrecke, rund 90 m lang) am Feldrand südwestlich der Schule.",
    poly: [[28.4, 62.6], [97.6, 125.4], [94.9, 128.4], [25.7, 65.6]],
    labelAngle: 42.2,
  },
  {
    id: "parkplatz-sued",
    name: "Parkplatz an der Prenzlauer Chaussee",
    label: "P",
    kind: "parkplatz",
    description: "Parkplatz südlich der Feldschule mit Zufahrt von der Prenzlauer Chaussee.",
    poly: [
      [74.1, 100.5], [96.1, 81.9], [120.1, 105.2], [106.3, 121.3], [111.9, 128.6], [108.5, 131.1], [102.9, 124.1],
    ],
    labelAt: [97, 103],
  },
  {
    id: "parkplatz-nw",
    name: "Parkplatz am Langen Grund",
    label: "P",
    kind: "parkplatz",
    description: "Parkplatz westlich der Sporthalle mit Zufahrt vom Langen Grund.",
    poly: [[-22.5, 13.4], [10.8, 11.1], [11.7, 20.5], [6.5, 25.9], [-0.9, 30], [-22.5, 30]],
    labelAt: [-6, 21],
  },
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
}

export const OUTDOOR_ID_PREFIX = "aussen-"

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
    shortName: a.label === "P" ? "Parkplatz" : a.label,
    description: a.description,
    rooms: [],
    ariaLabel: a.name,
    geometry: { kind: "path" as const, d: polygonPath(a.poly) },
    floors: allFloors(),
    style: "outdoor" as const,
  })),
]
