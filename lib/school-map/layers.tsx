import { memo } from "react"
import type { BuildingId, Floor } from "./types"
import { buildings, buildingsById } from "./data"
import { planGeometryByFloor } from "./plan"
import type { PlanLod } from "./plan/style"
import {
  renderBuildingShape,
  renderFootprints,
  renderOutdoorAreas,
  renderOutdoorLabels,
  renderPlanGeometry,
} from "./render"

// The map's layers as memoized components. Zooming and panning only change the CSS transform of the map and two
// CSS variables (see school-map.tsx), so during a gesture none of these renders again; afterwards only the layers
// whose inputs changed (floor, selection, level of detail, rotation, label spacing) do.

type Select = (id: BuildingId) => void

// courtyards, sports grounds, paths and streets below the buildings; floor: ground on other levels is paler; basemap: the
// background map lies under the plan, so the streets are its job
export const OutdoorLayer = memo(function OutdoorLayer({ floor, onSelect, basemap }: { floor: Floor; onSelect: Select; basemap: boolean }) {
  return renderOutdoorAreas({ floor, onSelect, basemap })
})

// faint roofs of all buildings (they cover the outdoor areas), covered by the buildings of the shown floor
export const FootprintLayer = memo(function FootprintLayer({ floor }: { floor: Floor }) {
  return renderFootprints(floor)
})

// street and area names, parking and fire-brigade signs; unitsPerPx only decides which labels have room
export const OutdoorLabelLayer = memo(function OutdoorLabelLayer({
  rotation,
  unitsPerPx,
  basemap,
}: {
  rotation: number
  unitsPerPx: number
  basemap: boolean
}) {
  return renderOutdoorLabels({ rotation, unitsPerPx, basemap })
})

// clickable building and room shapes of the floor (the selected one is drawn on top, see OverlayLayer)
export const ShapeLayer = memo(function ShapeLayer({ floor, selected, onSelect }: { floor: Floor; selected: BuildingId | null; onSelect: Select }) {
  return (
    <>
      {(["disabled", "visible", "hidden"] as const).flatMap((mode) =>
        buildings
          .filter((b) => b.floors[floor].visual === mode && (mode !== "visible" || b.geometry.kind !== "icon"))
          .map((b) => renderBuildingShape({ building: b, mode, floor, selected, onSelect }))
      )}
    </>
  )
})

// walls, doors, windows, stairs and room names; the rotation only matters once the names are shown
export const PlanLayer = memo(function PlanLayer({ floor, lod, rotation }: { floor: Floor; lod: PlanLod; rotation: number }) {
  return <>{planGeometryByFloor[floor].map((g) => renderPlanGeometry(g, lod, rotation))}</>
})

// safety signs (only with details) and the selected shape, above the plans
export const OverlayLayer = memo(function OverlayLayer({
  floor,
  selected,
  showIcons,
  rotation,
  onSelect,
}: {
  floor: Floor
  selected: BuildingId | null
  showIcons: boolean
  rotation: number
  onSelect: Select
}) {
  return (
    <>
      {showIcons &&
        buildings
          .filter((b) => b.floors[floor].visual === "visible" && b.geometry.kind === "icon")
          .map((b) => renderBuildingShape({ building: b, mode: "visible", floor, selected, rotation, onSelect }))}
      {selected
        ? renderBuildingShape({ building: buildingsById[selected], mode: "selected", floor, selected, rotation, onSelect })
        : null}
    </>
  )
})
