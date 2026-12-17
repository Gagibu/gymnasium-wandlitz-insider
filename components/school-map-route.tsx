"use client"

import { useEffect, useId, useMemo, useRef, useState } from "react"
import {
  Accessibility,
  ArrowDown,
  ArrowDownUp,
  ArrowUp,
  ArrowUpDown,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Crosshair,
  Fence,
  LocateFixed,
  LogIn,
  LogOut,
  MapPin,
  Share2,
  Signpost,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { floorLabels } from "@/lib/school-map/constants"
import { buildingsById } from "@/lib/school-map/data"
import { MAP_UNIT_VAR } from "@/lib/school-map/render"
import { GROUND_METRES_PER_UNIT, WANDLITZ_BOUNDS, latLonToMap } from "@/lib/school-map/geo"
import { normalize, searchBuildings } from "@/lib/school-map/search"
import { searchPlaces, type PlaceIndex } from "@/lib/school-map/places"
import { outsideLabel, parsePoint, placePointId, positionPointId } from "@/lib/school-map/route-points"
import type { Route, RouteResult, RouteStep } from "@/lib/school-map/nav"
import type { Vec } from "@/lib/school-map/plan/types"
import type { BuildingId, Floor } from "@/lib/school-map/types"

// Route planner of the school map: start and destination (searchable, or taken from the selection on the map),
// step-free option, the result as distance, time and steps; plus the route drawn on the map (RouteLayer).

// note: shown above a route that is not quite what was asked for (with stairs, as there is no way without)
export type RouteState = { key: string; result: RouteResult; note?: string } | null

export const routeKey = (from: string | null, to: string | null, accessible: boolean) => `${from}|${to}|${accessible ? 1 : 0}`

const floorOf = (id: BuildingId): Floor | null => {
  const b = buildingsById[id]
  const floors = ([1, 2, 3] as Floor[]).filter((f) => b.floors[f].clickable)
  return floors.length === 1 ? floors[0] : null
}

/** Name of a place and a short line about where it is. */
export function placeLabel(id: string) {
  const point = parsePoint(id)
  if (point.kind !== "schule") return { title: outsideLabel(point), sub: point.kind === "ort" ? "Ort in Wandlitz" : "per GPS, ungefähr" }
  const b = buildingsById[id as BuildingId]
  if (!b) return { title: id, sub: "" }
  const floor = floorOf(id as BuildingId)
  const sub =
    b.style === "outdoor"
      ? "Außenbereich"
      : b.planRoom
        ? [b.planRoom.number ? `Raum ${b.planRoom.number}` : null, b.planRoom.building, floor ? floorLabels[floor] : null].filter(Boolean).join(" · ")
        : "Gebäude"
  // a whole building as start or destination: its name without a level (the route leads to the building)
  return { title: b.planRoom?.name ?? b.name, sub }
}

export const formatDuration = (seconds: number) => (seconds < 45 ? "unter 1 min" : `${Math.max(1, Math.round(seconds / 60))} min`)

const STEP_ICON = {
  start: CircleDot,
  ausgang: LogOut,
  eingang: LogIn,
  tor: Fence,
  weg: Signpost,
  ziel: MapPin,
} as const

function StepIcon({ step }: { step: RouteStep }) {
  const Icon =
    step.kind === "treppe" ? (step.up ? ArrowUp : ArrowDown) : step.kind === "aufzug" ? ArrowUpDown : STEP_ICON[step.kind]
  return (
    <span
      className={cn(
        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
        step.kind === "start" ? "bg-emerald-600 text-white" : step.kind === "ziel" ? "bg-red-600 text-white" : "bg-primary/15 text-primary"
      )}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
    </span>
  )
}

// ---------- place field ----------

function PlaceField({
  label,
  value,
  floor,
  placeholder,
  exclude,
  places,
  onNeedPlaces,
  onPick,
  onPosition,
}: {
  label: string
  value: string | null
  floor: Floor
  placeholder: string
  exclude: string | null
  places: PlaceIndex | null
  onNeedPlaces: () => void
  onPick: (id: string) => void
  // "Mein Standort" (only on the start field)
  onPosition?: () => void
}) {
  const [query, setQuery] = useState("")
  const [editing, setEditing] = useState(false)
  const [active, setActive] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const listId = useId()
  // school places first (each once; safety signs only when asked for by name; on equal score whole buildings before
  // their rooms), then places in Wandlitz – shops, stations, streets, addresses
  const results = useMemo(() => {
    const seen = new Set<string>()
    const q = normalize(query)
    const school = searchBuildings(query, floor)
      .filter((r) => {
        const room = r.building.planRoom
        if (r.id === exclude || seen.has(r.id)) return false
        if (room?.sign && !normalize(room.name).includes(q)) return false
        seen.add(r.id)
        return true
      })
      .sort((a, b) => a.score - b.score || Number(Boolean(a.building.planRoom)) - Number(Boolean(b.building.planRoom)))
      .slice(0, 6)
      .map((r) => ({ key: r.key, id: r.id as string, ...placeLabel(r.id) }))
    const outside = places
      ? searchPlaces(places, query, school.length > 3 ? 4 : 7).map((pl) => ({
          key: `ort|${pl.key}`,
          id: placePointId(pl.latLon, pl.name),
          title: pl.name,
          sub: `${pl.label} · ${pl.area}`,
        }))
      : []
    return [...school, ...outside.filter((o) => o.id !== exclude)]
  }, [query, floor, exclude, places])
  const place = value ? placeLabel(value) : null
  const open = editing && query.trim().length > 0

  const pick = (id: string) => {
    onPick(id)
    setQuery("")
    setEditing(false)
    setActive(-1)
    // the field is the focused element while picking (mousedown keeps the focus there)
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
  }

  return (
    <div className="relative min-w-0 flex-1">
      <label className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 focus-within:border-primary focus-within:ring-2 focus-within:ring-ring/40">
        <span className="w-9 shrink-0 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
        <input
          ref={inputRef}
          type="text"
          value={editing ? query : (place?.title ?? "")}
          placeholder={placeholder}
          onFocus={() => {
            setEditing(true)
            setQuery("")
            onNeedPlaces()
          }}
          onBlur={() => window.setTimeout(() => setEditing(false), 150)}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(-1)
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return
            if (e.key === "Escape") {
              setEditing(false)
              inputRef.current?.blur()
            } else if (e.key === "ArrowDown" && results.length) {
              e.preventDefault()
              setActive((a) => (a + 1) % results.length)
            } else if (e.key === "ArrowUp" && results.length) {
              e.preventDefault()
              setActive((a) => (a <= 0 ? results.length - 1 : a - 1))
            } else if (e.key === "Enter" && results.length) {
              e.preventDefault()
              pick(results[active >= 0 ? active : 0].id)
            }
          }}
          role="combobox"
          aria-label={`${label}: Raum, Gebäude oder Ort in Wandlitz suchen`}
          aria-expanded={open && results.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
        {onPosition && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault()
              onPosition()
            }}
            className="-my-1 -mr-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-primary"
            aria-label="Meinen Standort als Start verwenden"
            title="Mein Standort"
          >
            <Crosshair className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </label>
      {!editing && place?.sub && <p className="mt-0.5 truncate pl-14 text-xs text-muted-foreground">{place.sub}</p>}
      {open && (
        <ul
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-1 max-h-72 overflow-y-auto rounded-xl border border-border bg-popover p-1 shadow-lg"
        >
          {results.length === 0 ? (
            <li className="px-3 py-2 text-sm text-muted-foreground">{places ? "Keine Treffer." : "Suche …"}</li>
          ) : (
            results.map((r, i) => (
              <li key={r.key}>
                <button
                  type="button"
                  role="option"
                  aria-selected={i === active}
                  // mousedown: before the input loses focus
                  onMouseDown={(e) => {
                    e.preventDefault()
                    pick(r.id)
                  }}
                  onMouseEnter={() => setActive(i)}
                  className={cn("flex w-full flex-col rounded-lg px-3 py-2 text-left", i === active ? "bg-secondary" : "hover:bg-secondary/60")}
                >
                  <span className="text-sm font-medium text-foreground">{r.title}</span>
                  {r.sub && <span className="text-xs text-muted-foreground">{r.sub}</span>}
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  )
}

// ---------- planner ----------

export function RoutePlanner({
  from,
  to,
  accessible,
  state,
  floor,
  selected,
  activeStep,
  places,
  onNeedPlaces,
  onChange,
  onAccessibleChange,
  onStep,
}: {
  from: string | null
  to: string | null
  accessible: boolean
  state: RouteState
  floor: Floor
  selected: BuildingId | null
  activeStep: number | null
  places: PlaceIndex | null
  onNeedPlaces: () => void
  onChange: (from: string | null, to: string | null) => void
  onAccessibleChange: (accessible: boolean) => void
  onStep: (index: number) => void
}) {
  const ready = Boolean(from && to)
  const sameKey = ready && state?.key === routeKey(from, to, accessible)
  const current = sameKey ? state!.result : null
  const note = sameKey ? state!.note : undefined
  const pickable = selected && selected !== from && selected !== to ? selected : null
  // "Mein Standort": the browser asks for permission; the position goes into the start field (and the address)
  const [locating, setLocating] = useState<"idle" | "busy" | string>("idle")
  const usePosition = () => {
    if (!navigator.geolocation) {
      setLocating("Dein Browser kann den Standort nicht bestimmen.")
      return
    }
    setLocating("busy")
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating("idle")
        onChange(positionPointId([pos.coords.latitude, pos.coords.longitude]), to)
      },
      (err) =>
        setLocating(
          err.code === err.PERMISSION_DENIED
            ? "Der Standort ist nicht freigegeben – erlaube ihn in den Browser-Einstellungen oder wähle den Start aus der Liste."
            : "Der Standort ließ sich gerade nicht bestimmen."
        ),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 }
    )
  }
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-stretch gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <PlaceField
            label="Von"
            value={from}
            floor={floor}
            placeholder="Start wählen …"
            exclude={to}
            places={places}
            onNeedPlaces={onNeedPlaces}
            onPick={(id) => onChange(id, to)}
            onPosition={usePosition}
          />
          <PlaceField
            label="Nach"
            value={to}
            floor={floor}
            placeholder="Ziel wählen …"
            exclude={from}
            places={places}
            onNeedPlaces={onNeedPlaces}
            onPick={(id) => onChange(from, id)}
          />
        </div>
        <button
          type="button"
          onClick={() => onChange(to, from)}
          className="flex w-10 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          aria-label="Start und Ziel tauschen"
          title="Start und Ziel tauschen"
        >
          <ArrowDownUp className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {pickable && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg bg-secondary px-3 py-2 text-sm">
          <span className="min-w-0 flex-1 truncate text-foreground">
            Auf der Karte: <span className="font-medium">{placeLabel(pickable).title}</span>
          </span>
          <button type="button" onClick={() => onChange(pickable, to)} className="rounded-md bg-card px-2.5 py-1 text-xs font-medium text-foreground shadow-sm hover:bg-primary/15">
            Als Start
          </button>
          <button type="button" onClick={() => onChange(from, pickable)} className="rounded-md bg-card px-2.5 py-1 text-xs font-medium text-foreground shadow-sm hover:bg-primary/15">
            Als Ziel
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => onAccessibleChange(!accessible)}
        aria-pressed={accessible}
        className={cn(
          "flex items-center gap-2 self-start rounded-full border px-3 py-1.5 text-sm transition-colors",
          accessible ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground hover:bg-secondary hover:text-foreground"
        )}
      >
        <Accessibility className="h-4 w-4" aria-hidden="true" />
        Ohne Treppen (Aufzug)
      </button>

      {locating !== "idle" && (
        <p className="text-sm text-muted-foreground" role="status">
          {locating === "busy" ? "Standort wird bestimmt …" : locating}
        </p>
      )}

      {!ready ? (
        <p className="text-sm text-muted-foreground">
          Wähle Start und Ziel – einen Raum, ein Gebäude oder einen Ort in Wandlitz (Bahnhof, Laden, Adresse) über die
          Felder oben, auf der Karte (antippen, dann „Als Start“ oder „Als Ziel“) oder deinen Standort (Fadenkreuz).
        </p>
      ) : !current ? (
        <p className="text-sm text-muted-foreground" role="status">
          Route wird berechnet …
        </p>
      ) : !current.ok ? (
        <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300" role="status">
          {current.error}
        </p>
      ) : (
        <>
          {note && (
            <p className="rounded-lg bg-amber-500/10 px-3 py-2 text-sm text-amber-700 dark:text-amber-300" role="status">
              {note}
            </p>
          )}
          <RouteSteps route={current.route} activeStep={activeStep} onStep={onStep} />
        </>
      )}
    </div>
  )
}

// The page address holds the route (?von=…&nach=…): shared with the system's share sheet, else copied.
function ShareButton() {
  const [copied, setCopied] = useState(false)
  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: "Route im Schulplan", url })
        return
      }
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // abgebrochen oder nicht erlaubt: nichts zu tun
    }
  }
  return (
    <button
      type="button"
      onClick={share}
      className="ml-auto flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
    >
      {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Share2 className="h-3.5 w-3.5" aria-hidden="true" />}
      {copied ? "Link kopiert" : "Teilen"}
    </button>
  )
}

