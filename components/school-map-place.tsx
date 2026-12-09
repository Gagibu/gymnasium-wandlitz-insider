import { ExternalLink, Footprints, MapPin } from "lucide-react"
import {
  PLACES_ATTRIBUTION,
  SCHOOL_LAT_LON,
  distanceMetres,
  formatDistance,
  osmMapUrl,
  osmRouteUrl,
  type Place,
} from "@/lib/school-map/places"

const LINK_BUTTON =
  "inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary"

export const placeSubtitle = (place: Place) =>
  `${place.label} · ${place.area} · ${formatDistance(distanceMetres(place.latLon, SCHOOL_LAT_LON))} Luftlinie zur Schule`

// Infokarte zu einem Ort aus der Umgebungssuche. Wege von außen plant die Karte nicht selbst (sie kennt nur das
// Schulgelände): dafür ein Link auf den Fußweg bei OpenStreetMap.
export function PlaceDetails({ place, stand }: { place: Place; stand: string | null }) {
  const metres = distanceMetres(place.latLon, SCHOOL_LAT_LON)
  return (
    <div className="flex flex-col gap-4">
      <p className="leading-relaxed text-muted-foreground">
        Die rote Marke zeigt {place.kind === "strasse" ? "die Mitte der Straße" : place.kind === "ort" ? "die Ortsmitte" : "den Ort"} auf
        der Karte. Wege außerhalb des Schulgeländes plant der Schulplan nicht selbst – der Fußweg öffnet OpenStreetMap
        {metres > 60 ? ` (${formatDistance(metres)} Luftlinie)` : ""}.
      </p>
      <div className="flex flex-wrap gap-2">
        {metres > 60 && (
          <a href={osmRouteUrl(place.latLon)} target="_blank" rel="noreferrer" className={LINK_BUTTON}>
            <Footprints className="h-4 w-4 text-primary" aria-hidden="true" />
            Fußweg zur Schule
            <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
          </a>
        )}
        <a href={osmMapUrl(place.latLon)} target="_blank" rel="noreferrer" className={LINK_BUTTON}>
          <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
          Auf OpenStreetMap ansehen
          <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
        </a>
      </div>
      <p className="text-xs text-muted-foreground">
        Die Links öffnen openstreetmap.org (Fußweg mit dem Routendienst OSRM). Ortsdaten:{" "}
        <a href={PLACES_ATTRIBUTION.href} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-foreground">
          {PLACES_ATTRIBUTION.label}
        </a>
        {stand ? `, Stand ${new Date(stand).toLocaleDateString("de-DE")}` : null}.
      </p>
    </div>
  )
}
