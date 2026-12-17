// Außenanlagen: Höfe, Grünflächen, Sportflächen, Parkplätze und die beiden Straßen.
// Quelle: Luftbild (Google Maps, vom Nutzer am 07.12.2026 geschickt, 1231 × 981 px, Norden oben).
// Luftbild-Pixel → Karte über eine Ähnlichkeitstransformation, angepasst an 17 Gebäudeecken (Restfehler ≤ 2,4 m):
//   x = a·px − b·py + tx,  y = b·px + a·py + ty
//   a = 0,168486, b = −0,000540, tx = −22,653, ty = −28,248  (5,94 px/m, Drehung −0,18°)
// Höfe, die an Gebäude grenzen, folgen den Umrissen aus `data.ts`; Flächen unter Gebäuden blendet die Karte aus.
// Straßen: Mittellinie durch die Straßennamen des Luftbilds, an beiden Enden 20 m über das Luftbild hinaus
// verlängert; Breite geschätzt. Alle Werte in Karteneinheiten.
// Maßstab (12/2026 am amtlichen Luftbild DOP20 der LGB Brandenburg gemessen, nur im Browser angesehen):
// 1 Karteneinheit ≈ 1,31 m – Meterangaben in den Beschreibungen sind entsprechend umgerechnet.
// Wirtschaftshof, Zugangswege, Parkplätze, Müllplatz, Weitsprung-Anlaufbahn und die Lage des Langen Grunds wurden
// 12/2026 auf einem Mosaik aus georeferenzierten DOP20-Ausschnitten nachgezeichnet (Abweichung ≈ 1 Einheit).
// Abgleich mit der Skizze des Nutzers (PDF „Gymnasium Wandlitz Karte“, 28.07.2026, Seite 8 mit Legende auf Seite 9):
// Namen Hof 1–3, Sprintbahn, Beach-Volleyballfeld, Basketballplatz, Fahrradständer, Außentreppen, Zaun mit Toren und
// Feuerwehrstellplatz. Die Seiten der PDF liegen über einem gedrehten Luftbild; das wurde per Merkmalsabgleich (SIFT,
// 1651 Punkte, Restfehler 0,5 px) auf das Luftbild oben bezogen, die farbigen Striche der Skizze sind so umgerechnet
// (Mittellinie der Striche, Gebäudeecken der Skizze treffen die Karte auf ≤ 1,5 m).

import type { BuildingData, Floor } from "./types"

type Vec = [number, number]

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
  description: string
  poly: Vec[]
  labelAt?: Vec
  // label along the area (degrees) instead of level on screen, for long narrow areas
  labelAngle?: number
  // an extra sign inside the area (e.g. "F" for the fire-brigade area in Hof 3)
  sign?: { kind: OutdoorSign; at: Vec }
}

// paths and driveways: centre line with a width, drawn under all other areas
export interface OutdoorPath {
  id: string
  name: string
  description: string
  line: Vec[]
  width: number
}

