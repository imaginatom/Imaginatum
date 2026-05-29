"use client"

// Cursor — the precision instrument.
//
// Default state: a 12px crosshair (two 1px hairlines and a centre dot) that
// reports as "drafting tool, not pointer." It does not invert the document
// underneath, it does not balloon to a soft puck on hover.
//
// Hovering an interactive element (a, button, [data-cursor='hover']):
//   • crosshair tints accent-indigo
//   • crosshair is *magnetically pulled* toward the element's centre — 25%
//     of the distance, eased over ~120ms. This is what reads as "kinetic"
//     without resorting to bouncy springs.
//
// Hovering an element tagged with [data-measure]:
//   • the crosshair dims and a mono dimension callout slides in next to it
//   • the callout reports either an explicit label (e.g. "TYPE / 168PX")
//     or a computed "WxH" derived from getBoundingClientRect at hover-in
//
// Touch devices skip the cursor entirely. Reduced-motion users still get a
// cursor, but without the magnetic pull — it locks to the pointer 1:1.

import { useEffect, useRef, useSyncExternalStore } from "react"
import { scrollState } from "@/lib/scroll-state"
import { reducedMotion } from "@/lib/reduced-motion"
import { MEASURE_ATTR } from "@/design-system/substrate"

function subscribeToFinePointer(onChange: () => void) {
  const mql = window.matchMedia("(pointer: fine)")
  mql.addEventListener("change", onChange)
  return () => mql.removeEventListener("change", onChange)
}

function getFinePointerSnapshot() {
  return window.matchMedia("(pointer: fine)").matches
}

function getFinePointerServerSnapshot() {
  return false
}

