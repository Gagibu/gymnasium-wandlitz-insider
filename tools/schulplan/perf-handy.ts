// Misst, wie flüssig der Schulplan auf einem langsamen Handy läuft (nur Entwicklung).
//
//   npx next build && npx next start -p 3001          (Produktions-Build – der Dev-Modus ist viel langsamer)
//   npx jiti tools/schulplan/perf-handy.ts [URL] [Faktoren]
//
// Öffnet die Seite im Handy-Format (Pixel 7, Touch), bremst die CPU (Faktor 1 = dieser Rechner, 4 ≈ Mittelklasse-Handy,
// 6 ≈ altes Handy – wie Lighthouse) und spielt echte Pinch- und Wischgesten im Vollbild ab. Gemessen: Ladezeit bis
// zur gezeichneten Karte, blockierte Zeit (lange Aufgaben über 50 ms) beim Laden, und je Geste die Bildabstände:
// Median, Anteil der Bilder über 50 ms (sichtbares Ruckeln), längstes Bild, blockierte Zeit inkl. Nachzeichnen.
// Das Skript braucht einen Chromium-Browser (CPU-Bremse und Touch über CDP, das kann Firefox nicht): PW_EXECUTABLE oder
// PW_CHANNEL wie in playwright.config.ts, unter Windows sonst Microsoft Edge. Die Gesten sind echte
// Touch-Ereignisse (CDP Input.dispatchTouchEvent, ein Schritt je 16 ms); die fertigen CDP-Gesten
// (Input.synthesize…Gesture) blieben im Headless-Browser hängen. Jede Geste hat eine Zeitgrenze.
import { chromium, devices, type CDPSession, type Page } from "@playwright/test"

const url = process.argv[2] ?? "http://localhost:3001/schulplan"
const rates = (process.argv[3] ?? "1,4,6").split(",").map(Number)
const executablePath = process.env.PW_EXECUTABLE || undefined
const channel = executablePath ? "" : (process.env.PW_CHANNEL ?? (process.platform === "win32" ? "msedge" : ""))

interface Stats {
  frames: number
  median: number
  slow: number
  worst: number
  blocked: number
}

declare global {
  interface Window {
    __perf?: { frames: number[]; tasks: { start: number; duration: number }[]; running: boolean }
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function startRecording(page: Page) {
  await page.evaluate(() => {
    const perf = window.__perf!
    perf.frames = []
    perf.running = true
    const tick = (t: number) => {
      if (!perf.running) return
      perf.frames.push(t)
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
    perf.tasks = perf.tasks.filter(() => false)
  })
}

async function stopRecording(page: Page): Promise<Stats> {
  const { frames, tasks } = await page.evaluate(() => {
    const perf = window.__perf!
    perf.running = false
    const start = perf.frames[0] ?? 0
    return { frames: perf.frames, tasks: perf.tasks.filter((t) => t.start >= start) }
  })
  const gaps = frames.slice(1).map((t, i) => t - frames[i])
  const sorted = [...gaps].sort((a, b) => a - b)
  return {
    frames: gaps.length,
    median: sorted[Math.floor(sorted.length / 2)] ?? 0,
    slow: gaps.length ? gaps.filter((g) => g > 50).length / gaps.length : 0,
    worst: sorted[sorted.length - 1] ?? 0,
    blocked: tasks.reduce((sum, t) => sum + Math.max(0, t.duration - 50), 0),
  }
}

const withTimeout = <T,>(what: string, ms: number, p: Promise<T>) =>
  Promise.race([p, sleep(ms).then(() => Promise.reject(new Error(`${what}: nach ${ms / 1000} s abgebrochen`)))])

async function gesture(page: Page, name: string, run: () => Promise<void>) {
  await startRecording(page)
  await withTimeout(name, 120_000, run())
  // die Karte zeichnet nach der Geste neu (Beschriftungen, Detailstufe): bis dahin mitmessen
  await sleep(700)
  const stats = await stopRecording(page)
  console.log(`    ${name} fertig`)
  return { name, ...stats }
}

type Point = { x: number; y: number }
// Ein oder zwei Finger bewegen sich in `steps` Schritten zu je 16 ms (etwa 60 Hz wie ein echter Touchscreen).
async function touchMove(cdp: CDPSession, from: Point[], to: Point[], steps = 20) {
  const at = (t: number) =>
    from.map((p, i) => ({ x: p.x + (to[i].x - p.x) * t, y: p.y + (to[i].y - p.y) * t, id: i, radiusX: 4, radiusY: 4 }))
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: at(0) })
  for (let i = 1; i <= steps; i++) {
    await sleep(16)
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: at(i / steps) })
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
  await sleep(120)
}