function RouteSteps({ route, activeStep, onStep }: { route: Route; activeStep: number | null; onStep: (index: number) => void }) {
  const changes = route.steps.filter((s) => s.kind === "treppe" || s.kind === "aufzug").length
  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <p className="text-sm text-foreground" role="status">
          <span className="text-lg font-bold">{formatDuration(route.seconds)}</span>
          <span className="text-muted-foreground">
            {" "}
            · {route.metres} m{changes > 0 ? ` · ${changes} Ebenenwechsel` : ""}
            {route.accessible ? " · ohne Treppen" : ""}
          </span>
        </p>
        <ShareButton />
      </div>
      <ol className="flex flex-col">
        {route.steps.map((s, i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() => onStep(i)}
              aria-current={activeStep === i ? "step" : undefined}
              className={cn(
                "flex w-full items-start gap-3 rounded-lg px-2 py-2 text-left transition-colors",
                activeStep === i ? "bg-primary/15" : "hover:bg-secondary"
              )}
            >
              <StepIcon step={s} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-foreground">{s.title}</span>
                {s.detail && <span className="block text-xs leading-snug text-muted-foreground">{s.detail}</span>}
              </span>
              {s.metres > 0 && <span className="shrink-0 pt-0.5 text-xs tabular-nums text-muted-foreground">{s.metres} m</span>}
            </button>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        Fluchttreppen und Notausgänge sind nur für den Notfall und werden nicht verwendet. Zeiten sind Schätzungen
        (Gehen 1,25 m/s, je Treppe und Aufzug etwas mehr).
      </p>
    </div>
  )
}

// ---------- following the route ----------

const STEP_BUTTON =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-secondary disabled:pointer-events-none disabled:opacity-30"

/** Bar over the map: the current step, what comes next, back and forward – the map follows (level and place). */
export function RouteStepBar({
  route,
  activeStep,
  onStep,
  tracking = false,
  onTracking,
  trackingNote = null,
  className,
}: {
  route: Route
  activeStep: number | null
  onStep: (index: number) => void
  // following the own position (useLivePosition); without onTracking there is no button (info screen)
  tracking?: boolean
  onTracking?: () => void
  trackingNote?: string | null
  className?: string
}) {
  const n = route.steps.length
  const i = activeStep ?? -1
  const step = i >= 0 ? route.steps[i] : null
  const next = i >= 0 ? route.steps[i + 1] : undefined
  return (
    <div
      className={cn("flex items-center gap-1 rounded-xl border border-border bg-card/95 p-1 shadow-md backdrop-blur-sm", className)}
      role="group"
      aria-label="Route Schritt für Schritt"
      data-map-control
      data-route-bar
    >
      <button type="button" disabled={i <= 0} onClick={() => onStep(i - 1)} className={STEP_BUTTON} aria-label="Vorheriger Schritt">
        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
      </button>
      {step ? (
        <div className="flex min-w-0 flex-1 items-center gap-2 px-1" aria-live="polite">
          <StepIcon step={step} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">{step.title}</p>
            <p className="truncate text-xs text-muted-foreground">
              {trackingNote ?? (
                <>
                  {i + 1}/{n}
                  {next ? (next.metres > 0 ? ` · dann ${next.metres} m${next.detail ? ` ${next.detail}` : ""}` : ` · dann: ${next.title}`) : " · angekommen"}
                </>
              )}
            </p>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => onStep(0)}
          className="flex min-w-0 flex-1 items-center justify-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-primary hover:bg-primary/10"
        >
          <Signpost className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">
            Route folgen · {formatDuration(route.seconds)} · {route.metres} m
          </span>
        </button>
      )}
      {onTracking && (
        <button
          type="button"
          onClick={onTracking}
          className={cn(STEP_BUTTON, tracking && "bg-primary/10 text-primary hover:bg-primary/15")}
          aria-pressed={tracking}
          aria-label="Meinem Standort folgen"
          title={tracking ? "Standort nicht mehr verfolgen" : "Meinem Standort folgen: der nächste Schritt kommt von selbst"}
        >
          <LocateFixed className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
      <button type="button" disabled={i >= n - 1} onClick={() => onStep(i + 1)} className={STEP_BUTTON} aria-label="Nächster Schritt">
        <ChevronRight className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  )
}

// ---------- own position while following the route ----------

export interface LivePosition {
  at: Vec
  // radius of the position's uncertainty in metres
  accuracy: number
}

// A step counts as reached within ARRIVE_M of its point, but only with a fix better than GOOD_FIX_M – that is GPS
// outdoors; indoors the position is too coarse, there the steps stay manual.
const ARRIVE_M = 12
const GOOD_FIX_M = 25

// how many steps ahead a fix may jump (the first good fix after leaving a building can come late)
const LOOK_AHEAD = 3

/** The furthest of the next few steps that the position has reached, or null. */
export function reachedStep(route: Route, activeStep: number, p: LivePosition): number | null {
  if (p.accuracy > GOOD_FIX_M) return null
  let reached: number | null = null
  for (let k = activeStep + 1; k <= Math.min(activeStep + LOOK_AHEAD, route.steps.length - 1); k++) {
    const at = route.steps[k].at
    if (Math.hypot(p.at[0] - at[0], p.at[1] - at[1]) * GROUND_METRES_PER_UNIT <= Math.max(ARRIVE_M, p.accuracy)) reached = k
  }
  return reached
}

const insideMap = ([x, y]: Vec) =>
  x >= WANDLITZ_BOUNDS.minX && x <= WANDLITZ_BOUNDS.maxX && y >= WANDLITZ_BOUNDS.minY && y <= WANDLITZ_BOUNDS.maxY

/** Follows the device position while `active` (the browser asks once); every fix also goes to onPosition. The
 * position stays in the browser. */
export function useLivePosition(active: boolean, onPosition: (p: LivePosition) => void) {
  const [state, setState] = useState<{ position: LivePosition | null; note: string | null }>({ position: null, note: null })
  const onPositionRef = useRef(onPosition)
  useEffect(() => {
    onPositionRef.current = onPosition
  })
  useEffect(() => {
    if (!active || !navigator.geolocation) return
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        const p = { at: latLonToMap([pos.coords.latitude, pos.coords.longitude]), accuracy: pos.coords.accuracy }
        const inside = insideMap(p.at)
        setState({ position: inside ? p : null, note: inside ? null : "Dein Standort liegt außerhalb der Karte." })
        if (inside) onPositionRef.current(p)
      },
      (err) =>
        setState((s) => ({
          position: s.position,
          note:
            err.code === err.PERMISSION_DENIED
              ? "Der Standort ist nicht freigegeben – erlaube ihn in den Browser-Einstellungen."
              : "Der Standort ließ sich gerade nicht bestimmen.",
        })),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 }
    )
    return () => {
      navigator.geolocation.clearWatch(id)
      setState({ position: null, note: null })
    }
  }, [active])
  if (!active) return { position: null, note: null }
  if (typeof navigator !== "undefined" && !navigator.geolocation) return { position: null, note: "Dein Browser kann den Standort nicht bestimmen." }
  return { position: state.position, note: state.note ?? (state.position ? null : "Standort wird gesucht …") }
}

