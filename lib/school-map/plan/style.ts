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
  // minSizeBeside: smallest size at which a name moves next to the stairs instead of lying across them
  label: { maxSize: 0.9, minSize: 0.35, minSizeBeside: 0.45, charWidth: 0.58 },
} as const

// thresholds in screen pixels per map unit (zoom × px per unit at zoom 1): the plans show what can be read on this
// screen, not what a fixed zoom allows. At zoom 1 (whole campus) a phone shows about 2.5 px per unit, the embedded map
// on a PC 4.5, a tablet in full screen 5–6.5, a full HD monitor or smartboard 12 – there the plans start with all details.
export const PLAN_LOD = {
  details: 4.4,
  labels: 4.9,
} as const
// a room name fades in while its text grows from 4.5 to 6 px on the screen: big rooms are named first, small ones later
export const LABEL_FADE_PX = [4.5, 6] as const
// CSS variable with the current px per map unit (set by the map without a React render, see applyView)
export const MAP_PPU_VAR = "--map-ppu"

// level of detail of the floor plans: 0 walls only, 1 with doors, windows and stairs, 2 also with room names
export type PlanLod = 0 | 1 | 2
export const planLod = (pxPerUnit: number): PlanLod =>
  pxPerUnit >= PLAN_LOD.labels ? 2 : pxPerUnit >= PLAN_LOD.details ? 1 : 0

// Außenanlagen (Höfe, Grünflächen, Sportflächen, Parkplätze, Straßen) unter den Gebäuden.
// Flächen als Tailwind-Klassen (zurückhaltend auf dem dunklen Kartengrund), Kanten in Karteneinheiten,
// Beschriftung in Bildschirmpixeln – sie bleibt beim Zoomen und Drehen gleich groß und aufrecht.
// Die Flächen sind deckend: die Farbe zu x % mit dem Kartengrund (--map-bg) gemischt sieht genauso aus wie die Farbe mit
// Deckkraft x über dem Grund, aber überlappende Flächen werden nicht dunkler – die spätere deckt die frühere einfach
// ab. Dafür braucht es keine SVG-Masken und keine Gruppen-Deckkraft (beides kostet beim Zoomen viel Zeichenarbeit).
export const OUTDOOR_STYLE = {
  fill: {
    strasse: "fill-[color-mix(in_srgb,var(--foreground)_13%,var(--map-bg))]",
    parkplatz: "fill-[color-mix(in_srgb,var(--foreground)_7%,var(--map-bg))]",
    hof: "fill-[color-mix(in_srgb,var(--color-amber-200)_8%,var(--map-bg))]",
    gruen: "fill-[color-mix(in_srgb,var(--color-lime-400)_9%,var(--map-bg))]",
    sport: "fill-[color-mix(in_srgb,var(--color-red-400)_22%,var(--map-bg))]",
    sand: "fill-[color-mix(in_srgb,var(--color-amber-300)_30%,var(--map-bg))]",
    fahrrad: "fill-[color-mix(in_srgb,var(--color-emerald-500)_16%,var(--map-bg))]",
    treppe: "fill-[color-mix(in_srgb,var(--foreground)_10%,var(--map-bg))]",
    // paths are drawn together as one surface with pathFill / pathEdge below; kept for completeness of the kinds
    weg: "fill-[color-mix(in_srgb,var(--foreground)_9%,var(--map-bg))]",
    wirtschaft: "fill-[color-mix(in_srgb,var(--color-orange-200)_7%,var(--map-bg))]",
    muell: "fill-[color-mix(in_srgb,var(--color-zinc-400)_30%,var(--map-bg))]",
  },
  edge: "stroke-foreground/15",
  edgeWidth: 0.12,
  // paths: one joint surface – first a twice as wide edge under all paths, then all path fills on top, so only the
  // outer half of the edge around the whole network remains; crossings show no inner edges; areas drawn later cover
  // the path ends
  pathFill: "fill-[color-mix(in_srgb,var(--foreground)_9%,var(--map-bg))]",
  pathEdge: "stroke-[color-mix(in_srgb,var(--foreground)_15%,var(--map-bg))]",
  // hover on areas (opaque like the areas) and on paths (a tint over the path surface)
  hover: "hover:fill-[color-mix(in_srgb,var(--primary)_15%,var(--map-bg))]",
  pathHover: "hover:fill-primary/15",
  // roofs of buildings that do not exist on the shown floor (opaque: they also cover the outdoor areas below)
  roof: "fill-[color-mix(in_srgb,var(--foreground)_7%,var(--map-bg))]",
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
  // square signs: "P" instead of a parking area's name, "F" for the fire-brigade area in Hof 3, "H" at the bus stop
  // (green on yellow like the German bus-stop sign)
  signPx: 14,
  signs: {
    parkplatz: { text: "P", className: "fill-blue-600", textClassName: "fill-white" },
    feuerwehr: { text: "F", className: "fill-red-600", textClassName: "fill-white" },
    bus: { text: "H", className: "fill-yellow-400", textClassName: "fill-green-700" },
  },
} as const
