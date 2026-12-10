// Browser test of the school map in Firefox, driven over WebDriver BiDi (no extra packages; Node 22+ has WebSocket):
// opens the map in fullscreen, zooms in with the wheel, drags, zooms out to the whole municipality, searches "edeka"
// and flies there; saves a screenshot after each step and measures frame times. Exit code 1 if the page logs
// warnings or errors, the search finds nothing or the place card does not appear.
//
//   1. start the site (npm run dev, or npm run build && npm run start -- -p 3001)
//   2. start Firefox headless with a throwaway profile, e.g. in Git Bash:
//      "/c/Program Files/Mozilla Firefox/firefox.exe" --headless --remote-debugging-port=9333 -no-remote //        -profile "$TEMP/ff-schulplan" about:blank &
//   3. node tools/schulplan/firefox-test.mjs <folder for screenshots> [http://localhost:3000/schulplan]
//
// Frame times in headless Firefox come from software rendering without a GPU: compare runs, not absolute values.
import fs from "node:fs"

const out = process.argv[2]
const URL_ = process.argv[3] ?? "http://localhost:3000/schulplan"
const ws = new WebSocket("ws://127.0.0.1:9333/session")
let id = 0
const pending = new Map()
const logs = []
ws.onmessage = (m) => {
  const d = JSON.parse(m.data)
  if (d.type === "event" && d.method === "log.entryAdded" && !["info", "debug"].includes(d.params.level)) logs.push(`${d.params.level}: ${d.params.text}`)
  if (d.id && pending.has(d.id)) {
    const { res, rej } = pending.get(d.id)
    pending.delete(d.id)
    if (d.type === "error") rej(new Error(`${d.error}: ${d.message}`))
    else res(d.result)
  }
}
const send = (method, params = {}) =>
  new Promise((res, rej) => {
    const i = ++id
    pending.set(i, { res, rej })
    ws.send(JSON.stringify({ id: i, method, params }))
  })
