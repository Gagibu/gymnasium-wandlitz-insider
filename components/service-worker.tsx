"use client"

import { useEffect } from "react"

// The service worker (public/sw.js) serves /_next/ files cache-first. In development those files keep their names
// while their content changes, so it would hand out old code: register it only in production, and in development
// remove a registration and its cache left over from an earlier visit.
export function ServiceWorker() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return
    if (process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => {
        // optional – the site works without it
      })
      return
    }
    navigator.serviceWorker
      .getRegistrations()
      .then((registrations) => registrations.forEach((r) => r.unregister()))
      .catch(() => {})
    if ("caches" in window)
      caches
        .keys()
        .then((keys) => keys.filter((k) => k.startsWith("gw-insider-")).forEach((k) => caches.delete(k)))
        .catch(() => {})
  }, [])
  return null
}
