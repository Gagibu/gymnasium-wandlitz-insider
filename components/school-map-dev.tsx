"use client"

import { useEffect, useMemo, useState, type CSSProperties, type RefObject } from "react"
import { createPortal } from "react-dom"
import { Check, Copy, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { floorLabels } from "@/lib/school-map/constants"
import { findShape, shapesAt, shapesOn, type DevKind, type DevShape } from "@/lib/school-map/dev"
import { FLOOR_PLANS } from "@/lib/school-map/plan"
import { fromMap } from "@/lib/school-map/plan/engine"
import type { Vec } from "@/lib/school-map/plan/types"
import { MAP_UNIT_VAR } from "@/lib/school-map/render"
import type { Floor } from "@/lib/school-map/types"

// Developer mode of the school map (?dev=1, or key D on the map): writes the id of every shape on the map (lib/school-map/
// dev.ts) and lists the ids of all shapes under the pointer, to copy. Loaded only when it is switched on.

// in the order they are drawn: what comes later lies on top
const KINDS: { kind: DevKind; label: string; text: string; line: string; dot: string }[] = [
  { kind: "aussen", label: "Außen", text: "fill-lime-300", line: "stroke-lime-300/40", dot: "bg-lime-300" },
  { kind: "raum", label: "Räume", text: "fill-sky-300", line: "stroke-sky-300/50", dot: "bg-sky-300" },
  { kind: "gebaeude", label: "Gebäude", text: "fill-amber-300", line: "stroke-amber-300/80", dot: "bg-amber-300" },
  { kind: "tuer", label: "Türen, Tore", text: "fill-fuchsia-300", line: "stroke-fuchsia-300/80", dot: "bg-fuchsia-300" },
  { kind: "fenster", label: "Fenster", text: "fill-cyan-200", line: "stroke-cyan-200/80", dot: "bg-cyan-200" },
  { kind: "treppe", label: "Treppen", text: "fill-orange-300", line: "stroke-orange-300/80", dot: "bg-orange-300" },
  { kind: "linie", label: "Mauern, Linien", text: "fill-zinc-200", line: "stroke-zinc-200/80", dot: "bg-zinc-200" },
  { kind: "schild", label: "Schilder", text: "fill-red-300", line: "stroke-red-300/80", dot: "bg-red-300" },
]
const LOOK = Object.fromEntries(KINDS.map((k) => [k.kind, k])) as Record<DevKind, (typeof KINDS)[number]>
const AT_FIRST: DevKind[] = ["gebaeude", "raum", "aussen"]
// small shapes are named from this scale on (screen px per map unit)
const NAMED_FROM: Partial<Record<DevKind, number>> = { tuer: 13, fenster: 13, treppe: 9, linie: 9, schild: 9 }
// below this scale buildings are named before their rooms
const ROOMS_FIRST_FROM = 8
// a line or door counts as hit within this many screen px
const REACH_PX = 8
const LIST_MAX = 6

const perPx = (px: number) => `calc(${px}px * var(${MAP_UNIT_VAR}, 0))`

const pathOf = (s: DevShape) =>
  s.rings.map((ring) => `M${ring.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join("L")}${s.closed ? "Z" : ""}`).join("")

// "h1-eg-" over "physik", "aussen-" over "schulhof": two short lines need less room than a long one
function idLines(s: DevShape): [string, string] {
  if (s.kind === "gebaeude") return ["", s.id]
  const plan = FLOOR_PLANS.find((p) => s.id.startsWith(`${p.id}-`))
  const head = plan ? `${plan.id}-` : s.id.slice(0, s.id.indexOf("-") + 1)
  return [head, s.id.slice(head.length)]
}

const CHAR = 5.5
const LINE = 10

interface Label {
  shape: DevShape
  head: string
  main: string
  w: number
  h: number
}

// ids that fit at this scale without lying over each other, the most important first
function placeLabels(shapes: DevShape[], ppu: number, rotation: number): Label[] {
  if (!(ppu > 0)) return []
  const rank = (s: DevShape) => (s.kind === "gebaeude" ? (ppu < ROOMS_FIRST_FROM ? 0 : 2) : NAMED_FROM[s.kind] === undefined ? 1 : 3)
  const cos = Math.cos((rotation * Math.PI) / 180)
  const sin = Math.sin((rotation * Math.PI) / 180)
  const boxes: [number, number, number, number][] = []
  const out: Label[] = []
  for (const shape of [...shapes].sort((a, b) => rank(a) - rank(b) || b.size - a.size)) {
    const from = NAMED_FROM[shape.kind]
    if (from !== undefined && ppu < from) continue
    const [head, main] = idLines(shape)
    const w = Math.max(head.length * CHAR * 0.85, main.length * CHAR) + 6
    const h = (head ? 2 : 1) * LINE + 3
    if (from === undefined && w > shape.span * ppu) continue
    const [mx, my] = shape.at
    const x = (cos * mx - sin * my) * ppu
    const y = (sin * mx + cos * my) * ppu
    const box: [number, number, number, number] = [x - w / 2, y - h / 2, x + w / 2, y + h / 2]
    if (boxes.some((b) => box[0] < b[2] + 2 && box[2] > b[0] - 2 && box[1] < b[3] + 1 && box[3] > b[1] - 1)) continue
    boxes.push(box)
    out.push({ shape, head, main, w, h })
  }
  return out
}

interface Props {
  floor: Floor
  rotation: number
  /** screen px per map unit at the current zoom */
  pxPerUnit: number
  /** group inside the map's svg for the ids and outlines */
  layer: SVGGElement | null
  /** the element that receives the map's pointer events */
  map: RefObject<HTMLElement | null>
  /** map point under a point of the screen */
  pointAt: (clientX: number, clientY: number) => Vec | null
  /** shows a level and brings points into view */
  onShow: (floor: Floor, points: Vec[]) => void
  onClose: () => void
  /** the panel lies on the map, placed by `style`; else it stands below it */
  floating: boolean
  style?: CSSProperties
}

export function SchoolMapDev({ floor, rotation, pxPerUnit, layer, map, pointAt, onShow, onClose, floating, style }: Props) {
  const [kinds, setKinds] = useState<ReadonlySet<DevKind>>(() => new Set(AT_FIRST))
  // the point looked at: follows the mouse until a click or tap holds it
  const [spot, setSpot] = useState<{ p: Vec; held: boolean } | null>(null)
  // a shape found by its id comes first in the list, whatever else lies there
  const [found, setFound] = useState<DevShape | null>(null)
  const [query, setQuery] = useState("")
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    const el = map.current
    if (!el) return
    let frame = 0
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.buttons) return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const p = pointAt(e.clientX, e.clientY)
        if (p) setSpot((prev) => (prev?.held ? prev : { p, held: false }))
      })
    }
    const leave = () => {
      cancelAnimationFrame(frame)
      setSpot((prev) => (prev?.held ? prev : null))
    }
    const click = (e: MouseEvent) => {
      const p = pointAt(e.clientX, e.clientY)
      if (!p) return
      setFound(null)
      setSpot({ p, held: true })
    }
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerleave", leave)
    el.addEventListener("click", click)
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerleave", leave)
      el.removeEventListener("click", click)
    }
  }, [map, pointAt])

  const shapes = useMemo(() => shapesOn(floor).filter((s) => kinds.has(s.kind)), [floor, kinds])
  const labels = useMemo(() => placeLabels(shapes, pxPerUnit, rotation), [shapes, pxPerUnit, rotation])
  const hits = useMemo(() => {
    if (!spot) return []
    const here = shapesAt(spot.p, floor, REACH_PX / Math.max(pxPerUnit, 0.01), kinds)
    return found ? [found, ...here.filter((s) => s !== found)] : here
  }, [spot, found, floor, pxPerUnit, kinds])
  const top = hits[0]

  const toggle = (kind: DevKind) =>
    setKinds((prev) => {
      const next = new Set(prev)
      if (!next.delete(kind)) next.add(kind)
      return next
    })

  const find = (e: React.FormEvent) => {
    e.preventDefault()
    const shape = findShape(query)
    setNotFound(!shape)
    if (!shape) return
    setKinds((prev) => (prev.has(shape.kind) ? prev : new Set([...prev, shape.kind])))
    setFound(shape)
    setSpot({ p: shape.at, held: true })
    const level = shape.floors.includes(floor) && (shape.home ?? floor) === floor ? floor : (shape.home ?? shape.floors[0])
    onShow(level, shape.rings.flat())
  }

  // position in map units and in the plan's own metres, as in the plan files
  const plan = spot && FLOOR_PLANS.find((p) => p.floor === floor && hits.some((s) => s.id === p.id || s.id.startsWith(`${p.id}-`)))
  const local = spot && plan ? fromMap(plan.frame, spot.p) : null

  return (
    <>
      {layer &&
        createPortal(
          <g className="pointer-events-none select-none" aria-hidden="true">
            {KINDS.filter((k) => kinds.has(k.kind)).map((k) => (
              <path
                key={k.kind}
                d={shapes.filter((s) => s.kind === k.kind).map(pathOf).join("")}
                className={cn("fill-none", k.line)}
                style={{ strokeWidth: perPx(1.25) }}
              />
            ))}
            {top && (
              <path
                d={pathOf(top)}
                fillRule="evenodd"
                className={cn(top.closed ? "fill-white/15" : "fill-none", "stroke-white")}
                style={{ strokeWidth: perPx(2.5) }}
              />
            )}
            {labels.map(({ shape, head, main, w, h }) => (
              <g key={shape.id} transform={`translate(${shape.at[0]} ${shape.at[1]}) rotate(${-rotation})`}>
                <g style={{ transform: `scale(var(${MAP_UNIT_VAR}, 0))` }}>
                  <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={3} className="fill-black/75" />
                  {head && (
                    <text y={-LINE / 2} textAnchor="middle" dominantBaseline="central" className={cn("font-mono opacity-70", LOOK[shape.kind].text)} style={{ fontSize: 7.5 }}>
                      {head}
                    </text>
                  )}
                  <text y={head ? LINE / 2 - 0.5 : 0} textAnchor="middle" dominantBaseline="central" className={cn("font-mono font-semibold", LOOK[shape.kind].text)} style={{ fontSize: 9 }}>
                    {main}
                  </text>
                </g>
              </g>
            ))}
            {/* the whole id right above the pointer, also where it does not fit into the shape */}
            {top && spot && (
              <g transform={`translate(${spot.p[0]} ${spot.p[1]}) rotate(${-rotation})`}>
                <g style={{ transform: `scale(var(${MAP_UNIT_VAR}, 0))` }}>
                  <rect x={-top.id.length * 3.6 - 6} y={-34} width={top.id.length * 7.2 + 12} height={18} rx={4} className="fill-white" />
                  <text y={-25} textAnchor="middle" dominantBaseline="central" className="fill-black font-mono font-bold" style={{ fontSize: 12 }}>
                    {top.id}
                  </text>
                  {spot.held && <circle r={3} className="fill-white stroke-black" strokeWidth={1} />}
                </g>
              </g>
            )}
          </g>,
          layer
        )}

      <section
        aria-label="Entwicklermodus"
        data-map-control
        data-dev-floating={floating || undefined}
        className={cn(
          "flex flex-col gap-1.5 rounded-xl border border-border p-2 text-xs text-foreground",
          floating
            ? "absolute left-[4.25rem] z-20 max-h-[min(20rem,42vh)] w-[min(21rem,calc(100vw-5rem))] overflow-y-auto bg-card/95 shadow-md backdrop-blur-sm max-sm:mb-9 md:left-[4.75rem]"
            : "mt-2 bg-background/40"
        )}
        style={floating ? style : undefined}
      >
        <div className="flex items-center gap-2">
          <span className="rounded bg-primary px-1.5 py-0.5 font-mono text-[10px] font-bold text-primary-foreground">DEV</span>
          <span className="text-muted-foreground">{shapes.length} Formen auf {floorLabels[floor]}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Entwicklermodus beenden"
            className="ml-auto rounded-md p-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1" role="group" aria-label="Angezeigte IDs">
          {KINDS.map((k) => (
            <button
              key={k.kind}
              type="button"
              aria-pressed={kinds.has(k.kind)}
              onClick={() => toggle(k.kind)}
              className={cn(
                "flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] transition-colors",
                kinds.has(k.kind) ? "border-border bg-secondary text-foreground" : "border-transparent text-muted-foreground hover:bg-secondary/60"
              )}
            >
              <span aria-hidden="true" className={cn("h-1.5 w-1.5 rounded-full", k.dot, !kinds.has(k.kind) && "opacity-40")} />
              {k.label}
            </button>
          ))}
        </div>

        {/* unter der Karte bleibt das Feld gleich hoch, sonst springt die Seite beim Überfahren */}
        <div className={cn("flex flex-col gap-1", !floating && "h-40 overflow-y-auto")}>
        {hits.length ? (
          <ul className="flex flex-col">
            {hits.slice(0, LIST_MAX).map((s) => (
              <HitRow key={s.id} shape={s} floor={floor} />
            ))}
            {hits.length > LIST_MAX && <li className="px-1 text-muted-foreground">und {hits.length - LIST_MAX} weitere</li>}
          </ul>
        ) : (
          <p className="px-1 text-muted-foreground">Zeige auf eine Form oder tippe sie an.</p>
        )}

        {spot && (
          <p className="flex flex-wrap gap-x-3 px-1 font-mono text-[10px] text-muted-foreground">
            <span>Karte {spot.p[0].toFixed(2)}, {spot.p[1].toFixed(2)}</span>
            {plan && local && <span>{plan.id} x {local[0].toFixed(2)}, y {local[1].toFixed(2)}</span>}
          </p>
        )}
        </div>

        <form onSubmit={find}>
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setNotFound(false)
            }}
            placeholder="ID suchen und Enter drücken …"
            aria-label="Form nach ihrer ID suchen"
            aria-invalid={notFound}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className={cn(
              "w-full rounded-lg border border-border bg-background px-2 py-1 font-mono text-base text-foreground md:text-xs",
              "outline-none placeholder:font-sans placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/40"
            )}
          />
          {notFound && <p role="alert" className="mt-1 px-1 text-red-400">Diese ID gibt es nicht.</p>}
        </form>
      </section>
    </>
  )
}

function HitRow({ shape, floor }: { shape: DevShape; floor: Floor }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shape.id)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      // nicht erlaubt (z. B. ohne https): die ID lässt sich im Text markieren
    }
  }
  const what = shape.home !== undefined && shape.home !== floor ? `Dach, ${shape.what}` : shape.what
  return (
    <li className="flex items-center gap-1.5 rounded-md px-1 py-0.5 hover:bg-secondary/60">
      <span aria-hidden="true" className={cn("h-2 w-2 shrink-0 rounded-full", LOOK[shape.kind].dot)} />
      <span className="min-w-0 flex-1">
        <span className="block select-all break-all font-mono text-[12px] font-semibold leading-tight">{shape.id}</span>
        <span className="block truncate text-[11px] leading-tight text-muted-foreground">{[what, shape.name].filter(Boolean).join(" · ")}</span>
      </span>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Kopiert" : `ID ${shape.id} kopieren`}
        className="shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
      </button>
    </li>
  )
}