async function measure(rate: number) {
  const browser = await chromium.launch({ channel: channel || undefined, executablePath })
  const context = await browser.newContext({ ...devices["Pixel 7"], locale: "de-DE", serviceWorkers: "block" })
  const page = await context.newPage()
  const cdp = await context.newCDPSession(page)
  await cdp.send("Emulation.setCPUThrottlingRate", { rate })
  await page.addInitScript(() => {
    window.__perf = { frames: [], tasks: [], running: false }
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) window.__perf!.tasks.push({ start: e.startTime, duration: e.duration })
    }).observe({ type: "longtask", buffered: true })
  })

  const t0 = Date.now()
  await page.goto(url)
  await page.waitForFunction(
    () => document.querySelectorAll('svg[aria-label="Interaktiver Schulplan"] [tabindex="0"]').length > 10,
    undefined,
    { timeout: 120_000 }
  )
  const loadMs = Date.now() - t0
  await sleep(1500)
  const loadBlocked = await page.evaluate(() => window.__perf!.tasks.reduce((s, t) => s + Math.max(0, t.duration - 50), 0))

  await page.getByRole("button", { name: "Karte im Vollbild öffnen" }).click()
  await sleep(1200)
  const box = (await page.getByRole("region", { name: "Schulplan" }).boundingBox())!
  const cx = Math.round(box.x + box.width / 2)
  const cy = Math.round(box.y + box.height / 2.4)
  // Pinch: zwei Finger im Abstand 120 px gehen auf 120 · scaleFactor px (innerhalb des Bildschirms)
  const pinch = async (scaleFactor: number) => {
    const d0 = 60
    const d1 = Math.min(Math.max(d0 * scaleFactor, 12), Math.min(cx - box.x, box.x + box.width - cx) - 10)
    await touchMove(
      cdp,
      [{ x: cx - d0, y: cy }, { x: cx + d0, y: cy }],
      [{ x: cx - d1, y: cy }, { x: cx + d1, y: cy }]
    )
  }
  // Wischen: ein Finger bewegt sich um (dx, dy)
  const swipe = (dx: number, dy: number) =>
    touchMove(cdp, [{ x: cx - dx / 2, y: cy - dy / 2 }], [{ x: cx + dx / 2, y: cy + dy / 2 }])
  const nodes = () => page.evaluate(() => document.querySelectorAll('svg[aria-label="Interaktiver Schulplan"] *').length)

  const results = [
    await gesture(page, "Hineinzoomen ×3 (Schule)", () => pinch(3)),
    await gesture(page, "Wischen (Schule, nah)", async () => {
      await swipe(-250, -150)
      await swipe(250, 150)
    }),
    await gesture(page, "Herauszoomen bis Wandlitz", async () => {
      await pinch(0.25)
      await pinch(0.25)
      await pinch(0.3)
    }),
    await gesture(page, "Wischen (Wandlitz, Kacheln)", async () => {
      await swipe(-300, 200)
      await swipe(300, -200)
    }),
    await gesture(page, "Zurück zur Schule hinein", async () => {
      await pinch(4)
      await pinch(4)
    }),
  ]
  const svgNodes = await nodes()
  await browser.close()
  return { rate, loadMs, loadBlocked, svgNodes, results }
}

async function main() {
  console.log(`Schulplan auf dem Handy (Pixel 7, ${channel || "chromium"}): ${url}\n`)
  for (const rate of rates) {
    console.log(`  CPU ×${rate} …`)
    const r = await measure(rate)
    console.log(
      `CPU ×${r.rate}: Karte nach ${(r.loadMs / 1000).toFixed(1)} s, beim Laden ${Math.round(r.loadBlocked)} ms blockiert, ` +
        `${r.svgNodes} SVG-Knoten`
    )
    for (const g of r.results)
      console.log(
        `  ${g.name.padEnd(30)} ${String(g.frames).padStart(4)} Bilder, Median ${g.median.toFixed(0).padStart(3)} ms, ` +
          `über 50 ms ${(g.slow * 100).toFixed(0).padStart(3)} %, längstes ${g.worst.toFixed(0).padStart(4)} ms, ` +
          `blockiert ${Math.round(g.blocked).toString().padStart(4)} ms`
      )
    console.log("")
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
