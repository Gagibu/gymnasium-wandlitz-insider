"use client"

// Druckansicht des Schulplans (/schulplan/drucken): je Ebene eine Übersicht und eine Seite je Gebäude, A4 quer, hell.
// Die Seiten zeichnen dieselben Ebenen wie die Karte (layers.tsx), nur gerade gedreht – jede Seite so, dass ihr Gebäude
// das Blatt am besten füllt – und ohne Hintergrundkarte. Raumnamen, die gedruckt kleiner als MIN_LABEL_MM würden,
// fallen weg (auf der Übersicht die meisten, auf den Gebäudeseiten fast keine).

import Link from "next/link"
import { useLayoutEffect, useRef, type CSSProperties } from "react"
import { ArrowLeft, Printer } from "lucide-react"
import { MAP_STAND, NORTH_UP_ROTATION, floorLabels } from "@/lib/school-map/constants"
import { GROUND_METRES_PER_UNIT } from "@/lib/school-map/geo"
import { FootprintLayer, OutdoorLabelLayer, OutdoorLayer, PlanLayer, ShapeLayer } from "@/lib/school-map/layers"
import { FLOOR_PLANS, levelContents, planGeometryByFloor, storeyOf } from "@/lib/school-map/plan"
import { pointInPolygon } from "@/lib/school-map/nav/geometry"
import { toMap } from "@/lib/school-map/plan/engine"
import { CAMPUS_FRAME } from "@/lib/school-map/plan/frames"
import type { FloorPlan, Vec } from "@/lib/school-map/plan/types"
import { PLACES_ATTRIBUTION } from "@/lib/school-map/places"
import { MAP_UNIT_VAR, MAP_ZOOM_VAR } from "@/lib/school-map/render"
import type { Floor } from "@/lib/school-map/types"
import { cn } from "@/lib/utils"

// the plan on an A4 landscape sheet with 10 mm margins, below the header and above the footer
const PLAN_MM = { width: 277, height: 156 }
const PX_PER_MM = 96 / 25.4
// room names printed smaller than this (font size in mm, about 4.5 pt) are left out
const MIN_LABEL_MM = 1.6
// map units of space around the buildings
const OVERVIEW_MARGIN = 5
const BUILDING_MARGIN = 2.5
// building names on the overview (font size in mm, about 10 pt)
const BUILDING_NAME_MM = 3.6
// outlines of buildings that are not plans (other storeys, neighbours): thin lines (perZoom in render.tsx)
const OUTLINE_ZOOM = "1.6"
const SCALE_BARS_M = [5, 10, 20, 25, 50, 100]

const noop = () => {}

interface Sheet {
  key: string
  title: string
  subtitle: string
  rotation: number
  view: { x: number; y: number; w: number; h: number }
  mmPerUnit: number
  // overview: the buildings' names (the room names are too small there)
  names?: { name: string; at: Vec }[]
}

const normalize = (deg: number) => ((((deg + 180) % 360) + 360) % 360) - 180
// clockwise angle of north on the sheet, from straight up
const northOnSheet = (rotation: number) => normalize(rotation - NORTH_UP_ROTATION)

const rotate = ([x, y]: Vec, deg: number): Vec => {
  const a = (deg * Math.PI) / 180
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]
}

const mapRings = (p: FloorPlan) => p.outline.flatMap((ring) => ring.map((pt) => toMap(p.frame, pt)))

// Where a building's name goes on the overview: the centre of area of its outline; for a bent building whose centre
// lies outside (Haus 2), the room name nearest to that centre.
function nameSpot(plans: FloorPlan[], labelSpots: Vec[]): Vec | null {
  const rings = plans.flatMap((p) => p.outline.map((ring) => ring.map((pt) => toMap(p.frame, pt))))
  let area = 0
  let cx = 0
  let cy = 0
  for (const ring of rings) {
    let a = 0
    let x = 0
    let y = 0
    for (let i = 0, k = ring.length - 1; i < ring.length; k = i++) {
      const cross = ring[k][0] * ring[i][1] - ring[i][0] * ring[k][1]
      a += cross
      x += (ring[k][0] + ring[i][0]) * cross
      y += (ring[k][1] + ring[i][1]) * cross
    }
    // every ring counts as solid (the rings of a plan are separate parts, not holes)
    const sign = Math.sign(a) || 1
    area += sign * a
    cx += sign * x
    cy += sign * y
  }
  if (area <= 0) return null
  const centre: Vec = [cx / (3 * area), cy / (3 * area)]
  if (rings.some((ring) => pointInPolygon(centre, ring))) return centre
  if (!labelSpots.length) return null
  return labelSpots.reduce((a, b) =>
    Math.hypot(b[0] - centre[0], b[1] - centre[1]) < Math.hypot(a[0] - centre[0], a[1] - centre[1]) ? b : a
  )
}

