import type { Metadata } from "next"
import { SchoolMapPrint } from "@/components/school-map-print"
import type { Floor } from "@/lib/school-map/types"

export const metadata: Metadata = {
  title: "Schulplan drucken – Gymnasium Wandlitz Insider",
  robots: { index: false },
}

// ?ebene=0, 1 oder 2 wie in der Ebenenauswahl der Karte; ohne Angabe Ebene 1 (Erdgeschoss der meisten Häuser)
const FLOOR_OF_LEVEL: Record<string, Floor> = { "0": 1, "1": 2, "2": 3 }

export default async function SchulplanDruckenPage({ searchParams }: { searchParams: Promise<{ ebene?: string | string[] }> }) {
  const { ebene } = await searchParams
  const level = Array.isArray(ebene) ? ebene[0] : ebene
  return <SchoolMapPrint floor={FLOOR_OF_LEVEL[level ?? ""] ?? 2} />
}
