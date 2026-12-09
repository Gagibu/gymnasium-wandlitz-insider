"use client"

import { useEffect, useRef, useState } from "react"
import type { PointerEvent as ReactPointerEvent } from "react"

/** Ganz eingeklappt bleibt nur eine Linie mit einer kleinen Lasche zum Hochziehen. */
export const SHEET_MIN_HEIGHT = 22
/** Höhe, die im eingeklappten Zustand sichtbar bleibt (Griff + Titelzeile). */
const SHEET_PEEK_HEIGHT = 116

/** Ganz aufgezogen bleibt oben ein Streifen Karte sichtbar. */
const SHEET_FULL_RATIO = 0.9
/** Höhe, auf die ein neu ausgewähltes Gebäude das Sheet mindestens aufzieht. */
const SHEET_REVEAL_RATIO = 0.45

/** px/ms – ab diesem Tempo entscheidet die Wischrichtung statt der Position. */
const FLING_VELOCITY = 0.5
/** Nur so nah an der Titelzeile und am oberen Ende rastet das Sheet ein, dazwischen bleibt es frei. */
const EDGE_SNAP = 56

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

interface UseBottomSheetOptions {
  /** Nur im Vollbildmodus ist das Ziehen aktiv. */
  enabled: boolean
  viewportHeight: number
  /** Ausgewähltes Gebäude bzw. ausgewählter Raum: eine neue Auswahl zieht das Sheet auf, keine Auswahl klappt es ein. */
  selection: string | null
}

/**
 * Frei ziehbares Bottom-Sheet: die Höhe folgt stufenlos dem Finger und bleibt
 * beim Loslassen stehen. Eingerastet wird an drei Stellen – ganz unten (nur die
 * Lasche), bei der Titelzeile und ganz oben –, entweder weil man dort loslässt
 * oder weil man in eine Richtung wischt.
 *
 * Bewegung und Loslassen hängen bewusst am window statt am Griff selbst – so
 * bleibt das Sheet nicht auf halber Strecke stehen, wenn der Zeiger den Griff
 * verlässt oder die Geste abgebrochen wird.
 */
export function useBottomSheet({ enabled, viewportHeight, selection }: UseBottomSheetOptions) {
  const height = viewportHeight > 0 ? Math.round(viewportHeight * SHEET_FULL_RATIO) : 0
  const minVisible = Math.min(SHEET_MIN_HEIGHT, height)
  const peek = Math.min(SHEET_PEEK_HEIGHT, height)

  const [requestedVisible, setRequestedVisible] = useState(SHEET_PEEK_HEIGHT)
  const [isDragging, setIsDragging] = useState(false)

  const visibleHeight = height > 0 ? clamp(requestedVisible, minVisible, height) : 0
  const isMinimized = height > 0 && visibleHeight <= minVisible + 4
  const isExpanded = visibleHeight > peek + 8

  const isMinimizedHeight = (h: number) => h <= SHEET_MIN_HEIGHT + 4
  /** Zurück auf die Titelzeile – ein ganz eingeklapptes Sheet bleibt eingeklappt. */
  const collapse = () => setRequestedVisible((prev) => (isMinimizedHeight(prev) ? prev : SHEET_PEEK_HEIGHT))
  const expand = () => setRequestedVisible(height)
  /** Holt ein ganz eingeklapptes Sheet auf die Titelzeile zurück. */
  const restore = () => setRequestedVisible(SHEET_PEEK_HEIGHT)
  /**
   * Zieht das Sheet für eine neue Auswahl auf, ohne ein bereits weiter geöffnetes wieder zu verkleinern. Wer es
   * ganz eingeklappt hat, bekommt nur die Titelzeile – so verdeckt es die Karte nicht gleich wieder.
   */
  const reveal = () => {
    const target = clamp(Math.round(viewportHeight * SHEET_REVEAL_RATIO), minVisible, height)
    setRequestedVisible((prev) => (isMinimizedHeight(prev) ? SHEET_PEEK_HEIGHT : Math.max(prev, target)))
  }

  // Auf Vollbild und Auswahl reagieren – während des Renderns statt in einem Effekt: beim Verlassen des Vollbilds
  // zurück auf die Titelzeile, beim Betreten und bei jeder neuen Auswahl aufziehen bzw. ohne Auswahl einklappen.
  const [seen, setSeen] = useState({ enabled, selection })
  if (enabled !== seen.enabled || selection !== seen.selection) {
    setSeen({ enabled, selection })
    if (!enabled) {
      setIsDragging(false)
      setRequestedVisible(SHEET_PEEK_HEIGHT)
    } else if (selection) reveal()
    else collapse()
  }

  /** Beendet eine laufende Ziehgeste – auch bei Moduswechsel oder Unmount. */
  const stopDragRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    if (!enabled) stopDragRef.current?.()
  }, [enabled])

  useEffect(() => () => stopDragRef.current?.(), [])

  const onPointerDown = (e: ReactPointerEvent<HTMLElement>) => {
    if (!enabled || height === 0) return
    if (e.pointerType === "mouse" && e.button !== 0) return

    stopDragRef.current?.()

    const pointerId = e.pointerId
    const startY = e.clientY
    const startVisible = visibleHeight
    let lastY = startY
    let lastTime = performance.now()
    let velocity = 0

    // Nach oben ziehen (kleineres clientY) vergrößert die sichtbare Höhe.
    const visibleAt = (clientY: number) => clamp(startVisible + (startY - clientY), minVisible, height)

    const stopDrag = () => {
      window.removeEventListener("pointermove", handleMove)
      window.removeEventListener("pointerup", handleEnd)
      window.removeEventListener("pointercancel", handleEnd)
      stopDragRef.current = null
    }

    const handleMove = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return
      const now = performance.now()
      const elapsed = now - lastTime
      if (elapsed > 0) velocity = (ev.clientY - lastY) / elapsed
      lastY = ev.clientY
      lastTime = now
      setRequestedVisible(visibleAt(ev.clientY))
    }

    const handleEnd = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return
      stopDrag()
      setIsDragging(false)

      const released = visibleAt(lastY)
      if (Math.abs(velocity) > FLING_VELOCITY) {
        // Wischen zieht bis zur nächsten Raststelle in Wischrichtung durch.
        if (velocity > 0) setRequestedVisible(released > peek + 4 ? SHEET_PEEK_HEIGHT : minVisible)
        else setRequestedVisible(released < peek - 4 ? SHEET_PEEK_HEIGHT : height)
      } else if (released < (minVisible + peek) / 2) {
        setRequestedVisible(minVisible)
      } else if (released < peek + EDGE_SNAP) {
        setRequestedVisible(SHEET_PEEK_HEIGHT)
      } else if (height - released < EDGE_SNAP) {
        setRequestedVisible(height)
      } else {
        // Dazwischen bleibt das Sheet exakt dort stehen, wo es losgelassen wurde.
        setRequestedVisible(released)
      }
    }

    window.addEventListener("pointermove", handleMove)
    window.addEventListener("pointerup", handleEnd)
    window.addEventListener("pointercancel", handleEnd)
    stopDragRef.current = stopDrag

    setIsDragging(true)
  }

  return {
    height,
    visibleHeight,
    isDragging,
    isExpanded,
    isMinimized,
    collapse,
    expand,
    restore,
    dragHandlers: { onPointerDown },
  }
}
