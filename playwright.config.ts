import { defineConfig, devices } from "@playwright/test"

// Browser-Tests für den Schulplan (npm run test:e2e). Unter Windows laufen sie im installierten Firefox (seit 19.12.2026,
// vorher Microsoft Edge), es muss kein Browser heruntergeladen werden. Anderswo: einmal `npx playwright install chromium`.
// Viele Besucher nutzen Chrome oder einen anderen Chromium-Browser, deshalb gehört zu größeren Änderungen ein zweiter
// Durchlauf dort:
//   PW_CHANNEL=chrome       installiertes Chrome (oder msedge)
//   PW_EXECUTABLE=<Datei>   Chromium an anderer Stelle, z. B. die msedge.exe unter Microsoft/EdgeCore (Teil von WebView2)
//   PW_CHANNEL= (leer)      Chromium von Playwright
const executablePath = process.env.PW_EXECUTABLE || undefined
const channel = executablePath ? "" : (process.env.PW_CHANNEL ?? (process.platform === "win32" ? "moz-firefox" : ""))
const inFirefox = channel.startsWith("moz-")
const browser = {
  browserName: inFirefox ? ("firefox" as const) : ("chromium" as const),
  channel: channel || undefined,
  launchOptions: { executablePath },
}
// Das installierte Firefox kann kein Handy nachahmen (Touch, mobile Seite) – dort prüft „handy“ nur das schmale Layout
const { viewport, deviceScaleFactor } = devices["Pixel 7"]
const phone = inFirefox ? { viewport, deviceScaleFactor } : devices["Pixel 7"]
const port = Number(process.env.PW_PORT ?? 3000)

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 90_000,
  expect: { timeout: 20_000 },
  // ein Dev-Server übersetzt Seiten beim ersten Aufruf; zwei Browser gleichzeitig reichen
  workers: 2,
  reporter: [["list"]],
  use: {
    ...browser,
    baseURL: `http://localhost:${port}`,
    locale: "de-DE",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1600, height: 900 } } },
    { name: "handy", use: { ...phone, ...browser } },
  ],
  // läuft schon ein Dev-Server (npm run dev), nimmt der Test ihn; sonst startet er einen
  webServer: {
    command: "npm run dev",
    url: `http://localhost:${port}/schulplan`,
    reuseExistingServer: true,
    timeout: 180_000,
  },
})
