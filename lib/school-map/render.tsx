import type { BuildingData, Floor, OutdoorGround, RenderMode, BuildingId } from "./types"
import { cn } from "@/lib/utils"
import { STROKE_WIDTH } from "./constants"
import { floorFootprints, roofFootprints } from "./data"
import { FENCE, fenceShape, lowerGroundPath, onLevel, outdoorShapes, wallPaths, type OutdoorSign } from "./outdoor"
import { GraduationCap } from "lucide-react"
import type { PlanGeometry } from "./plan/engine"
import { LABEL_FADE_PX, OUTDOOR_STYLE, PLAN_STYLE, type PlanLod } from "./plan/style"
import { SAFETY_ICONS } from "./safety-icons"

// colour behind the map (set as --map-bg on the map's svg: card inline, page background in fullscreen)
export const MAP_BACKGROUND = "var(--map-bg, var(--card))"

// The current zoom as a CSS variable, set on the group of building shapes only (not on the whole map, so a zoom
// step restyles just that group): outline widths follow the zoom without React touching every element.
export const MAP_ZOOM_VAR = "--map-zoom"
const perZoom = (px: number) => `calc(${px}px / var(${MAP_ZOOM_VAR}, 1))`

// Map units per screen pixel at the current zoom, set on the group of outdoor labels: they keep their size on
// screen while zooming. Without the variable they stay hidden (size 0).
export const MAP_UNIT_VAR = "--map-u"
// scales something drawn in screen pixels (signs, outdoor names) to map units. A transform and not a font size: a font
// size that changes with every zoom step makes the browser set the text anew each time (17.12.2026, perf-handy.ts)
const PX_SCALE = `scale(var(${MAP_UNIT_VAR}, 0))`

type Args = {
  building: BuildingData
  mode: RenderMode
  floor: Floor
  selected: BuildingId | null
  // map rotation (degrees, clockwise) – signs stay upright
  rotation?: number
  onSelect: (id: BuildingId) => void
}

// Keeps text readable on a rotated map: a label that would end up upside down is turned by 180°.
export const uprightAngle = (angle: number, rotation: number) => {
  const screen = ((((angle + rotation) % 360) + 540) % 360) - 180
  return screen > 90 || screen <= -90 ? angle + 180 : angle
}

// only the colours fade (hover, selection); a transition on every property would also animate the outline width
// on each zoom step
const SHAPE_BASE = "transition-colors duration-200 outline-none"

export const getVisualClass = (mode: RenderMode, clickable: boolean) => {
  switch (mode) {
    case "disabled":
      return cn(SHAPE_BASE, "fill-transparent stroke-muted-foreground/50")
    case "visible":
      return cn(SHAPE_BASE, "fill-transparent stroke-foreground", clickable ? "hover:fill-primary/10 hover:stroke-primary" : null)
    case "hidden":
      return cn(SHAPE_BASE, "fill-transparent stroke-transparent", clickable ? "hover:fill-primary/10 hover:stroke-primary" : null)
    case "selected":
      return cn(SHAPE_BASE, "fill-primary/30 stroke-primary")
  }
}

