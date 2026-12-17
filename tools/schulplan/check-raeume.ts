// Prüft lib/school-map/raeume.json (Namen, Nummern und Nutzung der Räume) und erklärt Fehler so, dass man sie ohne
// Programmierkenntnisse beheben kann. Teil von `npm run check:schulplan`; einzeln: npx jiti tools/schulplan/check-raeume.ts
import { readFileSync } from "node:fs"
import { PLAN_SHAPES } from "../../lib/school-map/plan/plans/index"
import { readRoomInfo, type RoomFile } from "../../lib/school-map/plan/room-info"

const FILE = "lib/school-map/raeume.json"
const text = readFileSync(FILE, "utf8")
const lines = text.split(/\r?\n/)
const errors: string[] = []
const hints: string[] = []

const lineOf = (id: string) => lines.findIndex((l) => l.includes(`"${id}"`)) + 1

// first line that does not look like the others: most mistakes are a missing quote or comma at its end
function syntaxHint(message: string): string {
  const pos = /position (\d+)/.exec(message)
  const at = pos ? text.slice(0, Number(pos[1])).split(/\r?\n/).length : 0
  for (const i of [at - 1, at - 2]) {
    const l = lines[i]
    if (l === undefined) continue
    if ((l.replace(/\\"/g, "").match(/"/g) ?? []).length % 2) return `Zeile ${i + 1}: Hier fehlt ein Anführungszeichen oder eins ist zu viel (im Text selbst bitte „ “ verwenden):\n    ${l.trim()}`
    const next = lines.slice(i + 1).find((x) => x.trim())?.trim() ?? ""
    if (/["}]$/.test(l.trim()) && next.startsWith('"')) return `Zeile ${i + 1}: Am Ende fehlt ein Komma:\n    ${l.trim()}`
    if (/,$/.test(l.trim()) && next.startsWith("}")) return `Zeile ${i + 1}: Das Komma am Ende ist zu viel (letzter Eintrag des Abschnitts):\n    ${l.trim()}`
  }
  return at ? `Zeile ${at} (oder die davor): Anführungszeichen, Kommas und Klammern prüfen:\n    ${(lines[at - 1] ?? "").trim()}` : message
}

let file: RoomFile | null = null
try {
  file = JSON.parse(text) as RoomFile
} catch (err) {
  errors.push(syntaxHint((err as Error).message))
}

if (file) {
  const { rooms, problems } = readRoomInfo(file, PLAN_SHAPES)
  for (const p of problems) {
    const id = /^„([^“]+)“/.exec(p)?.[1]
    const line = id ? lineOf(id) : 0
    errors.push(line ? `Zeile ${line}: ${p}` : p)
  }
  // JSON keeps only the last of two equal entries, so look for them in the text
  const seen = new Map<string, number>()
  lines.forEach((l, i) => {
    const id = /^\s*"([a-z0-9-]+)"\s*:\s*\{/.exec(l)?.[1]
    if (!id) return
    if (seen.has(id)) errors.push(`Zeile ${i + 1}: „${id}“ steht schon in Zeile ${seen.get(id)}.`)
    else seen.set(id, i + 1)
  })
  const byNumber = new Map<string, string[]>()
  for (const [id, r] of rooms) if (r.number) byNumber.set(r.number, [...(byNumber.get(r.number) ?? []), `${r.name} (${id})`])
  for (const [number, names] of byNumber) if (names.length > 1) hints.push(`Die Nummer ${number} gibt es ${names.length}-mal: ${names.join(", ")}.`)
  console.log(`Räume: ${rooms.size} in ${FILE}, ${byNumber.size} mit Nummer`)
}

for (const h of hints) console.log(`  Hinweis: ${h}`)
if (errors.length) {
  console.log(`\n${errors.length} Fehler in ${FILE}:`)
  for (const e of errors) console.log(`  ${e}`)
  process.exit(1)
}
