"use client"

import { useId, useMemo, useRef, useState } from "react"
import {
  Accessibility,
  ArrowDown,
  ArrowDownUp,
  ArrowUp,
  ArrowUpDown,
  Check,
  CircleDot,
  Fence,
  LogIn,
  LogOut,
  MapPin,
  Share2,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { floorLabels } from "@/lib/school-map/constants"
import { buildingsById } from "@/lib/school-map/data"
import { MAP_UNIT_VAR } from "@/lib/school-map/render"
import { normalize, searchBuildings } from "@/lib/school-map/search"
import type { Route, RouteResult, RouteStep } from "@/lib/school-map/nav"
import type { Vec } from "@/lib/school-map/plan/types"
import type { BuildingId, Floor } from "@/lib/school-map/types"
import { selectionTitle } from "@/components/school-map-details"

// Route planner of the school map: start and destination (searchable, or taken from the selection on the map),
// step-free option, the result as distance, time and steps; plus the route drawn on the map (RouteLayer).

export type RouteState = { key: string; result: RouteResult } | null

export const routeKey = (from: string | null, to: string | null, accessible: boolean) => `${from}|${to}|${accessible ? 1 : 0}`

const floorOf = (id: BuildingId): Floor | null => {
  const b = buildingsById[id]
  const floors = ([1, 2, 3] as Floor[]).filter((f) => b.floors[f].clickable)
  return floors.length === 1 ? floors[0] : null
}

/** Name of a place and a short line about where it is. */
export function placeLabel(id: BuildingId) {
  const b = buildingsById[id]
  if (!b) return { title: id, sub: "" }
  const floor = floorOf(id)
  const sub =
    b.style === "outdoor"
      ? "Außenbereich"
      : b.planRoom
        ? [b.planRoom.number ? `Raum ${b.planRoom.number}` : null, b.planRoom.building, floor ? floorLabels[floor] : null].filter(Boolean).join(" · ")
        : "Gebäude"
  return { title: selectionTitle(b), sub }
}

export const formatDuration = (seconds: number) => (seconds < 45 ? "unter 1 min" : `${Math.max(1, Math.round(seconds / 60))} min`)

const STEP_ICON = {
  start: CircleDot,
  ausgang: LogOut,
  eingang: LogIn,
  tor: Fence,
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
  onPick,
}: {
  label: string
  value: BuildingId | null
  floor: Floor
  placeholder: string
  exclude: BuildingId | null
  onPick: (id: BuildingId) => void
}) {
  const [query, setQuery] = useState("")
  const [editing, setEditing] = useState(false)
  const [active, setActive] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const listId = useId()
  // each place once; safety signs only when asked for by name; on equal score whole buildings before their rooms
  const results = useMemo(() => {
    const seen = new Set<string>()
    const q = normalize(query)
    return searchBuildings(query, floor)
      .filter((r) => {
        const room = r.building.planRoom
        if (r.id === exclude || seen.has(r.id)) return false
        if (room?.sign && !normalize(room.name).includes(q)) return false
        seen.add(r.id)
        return true
      })
      .sort((a, b) => a.score - b.score || Number(Boolean(a.building.planRoom)) - Number(Boolean(b.building.planRoom)))
      .slice(0, 8)
  }, [query, floor, exclude])
  const place = value ? placeLabel(value) : null
  const open = editing && query.trim().length > 0

  const pick = (id: BuildingId) => {
    onPick(id)
    setQuery("")
    setEditing(false)
    setActive(-1)
    inputRef.current?.blur()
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
          aria-label={`${label}: Ort suchen`}
          aria-expanded={open && results.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
      </label>
      {!editing && place?.sub && <p className="mt-0.5 truncate pl-14 text-xs text-muted-foreground">{place.sub}</p>}
      {open && (
        <ul
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-1 max-h-64 overflow-y-auto rounded-xl border border-border bg-popover p-1 shadow-lg"
        >
          {results.length === 0 ? (
            <li className="px-3 py-2 text-sm text-muted-foreground">Keine Treffer.</li>
          ) : (
            results.map((r, i) => {
              const p = placeLabel(r.id)
              return (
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
                    <span className="text-sm font-medium text-foreground">{p.title}</span>
                    {p.sub && <span className="text-xs text-muted-foreground">{p.sub}</span>}
                  </button>
                </li>
              )
            })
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
  onChange,
  onAccessibleChange,
  onStep,
}: {
  from: BuildingId | null
  to: BuildingId | null
  accessible: boolean
  state: RouteState
  floor: Floor
  selected: BuildingId | null
  activeStep: number | null
  onChange: (from: BuildingId | null, to: BuildingId | null) => void
  onAccessibleChange: (accessible: boolean) => void
  onStep: (index: number) => void
}) {
  const ready = Boolean(from && to)
  const current = ready && state?.key === routeKey(from, to, accessible) ? state.result : null
  const pickable = selected && selected !== from && selected !== to ? selected : null
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-stretch gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <PlaceField label="Von" value={from} floor={floor} placeholder="Start wählen …" exclude={to} onPick={(id) => onChange(id, to)} />
          <PlaceField label="Nach" value={to} floor={floor} placeholder="Ziel wählen …" exclude={from} onPick={(id) => onChange(from, id)} />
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

      {!ready ? (
        <p className="text-sm text-muted-foreground">
          Wähle Start und Ziel – über die Felder oben oder auf der Karte (Raum antippen, dann „Als Start“ oder „Als Ziel“).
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
        <RouteSteps route={current.route} activeStep={activeStep} onStep={onStep} />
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

/** The route on the map: the current level and outdoor stretches solid, the other levels faint. */
export function RouteLayer({ route, floor, rotation }: { route: Route; floor: Floor; rotation: number }) {
  const shown = (level: Route["legs"][number]["level"]) => level === "aussen" || level === floor
  const first = route.steps[0]
  const last = route.steps[route.steps.length - 1]
  const startOutside = route.legs[0]?.level === "aussen"
  const endOutside = route.legs[route.legs.length - 1]?.level === "aussen"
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
