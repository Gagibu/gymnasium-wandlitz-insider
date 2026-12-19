// Außenanlagen: Höfe, Grünflächen, Sportflächen, Parkplätze und die beiden Straßen.
// Quelle: Luftbild (Google Maps, vom Nutzer am 07.12.2026 geschickt, 1231 × 981 px, Norden oben).
// Luftbild-Pixel → Karte über eine Ähnlichkeitstransformation, angepasst an 17 Gebäudeecken (Restfehler ≤ 2,4 m):
//   x = a·px − b·py + tx,  y = b·px + a·py + ty
//   a = 0,168486, b = −0,000540, tx = −22,653, ty = −28,248  (5,94 px/m, Drehung −0,18°)
// Höfe, die an Gebäude grenzen, folgen den Umrissen aus `data.ts`; Flächen unter Gebäuden blendet die Karte aus.
// Alle Werte in Karteneinheiten.
// Maßstab (12/2026 am amtlichen Luftbild DOP20 der LGB Brandenburg gemessen, nur im Browser angesehen):
// 1 Karteneinheit ≈ 1,31 m – Meterangaben in den Beschreibungen sind entsprechend umgerechnet.
// Wirtschaftshof, Zugangswege, Parkplätze, Müllplatz und Weitsprung-Anlaufbahn wurden 12/2026 auf einem Mosaik aus
// georeferenzierten DOP20-Ausschnitten nachgezeichnet (Abweichung ≈ 1 Einheit), Sprintbahn und Anlaufbahn am 19.12.2026
// noch einmal an vier vergrößerten Stellen (≈ 0,3).
// Rand des Plans (19.12.2026): Der Zaun liegt auf der Grundstücksgrenze der Liegenschaftskarte (ALKIS der LGB, nur
// angesehen) – auf derselben Linie wechselt in der Hintergrundkarte die Farbe der Fläche, Plan und Karte schließen dort
// also ohne Streifen aneinander an. Die beiden Straßen zeichnet am Bildschirm allein die Hintergrundkarte (siehe STREETS);
// Zufahrten und Wege reichen genau bis an ihren Rand. Parkplätze, Tore, Wege und Fahrradständer am Rand sind dafür am
// DOP20 neu nachgezeichnet.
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
    line: [[23.7, 2.0], [24.7, 6.0], [32.37, 16.85], [43.26, 30.16], [45.7, 28.17], [63.94, 50.45], [68.0, 47.13]],
    width: 3,
  },
  {
    id: "weg-parkplatz-sporthalle",
    name: "Weg vom Parkplatz an der Sporthalle",
    description: "Weg vom Schulparkplatz an der Sporthalle durch das Tor zum Zugang zwischen Sporthalle und Haus 3.",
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
    // 12/2026 nach dem DOP20: gerade von der Südspitze von Hof 1 bis zum Tor, dahinter senkrecht zur Straße
    line: [[101.5, 71.86], [127.0, 102.64], [132.08, 106.29]],
    width: 3,
  },
  {
    id: "weg-fahrrad-wirtschaftshof",
    name: "Weg am Zaun zum Wirtschaftshof",
    description: "Weg entlang des Zauns am Langen Grund, vom Fahrradständer bis zum Wirtschaftshof.",
    line: [[88.2, -8.5], [102.7, -12.02]],
    width: 1.65,
  },
  {
    id: "zufahrt-feuerwehr",
    name: "Feuerwehrzufahrt zu Hof 3",
    description:
      "Zufahrt von der Prenzlauer Chaussee durch das nördliche Tor an Haus 5 vorbei in Hof 3 (Feuerwehrstellplatz).",
    // vom Straßenrand (senkrecht) durchs Tor bis in Hof 3 hinein (unter Flächen werden Wege nicht gezeichnet); die
    // Pflasterkanten am DOP20 liegen nur 1,7 auseinander (beiderseits Rasen)
    line: [[159.79, 67.73], [152.2, 62.27], [150.0, 61.05], [144.0, 60.45], [139.5, 60.0], [129.0, 61.0]],
    width: 2,
  },
  {
    id: "zufahrt-parkplatz",
    name: "Weg vom südlichen Tor zum Parkplatz",
    description:
      "Kurzer Weg zwischen dem südlichen Tor an der Prenzlauer Chaussee und dem Parkplatz an der Feldschule; Autos fahren durch das Tor am Ende der Sprintbahn.",
    // Das DOP20 zeigt am südlichen Tor keine Einfahrt, nur dieses gut 2 breite Pflasterband zwischen zwei Beeten
    line: [[118.37, 102.69], [123.5, 98.54]],
    width: 2.4,
  },
  {
    id: "zufahrt-sprintbahn",
    name: "Zufahrt an der Sprintbahn",
    description: "Zufahrt von der Prenzlauer Chaussee durch das Tor am Ende der Sprintbahn zum Parkplatz.",
    // Pflasterkanten am DOP20, hinter dem Tor senkrecht zur Straße; schließt an das Ende des Parkplatzes an. Das Tor
    // selbst steht rund 2 weiter innen als die Grundstücksgrenze, auf der hier der Zaun gezeichnet ist.
    line: [[104.25, 125.45], [109.2, 130.0], [113.05, 132.77]],
    width: 3.6,
  },
  {
    id: "zufahrt-wirtschaftshof",
    name: "Zufahrt zum Wirtschaftshof",
    description: "Zufahrt vom Langen Grund durch das Tor an der Nordostecke auf den Wirtschaftshof.",
    // so breit wie die Pflasterfläche am Tor
    line: [[105.67, -15.88], [105.03, -18.41]],
    width: 5.67,
  },
  {
    id: "zufahrt-parkplatz-nw",
    name: "Zufahrt zum Parkplatz an der Sporthalle",
    description: "Zufahrt vom Langen Grund zum Parkplatz an der Sporthalle.",
    line: [[-17.59, 15.42], [-18.31, 12.55]],
    width: 3.3,
  },
]