await new Promise((r, j) => {
  ws.onopen = r
  ws.onerror = j
})
await send("session.new", { capabilities: {} })
await send("session.subscribe", { events: ["log.entryAdded"] })
const ctx = (await send("browsingContext.getTree", {})).contexts[0].context
await send("browsingContext.setViewport", { context: ctx, viewport: { width: 1200, height: 850 } })
const js = async (expression) => {
  const r = await send("script.evaluate", { expression, target: { context: ctx }, awaitPromise: true })
  if (r.type === "exception") throw new Error(r.exceptionDetails.text)
  return r.result.value
}
const shot = async (name) => {
  const r = await send("browsingContext.captureScreenshot", { context: ctx })
  fs.writeFileSync(`${out}/${name}.png`, Buffer.from(r.data, "base64"))
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
// frame intervals while `action` runs
const frames = async (action) => {
  await js(`window.__f = []; (function loop(t) { window.__f.push(t); if (window.__f.length < 2000) requestAnimationFrame(loop) })(performance.now()); 1`)
  await action()
  const f = JSON.parse(await js(`JSON.stringify(window.__f)`))
  await js(`window.__f.length = 5000; 1`)
  const d = f.slice(1).map((t, i) => t - f[i]).filter((x) => x > 0)
  d.sort((a, b) => a - b)
  const avg = d.reduce((s, x) => s + x, 0) / d.length
  return { frames: d.length, fps: +(1000 / avg).toFixed(1), median: +d[Math.floor(d.length / 2)].toFixed(1), p95: +d[Math.floor(d.length * 0.95)].toFixed(1), max: +d[d.length - 1].toFixed(1) }
}

const result = {}
await send("browsingContext.navigate", { context: ctx, url: URL_, wait: "complete" })
await wait(4000)
result.ua = await js("navigator.userAgent")
await js(`document.querySelector('[aria-label="Karte im Vollbild öffnen"]').click(); 1`)
await wait(1500)
await shot("ff-1-vollbild")
const box = JSON.parse(await js(`JSON.stringify(document.querySelector('[aria-label="Interaktiver Schulplan"]').parentElement.parentElement.getBoundingClientRect())`))
const cx = Math.round(Math.min(box.x + box.width / 2, 600))
const cy = Math.round(Math.min(box.y + box.height / 2, 300))
result.centre = [cx, cy]

// wheel zoom in (6 notches) while measuring frames
result.wheelIn = await frames(async () => {
  for (let i = 0; i < 6; i++) {
    await send("input.performActions", { context: ctx, actions: [{ type: "wheel", id: "w", actions: [{ type: "scroll", x: cx, y: cy, deltaX: 0, deltaY: -120, duration: 80 }] }] })
    await wait(60)
  }
  await wait(600)
})
await shot("ff-2-reingezoomt")
result.layerAfterZoom = await js(`document.querySelector('[aria-label="Interaktiver Schulplan"]').parentElement.style.transform`)

// drag for 1.5 s
result.drag = await frames(async () => {
  await send("input.performActions", {
    context: ctx,
    actions: [{ type: "pointer", id: "m", parameters: { pointerType: "mouse" }, actions: [
      { type: "pointerMove", x: cx, y: cy },
      { type: "pointerDown", button: 0 },
      { type: "pointerMove", x: cx - 200, y: cy - 80, duration: 750 },
      { type: "pointerMove", x: cx - 50, y: cy + 60, duration: 750 },
      { type: "pointerUp", button: 0 },
    ] }],
  })
  await wait(500)
})
await shot("ff-3-verschoben")

// zoom far out (whole of Wandlitz) – tile levels change
result.wheelOut = await frames(async () => {
  for (let i = 0; i < 14; i++) {
    await send("input.performActions", { context: ctx, actions: [{ type: "wheel", id: "w", actions: [{ type: "scroll", x: cx, y: cy, deltaX: 0, deltaY: 240, duration: 60 }] }] })
    await wait(40)
  }
  await wait(2500)
})
await shot("ff-4-wandlitz")
result.tiles = await js(`(() => { const h = document.querySelector('[aria-hidden="true"].pointer-events-none.absolute.left-0.top-0'); return [...h.children].map(c => c.children.length + '@' + (c.firstChild?.src?.split('GLOBAL_WEBMERCATOR/')[1]?.split('/')[0])).join(' ') })()`)

// reset by the pin / button, then search a place
await js(`[...document.querySelectorAll('button')].find(b => b.textContent.includes('Zoom zurücksetzen'))?.click(); 1`)
await wait(2500)
const inp = JSON.parse(await js(`JSON.stringify(document.querySelector('[role=combobox]').getBoundingClientRect())`))
await send("input.performActions", { context: ctx, actions: [{ type: "pointer", id: "m", parameters: { pointerType: "mouse" }, actions: [{ type: "pointerMove", x: Math.round(inp.x + 40), y: Math.round(inp.y + inp.height / 2) }, { type: "pointerDown", button: 0 }, { type: "pointerUp", button: 0 }] }] })
const keys = [..."edeka"].flatMap((c) => [{ type: "keyDown", value: c }, { type: "keyUp", value: c }])
await send("input.performActions", { context: ctx, actions: [{ type: "key", id: "k", actions: keys }] })
await wait(1500)
result.searchOptions = await js(`document.querySelectorAll('#schulplan-suchergebnisse [role=option]').length`)
await shot("ff-5-suche")
result.flight = await frames(async () => {
  await send("input.performActions", { context: ctx, actions: [{ type: "key", id: "k", actions: [{ type: "keyDown", value: "" }, { type: "keyUp", value: "" }] }] })
  await wait(2500)
})
await shot("ff-6-ort")
result.placeCard = await js(`document.body.innerText.includes("Luftlinie zur Schule")`)
result.logs = logs
console.log(JSON.stringify(result, null, 1))
await send("session.end", {}).catch(() => {})
ws.close()
if (result.logs.length || !result.searchOptions || !result.placeCard) process.exit(1)
