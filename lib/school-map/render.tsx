import type { BuildingData, Floor, RenderMode, BuildingId } from "./types"
import { cn } from "@/lib/utils"
import { STROKE_WIDTH } from "./constants"
import type { PlanGeometry } from "./plan/engine"
import { PLAN_LOD, PLAN_STYLE } from "./plan/style"
import { SAFETY_ICONS } from "./safety-icons"

type Args = {
  building: BuildingData
  mode: RenderMode
  floor: Floor
  selected: BuildingId | null
  zoom: number
  onSelect: (id: BuildingId) => void
}

export const getVisualClass = (mode: RenderMode, clickable: boolean) => {
  switch (mode) {
    case "disabled":
      return cn("transition-all duration-200 outline-none", "fill-transparent stroke-muted-foreground/50")
    case "visible":
      return cn("transition-all duration-200 outline-none", "fill-transparent stroke-foreground", clickable ? "hover:fill-primary/10 hover:stroke-primary" : null)
    case "hidden":
      return cn("transition-all duration-200 outline-none", "fill-transparent stroke-transparent", clickable ? "hover:fill-primary/10 hover:stroke-primary" : null)
    case "selected":
      return cn("transition-all duration-200 outline-none", "fill-primary/30 stroke-primary")
  }
}

// Walls, doors, windows, stairs and labels of a detailed floor plan; details appear with the zoom.
export function renderPlanGeometry(geo: PlanGeometry, zoom: number) {
  const showDetails = zoom >= PLAN_LOD.details
  return (
    <g key={geo.planId} className="pointer-events-none" aria-hidden="true">
      <path d={geo.exterior} className="fill-none stroke-foreground" style={{ strokeWidth: PLAN_STYLE.exteriorWall }} />
      {geo.walls && <path d={geo.walls} className="fill-none stroke-foreground" style={{ strokeWidth: PLAN_STYLE.interiorWall }} />}
      {showDetails && (
        <>
          <path d={geo.cuts} className="fill-card" />
          <path
            d={geo.details}
            className="fill-none stroke-foreground"
            style={{ strokeWidth: PLAN_STYLE.detailLine }}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {zoom >= PLAN_LOD.labels &&
        geo.labels.map((l, i) => (
          <text
            key={i}
            x={l.x}
            y={l.y}
            transform={`rotate(${l.angle} ${l.x} ${l.y})`}
            textAnchor="middle"
            className="fill-muted-foreground font-medium"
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

const shouldRenderShapeInMode = (building: BuildingData, floor: Floor, selected: BuildingId | null, mode: RenderMode) => {
  const state = building.floors[floor]
  if (mode === "selected") return selected === building.id
  if (selected === building.id) return false
  return state.visual === mode
}

export function renderBuildingShape({ building, mode, floor, selected, zoom, onSelect }: Args) {
  if (!shouldRenderShapeInMode(building, floor, selected, mode)) return null

  const state = building.floors[floor]
  const clickable = state.clickable
  if (mode === "hidden" && !clickable) return null

  const isSelected = mode === "selected"
  const isPlanRoom = building.style !== undefined
  const strokeWidth = isPlanRoom
    ? isSelected
      ? PLAN_STYLE.selectedWall
      : PLAN_STYLE.interiorWall
    : isSelected
      ? (STROKE_WIDTH * 1.35) / zoom
      : STROKE_WIDTH / zoom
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
        transform={`translate(${cx - s / 2} ${cy - s / 2})`}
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