export function Cursor() {
  const enabled = useSyncExternalStore(
    subscribeToFinePointer,
    getFinePointerSnapshot,
    getFinePointerServerSnapshot,
  )
  const crossRef = useRef<HTMLDivElement>(null)
  const calloutRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)

  // mode toggles, mirrored as data-attrs so CSS handles the state styling
  const stateRef = useRef<"default" | "hover" | "measure">("default")

  useEffect(() => {
    if (!enabled) return

    const reduced = reducedMotion()
    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    // Magnetic anchor — when set, the crosshair is pulled toward this point
    // by MAGNET_STRENGTH each frame.
    let magnetTarget: { x: number; y: number } | null = null
    const MAGNET_STRENGTH = 0.25
    const MAGNET_RADIUS = 80
    let raf = 0

    const onMeasureEnter = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target?.closest) return
      const meas = target.closest<HTMLElement>(`[${MEASURE_ATTR}]`)
      if (!meas) return
      const explicit = meas.getAttribute(MEASURE_ATTR) || ""
      if (explicit) {
        scrollState.measureLabel = explicit.toUpperCase()
        scrollState.measureWidth = 0
        scrollState.measureHeight = 0
      } else {
        const r = meas.getBoundingClientRect()
        scrollState.measureLabel = ""
        scrollState.measureWidth = Math.round(r.width)
        scrollState.measureHeight = Math.round(r.height)
      }
    }
    const onMeasureLeave = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target?.closest) return
      const meas = target.closest<HTMLElement>(`[${MEASURE_ATTR}]`)
      if (!meas) return
      scrollState.measureLabel = ""
      scrollState.measureWidth = 0
      scrollState.measureHeight = 0
    }

    // Magnetic pull — track entered hover targets; pick the *small* ones
    // (links, version stamps) for full-strength magnetism. Large targets
    // (entire pillars, paragraph blocks) skip the pull because pulling the
    // crosshair to the centre of a 200x200 card disorients the reader.
    const MAGNETIC_SELECTOR =
      "a, button, [role='button'], [data-cursor='hover']:not(.tool-pillar):not([data-no-magnet])"
    const onMagnetEnter = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target?.closest) return
      const hit = target.closest<HTMLElement>(MAGNETIC_SELECTOR)
      if (!hit) return
      const r = hit.getBoundingClientRect()
      // Only enable the pull for compact targets; gives every nav link and
      // CTA the magnet feel without making large surfaces grabby.
      if (r.width > 320 || r.height > 80) return
      magnetTarget = {
        x: r.left + r.width / 2,
        y: r.top + r.height / 2,
      }
    }
    const onMagnetLeave = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target?.closest) return
      const hit = target.closest<HTMLElement>(MAGNETIC_SELECTOR)
      if (!hit) return
      magnetTarget = null
    }

    document.addEventListener("mouseover", onMeasureEnter, true)
    document.addEventListener("mouseout", onMeasureLeave, true)
    document.addEventListener("mouseover", onMagnetEnter, true)
    document.addEventListener("mouseout", onMagnetLeave, true)

    const tick = () => {
      // Start from the raw pointer position…
      let tx = scrollState.pageMouseX
      let ty = scrollState.pageMouseY

      // …then apply magnetic pull if we're inside a magnetic target's radius.
      // Pull is proportional to proximity: harder near the centre, fades to
      // 0 at the radius boundary so leaving the element snaps cleanly.
      if (magnetTarget && !reduced) {
        const dx = magnetTarget.x - tx
        const dy = magnetTarget.y - ty
        const d = Math.hypot(dx, dy)
        if (d < MAGNET_RADIUS) {
          const fall = 1 - d / MAGNET_RADIUS
          tx += dx * MAGNET_STRENGTH * fall
          ty += dy * MAGNET_STRENGTH * fall
        }
      }

      // Light easing on the magnet (60ms time constant). When no magnet is
      // active this is a no-op since pos already follows the raw pointer.
      pos.x += (tx - pos.x) * (magnetTarget ? 0.35 : 1)
      pos.y += (ty - pos.y) * (magnetTarget ? 0.35 : 1)

      // Decide state precedence: measure beats hover beats default.
      let next: "default" | "hover" | "measure" = "default"
      if (
        scrollState.measureLabel ||
        scrollState.measureWidth > 0 ||
        scrollState.measureHeight > 0
      ) {
        next = "measure"
      } else if (scrollState.hovering) {
        next = "hover"
      }

      if (next !== stateRef.current) {
        stateRef.current = next
        if (crossRef.current) crossRef.current.dataset.state = next
        if (calloutRef.current) calloutRef.current.dataset.state = next
      }

      // Refresh the label text if measure mode is active.
      if (next === "measure" && labelRef.current) {
        const text =
          scrollState.measureLabel ||
          `${scrollState.measureWidth}×${scrollState.measureHeight}px`
        if (labelRef.current.textContent !== text) {
          labelRef.current.textContent = text
        }
      }

      if (crossRef.current) {
        crossRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`
      }
      if (calloutRef.current) {
        // Callout sits 14px right and 14px below the crosshair so it never
        // sits exactly on the element being measured.
        calloutRef.current.style.transform = `translate3d(${pos.x + 14}px, ${pos.y + 14}px, 0)`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener("mouseover", onMeasureEnter, true)
      document.removeEventListener("mouseout", onMeasureLeave, true)
      document.removeEventListener("mouseover", onMagnetEnter, true)
      document.removeEventListener("mouseout", onMagnetLeave, true)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <>
      {/* The crosshair. Two 1px hairlines and a 2px centre dot, drawn with
          inline SVG so we don't pay for an extra DOM tree per state. */}
      <div
        ref={crossRef}
        aria-hidden
        data-state="default"
        className="cursor-crosshair pointer-events-none fixed left-0 top-0"
        style={{ zIndex: 100, willChange: "transform" }}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
          style={{ display: "block" }}
        >
          <line
            x1="0"
            y1="12"
            x2="24"
            y2="12"
            stroke="currentColor"
            strokeWidth="1"
            shapeRendering="crispEdges"
          />
          <line
            x1="12"
            y1="0"
            x2="12"
            y2="24"
            stroke="currentColor"
            strokeWidth="1"
            shapeRendering="crispEdges"
          />
          <rect x="11" y="11" width="2" height="2" fill="currentColor" />
        </svg>
      </div>

      {/* The dimension callout. Hidden in default + hover states. */}
      <div
        ref={calloutRef}
        aria-hidden
        data-state="default"
        className="cursor-callout pointer-events-none fixed left-0 top-0 mono-label tabular"
        style={{
          zIndex: 100,
          padding: "4px 6px",
          background: "var(--accent)",
          color: "var(--fg)",
          willChange: "transform, opacity",
        }}
      >
        <span ref={labelRef}>0×0px</span>
      </div>
    </>
  )
}