// Walls, doors, windows, stairs and labels of a detailed floor plan; details appear with the size on the screen (see planLod).
export function renderPlanGeometry(geo: PlanGeometry, lod: PlanLod, rotation = 0) {
  const showDetails = lod >= 1
  return (
    <g key={geo.planId} className="pointer-events-none" aria-hidden="true">
      {/* square caps close the corner where an exterior wall meets a shared (thin) one */}
      <path d={geo.exterior} className="fill-none stroke-foreground" strokeLinecap="square" style={{ strokeWidth: PLAN_STYLE.exteriorWall }} />
      {geo.walls && <path d={geo.walls} className="fill-none stroke-foreground" style={{ strokeWidth: PLAN_STYLE.interiorWall }} />}
      {geo.hatch && (
        <path d={geo.hatch} className="fill-none stroke-muted-foreground/40" style={{ strokeWidth: PLAN_STYLE.detailLine }} />
      )}
      {showDetails && (
        <>
          <path d={geo.cuts} style={{ fill: MAP_BACKGROUND }} />
          {geo.partitions && (
            <path
              d={geo.partitions}
              className="fill-none stroke-foreground"
              style={{ strokeWidth: PLAN_STYLE.interiorWall * 0.6, strokeDasharray: PLAN_STYLE.partitionDash }}
            />
          )}
          <path
            d={geo.details}
            className="fill-none stroke-foreground"
            style={{ strokeWidth: PLAN_STYLE.detailLine }}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {lod >= 2 &&
        geo.labels.map((l, i) => (
          <text
            key={i}
            x={l.x}
            y={l.y}
            transform={`rotate(${uprightAngle(l.angle, rotation)} ${l.x} ${l.y})`}
            textAnchor="middle"
            className="fill-muted-foreground font-medium"
            // fades in with its size on the screen (fadePlanLabels)
            data-label-size={l.size}
            style={{ fontSize: l.size }}
          >
            {l.lines.map((line, j) => (
              <tspan
                key={j}
                x={l.x}
                dy={j === 0 ? `${0.35 - (l.lines.length - 1) * 0.6}em` : "1.2em"}
                style={j > 0 ? { fontSize: l.size * 0.8 } : undefined}
              >
                {line}
              </tspan>
            ))}
          </text>
        ))}
    </g>
  )
}

// Room names fade in with their size on the screen. The opacity is set per name and only where it changes: as a CSS
// variable on the whole plan it made the browser recompute every element of the plan on each zoom step (17.12.2026).
export function fadePlanLabels(root: Element | null, pxPerUnit: number) {
  if (!root) return
  const [from, to] = LABEL_FADE_PX
  for (const label of root.querySelectorAll<SVGTextElement>("text[data-label-size]")) {
    const shown = Math.min(1, Math.max(0, (pxPerUnit * Number(label.dataset.labelSize) - from) / (to - from)))
    const opacity = String(Math.round(shown * 50) / 50)
    if (label.style.opacity !== opacity) label.style.opacity = opacity
  }
}

const shouldRenderShapeInMode = (building: BuildingData, floor: Floor, selected: BuildingId | null, mode: RenderMode) => {
  const state = building.floors[floor]
  if (mode === "selected") return selected === building.id
  if (selected === building.id) return false
  return state.visual === mode
}

export function renderBuildingShape({ building, mode, floor, selected, rotation = 0, onSelect }: Args) {
  if (!shouldRenderShapeInMode(building, floor, selected, mode)) return null

  const state = building.floors[floor]
  const clickable = state.clickable
  if (mode === "hidden" && !clickable) return null

  const isSelected = mode === "selected"
  const isPlanRoom = building.style !== undefined
  const strokeWidth = isPlanRoom
    ? isSelected
      ? PLAN_STYLE.selectedWall
      : building.style === "exterior"
        ? PLAN_STYLE.exteriorEdge
        : PLAN_STYLE.interiorWall
    : isSelected
      ? perZoom(STROKE_WIDTH * 1.35)
      : perZoom(STROKE_WIDTH)
  const interactive = clickable && mode !== "disabled"
  const pointerClass = interactive ? "cursor-pointer pointer-events-auto" : "pointer-events-none"

  const interactionProps = {
    id: building.id,
    "aria-label": building.ariaLabel,
    role: interactive ? "button" : undefined,
    tabIndex: interactive ? 0 : -1,
    "aria-disabled": !interactive,
    onClick: interactive ? () => onSelect(building.id) : undefined,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (!interactive) return
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault()
        onSelect(building.id)
      }
    },
  }

  if (building.geometry.kind === "icon") {
    const { icon, cx, cy } = building.geometry
    const art = SAFETY_ICONS[icon]
    const s = PLAN_STYLE.safetyIconSize
    return (
      <g
        key={`${building.id}-${mode}`}
        {...interactionProps}
        className={cn("group outline-none", mode === "disabled" && "opacity-50", pointerClass)}
        transform={`translate(${cx - s / 2} ${cy - s / 2}) rotate(${-rotation} ${s / 2} ${s / 2})`}
      >
        <rect
          width={s}
          height={s}
          rx={s * 0.08}
          className={cn("fill-white", isSelected ? "stroke-primary" : "stroke-none")}
          style={{ strokeWidth }}
          vectorEffect="non-scaling-stroke"
        />
        <g transform={`scale(${s / art.size}) translate(0 ${art.size}) scale(0.1 -0.1)`}>
          {art.paths.map((d, i) => (
            <path key={i} d={d} className={cn("fill-red-600 transition-colors duration-200", interactive && "group-hover:fill-red-400")} />
          ))}
        </g>
      </g>
    )
  }

  const commonProps = {
    ...interactionProps,
    className: cn(
      getVisualClass(mode, clickable),
      building.style === "traffic" && mode === "visible" && "fill-foreground/[0.05]",
      building.style === "exterior" && mode === "visible" && "fill-foreground/[0.1] stroke-foreground/60",
      pointerClass
    ),
    // plan rooms draw walls in map units so they grow with the zoom like a printed plan
    vectorEffect: isPlanRoom ? undefined : ("non-scaling-stroke" as const),
    style: { strokeWidth },
  }

  if (building.geometry.kind === "path") return <path key={`${building.id}-${mode}`} {...commonProps} d={building.geometry.d} />
  return (
    <rect
      key={`${building.id}-${mode}`}
      {...commonProps}
      width={building.geometry.width}
      height={building.geometry.height}
      x={building.geometry.x}
      y={building.geometry.y}
      transform={building.geometry.transform}
    />
  )
}

