import { expect, test, type Locator, type Page } from "@playwright/test"

// Rauchtests für /schulplan: Seite lädt ohne Fehler, Suche, Routen in der Schule und nach Wandlitz, Tastatur,
// Infobildschirm, breites Layout. Jeder Test sammelt Skriptfehler und Serverfehler (5xx) und schlägt dann fehl.

const problems = new WeakMap<Page, string[]>()

test.beforeEach(async ({ page }) => {
  const list: string[] = []
  problems.set(page, list)
  page.on("pageerror", (err) => list.push(`Skriptfehler: ${err.message}`))
  page.on("response", (res) => {
    if (res.status() >= 500) list.push(`Serverfehler ${res.status()}: ${res.url()}`)
  })
})

test.afterEach(async ({ page }) => {
  expect(problems.get(page) ?? [], "Fehler auf der Seite").toEqual([])
})

const map = (page: Page) => page.getByRole("region", { name: "Schulplan" })
const mapLayer = (page: Page) => page.locator('svg[aria-label="Interaktiver Schulplan"]').locator("xpath=..")
const stepBar = (page: Page) => page.getByRole("group", { name: "Route Schritt für Schritt" })

/** Tippt einen Suchtext mit echten Tasten ein und wählt den ersten passenden Treffer. `fill` geht nicht: Im installierten
 *  Firefox setzt es den Wert per Skript, React bemerkt das nicht und leert das Feld wieder. */
async function pick(field: Locator, text: string, name: RegExp) {
  const option = field.page().getByRole("option", { name }).first()
  // the first keys can come before the page is hydrated (dev server under load): type again until the list opens
  await expect(async () => {
    await field.click()
    await field.press("ControlOrMeta+a")
    await field.pressSequentially(text)
    await expect(option).toBeVisible({ timeout: 10_000 })
  }).toPass({ timeout: 45_000 })
  await option.click()
}

/** Länge der angezeigten Route in Metern (aus „Route folgen · … · 942 m“). */
async function routeMetres(page: Page): Promise<number> {
  const button = stepBar(page).getByRole("button", { name: /Route folgen/ })
  await expect(button).toBeVisible()
  const text = (await button.textContent()) ?? ""
  const m = /(\d+)\s*m\b/.exec(text)
  expect(m, `Meter in „${text}“`).not.toBeNull()
  return Number(m![1])
}

test("Seite lädt mit Karte, Ebenen und Suche", async ({ page }) => {
  const res = await page.goto("/schulplan")
  expect(res?.status()).toBe(200)
  await expect(map(page)).toBeVisible()
  await expect(page.getByRole("group", { name: "Ebenenauswahl" })).toBeVisible()
  await expect(page.getByRole("combobox", { name: /Schulplan und Orte/ })).toBeVisible()
  // die Pläne sind gezeichnet (Räume als anklickbare Formen)
  await expect.poll(() => page.locator('svg[aria-label="Interaktiver Schulplan"] [tabindex="0"]').count()).toBeGreaterThan(10)
})

test("Suche findet die Aula und zeigt sie an", async ({ page }) => {
  await page.goto("/schulplan")
  await pick(page.getByRole("combobox", { name: /Schulplan und Orte/ }), "aula", /Aula/)
  await expect(page.getByRole("heading", { name: /Aula/ }).first()).toBeVisible()
})

test("Große Halle in zwei Hälften, Außenflächen nennen ihre Höhe", async ({ page }) => {
  await page.goto("/schulplan")
  const search = page.getByRole("combobox", { name: /Schulplan und Orte/ })
  await pick(search, "gH2", /Große Halle gH2/)
  await expect(page.getByRole("heading", { name: /Große Halle gH2/ }).first()).toBeVisible()
  // Hof 1 liegt ein Geschoss höher als der Vorplatz der Sporthalle
  await pick(search, "Hof 1", /Hof 1 \(Schulhof\)/)
  await expect(page.getByText("Höhe von Ebene 1").first()).toBeVisible()
  await pick(search, "Vorplatz der Sporthalle", /Vorplatz der Sporthalle/)
  await expect(page.getByText("Höhe von Ebene 0").first()).toBeVisible()
})

test("Entwicklermodus nennt die IDs und findet Formen", async ({ page }) => {
  await page.goto("/schulplan?dev=1")
  const dev = page.getByRole("region", { name: "Entwicklermodus" })
  await expect(dev).toContainText(/\d+ Formen auf Ebene 1/)
  // ohne Antippen: die IDs stehen auf der Karte, statt der Namen
  await expect(page.locator('svg[aria-label="Interaktiver Schulplan"] text', { hasText: /^schulhof$/ })).toBeAttached()
  // eine Tür im Untergeschoss: die Karte wechselt die Ebene und nennt, was dort liegt
  const field = dev.getByRole("textbox")
  await field.click()
  await field.pressSequentially("h1-ug-tuer-3")
  await field.press("Enter")
  await expect(dev).toContainText(/Formen auf Ebene 0/)
  await expect(dev.getByRole("button", { name: "ID h1-ug-tuer-3 kopieren" })).toBeVisible()
  await expect(dev.getByRole("button", { name: "ID h1-ug-wc-d kopieren" })).toBeVisible()
  // ausschalten, und mit der Taste D wieder ein
  await dev.getByRole("button", { name: "Entwicklermodus beenden" }).click()
  await expect(dev).toHaveCount(0)
  expect(new URL(page.url()).searchParams.has("dev")).toBe(false)
  await map(page).focus()
  await page.keyboard.press("d")
  await expect(dev).toBeVisible()
  expect(new URL(page.url()).searchParams.get("dev")).toBe("1")
})

