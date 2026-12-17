// App design vs. web design: the choice lives in localStorage and as data-design on <html>.
// App design adds a navigation bar at the bottom (on the left in landscape); web design is the plain website.

export type Design = "app" | "web"

export const DESIGN_KEY = "gwi-design"

// fired on window after the design changed, so layouts that measure the bar can update
export const DESIGN_EVENT = "designchange"

// Runs in <head> before the first paint, so the page never flashes in the wrong design. Without a stored
// choice an installed app (standalone PWA) starts in app design, the browser in web design.
export const DESIGN_SCRIPT = `try{var d=localStorage.getItem("${DESIGN_KEY}");if(d!=="app"&&d!=="web")d=matchMedia("(display-mode: standalone)").matches?"app":"web";document.documentElement.dataset.design=d}catch(e){}`

export const readDesign = (): Design => (document.documentElement.dataset.design === "app" ? "app" : "web")

export function applyDesign(design: Design) {
  document.documentElement.dataset.design = design
  try {
    localStorage.setItem(DESIGN_KEY, design)
  } catch {
    // private mode: the choice then only lasts for this page
  }
  window.dispatchEvent(new Event(DESIGN_EVENT))
}