// ---------- Außenanlagen ----------

// All buildings in an opaque roof colour – they cover the outdoor areas below them, so courtyards may reach under the
// outlines – then the buildings of the shown floor in the map's background colour, so no level shows the holes of
// another level. One edge runs around all of them together: a twice as wide stroke first, whose inner half disappears
// under the fills, so parts of buildings that a level lacks have no inner lines and no open sides.
export function renderFootprints(floor: Floor) {
  const roofs = roofFootprints[floor]
  return (
    <g className="pointer-events-none" aria-hidden="true">
      <g className={cn("fill-none", OUTDOOR_STYLE.roofEdge)} style={{ strokeWidth: 2 * OUTDOOR_STYLE.roofEdgeWidth }}>
        {roofs.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      <g className={OUTDOOR_STYLE.roof} style={{ strokeWidth: OUTDOOR_STYLE.roofSeam }}>
        {roofs.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      <g style={{ fill: MAP_BACKGROUND }}>
        {floorFootprints[floor].map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    </g>
  )
}

type OutdoorArgs = {
  floor: Floor
  onSelect: (id: BuildingId) => void
  // the background map lies under the plan and shows the streets
  basemap: boolean
}

// areas fade over to the colours of another level like the hover colours do
const FADE = "transition-colors duration-200"

const outdoorStreets = outdoorShapes.filter((shape) => shape.kind === "strasse")
const outdoorPaths = outdoorShapes.filter((shape) => shape.kind === "weg")
// areas lie on top of the paths and cover their ends
const outdoorAreasOverPaths = outdoorShapes.filter((shape) => shape.kind !== "weg" && shape.kind !== "strasse")

const outdoorShapeProps = (shape: (typeof outdoorShapes)[number], onSelect: (id: BuildingId) => void) => ({
  d: shape.d,
  role: "button",
  tabIndex: 0,
  "aria-label": shape.name,
  onClick: () => onSelect(shape.id),
  onKeyDown: (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      onSelect(shape.id)
    }
  },
})

// Clickable outdoor areas below the buildings, plus the stairs' steps, retaining walls, the school fence and its gates.
// All fills are opaque (see OUTDOOR_STYLE), so the order alone decides what lies on top: streets, the paths' joint edge,
// the paths on the ground of the school, the areas, steps, walls, fence and gates. The roofs (renderFootprints) cover all
// of it under the buildings. Ground on another level than the shown one is paler.
export function renderOutdoorAreas({ floor, onSelect, basemap }: OutdoorArgs) {
  const styleOf = (ground: OutdoorGround) => (onLevel(ground, floor) ? OUTDOOR_STYLE.here : OUTDOOR_STYLE.away)
  return (
    <g>
      {/* over the background map only something to click: the streets are the map's own, so they run on without a break
          past the plan (two drawings of the same street never quite matched) */}
      {outdoorStreets.map((shape) => (
        <path
          key={shape.id}
          {...outdoorShapeProps(shape, onSelect)}
          className={cn(
            "cursor-pointer outline-none transition-colors duration-200",
            basemap
              ? ["fill-transparent", OUTDOOR_STYLE.pathHover]
              : [styleOf(shape.ground).fill.strasse, styleOf(shape.ground).edge, OUTDOOR_STYLE.hover]
          )}
          style={{ strokeWidth: OUTDOOR_STYLE.edgeWidth }}
        />
      ))}
      {/* all paths as one surface: a twice as wide edge first, its inner half disappears under the path fills */}
      <g className="pointer-events-none fill-none" style={{ strokeWidth: 2 * OUTDOOR_STYLE.edgeWidth }} aria-hidden="true">
        {outdoorPaths.map((shape) => (
          <path key={shape.id} d={shape.sides ?? shape.d} className={cn(FADE, styleOf(shape.ground).pathEdge)} />
        ))}
      </g>
      <g className="pointer-events-none" aria-hidden="true">
        {/* the ground inside the fence, the upper one and on it the part on Ebene 0: paved wherever no other area lies
            (aerial photo), and it keeps the background map from showing through between the areas */}
        <path d={fenceShape.d} className={cn(FADE, styleOf(2).fill.weg)} />
        <path d={lowerGroundPath} className={cn(FADE, styleOf(1).fill.weg)} />
        {outdoorPaths.map((shape) => (
          <path key={shape.id} d={shape.d} className={cn(FADE, styleOf(shape.ground).fill.weg)} />
        ))}
      </g>
      {outdoorPaths.map((shape) => (
        <path
          key={shape.id}
          {...outdoorShapeProps(shape, onSelect)}
          className={cn("cursor-pointer fill-transparent outline-none transition-colors duration-200", OUTDOOR_STYLE.pathHover)}
        />
      ))}
      {outdoorAreasOverPaths.map((shape) => (
        <path
          key={shape.id}
          {...outdoorShapeProps(shape, onSelect)}
          className={cn(
            "cursor-pointer outline-none transition-colors duration-200",
            styleOf(shape.ground).fill[shape.kind],
            styleOf(shape.ground).edge,
            OUTDOOR_STYLE.hover
          )}
          style={{ strokeWidth: OUTDOOR_STYLE.edgeWidth }}
        />
      ))}
      {outdoorShapes.map((shape) =>
        shape.steps ? (
          <path
            key={`${shape.id}-stufen`}
            d={shape.steps}
            className={cn("pointer-events-none fill-none", FADE, styleOf(shape.ground).steps)}
            style={{ strokeWidth: OUTDOOR_STYLE.stepsWidth }}
            aria-hidden="true"
          />
        ) : null
      )}
      {outdoorShapes.map((shape) =>
        shape.lines ? (
          <path
            key={`${shape.id}-linien`}
            d={shape.lines}
            className={cn("pointer-events-none fill-none", FADE, styleOf(shape.ground).lines)}
            style={{ strokeWidth: OUTDOOR_STYLE.edgeWidth }}
            aria-hidden="true"
          />
        ) : null
      )}
      {/* retaining walls: the edge between the two heights, on every level */}
      <g className={cn("pointer-events-none fill-none", OUTDOOR_STYLE.wall)} style={{ strokeWidth: OUTDOOR_STYLE.wallWidth }} aria-hidden="true">
        {wallPaths.map((wall) => (
          <path key={wall.id} d={wall.d} strokeLinejoin="miter" />
        ))}
      </g>
      <path
        d={fenceShape.d}
        className={cn("pointer-events-none fill-none", OUTDOOR_STYLE.fence)}
        style={{ strokeWidth: OUTDOOR_STYLE.fenceWidth, strokeDasharray: OUTDOOR_STYLE.fenceDash }}
        aria-hidden="true"
      />
      {fenceShape.gates.map((gate) => (
        <path
          key={gate.name}
          d={gate.d}
          className={cn("pointer-events-none fill-none", OUTDOOR_STYLE.gate)}
          style={{ strokeWidth: OUTDOOR_STYLE.gateWidth, strokeLinecap: "round" }}
          aria-hidden="true"
        />
      ))}
    </g>
  )
}

type OutdoorLabelArgs = {
  rotation: number
  // map units per screen pixel at the current zoom
  unitsPerPx: number
  // the background map lies under the plan and names the streets, too
  basemap: boolean
}

// a street name is repeated along the street only with this many text lengths from one name to the next
const STREET_LABEL_GAP = 3

// greedy choice of street labels in one pass: a label is kept when it is far enough from every kept label before it
const keptStreetLabels = (labels: [number, number][], room: number): boolean[] => {
  const kept: [number, number][] = []
  return labels.map(([x, y]) => {
    const free = kept.every(([px, py]) => Math.hypot(px - x, py - y) >= room)
    if (free) kept.push([x, y])
    return free
  })
}

// square sign ("P", "F", "H") at a map point, upright and constant in size on screen: drawn in screen pixels and scaled
// by the map units per pixel
function renderSign(key: string, kind: OutdoorSign, [x, y]: [number, number], rotation: number) {
  const sign = OUTDOOR_STYLE.signs[kind]
  const size = OUTDOOR_STYLE.signPx
  return (
    <g key={key} transform={`translate(${x} ${y}) rotate(${-rotation})`}>
      <g style={{ transform: PX_SCALE }}>
        <rect x={-size / 2} y={-size / 2} width={size} height={size} rx={size * 0.2} className={sign.className} />
        <text y={size * 0.04} textAnchor="middle" dominantBaseline="central" className={`font-bold ${sign.textClassName}`} style={{ fontSize: size * 0.78 }}>
          {sign.text}
        </text>
      </g>
    </g>
  )
}

// Names of streets and areas plus parking and fire-brigade signs – constant size on screen, always upright.
// Their size comes from the CSS variable (follows every zoom step); unitsPerPx only decides which labels fit.
export function renderOutdoorLabels({ rotation, unitsPerPx: u, basemap }: OutdoorLabelArgs) {
  if (!(u > 0) || !Number.isFinite(u)) return null
  return (
    <g className="pointer-events-none select-none" aria-hidden="true">
      {outdoorShapes.flatMap((shape) => {
        const streetSize = OUTDOOR_STYLE.streetLabelPx * u
        const labels = basemap && shape.overMap ? (1 / u >= shape.overMap.from ? shape.overMap.labels : []) : shape.labels
        const kept = shape.kind === "strasse" ? keptStreetLabels(labels, shape.label.length * streetSize * 0.6 * STREET_LABEL_GAP) : []
        return labels.map(([x, y], i) => {
          const key = `${shape.id}-${i}`
          if (shape.kind === "parkplatz") return renderSign(key, "parkplatz", [x, y], rotation)
          if (shape.kind === "strasse") {
            if (!kept[i]) return null
            return (
              <g key={key} transform={`translate(${x} ${y}) rotate(${uprightAngle(shape.angle ?? 0, rotation)})`}>
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="fill-muted-foreground font-medium"
                  style={{ fontSize: OUTDOOR_STYLE.streetLabelPx, transform: PX_SCALE }}
                >
                  {shape.label}
                </text>
              </g>
            )
          }
          // area names only where they fit into the area
          const size = OUTDOOR_STYLE.areaLabelPx * u
          if (!shape.label || shape.label.length * size * 0.6 > shape.span * 0.95) return null
          const angle = shape.angle === undefined ? -rotation : uprightAngle(shape.angle, rotation)
          return (
            <g key={key} transform={`translate(${x} ${y}) rotate(${angle})`}>
              <text
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-muted-foreground/80 italic"
                style={{ fontSize: OUTDOOR_STYLE.areaLabelPx, transform: PX_SCALE }}
              >
                {shape.label}
              </text>
            </g>
          )
        })
      })}
      {outdoorShapes.map((shape) => (shape.sign ? renderSign(`${shape.id}-schild`, shape.sign.kind, shape.sign.at, rotation) : null))}
    </g>
  )
}

// area centroid of the school grounds (inside the fence)
const SCHOOL_PIN_AT = (() => {
  let area = 0
  let cx = 0
  let cy = 0
  FENCE.forEach(([x1, y1], i) => {
    const [x2, y2] = FENCE[(i + 1) % FENCE.length]
    const cr = x1 * y2 - x2 * y1
    area += cr / 2
    cx += (x1 + x2) * cr
    cy += (y1 + y2) * cr
  })
  return [cx / (6 * area), cy / (6 * area)] as const
})()

// Pin for the school when the plan is too small to read (far out on the background map): constant size on screen,
// upright; a click flies back to the plan.
export function SchoolPin({ rotation, onActivate }: { rotation: number; onActivate: () => void }) {
  const [x, y] = SCHOOL_PIN_AT
  return (
    <g transform={`translate(${x} ${y}) rotate(${-rotation})`}>
      <g
        role="button"
        tabIndex={0}
        aria-label="Zum Schulplan zoomen"
        className="cursor-pointer outline-none [&:focus-visible_path]:stroke-ring"
        style={{ transform: `scale(var(${MAP_UNIT_VAR}, 0))` }}
        onClick={onActivate}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") return
          e.preventDefault()
          onActivate()
        }}
      >
        <path
          d="M0 0C-3 -6 -12 -11 -12 -21A12 12 0 1 1 12 -21C12 -11 3 -6 0 0Z"
          className="fill-primary"
          style={{ stroke: MAP_BACKGROUND, strokeWidth: 2 }}
        />
        <GraduationCap x={-8} y={-29} width={16} height={16} className="text-primary-foreground" aria-hidden="true" />
        <text
          x={16}
          y={-21}
          dominantBaseline="central"
          className="fill-foreground font-semibold"
          style={{ fontSize: 13, stroke: MAP_BACKGROUND, strokeWidth: 3, paintOrder: "stroke", strokeLinejoin: "round" }}
        >
          Gymnasium Wandlitz
        </text>
      </g>
    </g>
  )
}