/** The own position on the map: a dot of constant size and a faint circle as large as the uncertainty. */
export function LivePositionPin({ at, accuracy }: LivePosition) {
  return (
    <g pointerEvents="none" aria-hidden="true">
      <circle cx={at[0]} cy={at[1]} r={accuracy / GROUND_METRES_PER_UNIT} fill={ROUTE_BLUE} fillOpacity={0.12} stroke={ROUTE_BLUE} strokeOpacity={0.4} style={{ strokeWidth: px(1) }} />
      <g style={{ transform: `translate(${at[0]}px, ${at[1]}px) scale(var(${MAP_UNIT_VAR}, 0))` }}>
        <circle r={8} fill={ROUTE_BLUE} stroke="white" strokeWidth={3} />
      </g>
    </g>
  )
}

// ---------- on the map ----------

const ROUTE_BLUE = "#2563eb"
const px = (n: number) => `calc(${n}px * var(${MAP_UNIT_VAR}, 0))`
const pts = (p: Vec[]) => p.map((q) => `${q[0].toFixed(2)},${q[1].toFixed(2)}`).join(" ")

// a marker of constant screen size, upright on a rotated map
function Marker({ at, rotation, children }: { at: Vec; rotation: number; children: React.ReactNode }) {
  return (
    <g style={{ transform: `translate(${at[0]}px, ${at[1]}px) scale(var(${MAP_UNIT_VAR}, 0)) rotate(${-rotation}deg)` }}>{children}</g>
  )
}