// Zugangswege und Zufahrten (Luftbild DOP20): sie verbinden die Tore mit den Straßen und den Höfen.
export const OUTDOOR_PATHS: OutdoorPath[] = [
  {
    id: "weg-sporthalle-hof1",
    name: "Weg vom Langen Grund zu Hof 1",
    description:
      "Gepflasterter Zugang vom Langen Grund durch das Tor an der Sporthalle, zwischen Sporthalle und Haus 3 hindurch bis zu Hof 1; an Haus 3 liegen zwei Außentreppen am Weg.",
    // 12/2026 (Haus-3-Koordinaten): vom Straßenrand durchs Tor, zwischen Beet und Sporthalle (x 34,5–37,5) zum Vorplatz
    // am Westausgang von Haus 3; nach dem Luftbild dann direkt an der Stirnwand (x 31,35–34,35) über die Treppe nach
    // Süden, zwischen Kelleranbau von Haus 1 und Kleinspielfeld weiter und am Ende nach Hof 1. Der Abschnitt an der
    // Stirnwand läuft parallel zu ihr (x 32,85), damit er bündig am Garten liegt statt 0,35 m darunter.
    line: [[23.98, 2.91], [24.7, 6.0], [32.37, 16.85], [43.26, 30.16], [45.7, 28.17], [63.94, 50.45], [68.0, 47.13]],
    width: 3,
  },
  {
    id: "weg-parkplatz-sporthalle",
    name: "Weg vom Parkplatz an der Sporthalle",
    description: "Weg vom Schulparkplatz an der Sporthalle durch das Tor zum Zugang zwischen Sporthalle und Haus 3.",
    // vom Rand des Parkplatzes durchs Tor bis in den Weg zwischen Sporthalle und Haus 3 (12/2026 angeschlossen)
    // Knick 12/2026 vom Zaun ein Stück nach innen gelegt, damit der Weg das Tor gerade kreuzt
    line: [[11.41, 17.43], [13.9, 17.18], [25.72, 7.43]],
    width: 2.5,
  },
  {
    id: "weg-hof1-prenzlauer",
    name: "Weg von Hof 1 zur Prenzlauer Chaussee",
    description:
      "Gepflasterter Weg von Hof 1 am Aula-Flügel von Haus 2 entlang, zwischen Parkplatz und Fahrradständer zum südlichen Tor an der Prenzlauer Chaussee (an der Parkplatzeinfahrt).",
    // 12/2026 nach dem DOP20: gerade von der Südspitze von Hof 1 bis zum Tor, rund 2 m vom Rand des Parkplatzes
    line: [[101.5, 72.03], [124.55, 102.65]],
    width: 3,
  },
  {
    id: "weg-fahrrad-wirtschaftshof",
    name: "Weg am Zaun zum Wirtschaftshof",
    description: "Weg entlang des Zauns am Langen Grund, vom Fahrradständer bis zum Wirtschaftshof.",
    line: [[88.5, -6.6], [100.6, -10.2]],
    width: 2,
  },
  {
    id: "zufahrt-feuerwehr",
    name: "Feuerwehrzufahrt zu Hof 3",
    description:
      "Zufahrt von der Prenzlauer Chaussee durch das nördliche Tor an Haus 5 vorbei in Hof 3 (Feuerwehrstellplatz).",
    // vom Straßenrand (senkrecht) durchs Tor bis in Hof 3 hinein (unter Flächen werden Wege nicht gezeichnet);
    // 12/2026 nach dem Infrarot-Luftbild 1–2 m nach Norden an die Pflasterkante gelegt (südlich davon Rasen)
    line: [[156.0, 67.2], [152.6, 64.7], [148.0, 62.75], [141.0, 60.25], [129.0, 61.0]],
    width: 3.5,
  },
  {
    id: "zufahrt-parkplatz",
    name: "Zufahrt zum Parkplatz an der Prenzlauer Chaussee",
    description: "Einfahrt von der Prenzlauer Chaussee durch das südliche Tor auf den Schulparkplatz.",
    line: [[123.3, 101.7], [128.79, 105.79]],
    width: 5,
  },
  {
    id: "zufahrt-sprintbahn",
    name: "Zufahrt an der Sprintbahn",
    description: "Zufahrt von der Prenzlauer Chaussee durch das Tor am Ende der Sprintbahn zum Parkplatz.",
    // 12/2026 nach dem Farb-Luftbild: Pflasterband innen und außen am Zaun vermessen (Mitte 1,3 weiter nordöstlich als
    // vorher, Richtung wie die Pflasterkante); mittig auf das Zaunstück am Tor gelegt, so breit wie das Tor. Beginnt im
    // Parkplatz, damit sie nahtlos an dessen Ende am Tor anschließt.
    line: [[102.87, 125.87], [109.21, 130.72]],
    width: 3.45,
  },
]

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
      "Großer Pausenhof (Hof 1) zwischen Haus 1, dem Foyer, Haus 2 und der Feldschule; im südlichen Teil stehen Bäume. Im Westen reicht das Pflaster bis an den Weg zur Sporthalle und an Hof 2.",
    // 12/2026 nach dem Luftbild im Westen erweitert: gepflastert sind auch die Fläche über dem Kelleranbau von Haus 1
    // bis an den Weg zur Sporthalle (am Garten an Haus 3 entlang), das Wegende und der Streifen an Hof 2 bis zur
    // Feldschule – ausgenommen das Rasenstück davor (gruen-feldschule)
    poly: [
      [63.37, 35.42], [69.91, 43.41], [87.12, 29.33], [96.75, 41.09], [92.95, 44.2], [99.23, 51.87],
      [100.85, 50.56], [112.26, 64.5], [103.68, 71.53], [94.52, 79.56], [83.29, 65.85], [81.94, 64.2],
      [77.84, 59.19], [71.8, 64.07], [70.65, 62.62], [75.74, 58.51], [75.65, 57.65], [71.9, 55.15], [68.45, 54.1],
      [65.67, 56.35], [62.66, 52.56], [63.73, 52.56], [64.15, 48.34], [57.51, 40.22],
    ],
    labelAt: [84, 47],
  },
  {
    id: "innenhof",
    name: "Hof 3 (Feuerwehrstellplatz und Sammelplatz)",
    label: "Hof 3",
    kind: "hof",
    description:
      "Hof 3 zwischen Haus 2, dem Sporttrakt und Haus 5 mit halbrundem Platz und Beeten. Der ganze Hof ist Feuerwehrstellplatz; die Feuerwehr kommt von der Prenzlauer Chaussee durch das nördliche Tor an Haus 5 vorbei. Laut Fluchtplan der Erweiterung 2024 liegt hier auch der Sammelplatz.",
    poly: [
      [107.45, 45.16], [133.32, 23.96], [137.69, 29.29], [133.2, 32.96], [140.57, 41.96], [132.56, 48.52],
      [139.07, 56.48], [125.84, 66.35], [119.49, 58.58], [118.83, 59.06],
    ],
    labelAt: [126, 44],
    sign: { kind: "feuerwehr", at: [132.6, 57.4] },
  },
  {
    id: "garten-h3",
    name: "Grünfläche zwischen Haus 1 und Haus 3",
    // ohne Namen auf der Karte (laut Nutzer kein eigener Name und kein Pausenbereich)
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    description: "Grünfläche mit Bäumen zwischen Haus 3 und Haus 1, an der Westseite begrenzt vom Weg zwischen Sporthalle und Hof 1; kein Pausenbereich.",
    // Westrand 12/2026 an den Weg vor der Stirnseite von Haus 3 gelegt; nach der Verkleinerung von Haus 3 (Luftbild)
    // an seiner Südwand und am Heckenstreifen neben der Treppe an der Südwestecke (bis an den Weg)
    poly: [
      [75.567, 11.341], [82.509, 19.822], [80.72, 21.21], [79.19, 19.35], [72.85, 24.54], [74.37, 26.41], [63.37, 35.42], [57.51, 40.22], [48.38, 29.07], [49.31, 28.31], [51.52, 31.02],
    ],
    labelAt: [66, 24.5],
  },
  {
    id: "aussen-essbereich",
    name: "Außen-Essbereich der Mensa",
    label: "Außen-Essbereich",
    shortName: "Außen-Essbereich",
    kind: "hof",
    description:
      "Eingefasster Bereich nördlich des Vorraums der Mensa mit Tür zum Speisesaal; im Sommer wird hier draußen gegessen.",
    // Mensa-Plan (lokal x 26,65–30,52, y 17,53–21,94 im CAMPUS_FRAME) auf die Karte umgerechnet; Ecke am WC-Trakt von
    // Haus 3 ausgespart (Wände von Haus 3, Gang und Vorraum 12/2026 nach den Fluchtplänen und dem Luftbild)
    poly: [[77.083, 10.099], [78.12, 9.25], [77.68, 8.71], [79.6, 7.14], [82.389, 10.55], [79.433, 12.97]],
  },
  {
    id: "wirtschaftshof",
    name: "Wirtschaftshof",
    label: "Wirtschaftshof",
    kind: "wirtschaft",
    description:
      "Wirtschaftshof mit Zufahrt vom Langen Grund durch das Tor an der Nordostecke: Lieferverkehr, Parkplatz und Müllplatz. Dazu gehört der Hof nördlich von Haus 2 (steiler Hang mit Mauer, betoniert an Haus 1), vielleicht ein Abstellplatz für Lkw.",
    // Ostrand an der Einfahrt 12/2026 nach dem Infrarot-Luftbild an die Pflasterkante gelegt
    poly: [
      [101.0, -14.85], [108.6, -16.85], [108.0, -12.5], [113.3, -10.4], [112.3, -6.5], [108.3, 3.1], [108.5, 8.5],
      [115.2, 15.9], [117.5, 24.1], [102.66, 36.25], [101.41, 34.71], [99.91, 35.95], [92.77, 27.22], [94.27, 25.99], [93.04, 24.48],
      [102.47, 16.76], [95.92, 8.77], [97.6, 3.0], [99.4, -5.0],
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
    description: "Parkplatz auf dem eingezäunten Wirtschaftshof, Zufahrt vom Langen Grund.",
    poly: [[108.5, 8.5], [115.2, 15.9], [111.6, 19.0], [105.0, 11.6]],
  },
  {
    id: "muellplatz",
    name: "Müllplatz",
    label: "Müll",
    shortName: "Müllplatz",
    kind: "muell",
    description: "Müllplatz (Müllboxen) auf dem Wirtschaftshof.",
    poly: [[106.6, 5.7], [108.4, 7.6], [105.3, 10.3], [103.6, 8.3]],
  },
  {
    id: "gruen-wirtschaftshof",
    name: "Grünfläche am Wirtschaftshof",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    description: "Rasen mit Bäumen und Böschung zwischen dem Wirtschaftshof und dem Zaun zu den Nachbargrundstücken.",
    // Westrand 12/2026 nach dem Infrarot-Luftbild an die Pflasterkante der Zufahrt gelegt
    poly: [
      [108.6, -16.85], [110.3, -17.3], [137.5, 17.0], [131.86, 16.95], [129.3, 19.04], [127.04, 16.29], [117.5, 24.1],
      [115.2, 15.9], [108.5, 8.5], [108.3, 3.1], [112.3, -6.5], [113.3, -10.4], [108.0, -12.5],
    ],
  },
  {
    id: "gruen-langer-grund",
    name: "Grünfläche am Langen Grund",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    description:
      "Rasen mit einzelnen Bäumen zwischen den Fahrradständern am Langen Grund, Haus 3 und der Mensa, östlich der Mensa bis an den Wirtschaftshof.",
    // 12/2026 nach dem Infrarot-Luftbild (rot = Bewuchs); Südrand an den Gebäudewänden, Pflaster nordöstlich der Mensa ausgespart;
    // an der neuen (kleineren) Nordwand von Haus 3 und bis an den Weg vor seiner Stirnseite (Beet x 30,15–34,5)
    poly: [
      [35.2, 9.65], [89.2, -4.27], [88.79, -5.64], [100.07, -9.0], [99.4, -5.0], [97.6, 3.0], [96.6, 6.4], [94.5, 4.5],
      [91.0, 0.0], [88.8, -1.0], [86.71, 0.14], [79.07, 6.39], [79.63, 7.11], [77.68, 8.71], [73.08, 3.1], [58.676, 14.893], [54.971, 10.367], [42.78, 20.34], [46.27, 24.6], [42.9, 27.35], [33.59, 15.98],
      [33.4, 13.0],
    ],
  },
  {
    id: "gruen-haus5",
    name: "Grünfläche an Haus 5",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    description:
      "Rasen mit Bäumen östlich und südlich von Haus 5 zwischen dem Haus, dem Zaun zur Prenzlauer Chaussee und der Feuerwehrzufahrt.",
    // 12/2026 nach dem Infrarot-Luftbild (rot = Bewuchs)
    poly: [
      [137.5, 17.0], [163.6, 49.8], [153.74, 63.15], [148.64, 61.12], [141.24, 58.52], [139.07, 56.48], [155.65, 42.91],
      [141.77, 25.94], [140.25, 27.19], [131.86, 16.95],
    ],
  },
  {
    id: "gruen-sporthalle",
    name: "Grünstreifen an der Sporthalle und der Sprintbahn",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    description:
      "Hecken und Gehölze am Feldrand zwischen Sporthalle, Sprintbahn und Schulzaun sowie zwischen der Sporthalle und Hof 2, am Ende der Sprintbahn bis zum Tor an der Parkplatzzufahrt.",
    // 12/2026 nach dem Infrarot-Luftbild (rot = Bewuchs): außen bis zum Zaun an der Feldkante, an der Südostwand der
    // Sporthalle ein Streifen von 1 bis 9 m Abstand (davor schmales Pflaster, dahinter Hof 2); seit der Verkleinerung von
    // Haus 3 auch das Gebüsch zwischen dem Weg an der Stirnwand von Haus 3 und der Sporthalle; seit 12/2026 (Infrarot-
    // Luftbild) auch der bewachsene Zwickel hinter dem Ende der Sprintbahn bis an den Weg zum Tor und die Zufahrt
    poly: [
      [-2.0, 32.3], [2.6, 39.6], [-3.11, 44.52], [98.68, 136.89], [105.3, 129.9], [103.95, 128.86], [100.55, 126.25], [97.6, 125.4], [94.9, 128.4], [25.7, 65.6], [28.4, 62.6], [31.86, 63.2],
      [56.19, 43.35], [46.06, 30.97], [43.23, 33.29], [41.4, 31.04], [36.95, 34.68], [43.79, 43.04], [22.57, 59.18], [0.14, 31.78],
    ],
  },
  {
    id: "gruen-feldschule",
    name: "Rasenstück an der Feldschule",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    description: "Kleine Rasenfläche zwischen Hof 2, Hof 1 und der Feldschule.",
    // 12/2026 nach dem Infrarot-Luftbild (rot = Bewuchs): Westrand an Hof 2, Südostrand gut 1,8 vor der Wand der
    // Feldschule (davor ein schmaler gepflasterter Streifen von Hof 1)
    poly: [[65.67, 56.35], [68.45, 54.1], [71.9, 55.15], [75.65, 57.65], [75.74, 58.51], [70.65, 62.62]],
  },
  // Weitere Grünflächen 12/2026 nach dem Infrarot-Luftbild (rot = Bewuchs), wo der Bewuchs bis dahin keiner Fläche
  // gehörte; die Ränder liegen auf den Nachbarflächen, dem Zaun oder (offen) auf der Bewuchskante. An der Sporthalle
  // liegt das Infrarotbild 2–3 Einheiten versetzt, dort gilt das Farb-Luftbild.
  {
    id: "gruen-zaun-nord",
    name: "Grünstreifen am Zaun zum Langen Grund",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    description:
      "Rasen, Sträucher und Bäume zwischen den Fahrradständern bzw. dem Weg zum Wirtschaftshof und dem Zaun am Langen Grund, dazu die Hecke am Weg vom Tor zu Hof 1.",
    poly: [
      [101, -14.85], [28, 4.4], [26.08, 5.33], [33.56, 15.94], [33.4, 13], [35.2, 9.65], [32.3, 10.4], [31.2, 6.4],
      [88.1, -8.17], [88.21, -7.56], [100.4, -11.19],
    ],
  },
  {
    id: "gruen-sporthalle-eingang",
    name: "Rasenstreifen am Eingang der Sporthalle",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    description: "Rasenstreifen zwischen dem Gehweg an der Sporthalle und dem Weg vom Tor am Langen Grund zu Hof 1.",
    // nach dem Farb-Luftbild: gut 1,5 vor der Hallenwand, zum Weg hin ein gepflasterter Streifen
    poly: [[24.9, 11.15], [32.65, 20.9], [29.8, 22.7], [22.55, 13.7]],
  },
  {
    id: "gruen-hof2",
    name: "Grünstreifen zwischen Hof 2 und der Weitsprunganlage",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    description: "Schmaler Rasen- und Heckenstreifen zwischen dem Ballsportplatz (Hof 2) und der Weitsprung-Anlaufbahn.",
    poly: [[31.86, 63.2], [34.69, 66.48], [35.27, 65.85], [49.77, 79.27], [50.3, 78.7], [35.4, 60.9]],
  },
  {
    id: "gruen-feldschule-rand",
    name: "Grünstreifen an der Feldschule",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    description:
      "Hecken, Beete und Bäume an der Südwest- und der Südostseite der Feldschule und entlang des Parkplatzes bis zum Beachvolleyballfeld.",
    // an der Südwestwand 2,3 breit (davor ein gepflasterter Gang zum Beachvolleyballfeld), an der Südostwand bis an den
    // Parkplatz, am Parkplatz entlang eine Hecke von gut 1 Breite
    poly: [
      [66.6, 68.39], [83.28, 88.77], [94.52, 79.56], [101.01, 73.87], [103.2, 76.78], [102.1, 77.6], [74.43, 99.95],
      [73.77, 99.13], [82.82, 91.83], [64.82, 69.85],
    ],
  },
  {
    id: "gruen-prenzlauer",
    name: "Rasen an der Prenzlauer Chaussee",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    description:
      "Rasen mit Bäumen zwischen der Feuerwehrzufahrt, den Fahrradständern vor dem Aula-Flügel und dem Zaun zur Prenzlauer Chaussee bis zum südlichen Tor; darin liegt der Basketballplatz.",
    // steht vor dem Basketballplatz in der Liste, damit der als Loch ausgespart wird
    poly: [
      [151.53, 66.14], [147.36, 64.38], [140.75, 62.02], [130.74, 62.7], [126.0, 66.18], [137.7, 81.86], [120.56, 94.67],
      [120.89, 95.29], [124.37, 99.91], [124.79, 99.7], [126.05, 100.64],
    ],
  },
  {
    id: "gruen-parkplatz-sued",
    name: "Grünstreifen am Parkplatz an der Feldschule",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    description: "Bäume und Sträucher zwischen dem Parkplatz an der Feldschule und dem Zaun zur Prenzlauer Chaussee.",
    poly: [[122.0, 103.84], [123.09, 104.65], [108.59, 124.28], [106.8, 126.7], [106.3, 121.3]],
  },
  {
    id: "kleinspielfeld",
    name: "Hof 2 (Ballsportplatz)",
    label: "Hof 2",
    kind: "sport",
    description:
      "Ballsportplatz (Kleinspielfeld) mit rotem Kunststoffbelag, etwa 28 × 34 m, markiert unter anderem für Basketball.",
    poly: [[56.1, 44.3], [69.6, 61.3], [50.3, 78.7], [35.4, 60.9]],
  },
  {
    id: "beachvolleyball",
    name: "Beach-Volleyballfeld",
    label: "Beachvolleyball",
    kind: "sand",
    description:
      "Sandfeld für Beach-Volleyball zwischen Hof 2, der Feldschule und der Sprintbahn; die Weitsprung-Anlaufbahn endet in diesem Sand.",
    // die Südecke endet an der Kante der Sprintbahn (vorher ragte sie 1,2 m auf die Bahn)
    poly: [[56.0, 87.3], [69.4, 77.1], [81.0, 91.9], [70.71, 100.99], [58.44, 89.86]],
  },
  {
    id: "laufbahn",
    name: "Sprintbahn",
    label: "Sprintbahn",
    kind: "sport",
    description:
      "Gerade Kunststoff-Laufbahn (Sprintbahn, rund 120 m lang) am Feldrand südwestlich der Schule; an ihrer Nordostseite ein gepflasterter Streifen mit der Weitsprung-Anlaufbahn.",
    poly: [[28.4, 62.6], [97.6, 125.4], [94.9, 128.4], [25.7, 65.6]],
    labelAngle: 42.2,
  },
  {
    id: "weitsprung",
    name: "Weitsprung-Anlaufbahn",
    label: "Weitsprung",
    kind: "sport",
    description: "Anlaufbahn für den Weitsprung (rund 40 m) neben der Sprintbahn; sie endet im Sand des Beach-Volleyballfelds.",
    poly: [[34.39, 66.81], [56.48, 87.23], [57.36, 86.27], [35.27, 65.85]],
    labelAngle: 42.7,
  },
  {
    id: "basketball",
    name: "Basketballplatz",
    label: "Basketball",
    kind: "sport",
    description: "Basketballplatz südlich von Haus 5 zwischen Feuerwehrzufahrt, Fahrradständern und Prenzlauer Chaussee.",
    // 12/2026 auf den dunklen Belag gelegt, den das Farb- und das Infrarot-Luftbild übereinstimmend zeigen: rund 8,4 × 9,9 m,
    // oben und an der Straßenseite eine helle Randlinie, nach Süden Bäume. Der Nutzer hatte zuerst 15 × 15 m geschätzt und
    // dann bestätigt, dass der Platz kleiner ist
    poly: [[130.42, 70.26], [138.35, 64.34], [143.38, 71.07], [135.44, 76.99]],
  },
  {
    id: "fahrrad-nord",
    name: "Fahrradständer am Langen Grund",
    label: "Fahrradständer",
    kind: "fahrrad",
    description:
      "Lange Reihe Fahrradständer (beidseitig, rund 75 m) am Zaun entlang des Langen Grunds, nördlich von Haus 3 und Haus 1.",
    poly: [[31.2, 6.4], [32.3, 10.4], [89.2, -4.27], [88.1, -8.17]],
    labelAngle: -14.4,
  },
  {
    id: "fahrrad-sued",
    name: "Fahrradständer an der Prenzlauer Chaussee",
    label: "Fahrradständer",
    kind: "fahrrad",
    description:
      "Fahrradständer auf der gepflasterten Fläche vor dem Aula-Flügel von Haus 2, zwischen dem Weg von Hof 1 zur Prenzlauer Chaussee und dem Basketballplatz.",
    // 12/2026 laut Nutzer die ganze Pflasterfläche zwischen Weg, Aula-Flügel und Basketballplatz (rund 19 × 21 m); sie
    // endet nach dem Luftbild an einem schmalen Heckenstreifen 1 m vor dem Basketballplatz
    poly: [[109.38, 79.69], [120.56, 94.67], [137.7, 81.86], [126.0, 66.18]],
    labelAt: [123.4, 80.6],
    labelAngle: -36.7,
  },
  {
    id: "treppe-h3-stirnseite",
    name: "Außentreppe am Notausgang von Haus 3",
    label: "Treppe",
    shortName: "Außentreppe",
    kind: "treppe",
    description:
      "Außentreppe im Weg zwischen Sporthalle und Haus 3, hinunter zum Vorplatz am Notausgang an der Stirnseite von Haus 3 (Lage nach der Skizze, auf dem Luftbild erkennbar).",
    // 12/2026 auf die Wegbreite gelegt und an den Vorplatz angeschlossen (Haus-3-Koordinaten x 34,6–37,6, y −11,4 … −7,2)
    poly: [[40.5, 29.32], [42.82, 27.42], [40.16, 24.17], [37.84, 26.07]],
  },
  {
    id: "vorplatz-h3",
    name: "Vorplatz am Westausgang von Haus 3",
    label: "",
    shortName: "Vorplatz",
    kind: "weg",
    description:
      "Gepflasterter Platz vor dem Westausgang (Notausgang) von Haus 3 am Weg zwischen Sporthalle und Haus 3; von hier führt eine Treppe an der Stirnwand nach Süden zum Schulhof.",
    // nach dem Luftbild 12/2026 (Haus-3-Koordinaten x 30,15–38,1, y −7,2 … −2,4, bis an die Sporthalle)
    poly: [[46.27, 24.6], [40.12, 29.64], [39.51, 28.9], [35.14, 32.48], [36.95, 34.68], [41.4, 31.04], [43.23, 33.29], [49.31, 28.31]],
  },
  {
    id: "treppe-h3-suedwest",
    name: "Außentreppe an der Südwestecke von Haus 3",
    label: "Treppe",
    shortName: "Außentreppe",
    kind: "treppe",
    description:
      "Außentreppe an der Südwestecke von Haus 3: Vom Vorplatz am Westausgang führt der Weg direkt an der Stirnwand über diese Treppe nach Süden zum Schulhof.",
    // Lage nach dem Farb-Luftbild 12/2026 (Stufenkanten bei kräftigem Kontrast erkennbar, Haus-3-Koordinaten
    // x 31,35–34,35 = Wegbreite, y −2,4 … 2,2); links davon ein Heckenstreifen an der Wand, rechts Gebüsch
    poly: [[46.06, 30.97], [48.38, 29.07], [51.29, 32.63], [48.97, 34.53]],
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
      // der Arm zur Zufahrt endet am Tor (vorher reichte er schräg über die Zufahrt bis an die Straße)
      [73.5, 100.7], [102.1, 77.6], [122.4, 103.4], [106.3, 121.3], [106.8, 126.7], [105.3, 129.9], [102.9, 124.1],
    ],
    labelAt: [98, 103],
  },
  {
    id: "parkplatz-nw",
    name: "Parkplatz an der Sporthalle",
    label: "P",
    shortName: "Parkplatz",
    kind: "parkplatz",
    description:
      "Schulparkplatz westlich der Sporthalle mit Zufahrt vom Langen Grund; er liegt außerhalb des Schulzauns, ein Tor führt zum Weg zwischen Sporthalle und Haus 3.",
    poly: [[-22.5, 13.4], [10.8, 11.1], [11.7, 20.5], [6.5, 25.59], [-0.9, 30], [-22.5, 30]],
    labelAt: [-6, 21],
  },
  {
    id: "bushaltestelle",
    name: "Bushaltestelle „Wandlitz, Gymnasium“",
    label: "",
    shortName: "Bushaltestelle",
    kind: "weg",
    description:
      "Bushaltestelle „Wandlitz, Gymnasium“ an der Prenzlauer Chaussee auf der Seite der Schule, zwischen den beiden Toren an der Straße; die Haltestelle der Gegenrichtung liegt gegenüber. Als Start einer Route zeigt die Karte den Weg von hier zu jedem Raum.",
    // Lage 12/2026 nach OpenStreetMap (Bussteig, Knoten 52,75047° N 13,46779° O) und dem DOP20: ein 10 m langer
    // Streifen am Westrand der Fahrbahn (4,5–6,3 Einheiten neben ihrer Mittellinie) bis zum Bussteig
    poly: [[142.29, 85.82], [140.84, 84.75], [136.1, 91.19], [137.55, 92.26]],
    sign: { kind: "bus", at: [139.19, 88.51] },
  },
]