// Pin for a place found in the search (shop, stop, address …): constant size on screen, upright, with its name.
/** "Sie sind hier" of the info screen (kiosk.ts); faint on other levels. */
export function HerePin({ at: [x, y], rotation, faint }: { at: readonly [number, number]; rotation: number; faint: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${-rotation})`} className="pointer-events-none" aria-hidden="true" opacity={faint ? 0.45 : 1}>
      <g style={{ transform: `scale(var(${MAP_UNIT_VAR}, 0))` }}>
        <circle r={20} className="fill-primary/25" />
        <circle r={9} className="fill-primary" style={{ stroke: "white", strokeWidth: 3 }} />
        <text
          x={16}
          y={0}
          dominantBaseline="central"
          className="fill-foreground font-bold"
          style={{ fontSize: 15, stroke: MAP_BACKGROUND, strokeWidth: 3.5, paintOrder: "stroke", strokeLinejoin: "round" }}
        >
          Sie sind hier
        </text>
      </g>
    </g>
  )
}

export function PlacePin({ at: [x, y], name, rotation }: { at: readonly [number, number]; name: string; rotation: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${-rotation})`} className="pointer-events-none" aria-hidden="true">
      <g style={{ transform: `scale(var(${MAP_UNIT_VAR}, 0))` }}>
        <path d="M0 0C-3 -6 -12 -11 -12 -21A12 12 0 1 1 12 -21C12 -11 3 -6 0 0Z" className="fill-red-600" style={{ stroke: MAP_BACKGROUND, strokeWidth: 2 }} />
        <circle cy={-21} r={4.5} className="fill-white" />
        <text
          x={16}
          y={-21}
          dominantBaseline="central"
          className="fill-foreground font-semibold"
          style={{ fontSize: 13, stroke: MAP_BACKGROUND, strokeWidth: 3, paintOrder: "stroke", strokeLinejoin: "round" }}
        >
          {name}
        </text>
      </g>
    </g>
  )
}