test("Route in der Schule aus dem Link", async ({ page }) => {
  await page.goto("/schulplan?von=h1-og-informatik&nach=h2-og-aula")
  const metres = await routeMetres(page)
  expect(metres).toBeGreaterThan(20)
  expect(metres).toBeLessThan(250)
  // Schritt für Schritt: erster Schritt, dann weiter
  await stepBar(page).getByRole("button", { name: /Route folgen/ }).click()
  await expect(stepBar(page)).toContainText(/^.*1\/\d+/)
  await stepBar(page).getByRole("button", { name: "Nächster Schritt" }).click()
  await expect(stepBar(page)).toContainText(/2\/\d+/)
})

test("Route von der Informatik zum Bahnhof Wandlitz", async ({ page }) => {
  await page.goto("/schulplan?von=h1-og-informatik")
  await pick(page.getByRole("combobox", { name: /^Nach:/ }), "bahnhof wandlitz", /Bahnhof Wandlitz(?!see)/)
  const metres = await routeMetres(page)
  expect(metres).toBeGreaterThan(800)
  expect(metres).toBeLessThan(1100)
})

test("Karte per Tastatur zoomen und verschieben", async ({ page }) => {
  await page.goto("/schulplan")
  await expect(map(page)).toBeVisible()
  await map(page).focus()
  const before = await mapLayer(page).evaluate((el) => (el as HTMLElement).style.transform)
  // the first key can come before the page is hydrated (dev server under load): reset and try again until it zooms
  await expect(async () => {
    await map(page).focus()
    await page.keyboard.press("Home")
    await page.keyboard.press("+")
    await expect.poll(() => mapLayer(page).evaluate((el) => (el as HTMLElement).style.transform), { timeout: 2000 }).toContain("scale(1.5)")
  }).toPass({ timeout: 20000 })
  await page.keyboard.press("ArrowRight")
  await expect.poll(() => mapLayer(page).evaluate((el) => (el as HTMLElement).style.transform)).not.toContain("translate(0px, 0px)")
  await page.keyboard.press("Home")
  await expect.poll(() => mapLayer(page).evaluate((el) => (el as HTMLElement).style.transform)).toBe(before)
  // Bild auf: eine Ebene höher
  await page.keyboard.press("PageUp")
  await expect(page.getByRole("button", { name: "Ebene 2", exact: true })).toHaveAttribute("aria-pressed", "true")
})

test("Nach dem Zoomen wird der Plan neu gezeichnet", async ({ page }) => {
  await page.goto("/schulplan")
  await expect(map(page)).toBeVisible()
  // while the hint `will-change: transform` stays on, Chrome only enlarges the old picture and Firefox draws coarser: once
  // the map rests, the hint must go (a screenshot cannot show the blur, taking one can redraw the page)
  await mapLayer(page).evaluate((el) => {
    const layer = el as HTMLElement
    const hints: string[] = []
    new MutationObserver(() => {
      if (hints.at(-1) !== layer.style.willChange) hints.push(layer.style.willChange)
      layer.dataset.hints = hints.join(" ")
    }).observe(layer, { attributes: true, attributeFilter: ["style"] })
  })
  await expect(async () => {
    await map(page).focus()
    await page.keyboard.press("+")
    await expect(mapLayer(page)).toHaveAttribute("data-hints", /\btransform auto\b/, { timeout: 2000 })
  }).toPass({ timeout: 20000 })
})

test("Infobildschirm zeigt den Standort und plant von dort", async ({ page }) => {
  await page.goto("/schulplan?kiosk=1")
  await expect(page.getByText("Sie sind hier")).toBeVisible()
  await pick(page.getByRole("combobox", { name: /Schulplan und Orte/ }), "aula", /Aula/)
  await page.getByRole("button", { name: /Route hierher/ }).click()
  const metres = await routeMetres(page)
  expect(metres).toBeGreaterThan(5)
  expect(metres).toBeLessThan(150)
})

test("Druckansicht: Übersicht und je Gebäude eine Seite", async ({ page }) => {
  await page.goto("/schulplan")
  await expect(map(page)).toBeVisible()
  await page.getByRole("link", { name: "Ebene 1 drucken" }).first().click()
  await expect(page).toHaveURL(/\/schulplan\/drucken\?ebene=1/)
  await expect(page.getByRole("heading", { name: "Ebene 1 · Übersicht" })).toBeVisible()
  await expect(page.getByRole("heading", { level: 2 })).toHaveCount(5)
  await page.getByRole("link", { name: "Ebene 0" }).click()
  await expect(page.getByRole("heading", { name: "Haus 3 · Ebene 0" })).toBeVisible()
  await expect(page.getByRole("button", { name: /Drucken \(7 Seiten\)/ })).toBeVisible()
})

test("Breites Layout: Karte links, Suche und Details rechts", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "nur ab 1280 px Breite")
  await page.goto("/schulplan")
  const mapBox = await map(page).boundingBox()
  const searchBox = await page.getByRole("combobox", { name: /Schulplan und Orte/ }).boundingBox()
  expect(mapBox && searchBox).toBeTruthy()
  expect(searchBox!.x).toBeGreaterThan(mapBox!.x + mapBox!.width - 10)
})