// Schulzaun (geschlossener Linienzug) und Tore darin, nach der Skizze (rot / dunkelgrün). Die Südwestseite liegt seit
// 12/2026 nach dem Infrarot-Luftbild an der Feldkante, 3,75 m neben der Sprintbahn (vorher bis 7 m im Acker).
export const FENCE: Vec[] = [
  [110.3, -17.3], [28.0, 4.4], [21.8, 7.4], [13.0, 14.9], [12.2, 21.1], [-2.0, 32.3], [2.6, 39.6], [-3.11, 44.52],
  [98.68, 136.89], [105.3, 129.9], [106.8, 126.7], [163.6, 49.8],
]

export interface Gate {
  name: string
  line: [Vec, Vec]
}

// Tore werden nicht von Hand gezeichnet: ein Tor ist das Stück Zaun, das der Weg bzw. die Zufahrt kreuzt (bei einer
// Fläche: ihre Kante auf dem Zaun). So liegen Tor und Weg immer genau übereinander (12/2026; vorher waren einzelne Tore
// bis 1,5 neben ihrer Zufahrt, zu schmal oder neben dem Zaun).
const GATE_SPECS: { name: string; path?: string; area?: string }[] = [
  { name: "Tor am Langen Grund (Einfahrt Wirtschaftshof)", area: "wirtschaftshof" },
  { name: "Tor am Langen Grund (bei der Sporthalle)", path: "weg-sporthalle-hof1" },
  { name: "Tor zum Parkplatz an der Sporthalle", path: "weg-parkplatz-sporthalle" },
  { name: "Tor an der Prenzlauer Chaussee (Nord)", path: "zufahrt-feuerwehr" },
  { name: "Tor an der Prenzlauer Chaussee (Süd)", path: "zufahrt-parkplatz" },
  { name: "Tor an der Parkplatzzufahrt", path: "zufahrt-sprintbahn" },
]

