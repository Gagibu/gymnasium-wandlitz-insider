import { CircleDot, ExternalLink, MapPin } from "lucide-react"
import { cn } from "@/lib/utils"
import { PLACES_ATTRIBUTION, SCHOOL_LAT_LON, distanceMetres, formatDistance, osmMapUrl, type Place } from "@/lib/school-map/places"

const LINK_BUTTON =
  "inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
const ROUTE_BUTTON =
  "flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"

export const placeSubtitle = (place: Place) =>
  `${place.label} · ${place.area} · ${formatDistance(distanceMetres(place.latLon, SCHOOL_LAT_LON))} Luftlinie zur Schule`

// Infokarte zu einem Ort aus der Umgebungssuche: Route hierher oder von hier (die Karte plant den Fußweg selbst, über
// das Wegenetz von Wandlitz aus OpenStreetMap), dazu der Ort auf openstreetmap.org.
export function PlaceDetails({
  place,
  stand,
  onRoute,
}: {
  place: Place
  stand: string | null
  onRoute: (role: "from" | "to") => void
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => onRoute("to")} className={cn(ROUTE_BUTTON, "bg-primary text-primary-foreground hover:bg-primary/90")}>
          <MapPin className="h-4 w-4" aria-hidden="true" />
          Route hierher
        </button>
        <button type="button" onClick={() => onRoute("from")} className={cn(ROUTE_BUTTON, "border border-border text-foreground hover:bg-secondary")}>
          <CircleDot className="h-4 w-4" aria-hidden="true" />
          Von hier
        </button>
      </div>
      <p className="leading-relaxed text-muted-foreground">
        Die rote Marke zeigt {place.kind === "strasse" ? "die Mitte der Straße" : place.kind === "ort" ? "die Ortsmitte" : "den Ort"} auf
        der Karte. „Route hierher“ plant den Fußweg von einem Raum der Schule (oder deinem Standort) bis hierher – über
        Treppen und Flure, durch das passende Tor und weiter über die Straßen von Wandlitz.
      </p>
      <div className="flex flex-wrap gap-2">
        <a href={osmMapUrl(place.latLon)} target="_blank" rel="noreferrer" className={LINK_BUTTON}>
          <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
          Auf OpenStreetMap ansehen
          <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
        </a>
      </div>
      <p className="text-xs text-muted-foreground">
        Orte und Wege:{" "}
        <a href={PLACES_ATTRIBUTION.href} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-foreground">
          {PLACES_ATTRIBUTION.label}
        </a>
        {stand ? `, Stand ${new Date(stand).toLocaleDateString("de-DE")}` : null}.
      </p>
    </div>
  )
}
