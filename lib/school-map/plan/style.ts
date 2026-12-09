// Design system of the floor plans. All lengths in map units (≈ metres).
// The map zooms with a CSS transform, so these widths grow with the zoom like a printed plan.

export const PLAN_STYLE = {
  exteriorWall: 0.3,
  interiorWall: 0.12,
  // edge of plan parts outside the building (exterior stairs)
  exteriorEdge: 0.06,
  selectedWall: 0.2,
  // masks cut through walls slightly wider than the wall itself
  cutMargin: 0.06,
  detailLine: 0.04,
  glassLine: 0.035,
  glassGap: 0.06,
  window: { length: 1.35, pier: 0.45, margin: 0.35, corridorSpacing: 3 },
  stairStep: 0.3,
  // mobile partition walls and the hatching of voids (Luftraum)
  partitionDash: "0.35 0.25",
  hatchSpacing: 0.45,
  safetyIconSize: 0.8,
  label: { maxSize: 0.9, minSize: 0.35, charWidth: 0.58 },
} as const

// zoom thresholds (1 = whole campus visible)
export const PLAN_LOD = {
  details: 1.8,
  labels: 2.6,
} as const

// level of detail of the floor plans: 0 walls only, 1 with doors, windows and stairs, 2 also with room names
export type PlanLod = 0 | 1 | 2
export const planLod = (zoom: number): PlanLod => (zoom >= PLAN_LOD.labels ? 2 : zoom >= PLAN_LOD.details ? 1 : 0)

// Außenanlagen (Höfe, Grünflächen, Sportflächen, Parkplätze, Straßen) unter den Gebäuden.
// Flächen als Tailwind-Klassen (zurückhaltend auf dem dunklen Kartengrund), Kanten in Karteneinheiten,
// Beschriftung in Bildschirmpixeln – sie bleibt beim Zoomen und Drehen gleich groß und aufrecht.
export const OUTDOOR_STYLE = {
  fill: {
    strasse: "fill-foreground/[0.13]",
    parkplatz: "fill-foreground/[0.07]",
    hof: "fill-amber-200/[0.08]",
    gruen: "fill-lime-400/[0.09]",
    sport: "fill-red-400/[0.22]",
    sand: "fill-amber-300/[0.3]",
    fahrrad: "fill-emerald-500/[0.16]",
    treppe: "fill-foreground/[0.1]",
    // paths are drawn together as one surface with pathFill / pathEdge below; kept for completeness of the kinds
    weg: "fill-foreground/[0.09]",
    wirtschaft: "fill-orange-200/[0.07]",
    muell: "fill-zinc-400/[0.3]",
  },
  edge: "stroke-foreground/15",
  edgeWidth: 0.12,
  // paths: one joint surface (opacity of the whole group), so crossings and junctions show no inner edges and no
  // darker overlaps; paths end under other areas instead of shining through them
  pathFill: 0.09,
  pathEdge: 0.15,
  hover: "hover:fill-primary/15",
  // step lines of outdoor stairs
  steps: "stroke-foreground/40",
  stepsWidth: 0.07,
  // school fence (dashed) and the gates in it
  fence: "stroke-foreground/45",
  fenceWidth: 0.22,
  fenceDash: "1.1 0.55",
  gate: "stroke-emerald-600",
  gateWidth: 0.6,
  streetLabelPx: 11,
  areaLabelPx: 10,
  // square signs: "P" instead of a parking area's name, "F" for the fire-brigade area in Hof 3
  signPx: 14,
  signs: {
    parkplatz: { text: "P", className: "fill-blue-600" },
    feuerwehr: { text: "F", className: "fill-red-600" },
  },
} as const