export const STREETS: Street[] = [
  {
    id: "langer-grund",
    name: "Langer Grund",
    description: "Straße nördlich der Schule am Zaun entlang; Zufahrt zum Parkplatz an der Sporthalle.",
    // Lage am DOP20 nachgemessen: der Straßenrand liegt direkt am Zaun
    line: [[-41.9, 15.71], [160.7, -31.54]],
    width: 5,
    labels: [[60, -8.06], [10, 3.6], [115, -20.88]],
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

// outline of a path: its centre line widened to both sides, mitred at the bends
export const pathPolygon = ({ line, width }: OutdoorPath): Vec[] => {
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

const distanceToSegment = ([px, py]: Vec, [[ax, ay], [bx, by]]: [Vec, Vec]) => {
  const L2 = (bx - ax) ** 2 + (by - ay) ** 2
  const t = L2 ? Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / L2)) : 0
  return Math.hypot(px - (ax + t * (bx - ax)), py - (ay + t * (by - ay)))
}

const onFence = (p: Vec) => fenceSegments.some((s) => distanceToSegment(p, s) < 0.05)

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

const r2 = (v: number) => Math.round(v * 100) / 100

export const GATES: Gate[] = GATE_SPECS.map(({ name, path, area }) => {
  let ends: Vec[] = []
  if (path) {
    const p = OUTDOOR_PATHS.find((o) => o.id === path)
    if (!p) throw new Error(`Tor „${name}“: Weg ${path} gibt es nicht`)
    ends = fenceCrossings(pathPolygon(p))
  } else if (area) {
    const a = OUTDOOR_AREAS.find((o) => o.id === area)
    if (!a) throw new Error(`Tor „${name}“: Fläche ${area} gibt es nicht`)
    // the longest edge of the area that lies on the fence
    const edges = a.poly.map((p, i): [Vec, Vec] => [p, a.poly[(i + 1) % a.poly.length]]).filter(([p, q]) => onFence(p) && onFence(q))
    const longest = edges.sort((e, f) => Math.hypot(f[1][0] - f[0][0], f[1][1] - f[0][1]) - Math.hypot(e[1][0] - e[0][0], e[1][1] - e[0][1]))[0]
    ends = longest ?? []
  }
  if (ends.length !== 2) throw new Error(`Tor „${name}“: ${ends.length} statt 2 Schnittpunkte mit dem Zaun`)
  return { name, line: [ends[0].map(r2) as Vec, ends[1].map(r2) as Vec] }
})

const polygonPath = (poly: Vec[]) =>
  `M ${poly.map(([x, y]) => `${+x.toFixed(2)},${+y.toFixed(2)}`).join(" L ")} Z`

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

// An area that lies completely inside an area listed before it (parking and waste place in the Wirtschaftshof, the
// basketball court in its lawn) is cut out of that area: the two fills would otherwise mix where they overlap. Inside
// means all corners inside or on the outline and the centre inside – an area that only borders the earlier one from
// outside (all its corners on that outline, like the lawn in a notch of Hof 1) stays a separate area. Paths are one
// surface of their own and stay out of this.
const liesInside = (inner: Vec[], outer: Vec[]) =>
  inner.every((p) => insideOrOn(p, outer)) && insideOrOn(centroid(inner), outer)
const areaPath = (a: OutdoorArea) => {
  const holes = OUTDOOR_AREAS.slice(OUTDOOR_AREAS.indexOf(a) + 1).filter(
    (b) => a.kind !== "weg" && b.kind !== "weg" && liesInside(b.poly, a.poly)
  )
  // holes run against the outline's direction, so the default (nonzero) fill rule leaves them open
  const ccw = signedArea(a.poly) > 0
  return [a.poly, ...holes.map((h) => (signedArea(h.poly) > 0 === ccw ? [...h.poly].reverse() : h.poly))].map(polygonPath).join(" ")
}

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
  // square sign drawn at a point (besides the parking signs, which replace the label)
  sign?: { kind: OutdoorSign; at: Vec }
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
  // paths first, so courtyards and other areas lie on top of them
  ...OUTDOOR_PATHS.map((p) => ({
    id: OUTDOOR_ID_PREFIX + p.id,
    name: p.name,
    kind: "weg" as const,
    d: polygonPath(pathPolygon(p)),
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
    d: areaPath(a),
    label: a.label,
    labels: [a.labelAt ?? centroid(a.poly)],
    angle: a.labelAngle,
    // narrow areas with a label along them offer their length, all others roughly their width
    span: a.labelAngle === undefined ? Math.sqrt(polygonArea(a.poly)) : 0.8 * diameter(a.poly),
    steps: a.kind === "treppe" && a.poly.length === 4 ? stairSteps(a.poly) : undefined,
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
  })),
]
