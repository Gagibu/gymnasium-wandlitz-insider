"use client"

import { ChevronRight, CircleDot, MapPin } from "lucide-react"
import { cn } from "@/lib/utils"
import { floorLabels } from "@/lib/school-map/constants"
import { buildingName, buildingsById } from "@/lib/school-map/data"
import { planRoomsOf } from "@/lib/school-map/plan"
import type { BuildingData, BuildingId, Floor, FloorDetails, OutdoorGround } from "@/lib/school-map/types"

// Details of the selected building, room or outdoor area – shared by the card below the map and the bottom sheet
// of the fullscreen map. Rooms show floor, building and room number before their description; buildings list their
// rooms on the shown floor, and a tap on one selects it.

/** Heading: a room by its own name (the building is in the line below), everything else by its full name on the
 *  shown level ("Haus 2 – Ebene 1"). */
export const selectionTitle = (building: BuildingData, floor: Floor) => building.planRoom?.name ?? buildingName(building, floor)

// the school stands on a slope: the level an outdoor area lies on
const OUTDOOR_LEVEL: Record<OutdoorGround, string> = {
  1: `Außenbereich · Höhe von ${floorLabels[1]}`,
  2: `Außenbereich · Höhe von ${floorLabels[2]}`,
  hang: `Außenbereich · zwischen ${floorLabels[1]} und ${floorLabels[2].replace(/^\D+/, "")}`,
}
/** Level shown with the selection; for outdoor areas the height they lie on. */
export const levelText = (building: BuildingData, floor: Floor) =>
  building.style !== "outdoor" ? floorLabels[floor] : building.ground ? OUTDOOR_LEVEL[building.ground] : "Außenbereich"

/** Short line under the heading. */
export function selectionSubtitle(building: BuildingData, floor: Floor, details: FloorDetails) {
  if (building.style === "outdoor") return levelText(building, floor)
  const room = building.planRoom
  if (room) return [room.number ? `Raum ${room.number}` : null, room.building, floorLabels[floor]].filter(Boolean).join(" · ")
  const count = planRoomsOf(building.id, floor).length || details.rooms.length
  return `${floorLabels[floor]} · ${count} Räume & Bereiche`
}

interface Props {
  building: BuildingData
  floor: Floor
  details: FloorDetails
  onSelect: (id: BuildingId) => void
  /** floor or "Außenbereich" as a badge above the description (the card shows it next to the heading instead) */
  badge?: boolean
  /** route planning: this place as destination or start */
  onRoute?: (role: "from" | "to") => void
}

export function SelectionDetails({ building, floor, details, onSelect, badge = false, onRoute }: Props) {
  const room = building.planRoom
  return (
    <>
      {onRoute && <RouteButtons onRoute={onRoute} />}
      {room ? (
        <RoomFacts room={room} floor={floor} onSelect={onSelect} />
      ) : (
        badge && (
          <span className="inline-flex rounded-lg bg-primary/15 px-3 py-1 text-sm font-semibold text-primary">
            {levelText(building, floor)}
          </span>
        )
      )}
      <p className={cn("leading-relaxed text-muted-foreground", (room || badge) && "mt-3")}>{details.description}</p>
      {!room && building.style !== "outdoor" && (
        <RoomList building={building} floor={floor} details={details} onSelect={onSelect} />
      )}
    </>
  )
}

const ROUTE_BUTTON = cn(
  "flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
)

function RouteButtons({ onRoute }: { onRoute: (role: "from" | "to") => void }) {
  return (
    <div className="mb-3 flex flex-wrap gap-2">
      <button type="button" onClick={() => onRoute("to")} className={cn(ROUTE_BUTTON, "bg-primary text-primary-foreground hover:bg-primary/90")}>
        <MapPin className="h-4 w-4" aria-hidden="true" />
        Route hierher
      </button>
      <button type="button" onClick={() => onRoute("from")} className={cn(ROUTE_BUTTON, "border border-border text-foreground hover:bg-secondary")}>
        <CircleDot className="h-4 w-4" aria-hidden="true" />
        Von hier
      </button>
    </div>
  )
}

function RoomFacts({
  room,
  floor,
  onSelect,
}: {
  room: NonNullable<BuildingData["planRoom"]>
  floor: Floor
  onSelect: (id: BuildingId) => void
}) {
  const parent = room.buildingId ? buildingsById[room.buildingId] : undefined
  const linkParent = parent?.floors[floor].clickable
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-lg bg-secondary px-4 py-3 text-sm">
      <dt className="text-muted-foreground">Ebene</dt>
      <dd className="font-medium text-foreground">{floorLabels[floor]}</dd>
      <dt className="text-muted-foreground">Gebäude</dt>
      <dd>
        {parent && linkParent ? (
          <button
            type="button"
            onClick={() => onSelect(parent.id)}
            className="font-medium text-primary underline-offset-2 hover:underline focus-visible:underline focus-visible:outline-none"
          >
            {room.building}
          </button>
        ) : (
          <span className="font-medium text-foreground">{room.building}</span>
        )}
      </dd>
      {!room.sign && (
        <>
          <dt className="text-muted-foreground">Raumnummer</dt>
          <dd className={cn("font-semibold tabular-nums", room.number ? "text-primary" : "text-muted-foreground")}>
            {room.number ?? "–"}
          </dd>
        </>
      )}
    </dl>
  )
}

function RoomList({ building, floor, details, onSelect }: Omit<Props, "badge" | "onRoute">) {
  const rooms = planRoomsOf(building.id, floor)
  if (rooms.length === 0 && details.rooms.length === 0) return null
  const numbered = rooms.some((r) => r.planRoom?.number)
  return (
    <>
      <h3 className="mt-5 mb-3 text-sm font-semibold uppercase tracking-wider text-foreground">Räume & Bereiche</h3>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {rooms.length > 0
          ? rooms.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  onClick={() => onSelect(r.id)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-lg bg-secondary px-3 py-2 text-left text-sm text-foreground",
                    "transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  )}
                >
                  {numbered ? (
                    <span className="w-9 shrink-0 font-semibold tabular-nums text-primary">{r.planRoom?.number}</span>
                  ) : (
                    <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />
                  )}
                  <span className="min-w-0">{r.planRoom?.name}</span>
                  <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                </button>
              </li>
            ))
          : details.rooms.map((name) => (
              <li key={name} className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-2 text-sm text-foreground">
                <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />
                {name}
              </li>
            ))}
      </ul>
    </>
  )
}