// The quarter turn of the buildings' own axes that fills the sheet best; of two that fill it about equally, the one
// with north nearer to the top.
function fitSheet(points: Vec[], frameAngle: number, margin: number) {
  const options = [0, 1, 2, 3].map((k) => {
    const rotation = normalize(-frameAngle + k * 90)
    const pts = points.map((p) => rotate(p, rotation))
    const xs = pts.map((p) => p[0])
    const ys = pts.map((p) => p[1])
    const x0 = Math.min(...xs) - margin
    const x1 = Math.max(...xs) + margin
    const y0 = Math.min(...ys) - margin
    const y1 = Math.max(...ys) + margin
    const mmPerUnit = Math.min(PLAN_MM.width / (x1 - x0), PLAN_MM.height / (y1 - y0))
    const w = PLAN_MM.width / mmPerUnit
    const h = PLAN_MM.height / mmPerUnit
    return { rotation, mmPerUnit, view: { x: (x0 + x1 - w) / 2, y: (y0 + y1 - h) / 2, w, h } }
  })
  const best = Math.max(...options.map((o) => o.mmPerUnit))
  return options
    .filter((o) => o.mmPerUnit >= best / 1.03)
    .sort((a, b) => Math.abs(northOnSheet(a.rotation)) - Math.abs(northOnSheet(b.rotation)))[0]
}

function sheetsFor(floor: Floor): Sheet[] {
  const plans = FLOOR_PLANS.filter((p) => p.floor === floor)
  const overview: Sheet = {
    key: "uebersicht",
    title: `${floorLabels[floor]} · Übersicht`,
    subtitle: levelContents[floor],
    // the same section on every level: all plans of the school
    ...fitSheet(FLOOR_PLANS.flatMap(mapRings), CAMPUS_FRAME.angle, OVERVIEW_MARGIN),
  }
  const names = [...new Set(plans.map((p) => p.buildingName))].sort((a, b) => a.localeCompare(b, "de", { numeric: true }))
  overview.names = names.flatMap((name) => {
    const own = plans.filter((p) => p.buildingName === name)
    const ids = new Set(own.map((p) => p.id))
    const spots = planGeometryByFloor[floor].filter((g) => ids.has(g.planId)).flatMap((g) => g.labels.map((l): Vec => [l.x, l.y]))
    const at = nameSpot(own, spots)
    return at ? [{ name, at }] : []
  })
  return [
    overview,
    ...names.map((name) => {
      const own = plans.filter((p) => p.buildingName === name)
      return {
        key: name,
        title: `${name} · ${floorLabels[floor]}`,
        subtitle: [...new Set(own.map(storeyOf))].join(", "),
        ...fitSheet(own.flatMap(mapRings), own[0].frame.angle, BUILDING_MARGIN),
      }
    }),
  ]
}

function ScaleBar({ mmPerUnit }: { mmPerUnit: number }) {
  const mmPerMetre = mmPerUnit / GROUND_METRES_PER_UNIT
  const metres = SCALE_BARS_M.find((m) => m * mmPerMetre >= 18) ?? SCALE_BARS_M[SCALE_BARS_M.length - 1]
  const length = metres * mmPerMetre
  return (
    <svg width={`${length + 2}mm`} height="5mm" viewBox={`-1 0 ${length + 2} 5`} aria-label={`Maßstabsleiste: ${metres} m`} role="img">
      <rect x={0} y={1} width={length / 2} height={1.2} fill="currentColor" />
      <rect x={length / 2} y={1} width={length / 2} height={1.2} fill="none" stroke="currentColor" strokeWidth={0.25} />
      <text x={0} y={4.6} fontSize={2.4} fill="currentColor">
        0
      </text>
      <text x={length} y={4.6} fontSize={2.4} textAnchor="end" fill="currentColor">
        {metres} m
      </text>
    </svg>
  )
}

function NorthArrow({ rotation }: { rotation: number }) {
  return (
    <svg width="9mm" height="9mm" viewBox="-5 -5 10 10" aria-label="Norden" role="img">
      <g transform={`rotate(${northOnSheet(rotation)})`}>
        <path d="M 0 -4.4 L 1.7 1.2 L 0 0.3 L -1.7 1.2 Z" fill="currentColor" />
        <text y={4.4} fontSize={2.6} textAnchor="middle" fill="currentColor" fontWeight={700}>
          N
        </text>
      </g>
    </svg>
  )
}

