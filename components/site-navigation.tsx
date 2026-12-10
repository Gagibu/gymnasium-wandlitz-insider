"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, FileText, LogIn, Map, Menu, X, Settings, Smartphone, Globe } from "lucide-react"
import { useState, useSyncExternalStore } from "react"
import { applyDesign, DESIGN_EVENT, readDesign, type Design } from "@/lib/design"
import { cn } from "@/lib/utils"

const navigationItems = [
  {
    name: "Startseite",
    href: "/",
    icon: Home,
    description: "Zurück zur Hauptseite"
  },
  {
    name: "Schulplan",
    href: "/schulplan",
    icon: Map,
    description: "Interaktiver Gebäudeplan"
  },
  {
    name: "Anmelden",
    href: "/login",
    icon: LogIn,
    description: "Zum Login-Bereich"
  },
  {
    name: "Impressum",
    href: "/impressum",
    icon: FileText,
    description: "Rechtliche Informationen"
  },
]

const designOptions: { value: Design; name: string; icon: typeof Home; description: string }[] = [
  {
    value: "app",
    name: "App",
    icon: Smartphone,
    description: "Leiste unten (im Querformat links) zum Wechseln zwischen den Bereichen.",
  },
  {
    value: "web",
    name: "Web",
    icon: Globe,
    description: "Navigation nur über dieses Menü, wie auf einer Webseite.",
  },
]

const subscribeDesign = (onChange: () => void) => {
  window.addEventListener(DESIGN_EVENT, onChange)
  return () => window.removeEventListener(DESIGN_EVENT, onChange)
}

export function SiteNavigation() {
  const [isOpen, setIsOpen] = useState(false)
  const currentPath = usePathname() ?? ""
  // the design was already applied by the script in <head>; only mirror it here ("web" while rendering on the server)
  const design = useSyncExternalStore(subscribeDesign, readDesign, () => "web" as Design)

  const changeDesign = (next: Design) => applyDesign(next)

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 right-4 z-50 p-3 bg-card border border-border rounded-full shadow-lg hover:bg-secondary transition-colors"
        aria-label={isOpen ? "Menü schließen" : "Menü öffnen"}
      >
        {isOpen ? (
          <X className="h-5 w-5 text-foreground" />
        ) : (
          <Menu className="h-5 w-5 text-foreground" />
        )}
      </button>

      {/* Navigation overlay */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-background/95 backdrop-blur-sm transition-opacity duration-300",
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
        onClick={() => setIsOpen(false)}
      />

      {/* Navigation panel */}
      <nav
        className={cn(
          "fixed top-0 right-0 z-40 h-full w-72 bg-card border-l border-border shadow-xl transition-transform duration-300 ease-in-out",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="flex flex-col h-full overflow-y-auto pt-20 px-6">
          <h2 className="text-lg font-semibold text-foreground mb-6">
            Seitenübersicht
          </h2>

          <ul className="space-y-2">
            {navigationItems.map((item) => {
              const isActive = currentPath === item.href
              const Icon = item.icon

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-lg transition-colors",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-secondary text-foreground"
                    )}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    <div>
                      <span className="font-medium block">{item.name}</span>
                      <span
                        className={cn(
                          "text-xs",
                          isActive ? "text-primary-foreground/80" : "text-muted-foreground"
                        )}
                      >
                        {item.description}
                      </span>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>

          {/* Settings */}
          <section className="mt-8" aria-labelledby="settings-heading">
            <h2 id="settings-heading" className="flex items-center gap-2 text-lg font-semibold text-foreground mb-4">
              <Settings className="h-5 w-5 shrink-0" aria-hidden="true" />
              Einstellungen
            </h2>
            <p id="design-label" className="text-sm font-medium text-foreground mb-2">
              Darstellung
            </p>
            <div
              role="radiogroup"
              aria-labelledby="design-label"
              className="grid grid-cols-2 gap-1 rounded-lg border border-border bg-background p-1"
            >
              {designOptions.map((option) => {
                const isActive = design === option.value
                const Icon = option.icon
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    onClick={() => changeDesign(option.value)}
                    className={cn(
                      "flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {option.name}
                  </button>
                )
              })}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              {designOptions.find((o) => o.value === design)?.description}
            </p>
          </section>

          {/* Footer info */}
          <div className="mt-auto pt-8 pb-8">
            <div className="border-t border-border pt-6">
              <p className="text-xs text-muted-foreground text-center">
                gymnasium-wandlitz-insider.vercel.app
              </p>
            </div>
          </div>
        </div>
      </nav>

      {/* App design: bar at the bottom, in landscape a rail on the left (shown via .app-tabbar in globals.css) */}
      <nav
        aria-label="Bereiche"
        className={cn(
          "app-tabbar fixed z-30 border-border bg-card/95 backdrop-blur-sm",
          "inset-x-0 bottom-0 h-(--app-bar-bottom) border-t pb-[env(safe-area-inset-bottom)]",
          "landscape:inset-x-auto landscape:top-0 landscape:left-0 landscape:h-auto landscape:w-(--app-bar-left)",
          "landscape:flex-col landscape:justify-center landscape:border-t-0 landscape:border-r",
          "landscape:pb-0 landscape:pl-[env(safe-area-inset-left)]"
        )}
      >
        <ul className="flex w-full landscape:flex-col landscape:gap-3">
          {navigationItems.map((item) => {
            const isActive = currentPath === item.href
            const Icon = item.icon
            return (
              <li key={item.href} className="flex-1 landscape:flex-none">
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className="group flex h-full flex-col items-center justify-center gap-1 py-1.5 text-[11px] font-medium leading-none outline-none"
                >
                  <span
                    className={cn(
                      "flex h-8 w-14 items-center justify-center rounded-full transition-colors",
                      "group-focus-visible:ring-2 group-focus-visible:ring-ring",
                      isActive
                        ? "bg-primary/20 text-primary"
                        : "text-muted-foreground group-hover:bg-secondary group-hover:text-foreground"
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className={isActive ? "text-foreground" : "text-muted-foreground"}>{item.name}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  )
}
