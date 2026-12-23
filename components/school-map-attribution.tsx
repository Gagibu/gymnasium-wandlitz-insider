import type { CSSProperties } from "react"
import { cn } from "@/lib/utils"
import { MAP_STAND } from "@/lib/school-map/constants"
import { TILE_ATTRIBUTION } from "@/lib/school-map/tiles"

const LINK = "underline decoration-muted-foreground/40 underline-offset-2 hover:text-foreground"

// Stand und Quellen des Schulplans selbst. Grundstück, Zaun und Außenanlagen sind nach Luftbild und Liegenschaftskarte der
// LGB Brandenburg gezeichnet; deren Datenlizenz verlangt den Vermerk mit Link und den Hinweis auf die Änderung.
export function MapSources() {
  const { date, sources, survey } = MAP_STAND
  return (
    <>
      Stand der Karte: {date}, nach {sources}. Luftbilder, Höhenmodell und Liegenschaftskarte: {survey.owner},{" "}
      <a href={survey.licence.href} target="_blank" rel="noreferrer" className={LINK}>
        {survey.licence.label}
      </a>{" "}
      ({survey.note}).
    </>
  )
}

// Quellenvermerk der Hintergrundkarte, wie ihn die Nutzungsbedingungen von basemap.de verlangen: „© GeoBasis-DE / BKG
// (Jahr des letzten Datenbezugs) CC BY 4.0“, BKG und Lizenz verlinkt, dazu der Hinweis auf die Veränderung (die
// Kacheln werden für das dunkle Design umgefärbt und vom Schulplan überdeckt). Die Kacheln werden beim Ansehen geladen,
// das Jahr ist also das aktuelle. Eine Zeile (auf schmalen Bildschirmen ohne „Hintergrundkarte:“), damit sie im
// Vollbild in den Streifen zwischen Sheet und Knöpfen passt.
export function MapAttribution({ className, style }: { className?: string; style?: CSSProperties }) {
  const { owner, agency, licence, source } = TILE_ATTRIBUTION
  return (
    <p
      data-map-control
      className={cn("whitespace-nowrap text-[10px] leading-tight text-muted-foreground", className)}
      style={style}
    >
      <span className="hidden sm:inline">Hintergrundkarte: </span>
      <a href={source.href} target="_blank" rel="noreferrer" className={LINK}>
        {source.label}
      </a>{" "}
      © {owner} /{" "}
      <a href={agency.href} target="_blank" rel="noreferrer" className={LINK}>
        {agency.label}
      </a>{" "}
      ({new Date().getFullYear()}){" "}
      <a href={licence.href} target="_blank" rel="noreferrer" className={LINK}>
        {licence.label}
      </a>
      , verändert
    </p>
  )
}