function SheetPage({ sheet, floor }: { sheet: Sheet; floor: Floor }) {
  const svgRef = useRef<SVGSVGElement>(null)
  // room names that would be too small on paper
  useLayoutEffect(() => {
    for (const label of svgRef.current?.querySelectorAll<SVGTextElement>("text[data-label-size]") ?? []) {
      label.style.display = Number(label.dataset.labelSize) * sheet.mmPerUnit < MIN_LABEL_MM ? "none" : ""
    }
  }, [sheet.mmPerUnit])
  const unitsPerPx = 1 / (sheet.mmPerUnit * PX_PER_MM)
  const { x, y, w, h } = sheet.view
  return (
    <section className="plan-paper print-sheet mx-auto flex w-full max-w-[277mm] flex-col gap-[2mm] rounded-md p-[4mm] shadow-lg print:max-w-none print:rounded-none print:p-0 print:shadow-none">
      <header className="flex items-end justify-between gap-4 border-b border-neutral-300 pb-[1.5mm]">
        <div>
          <p className="text-[8pt] text-neutral-500">Gymnasium Wandlitz · Schulplan</p>
          <h2 className="text-[15pt] font-bold leading-tight">{sheet.title}</h2>
        </div>
        <p className="text-right text-[8pt] leading-snug text-neutral-500">
          {sheet.subtitle}
          <br />
          Stand {MAP_STAND.date}
        </p>
      </header>
      <svg
        ref={svgRef}
        viewBox={`${x} ${y} ${w} ${h}`}
        className="block h-auto w-full"
        style={{ "--map-bg": "#fff", [MAP_ZOOM_VAR]: OUTLINE_ZOOM, [MAP_UNIT_VAR]: String(unitsPerPx) } as CSSProperties}
        role="img"
        aria-label={`Plan: ${sheet.title}`}
      >
        <g transform={`rotate(${sheet.rotation})`}>
          <OutdoorLayer floor={floor} onSelect={noop} basemap={false} />
          <FootprintLayer floor={floor} />
          <OutdoorLabelLayer rotation={sheet.rotation} unitsPerPx={unitsPerPx} basemap={false} />
          <ShapeLayer floor={floor} selected={null} onSelect={noop} />
          <PlanLayer floor={floor} lod={2} rotation={sheet.rotation} />
          {sheet.names?.map(({ name, at: [nx, ny] }) => (
            <text
              key={name}
              x={nx}
              y={ny}
              transform={`rotate(${-sheet.rotation} ${nx} ${ny})`}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={BUILDING_NAME_MM / sheet.mmPerUnit}
              fontWeight={700}
              fill="#1c1c1c"
              stroke="#fff"
              strokeWidth={(0.9 * BUILDING_NAME_MM) / 3.6 / sheet.mmPerUnit}
              strokeLinejoin="round"
              paintOrder="stroke"
            >
              {name}
            </text>
          ))}
        </g>
      </svg>
      <footer className="flex items-center justify-between gap-4 text-[7pt] leading-snug text-neutral-500">
        <ScaleBar mmPerUnit={sheet.mmPerUnit} />
        <p className="max-w-[190mm] text-center">
          Orientierungsplan, kein Flucht- und Rettungsplan. Gezeichnet nach {MAP_STAND.sources} (Luftbilder,
          Höhenmodell und Liegenschaftskarte: {MAP_STAND.survey.owner}, {MAP_STAND.survey.licence.label}, {MAP_STAND.survey.note}); Umgebung teils nach{" "}
          {PLACES_ATTRIBUTION.label}.
        </p>
        <NorthArrow rotation={sheet.rotation} />
      </footer>
    </section>
  )
}

export function SchoolMapPrint({ floor }: { floor: Floor }) {
  const sheets = sheetsFor(floor)
  return (
    <main className="min-h-page bg-background px-4 py-8 print:min-h-0 print:bg-white print:p-0">
      {/* nur diese Seite: A4 quer */}
      <style>{"@page { size: A4 landscape; margin: 10mm; }"}</style>
      <div className="print-hide mx-auto mb-6 flex max-w-[277mm] flex-wrap items-center justify-between gap-3">
        <Link href="/schulplan" className="inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Zurück zum Schulplan</span>
        </Link>
        <nav aria-label="Ebene" className="flex gap-1 rounded-lg border border-border bg-card p-1">
          {([1, 2, 3] as Floor[]).map((f) => (
            <Link
              key={f}
              href={`/schulplan/drucken?ebene=${f - 1}`}
              aria-current={f === floor ? "page" : undefined}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm transition-colors",
                f === floor ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              {floorLabels[f]}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          Drucken ({sheets.length} {sheets.length === 1 ? "Seite" : "Seiten"})
        </button>
      </div>
      <h1 className="sr-only">Schulplan zum Drucken: {floorLabels[floor]}</h1>
      <div className="flex flex-col gap-8 print:block">
        {/* key with the level: otherwise a sheet of the same scale would not hide the small names of the new level */}
        {sheets.map((s) => (
          <SheetPage key={`${floor}-${s.key}`} sheet={s} floor={floor} />
        ))}
      </div>
    </main>
  )
}
