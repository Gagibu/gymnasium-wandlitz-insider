import { outdoorBuildings } from "./outdoor"
import { planBuildings, planFootprints, planFootprintsByFloor, planOutline, planRoofs, plannedFloors } from "./plan"
import { floorLabels } from "./constants"
import type { BuildingData, Floor } from "./types"

const baseBuildings: BuildingData[] = [
  {
    id: "building1",
    name: "Sporthalle (Neubau)",
    shortName: "Sporthalle",
    description:
      "Die neue Sporthalle (Fluchtplan von 2022) mit großer Halle, die in der Mitte in gH1 und gH2 geteilt ist, ausziehbaren Tribünen, vier Umkleiden mit Duschen, Toiletten, Sanitätsraum und zwei Geräteräumen. Hier wird vor allem das Fach Sport unterrichtet.",
    rooms: ["Große Halle (gH1 / gH2)", "Umkleiden", "Toiletten"],
    ariaLabel: "Sporthalle (Neubau)",
    geometry: {
      kind: "path",
      d: planOutline("sh"),
    },
    floors: {
      1: { visual: "visible", clickable: true },
      2: { visual: "hidden", clickable: false },
      3: { visual: "hidden", clickable: false },
    },
  },
  {
    id: "building2",
    name: "Feldschule",
    levelInName: true,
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
      d: planOutline("fs-eg"),
    },
    floors: {
      1: { visual: "hidden", clickable: false },
      2: { visual: "none", clickable: true },
      3: { visual: "hidden", clickable: false },
    },
  },
  {
    id: "haus2",
    name: "Haus 2",
    levelInName: true,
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
    name: "Haus 3",
    levelInName: true,
    shortName: "Haus 3",
    description: "Neben- und Fachbereich im Campusplan. Haus 1, 2, 3 und 5 bilden zusammen die Bergschule.",
    rooms: [],
    ariaLabel: "Haus 3",
    geometry: {
      kind: "path",
      d: planOutline("h3"),
    },
    floors: {
      1: { visual: "none", clickable: true },
      2: { visual: "hidden", clickable: false },
      3: { visual: "hidden", clickable: false },
    },
  },
  {
    id: "haus5",
    name: "Haus 5",
    levelInName: true,
    shortName: "Haus 5",
    description: "Weitere Unterrichts- und Funktionsräume. Haus 1, 2, 3 und 5 bilden zusammen die Bergschule.",
    rooms: [],
    ariaLabel: "Haus 5",
    geometry: {
      kind: "path",
      d: planOutline("h5-eg"),
    },
    floors: {
      1: { visual: "hidden", clickable: false },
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
    name: "Foyer",
    levelInName: true,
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
      3: { visual: "hidden", clickable: false },
    },
  },
  {
    id: "essenraum",
    name: "Essenraum",
    levelInName: true,
    shortName: "Essenraum",
    description: "Speisebereich und Aufenthaltszone.",
    rooms: [],
    ariaLabel: "Essenraum",
    geometry: {
      kind: "path",
      d: planOutline("essen"),
    },
    floors: {
      1: { visual: "visible", clickable: true },
      2: { visual: "hidden", clickable: false },
      3: { visual: "hidden", clickable: false },
    },
  },
  {
    id: "haus1",
    name: "Haus 1",
    levelInName: true,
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
    name: "Archiv",
    levelInName: true,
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
    name: "Bibliothek",
    levelInName: true,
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
      1: { visual: "hidden", clickable: false },
      2: { visual: "hidden", clickable: false },
      3: { visual: "hidden", clickable: false },
    },
  },
  // outline of Haus 3 and the Mensa; on the floors above them it is part of the joint roof edge (renderFootprints)
  {
    id: "nTal",
    name: "nTal",
    shortName: "nTal",
    description: "Bereich nTal.",
    rooms: [],
    ariaLabel: "nTal",
    geometry: {
      kind: "path",
      d: planOutline("h3", "essen"),
    },
    floors: {
      1: { visual: "hidden", clickable: false },
      2: { visual: "hidden", clickable: false },
      3: { visual: "hidden", clickable: false },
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
      3: { visual: "hidden", clickable: false },
    },
  },
]

// detailed floor plans replace the overall outline of their building on that floor (it stays searchable and
// selectable as a whole if it was before)
for (const { building, floor } of plannedFloors) {
  const b = baseBuildings.find((x) => x.id === building)
  if (!b) throw new Error(`Plan ersetzt unbekannten Umriss ${building}`)
  b.floors[floor] = { ...b.floors[floor], visual: "none" }
}

export const buildings: BuildingData[] = [...baseBuildings, ...planBuildings, ...outdoorBuildings]

// overall outlines of all buildings (map units, one path each – relative or absolute commands)
export const buildingFootprints: string[] = baseBuildings.flatMap((b) => (b.geometry.kind === "path" ? [b.geometry.d] : []))

// Outlines that cover the outdoor areas on each floor. On Ebene 0 these are all buildings; on the levels above, cellars
// reaching under a courtyard are left out – the cellar at the west end of Haus 1 lies under the paving of Hof 1.
export const roofFootprints: Record<Floor, string[]> = { 1: planFootprints, 2: planRoofs, 3: planRoofs }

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

/** Name of a building as shown on one level: overall outlines get the level ("Haus 2 – Ebene 1"), all others keep
 *  their name. */
export const buildingName = (building: BuildingData, floor: Floor) =>
  building.levelInName ? `${building.name} – ${floorLabels[floor]}` : building.name
