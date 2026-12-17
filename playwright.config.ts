import { defineConfig, devices } from "@playwright/test"

// Browser-Tests für den Schulplan (npm run test:e2e). Unter Windows nimmt der Test das vorhandene Microsoft Edge –
// es muss kein Browser heruntergeladen werden. Anderswo: einmal `npx playwright install chromium` und PW_CHANNEL leer
// lassen, oder PW_CHANNEL=chrome für ein installiertes Chrome.
const channel = process.env.PW_CHANNEL ?? (process.platform === "win32" ? "msedge" : "")
const port = Number(process.env.PW_PORT ?? 3000)

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 90_000,
  expect: { timeout: 20_000 },
  // ein Dev-Server übersetzt Seiten beim ersten Aufruf; zwei Browser gleichzeitig reichen
  workers: 2,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${port}`,
    channel: channel || undefined,
    locale: "de-DE",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1600, height: 900 } } },
    { name: "handy", use: { ...devices["Pixel 7"], channel: channel || undefined } },
  ],
  // läuft schon ein Dev-Server (npm run dev), nimmt der Test ihn; sonst startet er einen
  webServer: {
    command: "npm run dev",
    url: `http://localhost:${port}/schulplan`,
    reuseExistingServer: true,
    timeout: 180_000,
  },
})