// Direction arrows along the solid part of the route: about every ARROW_GAP_PX on the screen, evenly spread and kept
// clear of the ends (17.12.2026). The spacing follows the zoom when the map renders (after a gesture), the size always.
const ARROW_GAP_PX = 90
const ARROW_END_PX = 26
const MAX_ARROWS = 60
export function routeArrows(points: Vec[], unitsPerPx: number): { at: Vec; angle: number }[] {
  if (!(unitsPerPx > 0) || points.length < 2) return []
  const lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]))
  const clear = ARROW_END_PX * unitsPerPx
  const free = lengths.reduce((a, b) => a + b, 0) - 2 * clear
  const count = Math.min(MAX_ARROWS, Math.floor(free / (ARROW_GAP_PX * unitsPerPx)))
  if (count < 1) return []
  const arrows: { at: Vec; angle: number }[] = []
  let seg = 0
  let start = 0
  for (let k = 0; k < count; k++) {
    const d = clear + (free / count) * (k + 0.5)
    while (seg < lengths.length - 1 && start + lengths[seg] < d) start += lengths[seg++]
    const [a, b] = [points[seg], points[seg + 1]]
    const t = lengths[seg] > 0 ? (d - start) / lengths[seg] : 0
    arrows.push({ at: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], angle: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI })
  }
  return arrows
}

