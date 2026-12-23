"use client"

import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"
import { preconnect } from "react-dom"
import dynamic from "next/dynamic"
import Link from "next/link"
import {
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2,
  MoreVertical,
  Route as RouteIcon,
  Search,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"

import {
  DEFAULT_VIEWPORT_HEIGHT,
  MAX_ZOOM,
  MIN_ZOOM,
  NORTH_UP_ROTATION,
  SVG_VIEWBOX,
  SVG_VIEWBOX_HEIGHT,
  SVG_VIEWBOX_WIDTH,
  DEFAULT_FLOOR,
  floorLabels,
  floorNumbers,
  mapScale,
} from "@/lib/school-map/constants"
import { buildingName, buildingsById } from "@/lib/school-map/data"
import { getFloorDetails, searchBuildings } from "@/lib/school-map/search"
import type { BuildingId, Floor, SearchResult } from "@/lib/school-map/types"
import {
  DEFAULT_VIEW,
  clampPan,
  getTouchAngle,
  getTouchDist,
  getTouchMid,
  isDefaultView,
  normalizeAngle,
  flight,
  rotateAt,
  viewAt,
  viewCentre,
  zoomAt,
  type MapView,
} from "@/lib/school-map/zoom"
import { planLod } from "@/lib/school-map/plan/style"
import { levelContents } from "@/lib/school-map/plan"
import { HerePin, MAP_UNIT_VAR, MAP_ZOOM_VAR, PlacePin, SchoolPin, fadePlanLabels } from "@/lib/school-map/render"
import { KIOSK_IDLE_MS, LARGE_UI_FONT_SIZE, readKiosk, wantsLargeUi, type Kiosk } from "@/lib/school-map/kiosk"
import { PLACES_ATTRIBUTION, loadPlaces, searchPlaces, type Place, type PlaceIndex, type PlaceKind } from "@/lib/school-map/places"
import { PlaceDetails, placeSubtitle } from "@/components/school-map-place"
import { FootprintLayer, OutdoorLabelLayer, OutdoorLayer, OverlayLayer, PlanLayer, ShapeLayer } from "@/lib/school-map/layers"
import { useBottomSheet } from "@/lib/school-map/use-bottom-sheet"
import { SelectionDetails, levelText, selectionSubtitle, selectionTitle } from "@/components/school-map-details"
import {
  LivePositionPin,
  RouteLayer,
  RoutePlanner,
  RouteStepBar,
  formatDuration,
  reachedStep,
  routeKey,
  useLivePosition,
  type LivePosition,
  type RouteState,
} from "@/components/school-map-route"
import type { Vec } from "@/lib/school-map/plan/types"
import type { RouteResult } from "@/lib/school-map/nav"
import { DESIGN_EVENT } from "@/lib/design"
import { TILE_ORIGIN, TileLayer, type TileGeometry } from "@/lib/school-map/tiles"
import { isOutsidePoint, placePointId } from "@/lib/school-map/route-points"
import { MapAttribution, MapSources } from "@/components/school-map-attribution"

// Entwicklermodus (IDs aller Formen): wird erst geladen, wenn ihn jemand einschaltet; ohne ihn läuft die Karte weiter
const SchoolMapDev = dynamic(
  () => import("@/components/school-map-dev").then((m) => m.SchoolMapDev).catch(() => () => null),
  { ssr: false }
)

const clampZoom = (z: number) => Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, z))
const angleOf = (x: number, y: number) => (Math.atan2(y, x) * 180) / Math.PI
const isMapControl = (target: EventTarget | null) =>
  target instanceof Element && Boolean(target.closest("[data-map-control]"))