export interface Street {
  id: string
  name: string
  description: string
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
    // West- und Ostrand an der Einfahrt: Pflasterkanten am DOP20 (19.12.2026)
    poly: [
      [102.9, -15.24], [108.4, -16.64], [108.2, -12.6], [112.9, -12.6], [112.4, -8.2], [110.9, -4.0], [108.3, 3.1],
      [108.5, 8.5], [115.2, 15.9], [117.5, 24.1], [102.66, 36.25], [101.41, 34.71], [99.91, 35.95], [92.77, 27.22],
      [94.27, 25.99], [93.04, 24.48], [102.47, 16.76], [95.92, 8.77], [96.6, 6.9], [99.1, 1.1], [100.0, -3.0],
      [101.6, -9.0], [102.3, -12.6],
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
    poly: [
      [108.4, -16.64], [110.2, -17.1], [139.0, 16.44], [131.86, 16.95], [129.3, 19.04], [127.04, 16.29], [117.5, 24.1],
      [115.2, 15.9], [108.5, 8.5], [108.3, 3.1], [110.9, -4.0], [112.4, -8.2], [112.9, -12.6], [108.2, -12.6],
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
    // Nordrand an den Fahrradständern und am Weg, Westrand an der Hecke vor dem gepflasterten Platz am Tor (19.12.2026)
    poly: [
      [34.0, 9.28], [88.9, -6.22], [88.39, -7.7], [101.99, -11.0], [101.6, -9.0], [100.0, -3.0], [99.1, 1.1], [96.6, 6.9],
      [94.5, 4.5], [91.0, 0.0], [88.8, -1.0], [86.71, 0.14], [79.07, 6.39], [79.63, 7.11], [77.68, 8.71], [73.08, 3.1],
      [58.676, 14.893], [54.971, 10.367], [42.78, 20.34], [46.27, 24.6], [42.9, 27.35], [33.59, 15.98], [31.4, 12.88],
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
    // 12/2026 nach dem Infrarot-Luftbild (rot = Bewuchs); Südrand an der Kante der Feuerwehrzufahrt
    poly: [
      [139.0, 16.44], [165.5, 47.3], [161.2, 52.9], [154.25, 62.51], [152.74, 61.42], [150.3, 60.08], [144.1, 59.45],
      [140.4, 59.08], [138.95, 58.1], [139.07, 56.48], [155.65, 42.91], [141.77, 25.94], [140.25, 27.19], [131.86, 16.95],
    ],
  },
  {
    id: "gruen-sporthalle",
    name: "Grünstreifen an der Sporthalle und der Sprintbahn",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    description:
      "Hecken und Gehölze am Feldrand zwischen Sporthalle, Sprintbahn und Schulzaun sowie zwischen der Sporthalle und Hof 2, am Ende der Sprintbahn bis zum Tor an der Parkplatzzufahrt und als Streifen zwischen Sprintbahn und Parkplatz.",
    // 12/2026 nach dem Infrarot-Luftbild (rot = Bewuchs): außen bis zum Zaun an der Feldkante, an der Südostwand der
    // Sporthalle ein Streifen von 1 bis 9 m Abstand (davor schmales Pflaster, dahinter Hof 2); seit der Verkleinerung von
    // Haus 3 auch das Gebüsch zwischen dem Weg an der Stirnwand von Haus 3 und der Sporthalle; seit 12/2026 (Infrarot-
    // Luftbild) auch der bewachsene Zwickel hinter dem Ende der Sprintbahn bis an die Zufahrt und (DOP20) die Hecke
    // zwischen Parkplatz und Sprintbahn; neben der Bahn bleibt ein gepflasterter Streifen frei
    poly: [
      [-2.0, 32.3], [2.6, 39.6], [-4.24, 45.49], [100.3, 137.1], [105.88, 129.39], [103.03, 126.78], [98.3, 122.6],
      [92.0, 117.2], [86.0, 112.1], [80.0, 107.1], [76.7, 104.2], [74.3, 101.2], [73.6, 100.1], [71.9, 101.08], [98.0, 124.76],
      [97.15, 125.35], [95.2, 127.65], [26.2, 67.3], [25.3, 66.5], [29.0, 62.45], [30.0, 62.5], [34.72, 60.04], [55.93, 43.03],
      [46.06, 30.97], [43.23, 33.29], [41.4, 31.04], [36.95, 34.68], [43.79, 43.04], [22.57, 59.18], [0.14, 31.78],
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
      "Hecke, Sträucher und Bäume zwischen dem Zaun am Langen Grund und den Fahrradständern bzw. dem Weg zum Wirtschaftshof, am Tor bei der Sporthalle ein Beet.",
    poly: [
      [102.9, -15.24], [28.0, 3.8], [27.2, 4.26], [28.4, 7.4], [30.4, 6.85], [30.05, 5.75], [30.9, 5.53], [88.0, -9.35],
      [102.34, -12.78],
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
    poly: [[30.0, 62.5], [33.15, 65.5], [49.28, 79.85], [50.3, 78.7], [34.72, 60.04]],
  },
  {
    id: "gruen-feldschule-rand",
    name: "Grünstreifen an der Feldschule",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    description:
      "Hecken, Beete und Bäume an der Südwest- und der Südostseite der Feldschule, entlang des Parkplatzes bis zum Beachvolleyballfeld und zwischen dem Parkplatz und dem Weg zur Prenzlauer Chaussee.",
    // an der Südwestwand 2,3 breit (davor ein gepflasterter Gang zum Beachvolleyballfeld), an der Südostwand bis an den
    // Parkplatz, am Parkplatz entlang eine Hecke von gut 1 Breite; am Weg zur Prenzlauer Chaussee ein gut 2 breiter
    // Streifen mit einem Beet am Ende (DOP20, 19.12.2026)
    poly: [
      [66.6, 68.39], [83.28, 88.77], [94.52, 79.56], [101.13, 73.76], [121.63, 98.51], [117.62, 101.76], [116.8, 100.9],
      [119.1, 99.2], [114.8, 93.0], [107.2, 83.9], [104.6, 81.7], [101.25, 78.29], [74.43, 99.95], [73.77, 99.13],
      [82.82, 91.83], [64.82, 69.85],
    ],
  },
  {
    id: "gruen-prenzlauer",
    name: "Rasen an der Prenzlauer Chaussee",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    description:
      "Rasen mit Bäumen zwischen der Feuerwehrzufahrt, den Fahrradständern vor dem Aula-Flügel und dem Zaun zur Prenzlauer Chaussee bis zum südlichen Tor; er umgibt den Basketballplatz auf drei Seiten.",
    // an der vierten Seite reicht das Pflaster von Hof 3 bis an den Basketballplatz (DOP20, 19.12.2026)
    poly: [
      [153.08, 64.13], [151.66, 63.12], [149.7, 62.02], [143.9, 61.45], [139.9, 61.04], [138.5, 61.6], [138.35, 64.34],
      [143.38, 71.07], [135.44, 76.99], [130.42, 70.26], [128.3, 69.26], [137.7, 81.86], [121.67, 93.84], [126.96, 100.24],
    ],
  },
  {
    id: "gruen-parkplatz-sued",
    name: "Grünstreifen am Parkplatz an der Feldschule",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    description: "Bäume und Sträucher zwischen dem Parkplatz an der Feldschule und dem Zaun zur Prenzlauer Chaussee.",
    // Südwestrand an der Fahrspur entlang der Sprintbahn, dazwischen ein Rasenstück (DOP20, 19.12.2026)
    poly: [
      [119.12, 103.62], [123.16, 100.35], [125.14, 102.75], [108.0, 126.45], [105.47, 124.12], [102.0, 120.7],
      [97.6, 117.0], [100.6, 114.6], [103.7, 118.2],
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
    description: "Sträucher zwischen dem Schulzaun und dem Weg vom Parkplatz an der Sporthalle.",
    poly: [[20.8, 8.25], [20.9, 10.04], [17.88, 12.41], [13.77, 15.67], [12.88, 15.85], [13.0, 14.9]],
  },
  {
    id: "hecke-sporthalle",
    name: "Hecke an der Nordwestseite der Sporthalle",
    label: "",
    shortName: "Grünfläche",
    kind: "gruen",
    description: "Schmale Hecke zwischen der Sporthalle und dem Weg vom Parkplatz.",
    poly: [
      [23.6, 10.47], [19.12, 13.99], [14.63, 17.53], [12.61, 17.95], [12.27, 20.6], [16.0, 17.75], [23.9, 11.45],
    ],
  },
  {
    id: "kleinspielfeld",
    name: "Hof 2 (Ballsportplatz)",
    label: "Hof 2",
    kind: "sport",
    description:
      "Ballsportplatz (Kleinspielfeld) mit rotem Kunststoffbelag, etwa 28 × 34 m, markiert unter anderem für Basketball.",
    // der rote Belag reicht im Nordwesten bis an die Hecke vor der Sporthalle (DOP20, 19.12.2026; vorher 1,1 weniger)
    poly: [[55.42, 43.44], [69.6, 61.3], [50.3, 78.7], [34.72, 60.04]],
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
    // nur die drei roten Bahnen; bis zur Anlaufbahn und zur Hecke am Parkplatz liegt Pflaster (DOP20, 19.12.2026, vorher
    // war dieser Streifen mitgezeichnet und die Bahn bis 1 m verschoben)
    poly: [[27.9, 64.75], [97.15, 125.35], [95.2, 127.65], [26.2, 67.3]],
    labelAngle: 41.2,
  },
  {
    id: "weitsprung",
    name: "Weitsprung-Anlaufbahn",
    label: "Weitsprung",
    kind: "sport",
    description: "Anlaufbahn für den Weitsprung (rund 40 m) neben der Sprintbahn; sie endet im Sand des Beach-Volleyballfelds.",
    poly: [[32.33, 66.33], [56.15, 87.18], [56.89, 86.62], [33.15, 65.5]],
    labelAngle: 41.5,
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
    // Pflasterkanten am DOP20 (19.12.2026, vorher gut 1 zu weit südlich)
    poly: [[30.9, 5.53], [32.1, 9.82], [88.9, -6.22], [88.0, -9.35]],
    labelAngle: -15.2,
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
    poly: [[109.71, 79.42], [121.67, 93.84], [137.7, 81.86], [126.0, 66.18]],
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
      "Parkplatz südlich der Feldschule; die Zufahrt führt von der Prenzlauer Chaussee durch das Tor am Ende der Sprintbahn, zu Fuß kommt man auch durch das südliche Tor hierher.",
    // Südwestrand und Fahrspur zum Tor am DOP20 (19.12.2026); der Ostrand liegt unter Bäumen
    poly: [
      [74.43, 99.95], [101.25, 78.29], [104.6, 81.7], [107.2, 83.9], [114.8, 93.0], [119.1, 99.2], [116.8, 100.9],
      [117.62, 101.76], [119.12, 103.62], [103.7, 118.2], [100.6, 114.6], [97.6, 117.0], [102.0, 120.7], [105.47, 124.12],
      [103.03, 126.78], [98.3, 122.6], [92.0, 117.2], [86.0, 112.1], [80.0, 107.1], [76.7, 104.2], [74.3, 101.2],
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
    // Pflasterkanten am DOP20 (19.12.2026, vorher nur ein grobes Rechteck); der Südostrand liegt im Schatten der Halle.
    // Im Norden bis an die Grundstücksgrenze (dort beginnt die Zufahrt), im Osten bis ans Tor
    poly: [
      [-16.0, 14.96], [-19.2, 15.78], [-18.5, 18.4], [-17.6, 21.9], [-18.7, 21.9], [-20.2, 18.6], [-21.3, 18.7],
      [-23.3, 19.4], [-22.3, 23.5], [-21.7, 25.6], [-20.1, 27.6], [-17.0, 26.6], [-16.2, 30.4], [-12.0, 29.8], [-8.5, 28.5],
      [-5.3, 27.9], [-3.0, 27.0], [1.5, 25.8], [5.9, 25.0], [5.9, 20.7], [11.4, 19.4], [11.3, 18.2], [12.61, 17.95],
      [12.88, 15.85], [11.1, 16.1], [9.8, 11.9], [8.4, 11.3], [3.3, 12.6], [0.0, 13.4], [-6.0, 15.3], [-13.1, 16.5],
      [-12.4, 20.3], [-13.7, 20.6], [-14.3, 18.0], [-16.2, 16.6],
    ],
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
    // Lage entlang der Straße nach OpenStreetMap (Bussteig, Knoten 52,75047° N 13,46779° O) und dem DOP20: ein 10 m
    // langer Streifen. Quer zur Straße liegt er am Rand der Straße, wie die Hintergrundkarte sie zeichnet – dort ist sie
    // schmaler als die Fahrbahn im Luftbild, die Haltestelle stünde sonst frei daneben (19.12.2026)
    poly: [[145.24, 87.94], [142.8, 86.19], [138.06, 92.63], [140.5, 94.38]],
    sign: { kind: "bus", at: [141.65, 90.29] },
  },
]

// Schulzaun (geschlossener Linienzug) und Tore darin, nach der Skizze (rot / dunkelgrün). Seit 19.12.2026 liegt er auf
// der Grundstücksgrenze (ALKIS; das DOP20 zeigt Zaun, Hecke und Feldkante auf derselben Linie): am Langen Grund, an der
// Prenzlauer Chaussee, zu den Nachbarn und zum Feld je eine Gerade. Nur im Nordwesten springt er hinter den Parkplatz
// zurück.
export const FENCE: Vec[] = [
  [110.2, -17.1], [28.0, 3.8], [21.8, 7.4], [13.0, 14.9], [12.2, 21.1], [-2.0, 32.3], [2.6, 39.6], [-4.24, 45.49],
  [100.3, 137.1], [161.2, 52.9], [165.5, 47.3],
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
    line: [[196.7, 19.15], [100.01, 153.74]],
    width: 3.3,
    labels: [[151.8, 81.7], [179.2, 43.5], [122.0, 123.1]],
    // der Name der Karte steht auf Höhe des Parkplatzes (x 143–161, auf Stufe 17 x 139–168)
    overMap: { from: 5, labels: [[179.2, 43.5], [122.0, 123.1]] },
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

const r2 = (v: number) => Math.round(v * 100) / 100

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
  // streets: the labels over the background map (see Street)
  overMap?: Street["overMap"]
  // label direction along the street or area (degrees); without it the label stays level on screen
  angle?: number
  // rough size of the area (√area), decides whether the label fits
  span: number
  // paths: their two long sides – the ends stay open, so a driveway runs into the street without a line across
  sides?: string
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