/** The route on the map: the current level and outdoor stretches solid, the other levels faint. */
export function RouteLayer({
  route,
  floor,
  rotation,
  activeStep = null,
  unitsPerPx = 0,
}: {
  route: Route
  floor: Floor
  rotation: number
  activeStep?: number | null
  // map units per screen pixel when the map last rendered (for the spacing of the direction arrows)
  unitsPerPx?: number
}) {
  const current = activeStep !== null ? route.steps[activeStep] : null
  // the current step: on its level, or (stairs and lifts) on the level they lead to
  const currentAt = current ? (current.level === floor ? current.at : current.toLevel === floor ? (current.toAt ?? current.at) : null) : null
  const shown = (level: Route["legs"][number]["level"]) => level === "aussen" || level === floor
  const first = route.steps[0]
  const last = route.steps[route.steps.length - 1]
  const startOutside = route.legs[0]?.level === "aussen"
  const endOutside = route.legs[route.legs.length - 1]?.level === "aussen"
  // solid stretches in one piece (inside, out of the door, into the next house) for the direction arrows
  const runs: Vec[][] = []
  let run: Vec[] | null = null
  for (const l of route.legs) {
    if (!shown(l.level)) run = null
    else if (run) run.push(...l.points)
    else runs.push((run = [...l.points]))
  }
  return (
    <g pointerEvents="none" aria-hidden="true">
      {route.legs
        .filter((l) => !shown(l.level))
        .map((l, i) => (
          <polyline
            key={`f${i}`}
            points={pts(l.points)}
            fill="none"
            stroke={ROUTE_BLUE}
            strokeOpacity={0.35}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ strokeWidth: px(3), strokeDasharray: `${px(4)} ${px(6)}` }}
          />
        ))}
      {route.legs
        .filter((l) => shown(l.level))
        .map((l, i) => (
          <g key={`s${i}`}>
            <polyline points={pts(l.points)} fill="none" stroke="white" strokeLinecap="round" strokeLinejoin="round" style={{ strokeWidth: px(8) }} />
            <polyline points={pts(l.points)} fill="none" stroke={ROUTE_BLUE} strokeLinecap="round" strokeLinejoin="round" style={{ strokeWidth: px(4.5) }} />
          </g>
        ))}
      {runs.flatMap((points, i) =>
        routeArrows(points, unitsPerPx).map((a, j) => (
          <g
            key={`p${i}-${j}`}
            style={{ transform: `translate(${a.at[0]}px, ${a.at[1]}px) rotate(${a.angle}deg) scale(var(${MAP_UNIT_VAR}, 0))` }}
          >
            <path d="M -5.5 -6.5 L 6 0 L -5.5 6.5 L -2.5 0 Z" fill={ROUTE_BLUE} stroke="white" strokeWidth={1.75} strokeLinejoin="round" />
          </g>
        ))
      )}
      {route.steps.map((s, i) => {
        if (s.kind !== "treppe" && s.kind !== "aufzug") return null
        const here = s.level === floor
        const there = s.toLevel === floor
        if (!here && !there) return null
        const at = here ? s.at : (s.toAt ?? s.at)
        const arrow = s.kind === "aufzug" ? "↕" : s.up ? "↑" : "↓"
        return (
          <Marker key={`c${i}`} at={at} rotation={rotation}>
            <circle r={9} fill="white" stroke={ROUTE_BLUE} strokeWidth={2} />
            <text textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={700} fill={ROUTE_BLUE}>
              {here ? arrow : "•"}
            </text>
          </Marker>
        )
      })}
      {currentAt && (
        <Marker at={currentAt} rotation={rotation}>
          <circle r={15} fill="none" stroke="white" strokeWidth={5} />
          <circle r={15} fill="none" stroke={ROUTE_BLUE} strokeWidth={3} />
        </Marker>
      )}
      {/* start and destination on another level: faint */}
      <Marker at={first.at} rotation={rotation}>
        <circle r={7} fill="#059669" stroke="white" strokeWidth={2.5} opacity={startOutside || first.level === floor ? 1 : 0.4} />
      </Marker>
      <Marker at={last.at} rotation={rotation}>
        <g opacity={endOutside || last.level === floor ? 1 : 0.4}>
          <path d="M0 0 C -2 -6 -9 -9 -9 -16 A 9 9 0 1 1 9 -16 C 9 -9 2 -6 0 0 Z" fill="#dc2626" stroke="white" strokeWidth={2} />
          <circle cy={-16} r={3.2} fill="white" />
        </g>
      </Marker>
    </g>
  )
}