// round floating map buttons: a 44 px touch target around a small visible face
const MAP_BUTTON = "group flex h-11 w-11 items-center justify-center rounded-full outline-none"
const MAP_BUTTON_FACE = cn(
  "flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card/90 text-muted-foreground",
  "shadow-md backdrop-blur-sm transition-colors duration-200",
  "group-hover:bg-secondary group-hover:text-foreground group-focus-visible:ring-2 group-focus-visible:ring-ring"
)
// the compass only shows while the map is turned away from north by more than this (degrees); the default view
// (0°) is 0.53° away from north and needs no compass
const NORTH_TOLERANCE = 0.6
// a zoom or pan gesture counts as finished after this pause (ms); only then React renders the new view
const VIEW_SETTLE_MS = 150
// after this pause (ms) the browser draws the resting plan again, now sharply. Firefox treats a layer as moving for up to
// 400 ms and would draw it coarsely before (150 ms was too early, 300 ms worked)
const REDRAW_REST_MS = 500
// keyboard zoom: factor per key press and length of its short animation (ms)
const KEY_ZOOM_FACTOR = 1.5
const KEY_ZOOM_MS = 180
const MAP_KEYS_HINT = "Pfeiltasten verschieben · + / − zoomen · Bild ↑/↓ Ebene · Pos1 zur Schule · N Norden"
// fitting a route or selection zooms in at most this far (px per map unit; a phone stops at maxZoom long before)
const FIT_MAX_PPU = 20
// from this width of the map (px) on, the developer mode's panel lies on it without covering its middle
const DEV_FLOAT_FROM = 880
// wide screens (Tailwind xl): map and details side by side – embedded as two columns, in full screen with a side panel
const WIDE_QUERY = "(min-width: 1280px)"
const subscribeWide = (onChange: () => void) => {
  const query = window.matchMedia(WIDE_QUERY)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

// one entry of the search list: a result of the school map or a place in Wandlitz
type SearchOption = { key: string; school: SearchResult; place?: undefined } | { key: string; place: Place; school?: undefined }

// scale (screen px per map unit) when flying to a place: a village wide, a house close
const PLACE_SCALE: Record<PlaceKind, number> = {
  ort: 0.08,
  natur: 0.15,
  strasse: 0.6,
  bahn: 1.5,
  bus: 2,
  laden: 2,
  einrichtung: 2,
  adresse: 2.5,
}

export function SchoolMap() {
  // Verbindung zum Kachel-Server schon beim Laden der Seite aufbauen (spart beim ersten Bild eine Runde)
  preconnect(TILE_ORIGIN)
  const [selected, setSelected] = useState<BuildingId | null>(null)
  const [floor, setFloor] = useState<Floor>(DEFAULT_FLOOR)
  // after a level change: a short note what lies on the new level (the buildings stand on a slope, so level 0 is the
  // basement of Haus 1/2 but the ground floor of Haus 3, the Mensa and the sports hall)
  const [levelHint, setLevelHint] = useState<Floor | null>(null)
  const hintFloorRef = useRef(floor)
  useEffect(() => {
    if (hintFloorRef.current === floor) return
    hintFloorRef.current = floor
    setLevelHint(floor)
    const timer = window.setTimeout(() => setLevelHint(null), 4500)
    return () => window.clearTimeout(timer)
  }, [floor])

  const [query, setQuery] = useState("")
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  const searchWrapperRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  // Orte in Wandlitz (OpenStreetMap): erst bei der ersten Suche geladen; ein gewählter Ort ersetzt die Auswahl im Plan
  const [placeIndex, setPlaceIndex] = useState<PlaceIndex | null>(null)
  const [placesFailed, setPlacesFailed] = useState(false)
  const [place, setPlace] = useState<Place | null>(null)
  const pendingPlaceRef = useRef<Place | null>(null)
  const ensurePlaces = useCallback(() => {
    if (placeIndex) return
    loadPlaces().then(setPlaceIndex, () => setPlacesFailed(true))
  }, [placeIndex])

  // Route: Start, Ziel, ohne Treppen; das Ergebnis gehört zu einem Schlüssel aus diesen drei (veraltet = „wird berechnet“)
  const [isRouteOpen, setIsRouteOpen] = useState(false)
  // Infobildschirm (?kiosk=1): Vollbild, „Sie sind hier“, Routen von dort, Rückkehr zum Start ohne Bedienung
  const [kiosk, setKiosk] = useState<Kiosk | null>(null)
  const [routeFrom, setRouteFrom] = useState<string | null>(null)
  const [routeTo, setRouteTo] = useState<string | null>(null)
  const [stepFree, setStepFree] = useState(false)
  const [routeState, setRouteState] = useState<RouteState>(null)
  const [activeStep, setActiveStep] = useState<number | null>(null)
  const [tracking, setTracking] = useState(false)
  const floorRef = useRef(floor)
  useEffect(() => {
    floorRef.current = floor
  }, [floor])

  // Entwicklermodus: ?dev=1 im Link oder Taste D auf der Karte
  const [isDev, setIsDev] = useState(false)
  useEffect(() => {
    const read = () => {
      if (new URLSearchParams(window.location.search).get("dev") === "1") setIsDev(true)
    }
    read()
  }, [])
  const switchDev = useCallback((on: boolean) => {
    setIsDev(on)
    const url = new URL(window.location.href)
    if (on) url.searchParams.set("dev", "1")
    else url.searchParams.delete("dev")
    window.history.replaceState(window.history.state, "", url.href)
  }, [])

  const [isExpandToggled, setIsExpandToggled] = useState(false)
  const [isOptionsMenuOpen, setIsOptionsMenuOpen] = useState(false)
  const [showProtectiveEquipment, setShowProtectiveEquipment] = useState(false)
  const optionsMenuRef = useRef<HTMLDivElement>(null)

  // Ansicht: Zoom, Verschiebung (px) und Drehung (Grad, im Uhrzeigersinn). Die Standardansicht
  // (Zoom 1, keine Verschiebung, keine Drehung) zeigt genau den viewBox-Ausschnitt.
  const [view, setView] = useState<MapView>(DEFAULT_VIEW)
  const viewRef = useRef<MapView>(DEFAULT_VIEW)
  const { zoom, rotation } = view
  const [unitPx, setUnitPx] = useState(0)
  // Detailstufe der Pläne nach der Größe auf dem Bildschirm: ein Tablet oder ein großer Monitor zeigt mehr schon bei Zoom 1
  const lod = unitPx > 0 ? planLod(zoom * unitPx) : 0
  // 2 = alles, 1 = ohne Beschriftungen und Schilder, 0 = nur Umrisse und eine Marke für die Schule
  const scale = unitPx > 0 ? mapScale(zoom * unitPx) : 2

  const containerRef = useRef<HTMLDivElement>(null)
  const layerRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const mapShiftRef = useRef(0)
  const animationRef = useRef<number | null>(null)

  const dragRef = useRef<{ mode: "pan" | "rotate"; x: number; y: number; angle: number; moved: number } | null>(null)
  const pinchRef = useRef<{ dist: number; angle: number; mid: { x: number; y: number }; rotating: boolean; twist: number } | null>(null)
  const touchPanRef = useRef<{ x: number; y: number; moved: number } | null>(null)
  const suppressClickRef = useRef(false)
  const compassRef = useRef<{ cx: number; cy: number; sx: number; sy: number; angle: number; moved: boolean } | null>(null)
  const compassDraggedRef = useRef(false)
  const [isCompassHeld, setIsCompassHeld] = useState(false)
  const showCompass = isCompassHeld || Math.abs(normalizeAngle(rotation - NORTH_UP_ROTATION)) >= NORTH_TOLERANCE
  const pendingRevealRef = useRef<BuildingId | null>(null)

  const [viewportWidth, setViewportWidth] = useState(0)
  const [windowHeight, setWindowHeight] = useState(0)
  const [searchBottom, setSearchBottom] = useState(0)

  // Vollbild: Karte über den ganzen Bildschirm, Details als ziehbares Bottom-Sheet – auf breiten Bildschirmen
  // (PC-Monitor, Smartboard, Infobildschirm) als feste Seitenleiste rechts neben der Karte.
  const isFullscreen = isExpandToggled
  const isWide = useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE_QUERY).matches, () => false)
  const sidePanel = isFullscreen && isWide

  // eine neue Route oder Auswahl holt das Sheet hoch
  const sheet = useBottomSheet({
    enabled: isFullscreen && !sidePanel,
    viewportHeight: windowHeight,
    selection: isRouteOpen ? `route|${routeFrom}|${routeTo}|${selected}` : place ? `ort|${place.key}` : selected,
  })
  // wie viel der Karte unten vom Sheet bedeckt ist (die Seitenleiste bedeckt nichts: die Karte endet links von ihr)
  const sheetHeight = sidePanel ? 0 : sheet.visibleHeight
  const keysHintId = useId()

  // Auch beim Wechsel in den Vollbildmodus neu messen – z. B. wenn sich die
  // Fensterhöhe seit dem letzten resize-Ereignis geändert hat. Im App-Design endet
  // die Vollbild-Karte über der Leiste unten, daher zählt deren Unterkante.
  useEffect(() => {
    const update = () => {
      const viewport = window.visualViewport?.height ?? window.innerHeight
      const root = isFullscreen ? rootRef.current?.getBoundingClientRect().bottom : undefined
      setWindowHeight(root ? Math.min(viewport, root) : viewport)
    }
    update()
    window.addEventListener("resize", update)
    window.addEventListener("orientationchange", update)
    window.addEventListener(DESIGN_EVENT, update)
    window.visualViewport?.addEventListener("resize", update)
    return () => {
      window.removeEventListener("resize", update)
      window.removeEventListener("orientationchange", update)
      window.removeEventListener(DESIGN_EVENT, update)
      window.visualViewport?.removeEventListener("resize", update)
    }
  }, [isFullscreen])

  useEffect(() => {
    const el = containerRef.current
    if (!el || typeof ResizeObserver === "undefined") return

    const updateWidth = () => {
      const next = el.getBoundingClientRect().width
      setViewportWidth((prev) => (Math.abs(prev - next) > 0.5 ? next : prev))
    }

    updateWidth()
    const observer = new ResizeObserver(updateWidth)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Untere Kante der Suchleiste: im Vollbild die obere Grenze der sichtbaren Karte.
  useEffect(() => {
    const el = searchWrapperRef.current
    if (!el || typeof ResizeObserver === "undefined") return

    const updateBottom = () => {
      const next = el.getBoundingClientRect().bottom
      setSearchBottom((prev) => (Math.abs(prev - next) > 0.5 ? next : prev))
    }

    updateBottom()
    const observer = new ResizeObserver(updateBottom)
    observer.observe(el)
    return () => observer.disconnect()
  }, [isFullscreen, windowHeight])

  const baseViewportHeight =
    viewportWidth > 0
      ? (viewportWidth * SVG_VIEWBOX_HEIGHT) / SVG_VIEWBOX_WIDTH
      : DEFAULT_VIEWPORT_HEIGHT

  const handleFloorChange = useCallback(
    (newFloor: Floor) => {
      setFloor(newFloor)
      if (selected && !buildingsById[selected].floors[newFloor].clickable) setSelected(null)
    },
    [selected]
  )

  const handleSelect = useCallback(
    (id: BuildingId) => {
      if (!buildingsById[id].floors[floor].clickable) return
      setPlace(null)
      setSelected((prev) => (prev === id ? null : id))
    },
    [floor]
  )

  // a room or building picked in the details (room list, building of a room): select it and bring it into view
  const handleDetailsSelect = useCallback(
    (id: BuildingId) => {
      if (!buildingsById[id].floors[floor].clickable) return
      pendingRevealRef.current = id
      setPlace(null)
      setSelected(id)
      if (!isFullscreen) containerRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" })
    },
    [floor, isFullscreen]
  )

  const selectedDetails = useMemo(() => {
    if (!selected) return null
    return getFloorDetails(buildingsById[selected], floor)
  }, [selected, floor])

  const searchResults = useMemo(() => searchBuildings(query, floor), [query, floor])
  // die Schule zuerst, dann bis zu 8 Orte (5, wenn die Schule schon viel liefert)
  const placeResults = useMemo(
    () => (placeIndex ? searchPlaces(placeIndex, query, searchResults.length > 4 ? 5 : 8) : []),
    [placeIndex, query, searchResults.length]
  )
  const searchOptions = useMemo<SearchOption[]>(
    () => [
      ...searchResults.map((r) => ({ key: r.key, school: r })),
      ...placeResults.map((p) => ({ key: `ort-${p.key}`, place: p })),
    ],
    [searchResults, placeResults]
  )

  const closeSearchResults = useCallback(() => {
    setIsSearchOpen(false)
    setActiveIndex(-1)
  }, [])

  const handleResultSelect = useCallback((result: SearchResult) => {
    setFloor(result.floor)
    setPlace(null)
    setSelected(result.id)
    pendingRevealRef.current = result.id
    setQuery("")
    setIsSearchOpen(false)
    setActiveIndex(-1)
    searchInputRef.current?.blur()
  }, [])

  // die mit den Pfeiltasten gewählte Zeile bleibt in der (scrollbaren) Liste sichtbar
  useEffect(() => {
    const option = activeIndex >= 0 ? searchOptions[activeIndex] : undefined
    if (option) document.getElementById(`suchergebnis-${option.key}`)?.scrollIntoView({ block: "nearest" })
  }, [activeIndex, searchOptions])

  // ein Ort aus der Suche: Auswahl im Plan aufheben, Route schließen, hinfliegen (Effekt weiter unten)
  const handlePlaceSelect = useCallback((next: Place) => {
    pendingPlaceRef.current = next
    setPlace(next)
    setSelected(null)
    setIsRouteOpen(false)
    setQuery("")
    setIsSearchOpen(false)
    setActiveIndex(-1)
    searchInputRef.current?.blur()
  }, [])

  const handleOptionSelect = (option: SearchOption) =>
    option.school ? handleResultSelect(option.school) : handlePlaceSelect(option.place)

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return
    if (e.key === "Escape") return closeSearchResults()
    if (searchOptions.length === 0) return

    if (e.key === "ArrowDown") {
      e.preventDefault()
      setIsSearchOpen(true)
      setActiveIndex((prev) => (prev + 1) % searchOptions.length)
      return
    }

    if (e.key === "ArrowUp") {
      e.preventDefault()
      setIsSearchOpen(true)
      setActiveIndex((prev) => (prev <= 0 ? searchOptions.length - 1 : prev - 1))
      return
    }

    if (e.key === "Enter") {
      e.preventDefault()
      const option = searchOptions[activeIndex >= 0 ? activeIndex : 0]
      if (option) handleOptionSelect(option)
    }
  }

  useEffect(() => {
    if (!isSearchOpen) return

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target
      if (!(target instanceof Node)) return
      if (searchWrapperRef.current?.contains(target)) return
      closeSearchResults()
    }

    document.addEventListener("mousedown", handlePointerDown)
    document.addEventListener("touchstart", handlePointerDown)
    return () => {
      document.removeEventListener("mousedown", handlePointerDown)
      document.removeEventListener("touchstart", handlePointerDown)
    }
  }, [isSearchOpen, closeSearchResults])

  useEffect(() => {
    if (!isOptionsMenuOpen) return

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target
      if (!(target instanceof Node)) return
      if (optionsMenuRef.current?.contains(target)) return
      setIsOptionsMenuOpen(false)
    }

    document.addEventListener("mousedown", handlePointerDown)
    document.addEventListener("touchstart", handlePointerDown)
    return () => {
      document.removeEventListener("mousedown", handlePointerDown)
      document.removeEventListener("touchstart", handlePointerDown)
    }
  }, [isOptionsMenuOpen])

  // Pixel je Karteneinheit bei Zoom 1 (die SVG passt den viewBox ein)
  const getUnit = useCallback(() => {
    const layer = layerRef.current
    if (!layer) return 0
    return Math.min(layer.offsetWidth / SVG_VIEWBOX.width, layer.offsetHeight / SVG_VIEWBOX.height)
  }, [])

  // Bildschirmpunkt, um den gezoomt und gedreht wird (Mitte der Kartenebene ohne Transform)
  const getOrigin = useCallback(() => {
    const container = containerRef.current
    const layer = layerRef.current
    if (!container || !layer) return null
    const rect = container.getBoundingClientRect()
    return {
      x: rect.left + layer.offsetWidth / 2,
      y: rect.top + mapShiftRef.current + layer.offsetHeight / 2,
    }
  }, [])

  // Ansicht direkt am DOM: Transform der Kartenebene plus die CSS-Variablen für die Strichstärke der Gebäude und die
  // Größe der Außenbeschriftungen. Ein Gesten-Schritt kostet so nur ein paar Stil-Zuweisungen, kein React-Render.
  const shapesRef = useRef<SVGGElement>(null)
  const overlayRef = useRef<SVGGElement>(null)
  const labelsRef = useRef<SVGGElement>(null)
  const planRef = useRef<SVGGElement>(null)
  const routeRef = useRef<SVGGElement>(null)
  const markersRef = useRef<SVGGElement>(null)
  // Ebene des Entwicklermodus: als Ref für applyView, als Zustand, damit er hineinzeichnen kann
  const devRef = useRef<SVGGElement | null>(null)
  const [devLayer, setDevLayer] = useState<SVGGElement | null>(null)
  const holdDevLayer = useCallback((el: SVGGElement | null) => {
    devRef.current = el
    setDevLayer(el)
  }, [])

  // Hintergrundkarte (basemap.de) unter dem Plan: eigene Ebene, folgt jeder Ansicht (lib/school-map/tiles.ts)
  const tilesRef = useRef<HTMLDivElement>(null)
  const tileLayerRef = useRef<TileLayer | null>(null)
  // ohne Kacheln (offline, Server nicht erreichbar) zeichnet der Plan die Straßen an der Schule selbst
  const [basemap, setBasemap] = useState(true)
  // Lage der Planebene in den Koordinaten der Kachel-Ebene (beide liegen im selben verschobenen Rahmen)
  const getTileGeometry = useCallback((): TileGeometry | null => {
    const container = containerRef.current
    const layer = layerRef.current
    if (!container || !layer) return null
    const shift = mapShiftRef.current
    return {
      centre: { x: layer.offsetLeft + layer.offsetWidth / 2, y: layer.offsetTop + layer.offsetHeight / 2 },
      unit: getUnit(),
      visible: { left: 0, top: -shift, right: container.clientWidth, bottom: container.clientHeight - shift },
    }
  }, [getUnit])

  // `will-change: transform` hält Bewegungen flüssig, macht den ruhenden Plan aber unscharf: Chrome vergrößert nach dem
  // Zoomen nur das alte Bild. Ruht die Karte, fällt der Hinweis darum für ein Bild weg, das zeichnet neu. Dann kommt er
  // wieder, sonst stockt auf langsamen Geräten der Anfang jeder Bewegung (perf-handy.ts, 20.12.2026). Firefox zeichnet
  // mit dem Hinweis immer gröber, dort bleibt er in Ruhe weg.
  const movedViewRef = useRef<MapView>(DEFAULT_VIEW)
  const drawnZoomRef = useRef(DEFAULT_VIEW.zoom)
  const restTimerRef = useRef<number | undefined>(undefined)
  const moveLayer = useCallback((layer: HTMLDivElement, v: MapView) => {
    layer.style.transform = `translate(${v.pan.x}px, ${v.pan.y}px) rotate(${v.rotation}deg) scale(${v.zoom})`
    if (movedViewRef.current === v) return
    movedViewRef.current = v
    layer.style.willChange = "transform"
    window.clearTimeout(restTimerRef.current)
    restTimerRef.current = window.setTimeout(() => {
      const firefox = navigator.userAgent.includes("Firefox/")
      if (!firefox && drawnZoomRef.current === v.zoom) return
      drawnZoomRef.current = v.zoom
      layer.style.willChange = "auto"
      if (firefox) return
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          layer.style.willChange = "transform"
        })
      )
    }, REDRAW_REST_MS)
  }, [])
  useEffect(() => () => window.clearTimeout(restTimerRef.current), [])

  const applyView = useCallback(
    (v: MapView) => {
      if (layerRef.current) moveLayer(layerRef.current, v)
      const tileGeometry = tileLayerRef.current && getTileGeometry()
      if (tileGeometry) tileLayerRef.current?.setView(v, tileGeometry)
      // Strichstärke der Gebäude in Stufen von 2^(1/4): höchstens ±9 % daneben fällt bei 1–2 px nicht auf, erspart dem
      // Browser aber bei den meisten Zoomschritten, alle Umrisse neu zu berechnen (17.12.2026, perf-handy.ts)
      const strokeZoom = String(2 ** (Math.round(Math.log2(v.zoom) * 4) / 4))
      shapesRef.current?.style.setProperty(MAP_ZOOM_VAR, strokeZoom)
      overlayRef.current?.style.setProperty(MAP_ZOOM_VAR, strokeZoom)
      const unit = getUnit()
      labelsRef.current?.style.setProperty(MAP_UNIT_VAR, unit > 0 ? String(1 / (v.zoom * unit)) : "0")
      fadePlanLabels(planRef.current, unit > 0 ? v.zoom * unit : 0)
      routeRef.current?.style.setProperty(MAP_UNIT_VAR, unit > 0 ? String(1 / (v.zoom * unit)) : "0")
      markersRef.current?.style.setProperty(MAP_UNIT_VAR, unit > 0 ? String(1 / (v.zoom * unit)) : "0")
      devRef.current?.style.setProperty(MAP_UNIT_VAR, unit > 0 ? String(1 / (v.zoom * unit)) : "0")
    },
    [getUnit, getTileGeometry, moveLayer]
  )

  useEffect(() => {
    const host = tilesRef.current
    if (!host) return
    const tiles = new TileLayer(host, setBasemap)
    tileLayerRef.current = tiles
    applyView(viewRef.current)
    return () => {
      tiles.destroy()
      tileLayerRef.current = null
    }
  }, [applyView])

  // Die neueste Ansicht steht sofort in viewRef (der nächste Gesten-Schritt baut darauf auf) und am DOM. React
  // bekommt sie nur, wenn sich am Inhalt etwas ändert – einmal pro Bild bei Drehung (Beschriftungen bleiben aufrecht),
  // neuer Detailstufe der Pläne oder beim Verlassen/Erreichen der Standardansicht (Knopf „Zurücksetzen“) – und sonst
  // erst, wenn die Geste ruht (dann werden die Außenbeschriftungen neu verteilt).
  const renderedViewRef = useRef<MapView>(DEFAULT_VIEW)
  const viewFrameRef = useRef<number | null>(null)
  const settleTimerRef = useRef<number | null>(null)
  const flushView = useCallback(() => {
    if (viewFrameRef.current !== null) cancelAnimationFrame(viewFrameRef.current)
    if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current)
    viewFrameRef.current = null
    settleTimerRef.current = null
    if (renderedViewRef.current === viewRef.current) return
    renderedViewRef.current = viewRef.current
    setView(viewRef.current)
  }, [])

  const commitView = useCallback(
    (next: MapView) => {
      const unit = getUnit()
      const v = { ...next, zoom: clampZoom(next.zoom) }
      const clamped = { ...v, pan: clampPan(v, unit) }
      viewRef.current = clamped
      applyView(clamped)
      const shown = renderedViewRef.current
      const changesContent =
        shown.rotation !== clamped.rotation ||
        planLod(shown.zoom * unit) !== planLod(clamped.zoom * unit) ||
        mapScale(shown.zoom * unit) !== mapScale(clamped.zoom * unit) ||
        isDefaultView(shown) !== isDefaultView(clamped)
      if (changesContent) {
        if (viewFrameRef.current === null) viewFrameRef.current = requestAnimationFrame(() => flushView())
        return
      }
      if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current)
      settleTimerRef.current = window.setTimeout(flushView, VIEW_SETTLE_MS)
    },
    [applyView, flushView, getUnit]
  )
  useEffect(
    () => () => {
      if (viewFrameRef.current !== null) cancelAnimationFrame(viewFrameRef.current)
      if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current)
    },
    []
  )

  // Nach jedem Render gilt die neueste Ansicht (React kennt nur die zuletzt übergebene, eine Geste kann weiter sein).
  useLayoutEffect(() => applyView(viewRef.current))

  const cancelAnimation = useCallback(() => {
    if (animationRef.current !== null) cancelAnimationFrame(animationRef.current)
    animationRef.current = null
  }, [])

  const animate = useCallback(
    (frame: (t: number) => MapView, duration = 320) => {
      cancelAnimation()
      const start = performance.now()
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration)
        commitView(frame(1 - Math.pow(1 - t, 3)))
        animationRef.current = t < 1 ? requestAnimationFrame(step) : null
        if (t >= 1) flushView()
      }
      animationRef.current = requestAnimationFrame(step)
    },
    [cancelAnimation, commitView, flushView]
  )

  useEffect(() => cancelAnimation, [cancelAnimation])

  const zoomTowards = useCallback(
    (newZoom: number, clientX: number, clientY: number) => {
      const origin = getOrigin()
      if (!origin) return
      commitView(zoomAt(viewRef.current, clampZoom(newZoom), { x: clientX - origin.x, y: clientY - origin.y }))
    },
    [commitView, getOrigin]
  )

  // dreht um einen Bildschirmpunkt (ohne Angabe: um die Kartenmitte)
  const rotateBy = useCallback(
    (delta: number, clientX?: number, clientY?: number) => {
      const origin = getOrigin()
      if (!origin) return
      const q = clientX === undefined || clientY === undefined ? { x: 0, y: 0 } : { x: clientX - origin.x, y: clientY - origin.y }
      const v = rotateAt(viewRef.current, delta, q)
      commitView({ ...v, rotation: normalizeAngle(v.rotation) })
    },
    [commitView, getOrigin]
  )

  const panBy = useCallback(
    (dx: number, dy: number) => {
      const v = viewRef.current
      commitView({ ...v, pan: { x: v.pan.x + dx, y: v.pan.y + dy } })
    },
    [commitView]
  )

  // Norden nach oben – dreht um die Kartenmitte, Zoom und Ausschnitt bleiben
  const orientNorth = useCallback(() => {
    const from = viewRef.current
    const delta = normalizeAngle(NORTH_UP_ROTATION - from.rotation)
    animate((t) => {
      const v = rotateAt(from, delta * t, { x: 0, y: 0 })
      return t >= 1 ? { ...v, rotation: normalizeAngle(v.rotation) } : v
    })
  }, [animate])

  // Flug zu einer Ansicht (von weit draußen zoomt er unterwegs heraus und wieder hinein)
  const flyTo = useCallback(
    (to: MapView) => {
      const unit = getUnit()
      const size = containerRef.current?.clientWidth ?? 0
      if (!(unit > 0) || !(size > 0)) return commitView(to)
      const { frame, duration } = flight(viewRef.current, to, unit, size)
      // die Kacheln am Ziel schon jetzt laden: sie kommen während des Flugs, statt danach schwarze Flächen zu lassen
      const geometry = getTileGeometry()
      if (geometry) tileLayerRef.current?.prefetch(to, geometry)
      animate(frame, duration)
    },
    [animate, commitView, getUnit, getTileGeometry]
  )

  // zurück zur Standardansicht (wie vor dem Drehen/Verschieben); von weit draußen als Flug zur Schule
  const resetView = useCallback(() => flyTo(DEFAULT_VIEW), [flyTo])

  // ein in der Suche gewählter Ort: hinfliegen, so nah wie seine Art es braucht (Ortsteil weit, Adresse nah)
  useEffect(() => {
    const target = pendingPlaceRef.current
    if (!target || target !== place) return
    pendingPlaceRef.current = null
    const unit = getUnit()
    if (!(unit > 0)) return
    const zoom = clampZoom(PLACE_SCALE[target.kind] / unit)
    flyTo(viewAt({ x: target.at[0], y: target.at[1] }, zoom, viewRef.current.rotation, unit))
    if (!isFullscreen) containerRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" })
  }, [place, flyTo, getUnit, isFullscreen])

  // Beim Wechsel zwischen Vollbild und eingebetteter Ansicht ändert sich das
  // Seitenverhältnis – ein verschobener Ausschnitt würde danach verrutscht wirken.
  // Die Drehung bleibt erhalten.
  // Eine angezeigte Route wird danach neu eingepasst (wenn das Sheet steht).
  const shownRouteRef = useRef<Vec[] | null>(null)
  const refitRef = useRef<(points: Vec[]) => void>(() => {})
  useEffect(() => {
    cancelAnimation()
    viewRef.current = { zoom: 1, pan: { x: 0, y: 0 }, rotation: viewRef.current.rotation }
    flushView()
    const points = shownRouteRef.current
    if (!points) return
    const timer = window.setTimeout(() => refitRef.current(points), 350)
    return () => window.clearTimeout(timer)
  }, [isFullscreen, cancelAnimation, flushView])

  // Maßstab für die Beschriftung der Außenanlagen (bleibt auf dem Bildschirm gleich groß)
  useEffect(() => {
    const el = layerRef.current
    if (!el || typeof ResizeObserver === "undefined") return
    const update = () => setUnitPx(getUnit())
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [getUnit, isFullscreen])

  // Im Vollbild scrollt nur noch das Sheet, nicht die Seite dahinter.
  useEffect(() => {
    if (!isFullscreen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      if (isSearchOpen && query.trim().length > 0) return
      setIsExpandToggled(false)
    }
    window.addEventListener("keydown", handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [isFullscreen, isSearchOpen, query])

  // ganz eingeklappt → Titelzeile, aufgezogen → Titelzeile, sonst ganz auf
  const toggleSheet = useCallback(() => {
    if (sheet.isMinimized) sheet.restore()
    else if (sheet.isExpanded) sheet.collapse()
    else sheet.expand()
  }, [sheet])

  // Ein Tipp auf die Kopfzeile klappt das Sheet um; ein Ziehen darf das nicht auslösen.
  const sheetTapStartRef = useRef<{ x: number; y: number } | null>(null)
  const handleSheetHeaderClick = useCallback(
    (e: React.MouseEvent) => {
      const start = sheetTapStartRef.current
      sheetTapStartRef.current = null
      if (!start) return
      if (Math.abs(e.clientX - start.x) > 6 || Math.abs(e.clientY - start.y) > 6) return
      toggleSheet()
    },
    [toggleSheet]
  )

  const handleWheel = useCallback(
    (e: WheelEvent) => {
      e.preventDefault()
      cancelAnimation()
      // Werte in Pixel: Firefox meldet beim Mausrad teils Zeilen, selten kommen ganze Seiten
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? (containerRef.current?.clientHeight ?? 800) : 1
      // Umschalt + Mausrad dreht die Karte um den Mauszeiger
      if (e.shiftKey) {
        rotateBy((e.deltaY || e.deltaX) * unit * 0.15, e.clientX, e.clientY)
        return
      }
      // Trackpad-Pinch kommt als Mausrad mit Strg (Chrome, Edge, Firefox) – kleine Werte, also stärker gewichtet;
      // ein einzelner Schritt zoomt höchstens um den Faktor e^0,5
      const delta = Math.max(-0.5, Math.min(0.5, -e.deltaY * unit * (e.ctrlKey ? 0.01 : 0.0015)))
      zoomTowards(viewRef.current.zoom * Math.exp(delta), e.clientX, e.clientY)
    },
    [cancelAnimation, rotateBy, zoomTowards]
  )

  // Linke Maustaste: verschieben (bei jedem Zoom). Rechte Maustaste oder Strg/⌘ + linke Taste: drehen.
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.button !== 0 && e.button !== 2) return
      cancelAnimation()
      suppressClickRef.current = false
      const origin = getOrigin()
      dragRef.current = {
        mode: e.button === 2 || e.ctrlKey || e.metaKey ? "rotate" : "pan",
        x: e.clientX,
        y: e.clientY,
        angle: origin ? angleOf(e.clientX - origin.x, e.clientY - origin.y) : 0,
        moved: 0,
      }
    },
    [cancelAnimation, getOrigin]
  )

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      const drag = dragRef.current
      if (!drag) return
      const dx = e.clientX - drag.x
      const dy = e.clientY - drag.y
      drag.x = e.clientX
      drag.y = e.clientY
      drag.moved += Math.abs(dx) + Math.abs(dy)
      // nach einem Ziehen soll das Loslassen keinen Raum auswählen
      if (drag.moved > 4) suppressClickRef.current = true
      if (drag.mode === "pan") {
        panBy(dx, dy)
        return
      }
      const origin = getOrigin()
      if (!origin) return
      const angle = angleOf(e.clientX - origin.x, e.clientY - origin.y)
      const delta = normalizeAngle(angle - drag.angle)
      drag.angle = angle
      rotateBy(delta)
    }
    const handleUp = () => {
      // Ende der Geste: React bekommt die Ansicht sofort, nicht erst nach der Ruhepause
      if (dragRef.current) flushView()
      dragRef.current = null
    }
    window.addEventListener("mousemove", handleMove)
    window.addEventListener("mouseup", handleUp)
    return () => {
      window.removeEventListener("mousemove", handleMove)
      window.removeEventListener("mouseup", handleUp)
    }
  }, [flushView, getOrigin, panBy, rotateBy])

  const isEventInsideCard = (target: EventTarget | null) => {
    if (!(target instanceof Node)) return false
    return Boolean(cardRef.current?.contains(target))
  }

  const startTouchPan = (touch: Touch) => {
    touchPanRef.current = { x: touch.clientX, y: touch.clientY, moved: 0 }
  }

  // Ein Finger verschiebt, zwei Finger zoomen, verschieben und drehen (Drehen erst ab 12° Verdrehung,
  // damit ein reines Zoomen die Karte nicht schief stellt).
  const handleTouchStart = useCallback(
    (e: TouchEvent) => {
      if (e.touches.length === 2) {
        e.preventDefault()
        cancelAnimation()
        touchPanRef.current = null
        pinchRef.current = {
          dist: getTouchDist(e.touches),
          angle: getTouchAngle(e.touches),
          mid: getTouchMid(e.touches),
          rotating: false,
          twist: 0,
        }
        return
      }

      if (e.touches.length === 1 && isEventInsideCard(e.target) && !isMapControl(e.target)) {
        cancelAnimation()
        suppressClickRef.current = false
        startTouchPan(e.touches[0])
      }
    },
    [cancelAnimation]
  )

  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      const pinch = pinchRef.current
      if (e.touches.length === 2 && pinch) {
        e.preventDefault()
        const origin = getOrigin()
        if (!origin) return
        const dist = getTouchDist(e.touches)
        const angle = getTouchAngle(e.touches)
        const mid = getTouchMid(e.touches)
        const q = { x: mid.x - origin.x, y: mid.y - origin.y }

        let v = viewRef.current
        v = { ...v, pan: { x: v.pan.x + mid.x - pinch.mid.x, y: v.pan.y + mid.y - pinch.mid.y } }
        v = zoomAt(v, clampZoom((v.zoom * dist) / Math.max(pinch.dist, 1)), q)
        const delta = normalizeAngle(angle - pinch.angle)
        if (!pinch.rotating) {
          pinch.twist += delta
          if (Math.abs(pinch.twist) > 12) pinch.rotating = true
        } else if (delta !== 0) {
          v = rotateAt(v, delta, q)
          v = { ...v, rotation: normalizeAngle(v.rotation) }
        }
        commitView(v)
        pinch.dist = dist
        pinch.angle = angle
        pinch.mid = mid
        suppressClickRef.current = true
        return
      }

      const touchPan = touchPanRef.current
      if (e.touches.length === 1 && touchPan) {
        e.preventDefault()
        const touch = e.touches[0]
        const dx = touch.clientX - touchPan.x
        const dy = touch.clientY - touchPan.y
        touchPan.x = touch.clientX
        touchPan.y = touch.clientY
        touchPan.moved += Math.abs(dx) + Math.abs(dy)
        if (touchPan.moved > 6) suppressClickRef.current = true
        panBy(dx, dy)
      }
    },
    [commitView, getOrigin, panBy]
  )

  const handleTouchEnd = useCallback((e: TouchEvent) => {
    if (e.touches.length < 2 && pinchRef.current) {
      pinchRef.current = null
      // nach dem Zoomen mit dem verbleibenden Finger weiter verschieben
      if (e.touches.length === 1) startTouchPan(e.touches[0])
    }
    if (e.touches.length === 0) {
      touchPanRef.current = null
      flushView()
    }
  }, [flushView])

  useEffect(() => {
    const wheelEl = containerRef.current
    if (wheelEl) wheelEl.addEventListener("wheel", handleWheel, { passive: false })
    window.addEventListener("touchstart", handleTouchStart, { passive: false })
    window.addEventListener("touchmove", handleTouchMove, { passive: false })
    window.addEventListener("touchend", handleTouchEnd, { passive: true })
    window.addEventListener("touchcancel", handleTouchEnd, { passive: true })

    return () => {
      if (wheelEl) wheelEl.removeEventListener("wheel", handleWheel)
      window.removeEventListener("touchstart", handleTouchStart)
      window.removeEventListener("touchmove", handleTouchMove)
      window.removeEventListener("touchend", handleTouchEnd)
      window.removeEventListener("touchcancel", handleTouchEnd)
    }
  }, [handleWheel, handleTouchStart, handleTouchMove, handleTouchEnd])

  // Safari (macOS) meldet den Trackpad-Pinch als eigene Gesten-Ereignisse; ohne preventDefault zoomt es die ganze
  // Seite. Auf Touch-Geräten zoomen die Touch-Ereignisse, dort werden die Gesten nur abgefangen.
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    let lastScale = 1
    const start = (e: Event) => {
      e.preventDefault()
      lastScale = 1
      cancelAnimation()
    }
    const change = (e: Event) => {
      e.preventDefault()
      const g = e as Event & { scale?: number; clientX?: number; clientY?: number }
      if (pinchRef.current || touchPanRef.current || !g.scale || g.clientX === undefined || g.clientY === undefined) return
      const ratio = g.scale / lastScale
      lastScale = g.scale
      zoomTowards(viewRef.current.zoom * ratio, g.clientX, g.clientY)
    }
    const end = (e: Event) => {
      e.preventDefault()
      flushView()
    }
    el.addEventListener("gesturestart", start)
    el.addEventListener("gesturechange", change)
    el.addEventListener("gestureend", end)
    return () => {
      el.removeEventListener("gesturestart", start)
      el.removeEventListener("gesturechange", change)
      el.removeEventListener("gestureend", end)
    }
  }, [cancelAnimation, flushView, zoomTowards])

  // Kompass: Tippen richtet nach Norden aus, Ziehen um den Kompass dreht die Karte frei.
  const handleCompassPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    cancelAnimation()
    compassDraggedRef.current = false
    setIsCompassHeld(true)
    e.currentTarget.setPointerCapture(e.pointerId)
    const r = e.currentTarget.getBoundingClientRect()
    const cx = r.left + r.width / 2
    const cy = r.top + r.height / 2
    compassRef.current = { cx, cy, sx: e.clientX, sy: e.clientY, angle: angleOf(e.clientX - cx, e.clientY - cy), moved: false }
  }

  const handleCompassPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const c = compassRef.current
    if (!c) return
    if (!c.moved && Math.hypot(e.clientX - c.sx, e.clientY - c.sy) > 4) c.moved = true
    if (!c.moved) return
    const angle = angleOf(e.clientX - c.cx, e.clientY - c.cy)
    rotateBy(normalizeAngle(angle - c.angle))
    c.angle = angle
  }

  const handleCompassPointerUp = () => {
    compassDraggedRef.current = Boolean(compassRef.current?.moved)
    compassRef.current = null
    setIsCompassHeld(false)
  }

  const handleCompassKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
    e.preventDefault()
    rotateBy(e.key === "ArrowLeft" ? -15 : 15)
  }

  // Ein Suchtreffer außerhalb des sichtbaren Ausschnitts (z. B. eine Straße) wird in die Mitte geholt.
  useEffect(() => {
    const id = pendingRevealRef.current
    if (!id || id !== selected) return
    pendingRevealRef.current = null
    const el = document.getElementById(id)
    const container = containerRef.current
    const origin = getOrigin()
    const unit = getUnit()
    if (!(el instanceof SVGGraphicsElement) || !container || !origin || !(unit > 0)) return
    const box = el.getBBox()
    const from = viewRef.current
    const rad = (from.rotation * Math.PI) / 180
    const ex = box.x + box.width / 2 - SVG_VIEWBOX.width / 2
    const ey = box.y + box.height / 2 - SVG_VIEWBOX.height / 2
    const k = from.zoom * unit
    const sx = origin.x + from.pan.x + k * (Math.cos(rad) * ex - Math.sin(rad) * ey)
    const sy = origin.y + from.pan.y + k * (Math.sin(rad) * ex + Math.cos(rad) * ey)
    const rect = container.getBoundingClientRect()
    const top = isFullscreen ? Math.max(rect.top, searchBottom) : rect.top
    const bottom = isFullscreen ? Math.min(rect.bottom, windowHeight - sheetHeight) : rect.bottom
    // Ziel soll deutlich im Bild liegen, nicht nur am Rand
    const margin = Math.max(24, 0.15 * Math.min(rect.width, bottom - top))
    if (sx > rect.left + margin && sx < rect.right - margin && sy > top + margin && sy < bottom - margin) return
    const target = { x: from.pan.x + origin.x - sx, y: from.pan.y + origin.y - sy }
    animate((t) => ({ ...from, pan: { x: from.pan.x + (target.x - from.pan.x) * t, y: from.pan.y + (target.y - from.pan.y) * t } }), 420)
  }, [selected, floor, animate, getOrigin, getUnit, isFullscreen, searchBottom, windowHeight, sheetHeight])

  // Holt Kartenpunkte ins Bild: so weit hineingezoomt, wie es passt (höchstens maxZoom), mittig im freien Bereich
  // zwischen Suchleiste und Sheet. Die Drehung bleibt.
  const fitPoints = useCallback(
    (points: Vec[], maxZoom = 3) => {
      const container = containerRef.current
      const origin = getOrigin()
      const unit = getUnit()
      if (!container || !origin || !(unit > 0) || points.length === 0) return
      const from = viewRef.current
      const rad = (from.rotation * Math.PI) / 180
      const cos = Math.cos(rad)
      const sin = Math.sin(rad)
      let x0 = Infinity
      let x1 = -Infinity
      let y0 = Infinity
      let y1 = -Infinity
      for (const [px, py] of points) {
        const ex = px - SVG_VIEWBOX.width / 2
        const ey = py - SVG_VIEWBOX.height / 2
        const rx = cos * ex - sin * ey
        const ry = sin * ex + cos * ey
        x0 = Math.min(x0, rx)
        x1 = Math.max(x1, rx)
        y0 = Math.min(y0, ry)
        y1 = Math.max(y1, ry)
      }
      const rect = container.getBoundingClientRect()
      // die Leiste „Route folgen“ liegt oben über der Karte: der Schritt soll darunter zu sehen sein, nicht dahinter
      const bar = document.querySelector<HTMLElement>("[data-route-bar]")
      const barBottom = bar ? bar.getBoundingClientRect().bottom : -Infinity
      const top = Math.max(isFullscreen ? Math.max(rect.top, searchBottom) : rect.top, barBottom)
      // auf dem Handy nimmt das Feld des Entwicklermodus unten fast die ganze Breite ein
      const panel = document.querySelector("[data-dev-floating]")?.getBoundingClientRect()
      const free = panel && panel.width > rect.width / 2 && panel.top - top > 120 ? panel.top : Infinity
      const bottom = Math.min(isFullscreen ? Math.min(rect.bottom, windowHeight - sheetHeight) : rect.bottom, free)
      const margin = Math.min(48, 0.12 * Math.min(rect.width, bottom - top))
      const w = Math.max(40, rect.width - 2 * margin)
      const h = Math.max(40, bottom - top - 2 * margin)
      // auf großen Bildschirmen nicht näher als FIT_MAX_PPU (eine kurze Route füllt sonst den ganzen Monitor)
      const zoom = clampZoom(Math.min(maxZoom, FIT_MAX_PPU / unit, w / (unit * Math.max(x1 - x0, 0.01)), h / (unit * Math.max(y1 - y0, 0.01))))
      const k = zoom * unit
      const target = {
        x: (rect.left + rect.right) / 2 - origin.x - (k * (x0 + x1)) / 2,
        y: (top + bottom) / 2 - origin.y - (k * (y0 + y1)) / 2,
      }
      const geometry = getTileGeometry()
      if (geometry) tileLayerRef.current?.prefetch({ rotation: from.rotation, zoom, pan: target }, geometry)
      animate(
        (t) => ({
          rotation: from.rotation,
          zoom: from.zoom + (zoom - from.zoom) * t,
          pan: { x: from.pan.x + (target.x - from.pan.x) * t, y: from.pan.y + (target.y - from.pan.y) * t },
        }),
        450
      )
    },
    [animate, getOrigin, getUnit, getTileGeometry, isFullscreen, searchBottom, windowHeight, sheetHeight]
  )
  const fitPointsRef = useRef(fitPoints)
  useEffect(() => {
    fitPointsRef.current = fitPoints
    refitRef.current = fitPoints
  }, [fitPoints])

  // Ebene wechseln; eine Auswahl, die es dort nicht gibt, fällt weg (wie bei den Ebenenknöpfen)
  const showLevel = useCallback((level: Floor) => {
    setFloor(level)
    setSelected((prev) => (prev && !buildingsById[prev].floors[level].clickable ? null : prev))
  }, [])

  // für den Entwicklermodus: Kartenpunkt unter einem Bildschirmpunkt, und eine Form ins Bild holen
  const mapPointAt = useCallback(
    (clientX: number, clientY: number): Vec | null => {
      const origin = getOrigin()
      const unit = getUnit()
      if (!origin || !(unit > 0)) return null
      const v = viewRef.current
      const c = viewCentre({ ...v, pan: { x: v.pan.x - (clientX - origin.x), y: v.pan.y - (clientY - origin.y) } }, unit)
      return [c.x, c.y]
    },
    [getOrigin, getUnit]
  )
  const showShape = useCallback(
    (level: Floor, points: Vec[]) => {
      showLevel(level)
      fitPointsRef.current(points, MAX_ZOOM)
    },
    [showLevel]
  )

  // Zoom per Taste um die Kartenmitte, kurz animiert; schnelle Tastendrücke zählen vom Ziel des laufenden Schritts
  const keyZoomTargetRef = useRef<number | null>(null)
  const zoomCentered = useCallback(
    (factor: number) => {
      const from = viewRef.current
      const base = animationRef.current !== null && keyZoomTargetRef.current !== null ? keyZoomTargetRef.current : from.zoom
      const to = clampZoom(base * factor)
      if (to === from.zoom) return
      keyZoomTargetRef.current = to
      animate((t) => zoomAt(from, from.zoom * Math.pow(to / from.zoom, t), { x: 0, y: 0 }), KEY_ZOOM_MS)
    },
    [animate]
  )

  // Tastatur, wenn die Karte oder ein Raum darin den Fokus hat: Pfeile verschieben (mit Umschalt weiter), +/− zoomen,
  // Bild auf/ab wechselt die Ebene, Pos1 zurück zur Schule, N richtet nach Norden aus, D schaltet den Entwicklermodus.
  const handleMapKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      const container = containerRef.current
      if (!container) return
      const step = Math.round(Math.min(container.clientWidth, container.clientHeight) * (e.shiftKey ? 0.5 : 0.15))
      const pan = (dx: number, dy: number) => {
        cancelAnimation()
        panBy(dx, dy)
      }
      switch (e.key) {
        case "ArrowLeft":
          pan(step, 0)
          break
        case "ArrowRight":
          pan(-step, 0)
          break
        case "ArrowUp":
          pan(0, step)
          break
        case "ArrowDown":
          pan(0, -step)
          break
        case "+":
        case "=":
          zoomCentered(KEY_ZOOM_FACTOR)
          break
        case "-":
        case "_":
          zoomCentered(1 / KEY_ZOOM_FACTOR)
          break
        case "PageUp":
          if (floor < 3) showLevel((floor + 1) as Floor)
          break
        case "PageDown":
          if (floor > 1) showLevel((floor - 1) as Floor)
          break
        case "Home":
          resetView()
          break
        case "n":
        case "N":
          orientNorth()
          break
        case "d":
        case "D":
          switchDev(!isDev)
          break
        default:
          return
      }
      e.preventDefault()
    },
    [cancelAnimation, panBy, zoomCentered, floor, showLevel, resetView, orientNorth, isDev, switchDev]
  )

  // Routenplaner offen: Graph und Wegenetz schon im Hintergrund vorbereiten, während Start und Ziel gewählt werden
  useEffect(() => {
    if (!isRouteOpen) return
    import("@/lib/school-map/nav/client").then((m) => m.warmRoutes(), () => {})
  }, [isRouteOpen])

  // Route berechnen: der Navigationsgraph wird erst beim ersten Bedarf geladen und aufgebaut. Danach die Startebene
  // zeigen und die ganze Route ins Bild holen.
  const currentRouteKey = routeKey(routeFrom, routeTo, stepFree)
  useEffect(() => {
    if (!isRouteOpen || !routeFrom || !routeTo) return
    let cancelled = false
    const timer = window.setTimeout(async () => {
      // ein Fehler im Navigationscode (Laden oder Rechnen) wird zur Meldung im Routenfeld, nicht zum Hänger
      let result: RouteResult
      let note: string | undefined
      try {
        // im Web Worker: die Karte bleibt beweglich, während Graph und Route entstehen
        const { planRouteAsync } = await import("@/lib/school-map/nav/client")
        if (cancelled) return
        result = await planRouteAsync(routeFrom, routeTo, { accessible: stepFree }, floorRef.current)
        // ohne Treppen unerreichbar: lieber den Weg mit Treppen zeigen als nichts
        if (!result.ok && stepFree && !cancelled) {
          const plain = await planRouteAsync(routeFrom, routeTo, {}, floorRef.current)
          if (plain.ok) {
            result = plain
            note = "Ohne Treppen gibt es keinen Weg zwischen diesen Orten – diese Route nutzt Treppen."
          }
        }
      } catch (error) {
        console.error("Navigation:", error)
        // nach einer Veröffentlichung fehlen alte Programmteile: dann hilft nur Neuladen
        const stale = error instanceof Error && /chunk|import|fetch|module/i.test(`${error.name} ${error.message}`)
        result = {
          ok: false,
          error: stale
            ? "Die Navigation konnte nicht geladen werden – bitte lade die Seite neu."
            : "Die Route konnte nicht berechnet werden.",
        }
      }
      if (cancelled) return
      setRouteState({ key: routeKey(routeFrom, routeTo, stepFree), result, note })
      setActiveStep(null)
      if (result.ok) {
        showLevel(result.route.startLevel)
        fitPointsRef.current(result.route.legs.flatMap((l) => l.points))
      }
    }, 30)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [isRouteOpen, routeFrom, routeTo, stepFree, showLevel])
  const routeResult = isRouteOpen && routeState?.key === currentRouteKey ? routeState.result : null
  const route = routeResult?.ok ? routeResult.route : null
  // levels the shown route passes: a dot on their level buttons
  const routeLevels = useMemo(() => new Set(route?.steps.map((s) => s.level) ?? []), [route])
  useEffect(() => {
    shownRouteRef.current = route ? route.legs.flatMap((l) => l.points) : null
  }, [route])

  // Infobildschirm und große Bedienelemente aus der Adresse (kiosk.ts)
  useEffect(() => {
    // wie beim Einlesen der Route: erst nach dem Hydrieren (der Server kennt die Adresse nicht)
    const read = () => {
      const k = readKiosk(window.location.search)
      if (!k) return
      setKiosk(k)
      setIsExpandToggled(true)
      setFloor(k.floor)
    }
    read()
    if (!wantsLargeUi(window.location.search)) return
    const root = document.documentElement
    const before = root.style.fontSize
    root.style.fontSize = LARGE_UI_FONT_SIZE
    return () => {
      root.style.fontSize = before
    }
  }, [])

  // Route im Link: ?von=…&nach=…&ohne-treppen=1 (beim Laden übernehmen, danach mitschreiben)
  useEffect(() => {
    const read = () => {
      const params = new URLSearchParams(window.location.search)
      const valid = (id: string | null) => (id && (buildingsById[id] || isOutsidePoint(id)) ? id : null)
      const from = valid(params.get("von"))
      const to = valid(params.get("nach"))
      if (!from && !to) return
      setRouteFrom(from)
      setRouteTo(to)
      setStepFree(params.get("ohne-treppen") === "1")
      setIsRouteOpen(true)
      // a "start here" link (QR code at a door) still needs the goal: show the route card with its fields
      if (!to)
        window.setTimeout(() => document.getElementById("schulplan-route")?.scrollIntoView({ block: "start", behavior: "smooth" }), 300)
    }
    read()
  }, [])
  const urlReadyRef = useRef(false)
  useEffect(() => {
    // der erste Durchlauf käme vor dem Einlesen und würde die Parameter löschen
    if (!urlReadyRef.current) {
      urlReadyRef.current = true
      return
    }
    const url = new URL(window.location.href)
    for (const key of ["von", "nach", "ohne-treppen"]) url.searchParams.delete(key)
    if (isRouteOpen) {
      if (routeFrom) url.searchParams.set("von", routeFrom)
      if (routeTo) url.searchParams.set("nach", routeTo)
      if (stepFree) url.searchParams.set("ohne-treppen", "1")
    }
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url.href)
  }, [isRouteOpen, routeFrom, routeTo, stepFree])

  const kioskHere = kiosk?.here ?? null
  const openRoute = useCallback(
    (role: "from" | "to", id: string) => {
      setIsRouteOpen(true)
      setPlace(null)
      if (role === "to") {
        setRouteTo(id)
        // am Infobildschirm beginnt jede Route dort, wo er steht
        setRouteFrom((prev) => {
          const start = prev ?? kioskHere
          return start === id ? null : start
        })
      } else {
        setRouteFrom(id)
        setRouteTo((prev) => (prev === id ? null : prev))
      }
    },
    [kioskHere]
  )
  const openPlanner = useCallback(() => {
    setIsRouteOpen(true)
    if (kioskHere) setRouteFrom((prev) => prev ?? kioskHere)
  }, [kioskHere])

  const closeRoute = useCallback(() => {
    setIsRouteOpen(false)
    setRouteFrom(null)
    setRouteTo(null)
    setActiveStep(null)
    setTracking(false)
  }, [])

  // Infobildschirm: nach KIOSK_IDLE_MS ohne Berührung alles zurück auf Anfang
  useEffect(() => {
    if (!kiosk) return
    let timer = 0
    const reset = () => {
      closeRoute()
      setSelected(null)
      setPlace(null)
      setQuery("")
      setIsSearchOpen(false)
      setIsExpandToggled(true)
      setFloor(kiosk.floor)
      flyTo(DEFAULT_VIEW)
      ;(document.activeElement as HTMLElement | null)?.blur?.()
    }
    const arm = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(reset, KIOSK_IDLE_MS)
    }
    const events = ["pointerdown", "keydown", "wheel"] as const
    for (const e of events) window.addEventListener(e, arm, { passive: true })
    arm()
    return () => {
      window.clearTimeout(timer)
      for (const e of events) window.removeEventListener(e, arm)
    }
  }, [kiosk, closeRoute, flyTo])

  const handleRouteChange = useCallback((from: string | null, to: string | null) => {
    setRouteFrom(from)
    setRouteTo(to)
  }, [])

  // ein Schritt der Wegbeschreibung: seine Ebene zeigen und das Stück bis zum nächsten Schritt ins Bild holen
  const handleStep = useCallback(
    (index: number) => {
      if (!route) return
      const step = route.steps[index]
      const next = route.steps[index + 1]
      setActiveStep(index)
      showLevel(step.level)
      fitPoints(next ? [step.at, next.at] : [step.at], 3.2)
      if (!isFullscreen) containerRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" })
    },
    [route, showLevel, fitPoints, isFullscreen]
  )

  // Meinem Standort folgen: der Punkt wandert mit, ist der nächste Schritt erreicht, kommt er von selbst (draußen)
  const followPosition = useCallback(
    (p: LivePosition) => {
      if (!route || activeStep === null) return
      const reached = reachedStep(route, activeStep, p)
      if (reached !== null) handleStep(reached)
    },
    [route, activeStep, handleStep]
  )
  const live = useLivePosition(tracking && route !== null, followPosition)
  const toggleTracking = useCallback(() => {
    if (!tracking && activeStep === null) handleStep(0)
    setTracking(!tracking)
  }, [tracking, activeStep, handleStep])

  // Im Vollbild wandern die unteren Bedienelemente mit dem Sheet nach oben.
  // über dem Sheet bleibt eine Zeile frei für den Quellenvermerk der Hintergrundkarte
  const controlsBottom = Math.min(sheetHeight + 18, Math.round(windowHeight * 0.5))
  const sheetMotion = sheet.isDragging ? "none" : "transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)"
  const controlsStyle = isFullscreen
    ? {
        bottom: controlsBottom,
        transition: sheet.isDragging ? "none" : "bottom 0.28s cubic-bezier(0.22, 1, 0.36, 1)",
      }
    : undefined

  // Die Karte bleibt mittig zwischen Suchleiste und Sheet. Weil das eine reine
  // Verschiebung im Bildschirmraum ist, bleibt der aktuell zentrierte Punkt der
  // zentrierte Punkt – unabhängig von Zoom und Verschiebung.
  const mapShift =
    isFullscreen && windowHeight > 0
      ? Math.round((searchBottom + (windowHeight - sheetHeight)) / 2 - windowHeight / 2)
      : 0
  useEffect(() => {
    mapShiftRef.current = mapShift
  }, [mapShift])

  return (
    <div
      ref={rootRef}
      className={cn(
        isFullscreen
          ? kiosk
            ? "fixed inset-0 z-[80] overflow-hidden bg-background"
            : "fixed right-0 top-0 bottom-(--app-bar-bottom) left-(--app-bar-left) z-[60] overflow-hidden bg-background"
          : "flex flex-col gap-8 xl:grid xl:grid-cols-[minmax(0,1fr)_26rem] xl:grid-rows-[auto_1fr] xl:items-start xl:gap-x-6 xl:gap-y-4"
      )}
    >
      <div
        ref={searchWrapperRef}
        className={cn(
          "relative z-30",
          isFullscreen
            ? "absolute left-3 right-3 top-3 z-40 md:left-4 md:right-auto md:top-4 md:w-[28rem]"
            : "xl:col-start-2 xl:row-start-1"
        )}
      >
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActiveIndex(-1)
              setIsSearchOpen(true)
              ensurePlaces()
            }}
            onFocus={() => {
              setIsSearchOpen(true)
              ensurePlaces()
            }}
            onKeyDown={handleSearchKeyDown}
            placeholder="Raum, Gebäude oder Ort in Wandlitz suchen …"
            aria-label="Schulplan und Orte in Wandlitz durchsuchen"
            role="combobox"
            aria-expanded={isSearchOpen && searchOptions.length > 0}
            aria-controls="schulplan-suchergebnisse"
            aria-autocomplete="list"
            aria-activedescendant={
              activeIndex >= 0 && searchOptions[activeIndex]
                ? `suchergebnis-${searchOptions[activeIndex].key}`
                : undefined
            }
            className={cn(
              "w-full border border-border bg-card py-3 pl-10 pr-10 text-sm md:text-base",
              "text-foreground placeholder:text-muted-foreground",
              "outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-ring/40",
              isFullscreen ? "rounded-full shadow-lg" : "rounded-xl"
            )}
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setQuery("")
                setActiveIndex(-1)
                searchInputRef.current?.focus()
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              aria-label="Suche zurücksetzen"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {isSearchOpen && query.trim().length > 0 && (
          <div
            id="schulplan-suchergebnisse"
            role="listbox"
            aria-label="Suchergebnisse"
            className={cn(
              "absolute left-0 right-0 top-full mt-2 max-h-80 overflow-y-auto",
              "rounded-xl border border-border bg-popover shadow-lg",
              "animate-in fade-in slide-in-from-top-1 duration-150"
            )}
          >
            {searchOptions.length === 0 ? (
              <p className="px-4 py-3 text-sm text-muted-foreground">
                {!placeIndex && !placesFailed && query.trim().length >= 2
                  ? "Suche auch in Wandlitz …"
                  : <>Keine Treffer für &bdquo;{query}&ldquo;.</>}
              </p>
            ) : (
              <>
              {searchResults.length > 0 && (
              <ul className="flex flex-col p-1">
                {searchResults.map((result, index) => (
                  <li key={result.key}>
                    <button
                      type="button"
                      id={`suchergebnis-${result.key}`}
                      role="option"
                      aria-selected={index === activeIndex}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => handleResultSelect(result)}
                      className={cn(
                        "flex w-full flex-col gap-1 rounded-lg px-3 py-2.5 text-left transition-colors",
                        index === activeIndex ? "bg-secondary" : "hover:bg-secondary/60",
                        selected === result.id && floor === result.floor ? "ring-1 ring-primary" : null
                      )}
                    >
                      <span className="flex items-center justify-between gap-3">
                        <span className="text-sm font-medium text-foreground">
                          {buildingName(result.building, result.floor)}
                        </span>
                        <span className="shrink-0 rounded-md bg-primary/15 px-2 py-0.5 text-xs font-medium text-primary">
                          {result.building.style === "outdoor" ? "Außen" : floorLabels[result.floor]}
                        </span>
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {result.matchedRooms.length > 0
                          ? result.matchedRooms.join(", ")
                          : result.details.description}
                      </span>
                      <span className="text-[11px] uppercase tracking-wider text-muted-foreground/70">
                        Treffer in: {result.matchedIn.join(" · ")}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              )}
              {placeResults.length > 0 && (
                <div className="border-t border-border p-1">
                  <p className="flex items-baseline justify-between gap-3 px-3 pb-1 pt-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80" aria-hidden="true">
                      In Wandlitz
                    </span>
                    <a
                      href={PLACES_ATTRIBUTION.href}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] text-muted-foreground/80 underline-offset-2 hover:text-foreground hover:underline"
                    >
                      {PLACES_ATTRIBUTION.label}
                    </a>
                  </p>
                  <ul className="flex flex-col">
                    {placeResults.map((p, i) => {
                      const index = searchResults.length + i
                      return (
                        <li key={p.key}>
                          <button
                            type="button"
                            id={`suchergebnis-ort-${p.key}`}
                            role="option"
                            aria-selected={index === activeIndex}
                            onMouseEnter={() => setActiveIndex(index)}
                            onClick={() => handlePlaceSelect(p)}
                            className={cn(
                              "flex w-full flex-col gap-0.5 rounded-lg px-3 py-2 text-left transition-colors",
                              index === activeIndex ? "bg-secondary" : "hover:bg-secondary/60",
                              place?.key === p.key ? "ring-1 ring-primary" : null
                            )}
                          >
                            <span className="flex items-center justify-between gap-3">
                              <span className="truncate text-sm font-medium text-foreground">{p.name}</span>
                              <span className="shrink-0 rounded-md bg-secondary px-2 py-0.5 text-xs font-medium text-muted-foreground">
                                {p.label.split(",")[0]}
                              </span>
                            </span>
                            <span className="truncate text-xs text-muted-foreground">{placeSubtitle(p).split(" · ").slice(1).join(" · ")}</span>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )}
              </>
            )}
          </div>
        )}
      </div>

      <div
        ref={cardRef}
        className={cn(
          isFullscreen
            ? cn("absolute inset-y-0 left-0 z-0", sidePanel ? "right-[26rem]" : "right-0")
            : "relative rounded-xl border border-border bg-card p-1 md:p-6 xl:col-start-1 xl:row-span-2 xl:row-start-1"
        )}
      >
        <div className={isFullscreen ? "absolute inset-0" : "relative w-full"}>
          <div
            ref={containerRef}
            className={cn(
              "peer cursor-grab select-none overflow-hidden touch-none outline-none active:cursor-grabbing",
              "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
              isFullscreen ? "h-full w-full" : "rounded-lg"
            )}
            style={isFullscreen ? undefined : { height: baseViewportHeight }}
            tabIndex={0}
            role="region"
            aria-roledescription="Karte"
            aria-label="Schulplan"
            aria-describedby={keysHintId}
            onKeyDown={handleMapKeyDown}
            onMouseDown={handleMouseDown}
            onContextMenu={(e) => e.preventDefault()}
            onClickCapture={(e) => {
              if (!suppressClickRef.current) return
              suppressClickRef.current = false
              e.stopPropagation()
              e.preventDefault()
            }}
          >
            <div
              className={isFullscreen ? "h-full w-full" : undefined}
              style={{
                transform: `translateY(${mapShift}px)`,
                transition: sheetMotion,
                willChange: "transform",
              }}
            >
            {/* Hintergrundkarte: Kacheln je Zoomstufe; die Seite ist dunkel, darum invertiert (Helligkeit umgekehrt,
                Farbtöne erhalten) und etwas gedämpft, damit der Plan vorne bleibt. Namensnennung unten links. */}
            <div
              ref={tilesRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 h-0 w-0 [filter:invert(1)_hue-rotate(180deg)_brightness(0.9)_contrast(0.8)_saturate(0.6)]"
            />
            <div
              ref={layerRef}
              className={isFullscreen ? "h-full w-full" : undefined}
              // transform: nur über applyView (zoomt und verschiebt ohne React-Render)
              style={{
                transformOrigin: "center center",
                willChange: "transform",
              }}
            >
              {/* overflow sichtbar: Straßen, Parkplätze usw. reichen über den Standardausschnitt hinaus */}
              <svg
                viewBox={`0 0 ${SVG_VIEWBOX.width} ${SVG_VIEWBOX.height}`}
                className={cn("block", isFullscreen ? "h-full w-full" : "h-auto w-full")}
                style={{ overflow: "visible", "--map-bg": isFullscreen ? "var(--background)" : "var(--card)" } as React.CSSProperties}
                role="group"
                aria-label="Interaktiver Schulplan"
              >
                <OutdoorLayer floor={floor} onSelect={handleSelect} basemap={basemap} />
                <FootprintLayer floor={floor} />
                {/* im Entwicklermodus stehen die IDs dort, wo sonst die Namen stehen */}
                <g ref={labelsRef}>
                  {scale >= 2 && !isDev && (
                    <OutdoorLabelLayer rotation={rotation} unitsPerPx={unitPx > 0 ? 1 / (zoom * unitPx) : 0} basemap={basemap} />
                  )}
                </g>
                {scale >= 1 && (
                  <g ref={shapesRef}>
                    <ShapeLayer floor={floor} selected={selected} onSelect={handleSelect} />
                  </g>
                )}
                <g ref={planRef}>
                  <PlanLayer floor={floor} lod={isDev && lod > 1 ? 1 : lod} rotation={lod >= 2 && !isDev ? rotation : 0} />
                </g>
                {scale >= 1 && (
                  <g ref={overlayRef}>
                    <OverlayLayer
                      floor={floor}
                      selected={selected}
                      showIcons={showProtectiveEquipment && lod >= 1}
                      rotation={rotation}
                      onSelect={handleSelect}
                    />
                  </g>
                )}
                {route && (
                  <g ref={routeRef}>
                    <RouteLayer
                      route={route}
                      floor={floor}
                      rotation={rotation}
                      activeStep={activeStep}
                      unitsPerPx={unitPx > 0 ? 1 / (zoom * unitPx) : 0}
                    />
                  </g>
                )}
                <g ref={markersRef}>
                  {scale === 0 && <SchoolPin rotation={rotation} onActivate={resetView} />}
                  {kiosk && <HerePin at={kiosk.at} rotation={rotation} faint={floor !== kiosk.floor} />}
                  {place && <PlacePin at={place.at} name={place.name} rotation={rotation} />}
                  {live.position && <LivePositionPin {...live.position} />}
                </g>
                {isDev && <g ref={holdDevLayer} />}
              </svg>
            </div>
            </div>
          </div>

          {/* Tastenhilfe: nur sichtbar, solange die Karte oder ein Raum darin per Tastatur den Fokus hat */}
          <p
            id={keysHintId}
            className={cn(
              "pointer-events-none absolute left-2 z-20 hidden w-max max-w-[calc(100%-4rem)] rounded-md md:left-3",
              "border border-border bg-card/95 px-2 py-1 text-xs text-muted-foreground shadow-md",
              "peer-focus-visible:block peer-has-[:focus-visible]:block"
            )}
            style={{ top: (isFullscreen ? searchBottom : 0) + 8 }}
          >
            {MAP_KEYS_HINT}
          </p>

          {/* Runde Knöpfe wie in Karten-Apps: kleine Grafik, aber eine Trefferfläche von 44 px */}
          <div
            className={cn(
              "absolute z-20 flex flex-col items-center",
              isFullscreen ? "right-1 top-[4.25rem] md:right-2 md:top-2" : "-right-1 -top-1 md:right-0 md:top-0"
            )}
            role="group"
            aria-label="Kartenoptionen"
            data-map-control
          >
            <button
              type="button"
              onClick={() => setIsExpandToggled((prev) => !prev)}
              className={MAP_BUTTON}
              aria-pressed={isExpandToggled}
              aria-label={isExpandToggled ? "Vollbild schließen" : "Karte im Vollbild öffnen"}
            >
              <span className={MAP_BUTTON_FACE}>
                {isExpandToggled ? (
                  <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </span>
            </button>

            <button
              type="button"
              onClick={() => (isRouteOpen ? closeRoute() : openPlanner())}
              className={MAP_BUTTON}
              aria-pressed={isRouteOpen}
              aria-label={isRouteOpen ? "Routenplanung schließen" : "Route planen"}
              title={isRouteOpen ? "Routenplanung schließen" : "Route planen"}
            >
              <span className={cn(MAP_BUTTON_FACE, isRouteOpen && "border-primary bg-primary text-primary-foreground")}>
                <RouteIcon className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </button>

            {isFullscreen && (
            <div ref={optionsMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setIsOptionsMenuOpen((prev) => !prev)}
                className={MAP_BUTTON}
                aria-haspopup="menu"
                aria-expanded={isOptionsMenuOpen}
                aria-label="Weitere Kartenoptionen"
              >
                <span className={MAP_BUTTON_FACE}>
                  <MoreVertical className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </button>

              {isOptionsMenuOpen && (
                <div
                  role="menu"
                  aria-label="Weitere Kartenoptionen"
                  className={cn(
                    "absolute right-0 top-full z-30 mt-2 min-w-56 overflow-hidden",
                    "rounded-xl border border-border bg-popover shadow-lg",
                    "animate-in fade-in slide-in-from-top-1 duration-150"
                  )}
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setShowProtectiveEquipment((prev) => !prev)
                      setIsOptionsMenuOpen(false)
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-secondary"
                  >
                    {showProtectiveEquipment
                      ? "Schutzeinrichtungen ausblenden"
                      : "Schutzeinrichtungen einblenden"}
                  </button>
                </div>
              )}
            </div>
            )}

            {/* Kompass nur, solange die Karte nicht genordet ist (während des Ziehens bleibt er stehen) */}
            <button
              type="button"
              onClick={() => {
                if (compassDraggedRef.current) {
                  compassDraggedRef.current = false
                  return
                }
                orientNorth()
              }}
              onPointerDown={handleCompassPointerDown}
              onPointerMove={handleCompassPointerMove}
              onPointerUp={handleCompassPointerUp}
              onPointerCancel={handleCompassPointerUp}
              onKeyDown={handleCompassKeyDown}
              className={cn(
                MAP_BUTTON,
                "touch-none transition-opacity duration-300",
                showCompass ? "opacity-100" : "pointer-events-none opacity-0"
              )}
              tabIndex={showCompass ? 0 : -1}
              aria-hidden={!showCompass}
              aria-label="Karte nach Norden ausrichten (Pfeiltasten drehen die Karte)"
              title="Nach Norden ausrichten – zum Drehen den Kompass ziehen, zwei Finger drehen oder mit Rechtsklick ziehen"
            >
              <span className={MAP_BUTTON_FACE}>
                <svg
                  viewBox="0 0 24 24"
                  className="h-[1.125rem] w-[1.125rem]"
                  style={{ transform: `rotate(${rotation - NORTH_UP_ROTATION}deg)` }}
                  aria-hidden="true"
                >
                  <path d="M12 2.5 L16 12 H8 Z" className="fill-red-500" />
                  <path d="M12 21.5 L8 12 H16 Z" className="fill-current" />
                </svg>
              </span>
            </button>
          </div>

          {route && (
            <RouteStepBar
              route={route}
              activeStep={activeStep}
              onStep={handleStep}
              tracking={tracking}
              onTracking={kiosk ? undefined : toggleTracking}
              trackingNote={live.note}
              className={cn(
                "absolute z-20",
                isFullscreen ? "left-3 right-14 top-[4.25rem] md:left-4 md:right-16 md:top-[4.75rem] md:max-w-md" : "left-1 right-11 top-1 md:left-5 md:right-14 md:top-5 md:max-w-md"
              )}
            />
          )}

          <div
            className={cn(
              "pointer-events-none absolute z-20 flex items-end gap-2",
              isFullscreen ? "left-3 md:left-4" : "bottom-1 left-1 md:bottom-5 md:left-5"
            )}
            style={controlsStyle}
          >
            {/* Ebenen wie im Aufzug: oben die höchste; Pfeil hoch/runter wechselt, Tab erreicht nur die gezeigte */}
            <div
              className="pointer-events-auto flex flex-col gap-0.5 rounded-xl border border-border bg-card/90 p-1 shadow-md backdrop-blur-sm"
              role="group"
              aria-label="Ebenenauswahl"
              data-map-control
              onKeyDown={(e) => {
                const step = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0
                if (!step) return
                e.preventDefault()
                e.stopPropagation()
                const next = Math.min(3, Math.max(1, floor + step)) as Floor
                handleFloorChange(next)
                e.currentTarget.querySelector<HTMLButtonElement>(`[data-level="${next}"]`)?.focus()
              }}
            >
              <span aria-hidden className="pt-0.5 text-center text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Ebene
              </span>
              {([3, 2, 1] as Floor[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  data-level={f}
                  onClick={() => handleFloorChange(f)}
                  className={cn(
                    "relative h-9 w-9 rounded-lg text-sm font-semibold transition-all duration-200",
                    floor === f
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  )}
                  aria-pressed={floor === f}
                  aria-label={floorLabels[f]}
                  title={`${floorLabels[f]} – ${levelContents[f]}${routeLevels.has(f) ? " (die Route führt hier entlang)" : ""}`}
                  tabIndex={floor === f ? 0 : -1}
                >
                  {floorNumbers[f]}
                  {routeLevels.has(f) && floor !== f && (
                    <span aria-hidden className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-primary" />
                  )}
                </button>
              ))}
            </div>
            <p
              role="status"
              className={cn(
                // im Entwicklermodus liegt dort sein Feld
                levelHint && !isDev
                  ? "mb-0.5 max-w-[min(18rem,calc(100vw-6rem))] rounded-lg border border-border bg-card/95 px-2.5 py-1.5 text-xs leading-snug text-foreground shadow-md backdrop-blur-sm animate-in fade-in slide-in-from-left-1"
                  : "sr-only"
              )}
            >
              {levelHint && (
                <>
                  <span className="font-semibold">{floorLabels[levelHint]}</span> · {levelContents[levelHint]}
                </>
              )}
            </p>
          </div>

          {!isDefaultView(view) && (
            <button
              type="button"
              onClick={resetView}
              data-map-control
              style={controlsStyle}
              className={cn(
                "absolute z-20 border px-3 py-1.5 text-xs font-medium transition-all duration-200",
                "border-border bg-card/90 text-foreground shadow-md backdrop-blur-sm hover:bg-secondary",
                isFullscreen
                  ? "right-3 rounded-xl md:right-4"
                  : "bottom-1 right-1 rounded-lg md:bottom-5 md:right-5"
              )}
            >
              Zoom zurücksetzen
            </button>
          )}

          {isFullscreen && (
            <MapAttribution
              className="absolute right-0 z-20 rounded-tl-md bg-card/80 px-1.5 py-0.5 backdrop-blur-sm"
              style={{
                bottom: Math.min(sheetHeight, Math.round(windowHeight * 0.5) - 18),
                transition: sheet.isDragging ? "none" : "bottom 0.28s cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            />
          )}
        </div>

        {!isFullscreen && <MapAttribution className="mt-1 px-1 text-right" />}

        {isDev && (
          <SchoolMapDev
            floor={floor}
            rotation={rotation}
            pxPerUnit={zoom * unitPx}
            layer={devLayer}
            map={containerRef}
            pointAt={mapPointAt}
            onShow={showShape}
            onClose={() => switchDev(false)}
            floating={isFullscreen || viewportWidth >= DEV_FLOAT_FROM}
            // eingebettet liegt es unten links auf der Karte, neben der Ebenenauswahl (24 px Rand der Karte im Kasten)
            style={isFullscreen ? controlsStyle : { left: "6.25rem", top: baseViewportHeight + 4, transform: "translateY(-100%)" }}
          />
        )}

        {!isFullscreen && (
          <p className="text-balance text-center text-sm leading-relaxed text-muted-foreground md:text-base">
            Klicke auf ein Gebäude oder einen Bereich, um mehr zu erfahren. Ziehen verschiebt die Karte, herauszoomen
            zeigt die Umgebung bis ganz Wandlitz; drehen lässt sie sich mit zwei Fingern, mit Rechtsklick + Ziehen oder
            am Kompass.
          </p>
        )}
      </div>

      {isFullscreen ? (
        <div
          className={cn(
            "absolute z-40 flex flex-col overflow-hidden",
            sidePanel
              ? "inset-y-0 right-0 w-[26rem] border-l border-border bg-card"
              : sheet.isMinimized
                ? "inset-x-0 bottom-0 pointer-events-none"
                : "inset-x-0 bottom-0 rounded-t-2xl border-t border-border bg-card shadow-[0_-8px_30px_rgba(0,0,0,0.25)]"
          )}
          style={
            sidePanel
              ? undefined
              : {
                  height: sheet.visibleHeight,
                  transition: sheet.isDragging ? "none" : "height 0.28s cubic-bezier(0.22, 1, 0.36, 1)",
                }
          }
          aria-live="polite"
        >
          {sheet.isMinimized && !sidePanel ? (
            // ganz eingeklappt: nur ein schmaler Streifen mit einer Lasche in der Mitte – antippen oder hochziehen
            <div className="relative h-full">
              <div className="pointer-events-auto absolute inset-x-0 bottom-0 h-1.5 border-t border-border bg-card" />
              <button
                type="button"
                onPointerDown={(e) => {
                  sheetTapStartRef.current = { x: e.clientX, y: e.clientY }
                  sheet.dragHandlers.onPointerDown(e)
                }}
                onClick={handleSheetHeaderClick}
                className={cn(
                  "pointer-events-auto absolute bottom-0 left-1/2 flex h-full w-14 -translate-x-1/2 touch-none select-none",
                  "items-center justify-center rounded-t-xl border border-b-0 border-border bg-card text-muted-foreground",
                  "shadow-[0_-4px_12px_rgba(0,0,0,0.2)] transition-colors hover:text-foreground"
                )}
                aria-label={selected ? `Details zu ${selectionTitle(buildingsById[selected], floor)} einblenden` : "Details einblenden"}
              >
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
          <>
          <div
            onPointerDown={(e) => {
              if (sidePanel) return
              sheetTapStartRef.current = { x: e.clientX, y: e.clientY }
              sheet.dragHandlers.onPointerDown(e)
            }}
            onClick={sidePanel ? undefined : handleSheetHeaderClick}
            className={cn(
              "shrink-0 select-none px-5 pb-3",
              sidePanel ? "border-b border-border pt-5" : "cursor-grab touch-none pt-2 active:cursor-grabbing"
            )}
          >
            {!sidePanel && <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-border" aria-hidden="true" />}
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-lg font-bold text-foreground md:text-xl">
                  {isRouteOpen
                    ? "Route"
                    : place
                      ? place.name
                      : selected
                        ? selectionTitle(buildingsById[selected], floor)
                        : "Schulplan Gymnasium Wandlitz"}
                </h2>
                <p className="mt-0.5 truncate text-sm text-muted-foreground">
                  {isRouteOpen
                    ? route
                      ? `${formatDuration(route.seconds)} · ${route.metres} m`
                      : routeFrom && routeTo
                        ? routeResult && !routeResult.ok
                          ? "Kein Weg gefunden"
                          : "Wird berechnet …"
                        : "Start und Ziel wählen"
                    : place
                      ? placeSubtitle(place)
                      : selected && selectedDetails
                      ? selectionSubtitle(buildingsById[selected], floor, selectedDetails)
                      : "Tippe auf ein Gebäude, um Details zu sehen"}
                </p>
              </div>
              {!sidePanel && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  toggleSheet()
                }}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                aria-label={sheet.isExpanded ? "Details einklappen" : "Details ausklappen"}
                aria-expanded={sheet.isExpanded}
              >
                {sheet.isExpanded ? (
                  <ChevronDown className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <ChevronUp className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
              )}
              {(selected || place || isRouteOpen) && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    if (isRouteOpen) closeRoute()
                    else if (place) setPlace(null)
                    else setSelected(null)
                  }}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground transition-colors hover:text-foreground"
                  aria-label={isRouteOpen ? "Routenplanung schließen" : "Auswahl aufheben"}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <div
            className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-10", sidePanel && "pt-4")}
            style={{ touchAction: "pan-y" }}
          >
            {isRouteOpen ? (
              <RoutePlanner
                from={routeFrom}
                to={routeTo}
                accessible={stepFree}
                state={routeState}
                floor={floor}
                selected={selected}
                activeStep={activeStep}
                places={placeIndex}
                onNeedPlaces={ensurePlaces}
                onChange={handleRouteChange}
                onAccessibleChange={setStepFree}
                onStep={handleStep}
              />
            ) : place ? (
              <PlaceDetails place={place} stand={placeIndex?.stand ?? null} onRoute={(role) => openRoute(role, placePointId(place.latLon, place.name))} />
            ) : selected && selectedDetails ? (
              <SelectionDetails
                building={buildingsById[selected]}
                floor={floor}
                details={selectedDetails}
                onSelect={handleDetailsSelect}
                onRoute={(role) => openRoute(role, selected)}
                badge
              />
            ) : (
              <>
                <p className="leading-relaxed text-muted-foreground">
                  Noch kein Gebäude oder Bereich ausgewählt. Wähle ein Gebäude im Plan aus oder nutze
                  die Suche, um Details anzuzeigen.
                  {!sidePanel &&
                    " Ziehe diese Leiste nach oben, um mehr Platz für die Beschreibung zu bekommen, oder ganz nach unten, bis nur noch eine kleine Lasche bleibt."}
                </p>
                <p className="mt-3 text-xs text-muted-foreground/80">
                  <MapSources />
                  {!kiosk && <PrintLink floor={floor} />}
                </p>
              </>
            )}
          </div>
          </>
          )}
        </div>
      ) : (
        <div aria-live="polite" className="flex flex-col gap-4 xl:col-start-2 xl:row-start-2">
        {isRouteOpen && (
          <div id="schulplan-route" className="animate-in fade-in scroll-mt-4 rounded-xl border border-border bg-card p-4 duration-300 md:p-6">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-primary md:text-2xl">Route</h2>
              <button
                type="button"
                onClick={closeRoute}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground transition-colors hover:text-foreground"
                aria-label="Routenplanung schließen"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <RoutePlanner
                from={routeFrom}
                to={routeTo}
                accessible={stepFree}
                state={routeState}
                floor={floor}
                selected={selected}
                activeStep={activeStep}
                places={placeIndex}
                onNeedPlaces={ensurePlaces}
                onChange={handleRouteChange}
                onAccessibleChange={setStepFree}
                onStep={handleStep}
              />
          </div>
        )}
        {place && !isRouteOpen ? (
          <div className="animate-in fade-in rounded-xl border border-border bg-card p-6 duration-300">
            <div className="mb-3 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-xl font-bold text-primary md:text-2xl">{place.name}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{placeSubtitle(place)}</p>
              </div>
              <button
                type="button"
                onClick={() => setPlace(null)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground transition-colors hover:text-foreground"
                aria-label="Ort schließen"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <PlaceDetails place={place} stand={placeIndex?.stand ?? null} onRoute={(role) => openRoute(role, placePointId(place.latLon, place.name))} />
          </div>
        ) : selected && selectedDetails ? (
          <div className="animate-in fade-in rounded-xl border border-border bg-card p-6 duration-300">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-primary md:text-2xl">
                {selectionTitle(buildingsById[selected], floor)}
              </h2>
              {!buildingsById[selected].planRoom && (
                <span className="ml-auto shrink-0 rounded-lg bg-primary/15 px-3 py-1 text-sm font-semibold text-primary md:text-base">
                  {levelText(buildingsById[selected], floor)}
                </span>
              )}
            </div>
            <SelectionDetails
              building={buildingsById[selected]}
              floor={floor}
              details={selectedDetails}
              onSelect={handleDetailsSelect}
              onRoute={(role) => openRoute(role, selected)}
            />
          </div>
        ) : isRouteOpen ? null : (
          <div className="rounded-xl border border-dashed border-border bg-card/50 p-6 text-center">
            <p className="text-muted-foreground">
              Noch kein Gebäude oder Bereich ausgewählt. Wähle ein Gebäude im Plan aus, um Details anzuzeigen.
            </p>
            <p className="mt-2 text-xs text-muted-foreground/80">
              <MapSources />
              {!kiosk && <PrintLink floor={floor} />}
            </p>
          </div>
        )}
        </div>
      )}
    </div>
  )
}

// zur Druckansicht der gezeigten Ebene (Übersicht und je Gebäude eine Seite, A4 quer)
function PrintLink({ floor }: { floor: Floor }) {
  return (
    <>
      {" "}
      <Link href={`/schulplan/drucken?ebene=${floor - 1}`} className="underline underline-offset-2 hover:text-foreground">
        {floorLabels[floor]} drucken
      </Link>
    </>
  )
}
