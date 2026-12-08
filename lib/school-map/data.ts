import { outdoorBuildings } from "./outdoor"
import { planBuildings, planFootprintsByFloor, plannedFloors } from "./plan"
import type { BuildingData, Floor } from "./types"

const baseBuildings: BuildingData[] = [
  {
    id: "building1",
    name: "Sporthalle (Neubau)",
    shortName: "Sporthalle",
    description:
      "Die neue Sporthalle (Fluchtplan von 2022) mit großer Halle, ausziehbaren Tribünen, vier Umkleiden mit Duschen, Toiletten, Sanitätsraum und zwei Geräteräumen. Hier wird vor allem das Fach Sport unterrichtet.",
    rooms: ["Große Halle (gH1 / gH2)", "Umkleiden", "Toiletten"],
    ariaLabel: "Sporthalle (Neubau)",
    geometry: {
      kind: "path",
      d: "m 20.758603,14.902796 8.333045,10.131956 2.187088,-1.79046 6.076279,7.422309 -2.187088,1.790461 8.017415,9.840493 -20.61788,16.878842 -22.426739,-27.39476 z",
    },
    floors: {
      1: { visual: "visible", clickable: true },
      2: { visual: "disabled", clickable: false },
      3: { visual: "disabled", clickable: false },
    },
  },
  {
    id: "building2",
    name: "Feldschule – ???",
    shortName: "Feldschule",
    description:
      "Hier liegen die Fachräume für Gesellschaftswissenschaften mit den dazugehörigen Fluren und Nebenräumen. (Geschichts-Fachräume, Politische Bildung, Erdkunde, Toiletten)",
    rooms: [
      "050",
      "051",
      "052",
      "053",
      "054",
      "055",
      "WC-Behindert / Lehrer-FS",
      "WC-Frauen-FS",
      "WC-Männer-FS",
      "Lehrerzimmer-FS",
      "Vorbereitungsraum-FS",
      "Haustechnik-FS",
      "Musikschule-Barnim",
      "Großer Flur (060)",
      "Windfang (059)",
    ],
    ariaLabel: "Gebäude B – Feldschule",
    geometry: {
      kind: "path",
      d: "M 83.293099,65.853988 94.517521,79.564869 83.276292,88.767509 66.597331,68.393787 77.83856,59.191147 81.939956,64.201093 z",
    },
    floors: {
      1: { visual: "disabled", clickable: false },
      2: { visual: "none", clickable: true },
      3: { visual: "disabled", clickable: false },
    },
  },
  {
    id: "haus2",
    name: "Haus 2 – ???",
    shortName: "Haus 2",
    description:
      "Sprachenbereich und zugehörige Unterrichtsräume. Hier werden die Sprachen Deutsch, Englisch, Französisch, Spanisch und selten auch (Latein) unterrichtet. Haus 1, 2, 3 und 5 bilden zusammen die Bergschule.",
    rooms: [],
    ariaLabel: "Haus 2",
    geometry: {
      kind: "path",
      d: "m 92.950537,44.197492 8.208613,-6.719943 -1.253784,-1.531517 1.505004,-1.23207 1.25378,1.531517 24.37892,-19.957817 6.28091,7.672271 -25.87108,21.199412 11.37814,13.89862 0.65774,-0.47475 6.35514,7.762944 -15.81274,12.945112 -6.35513,-7.762938 8.58764,-7.030278 -11.40936,-13.936773 -1.622844,1.308499 z",
    },
    floors: {
      1: { visual: "hidden", clickable: false },
      2: { visual: "none", clickable: true },
      3: { visual: "none", clickable: true },
    },
    floorDetails: {
      2: {
        description:
          "Im Erdgeschoss liegt die kleine Sporthalle, das Sekretariat direkt am Durchgang zum Foyer und die Unterrichtsräume vorallem für die Sprachen Französisch und Spanisch. Haus 1, 2, 3 und 5 bilden zusammen die Bergschule.",
        rooms: ["130", "131", "132", "133", "134", "kleine Sporthalle", "Sekretariat mit Krankenzimmer (120)", "Toiletten"],
      },
      3: {
        description:
          "Im 1. Obergeschoss von Haus 2 liegen weitere Unterrichtsräume, sowie die Aula. Hier werden vorallem die Sprachen Deutsch und Englisch unterrichtet. Haus 1, 2, 3 und 5 bilden zusammen die Bergschule.",
        rooms: ["230", "231", "232", "233", "234", "Kopierraum (221)", "Raum der Stille (222)", "Aula (236)", "Toiletten"],
      },
    },
  },
  {
    id: "haus3",
    name: "Haus 3 - ???",
    shortName: "Haus 3",
    description: "Neben- und Fachbereich im Campusplan. Haus 1, 2, 3 und 5 bilden zusammen die Bergschule.",
    rooms: [],
    ariaLabel: "Haus 3",
    geometry: {
      kind: "path",
      d: "M73.084260,3.098805 L78.436842,9.637334 L77.361274,10.517818 L83.982969,18.610621 L81.795699,20.40117 L74.854726,11.923563 L51.524943,31.021828 L42.783449,20.343520 L54.637919,10.639194 L58.343552,15.165868 Z",
    },
    floors: {
      1: { visual: "none", clickable: true },
      2: { visual: "hidden", clickable: false },
      3: { visual: "hidden", clickable: false },
    },
  },
  {
    id: "haus5",
    name: "Haus 5 - ???",
    shortName: "Haus 5",
    description: "Weitere Unterrichts- und Funktionsräume. Haus 1, 2, 3 und 5 bilden zusammen die Bergschule.",
    rooms: [],
    ariaLabel: "Haus 5",
    geometry: {
      kind: "path",
      d: "m 131.86145,16.945308 -2.56258,2.09786 8.38633,10.24409 -4.48684,3.673151 7.36895,9.001338 -8.01148,6.558608 6.51667,7.960264 16.58077,-13.573856 -13.88512,-16.962021 -1.52037,1.244655 z",
    },
    floors: {
      1: { visual: "disabled", clickable: false },
      2: { visual: "hidden", clickable: true },
      3: { visual: "hidden", clickable: true },
    },
    floorDetails: {
      2: {
        description:
          "Im Erdgeschoss von Haus 5 liegen der Fachraum Musik (155) mit Vorbereitungsraum, der Theaterraum mit kleiner Bühne, die DS-Sammlung mit den Kostümen, ein Unterrichtsraum, eine Sammlung und Toiletten. Ein Verbindungsgang führt hinüber zu Haus 2. Haus 1, 2, 3 und 5 bilden zusammen die Bergschule.",
        rooms: ["Fachraum Musik (155)", "Vorbereitung Musik", "Theaterraum", "DS-Sammlung (Kostüme)", "Allg. Unterricht", "Sammlung", "Toiletten", "Verbindungsgang zu Haus 2"],
      },
      3: {
        description:
          "Im Obergeschoss von Haus 5 liegen der Informatikraum 255, zwei Unterrichtsräume mit mobiler Trennwand, ein Lehrerzimmer mit Teeküche, eine Sammlung, die Sofaecke am Flur, Toiletten sowie Elektro- und Heizungsraum. Ein Verbindungsgang mit Rampe und Treppe führt hinüber zu Haus 2. Haus 1, 2, 3 und 5 bilden zusammen die Bergschule.",
        rooms: ["Informatik (255)", "Allg. Unterricht (West)", "Allg. Unterricht (Ost)", "Lehrerzimmer mit Teeküche", "Sammlung", "Sofaecke („Temu-Sofa“)", "Elektro", "Heizung", "Toiletten", "Verbindungsgang zu Haus 2"],
      },
    },
  },
  {
    id: "foyer",
    name: "Foyer - ???",
    shortName: "Foyer",
    description: "Zentraler Übergangsbereich.",
    rooms: [],
    ariaLabel: "Foyer",
    geometry: {
      kind: "path",
      d: "m 93.038647,24.481535 1.23287,1.505975 -1.50501,1.23207 8.392663,10.257969 -4.409283,3.609657 -9.62854,-11.761473 z",
    },
    floors: {
      1: { visual: "hidden", clickable: false },
      2: { visual: "none", clickable: true },
      3: { visual: "disabled", clickable: false },
    },
  },
  {
    id: "essenraum",
    name: "Essenraum - ???",
    shortName: "Essenraum",
    description: "Speisebereich und Aufenthaltszone.",
    rooms: [],
    ariaLabel: "Essenraum",
    geometry: {
      kind: "path",
      d: "m 85.739717,17.101957 -1.75703,1.438292 -4.90281,-5.988508 2.99211,-2.449495 -3.00303,-3.709023 7.63757,-6.2525 4.75544,5.808876 -8.89199,7.280459 z",
    },
    floors: {
      1: { visual: "visible", clickable: true },
      2: { visual: "hidden", clickable: false },
      3: { visual: "hidden", clickable: false },
    },
  },
  {
    id: "haus1",
    name: "Haus 1 - ???",
    shortName: "Haus 1",
    description: "Verbindungs- und Unterrichtsbereich. Haus 1, 2, 3 und 5 bilden zusammen die Bergschule.",
    rooms: [],
    ariaLabel: "Haus 1",
    geometry: {
      kind: "path",
      d: "m 95.922977,8.765417 6.545953,7.996014 -32.557785,26.65342 -6.545929,-7.995997 11.007967,-9.01168 -1.52641,-1.864544 6.346614,-5.195658 1.52641,1.864544 z",
    },
    floors: {
      1: { visual: "hidden", clickable: true },
      2: { visual: "hidden", clickable: true },
      3: { visual: "none", clickable: true },
    },
    floorDetails: {
      1: {
        description:
          "Im Untergeschoss von Haus 1 liegen die Cafeteria (Halle mit Kiosk) mit Küche und Essenausgabe, der Speiseraum, eine Umkleide, die beiden Kunsträume 011 und 013 (früher Musik) mit zwei Vorbereitungsräumen, der Serverraum, der Hausmeister mit Werkstatt und mehrere Lagerräume. Haus 1, 2, 3 und 5 bilden zusammen die Bergschule.",
        rooms: ["Cafeteria (002)", "Kiosk", "Küche/Essenausgabe", "Speiseraum", "Fachraum Kunst (011)", "Fachraum Kunst 2 (013)", "Hausmeister/Werkstatt", "Serverraum", "Lager", "Umkleide", "Toiletten"],
      },
      2: {
        description:
          "Im Erdgeschoss von Haus 1 liegen drei Unterrichtsräume (104–106), der Fachraum Physik, das Lehrerzimmer, zwei Beratungsräume und die Büros des stellvertretenden Schulleiters und des Oberstufenkoordinators. Haus 1, 2, 3 und 5 bilden zusammen die Bergschule.",
        rooms: ["Unterricht 104–106", "Fachraum Physik (117)", "Lehrerzimmer (116)", "Beratungsräume (114, 115)", "Stellv. Schulleiter (111)", "Oberstufenkoordinator (112)", "Toiletten"],
      },
      3: {
        description:
          "Im Obergeschoss von Haus 1 liegen die Fachräume Informatik, Biologie und Chemie mit Vorbereitung und Sammlungen, der Demoraum Chemie und zwei Unterrichtsräume. Haus 1, 2, 3 und 5 bilden zusammen die Bergschule.",
        rooms: ["Unterricht 204, 205", "Demo Chemie (203)", "Informatik (210)", "Biologie (213)", "Chemie (215)", "Toiletten"],
      },
    },
  },
  {
    id: "Archiv",
    name: "Archiv - ???",
    shortName: "Archiv",
    description: "Archivbereich der Schule.",
    rooms: [],
    ariaLabel: "Archiv",
    geometry: {
      kind: "path",
      d: "m 98.039777,33.667165 6.427703,7.845426 5.58487,-4.572056 2.98541,3.646745 -5.58487,4.572056 2.8777,3.515172 -6.59858,5.40193 -2.8777,-3.515171 -1.622843,1.308513 -6.28092,-7.672279 3.72702,-3.117557 -3.04712,-3.803166 z",
    },
    floors: {
      1: { visual: "hidden", clickable: true },
      2: { visual: "hidden", clickable: false },
      3: { visual: "hidden", clickable: false },
    },
  },
  {
    id: "Foyer2",
    name: "unterm Foyer - Mappenmörder",
    shortName: "Foyer 2",
    description: "Zweiter Foyerbereich.",
    rooms: [],
    ariaLabel: "Foyer 2",
    geometry: {
      kind: "path",
      d: "m 87.121345,29.325734 5.917301,-4.844198 1.232871,1.505973 -1.505001,1.23207 5.27326,6.447586 -4.409329,3.609612 z",
    },
    floors: {
      1: { visual: "hidden", clickable: true },
      2: { visual: "hidden", clickable: false },
      3: { visual: "hidden", clickable: false },
    },
  },
  {
    id: "Bibliothek",
    name: "Bibliothek - ???",
    shortName: "Bibliothek",
    description: "Bibliotheksbereich.",
    rooms: [],
    ariaLabel: "Bibliothek",
    geometry: {
      kind: "path",
      d: "m 112.135567,28.491709 3.00377,3.669169 9.40648,-7.700637 3.27714,4.003094 5.50101,-4.503411 -6.28089,-7.672254 z",
    },
    floors: {
      1: { visual: "visible", clickable: true },
      2: { visual: "hidden", clickable: false },
      3: { visual: "hidden", clickable: false },
    },
  },
  {
    id: "uUukH",
    name: "uUukH",
    shortName: "uUukH",
    description: "Spezialbereich uUukH.",
    rooms: [],
    ariaLabel: "uUukH",
    geometry: {
      kind: "path",
      d: "m 110.330587,48.674508 8.50042,10.383439 0.65775,-0.474754 6.35514,7.762942 -15.81278,12.945078 -6.3551,-7.76291 8.58761,-7.030312 -8.53163,-10.421568 z",
    },
    floors: {
      1: { visual: "disabled", clickable: false },
      2: { visual: "hidden", clickable: false },
      3: { visual: "hidden", clickable: false },
    },
  },
  {
    id: "L1oB",
    name: "L1oB",
    shortName: "L1oB",
    description: "Bereich L1oB.",
    rooms: [],
    ariaLabel: "L1oB",
    geometry: {
      kind: "path",
      d: "M63.36514,35.48879 L74.373269,26.477304 L72.846891,24.612733 L79.193599,19.417189 L80.719979,21.281761 L81.795699,20.401169 L74.854726,11.923563 L51.524943,31.021828 L42.783449,20.343520 L54.637919,10.639194 L58.343552,15.165868 L73.084260,3.098805 L78.436842,9.637334 L77.361274,10.517818 L83.982979,18.610618 L79.080289,12.622062 L82.072369,10.172523 L79.069409,6.463449 L86.707089,0.211085 L91.462429,6.020047 L82.570309,13.300345 L85.739969,17.172306 L95.923389,8.835944 L102.469199,16.832073 L93.038799,24.552053 L94.271619,26.058006 L92.766589,27.290051 L104.467309,41.583269 L110.052249,37.011314 L113.037589,40.658114 L107.452649,45.230074 L110.330289,48.745294 L103.731609,54.147104 L100.836009,50.609921 L99.231139,51.940381 L92.950329,44.267983 L96.677489,41.150556 L87.121399,29.396119 L69.910971,43.484959 Z",
    },
    floors: {
      1: { visual: "visible", clickable: false },
      2: { visual: "hidden", clickable: false },
      3: { visual: "hidden", clickable: false },
    },
  },
  {
    id: "zaub",
    name: "zaub",
    shortName: "zaub",
    description: "Sonderbereich zaub.",
    rooms: [],
    ariaLabel: "zaub",
    geometry: {
      kind: "path",
      d: "m 110.052347,36.940535 2.98541,3.646745 14.7852,-12.123945 -3.27714,-4.003094 -9.40648,7.700637 -3.00377,-3.669169 -10.97641,8.985848 3.30832,4.035034 z",
    },
    floors: {
      1: { visual: "disabled", clickable: false },
      2: { visual: "hidden", clickable: false },
      3: { visual: "hidden", clickable: false },
    },
  },
  {
    id: "Bergs-komp",
    name: "Bergs-komp",
    shortName: "Bergs-komp",
    description: "Bereich Bergs-komp.",
    rooms: [],
    ariaLabel: "Bergs-komp",
    geometry: {
      kind: "path",
      d: "m 63.365215,35.418855 11.007968,-9.011682 -1.526421,-1.864553 6.346624,-5.195648 1.526411,1.864544 15.203188,-12.4461011 6.545945,7.9960161 -9.430284,7.720102 1.232871,1.505976 -1.505011,1.23207 7.13886,8.726453 1.505004,-1.23207 1.25378,1.531517 24.37893,-19.957809 2.25579,2.755498 2.56258,-2.09786 8.38633,10.24409 1.52037,-1.244656 13.88512,16.962019 -16.58077,13.573858 -6.51667,-7.960264 8.01148,-6.558616 -7.36896,-9.00134 4.48685,-3.673141 -4.36123,-5.327335 -25.8086,21.194672 11.31567,13.90337 0.65774,-0.47475 6.35508,7.762875 -15.81268,12.945181 -6.35513,-7.762938 8.58764,-7.030278 -11.40936,-13.936773 -1.622884,1.308446 -6.280909,-7.672236 3.799348,-3.110286 -9.62854,-11.761472 -15.933472,13.043924 -3.319332,-4.054582 -1.276729,1.04521 z",
    },
    floors: {
      1: { visual: "hidden", clickable: false },
      2: { visual: "visible", clickable: false },
      3: { visual: "hidden", clickable: false },
    },
  },
  {
    id: "nTal",
    name: "nTal",
    shortName: "nTal",
    description: "Bereich nTal.",
    rooms: [],
    ariaLabel: "nTal",
    geometry: {
      kind: "path",
      d: "M85.739979,17.172302 L82.570309,13.300347 L91.462429,6.020046 L86.707089,0.211085 L79.069409,6.46345 L82.072369,10.172525 L79.080289,12.622063 L83.982979,18.610619 L77.361274,10.517818 L78.436842,9.637334 L73.084260,3.098805 L58.343552,15.165868 L54.637919,10.639194 L42.783449,20.343520 L51.524943,31.021828 L74.854726,11.923563 L81.795699,20.40117 Z",
    },
    floors: {
      1: { visual: "hidden", clickable: false },
      2: { visual: "disabled", clickable: false },
      3: { visual: "disabled", clickable: false },
    },
  },
  {
    id: "haus25",
    name: "haus25",
    shortName: "haus25",
    description: "Bereich haus25.",
    rooms: [],
    ariaLabel: "haus25",
    geometry: {
      kind: "path",
      d: "m 137.6852,29.287258 -4.36122,-5.327325 -25.87108,21.199411 11.37814,13.898623 0.65774,-0.474751 6.35514,7.762943 -15.81274,12.945114 -6.35513,-7.76294 8.58764,-7.030276 -11.40936,-13.936775 -1.622843,1.308501 -6.28095,-7.67229 8.208613,-6.719944 -1.253783,-1.531518 1.505003,-1.232069 1.25378,1.531518 24.37892,-19.957818 2.25579,2.755499 2.56258,-2.097861 8.38633,10.244089 1.52038,-1.244655 13.88511,16.962021 -16.58076,13.573856 -6.51668,-7.960264 8.01149,-6.558608 -7.36896,-9.001338 z",
    },
    floors: {
      1: { visual: "hidden", clickable: false },
      2: { visual: "hidden", clickable: false },
      3: { visual: "visible", clickable: false },
    },
  },
]

// detailed floor plans replace the overall outline of their building on that floor
for (const { building, floor } of plannedFloors) {
  const b = baseBuildings.find((x) => x.id === building)
  if (b) b.floors[floor] = { visual: "none", clickable: true }
}

export const buildings: BuildingData[] = [...baseBuildings, ...planBuildings, ...outdoorBuildings]

// overall outlines of all buildings (map units, one path each – they use relative commands);
// the outdoor layer is cut out under them
export const buildingFootprints: string[] = baseBuildings.flatMap((b) => (b.geometry.kind === "path" ? [b.geometry.d] : []))

// outlines of the buildings that exist on each floor: detailed plans plus overall outlines drawn as present
export const floorFootprints: Record<Floor, string[]> = { 1: [], 2: [], 3: [] }
for (const f of [1, 2, 3] as Floor[]) {
  floorFootprints[f] = [
    ...planFootprintsByFloor[f],
    ...baseBuildings.flatMap((b) => (b.geometry.kind === "path" && b.floors[f].visual === "visible" ? [b.geometry.d] : [])),
  ]
}

export const buildingsById = Object.fromEntries(buildings.map((b) => [b.id, b])) as Record<
  BuildingData["id"],
  BuildingData
>