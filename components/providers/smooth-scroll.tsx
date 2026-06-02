"use client"

import { useEffect, useRef } from "react"
import Lenis from "lenis"
import { gsap, ScrollTrigger } from "@/lib/gsap-register"
import { scrollState } from "@/lib/scroll-state"

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !prefersReduced,
      lerp: 0.1,
      wheelMultiplier: 1,
      touchMultiplier: 1.2,
    })
    lenisRef.current = lenis
    ;(window as unknown as { __lenis?: Lenis }).__lenis = lenis

    const onScroll = ({ scroll, limit }: { scroll: number; limit: number }) => {
      scrollState.progress = limit > 0 ? scroll / limit : 0
      ScrollTrigger.update()
    }
    lenis.on("scroll", onScroll)

    const raf = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    // Chapter-seam pulse decay (~600ms half-life at 60fps) + mirror the active
    // chapter chroma onto the document element so the seam bleed in globals.css
    // reads the same colour the page mood is morphing toward.
    //
    // The same ticker also lerps the live document theme tokens (--bg / --fg /
    // --accent) toward the active chapter's target palette, so the whole page
    // changes mood as you cross a chapter boundary. Smoothing happens here on
    // local mirrors so the colour shift is perceptible but never snaps.
    const root = document.documentElement
    const theme = {
      bg: [...scrollState.themeBgTarget] as [number, number, number],
      fg: [...scrollState.themeFgTarget] as [number, number, number],
      accent: [...scrollState.themeAccentTarget] as [number, number, number],
    }
    const lerpTriplet = (
      current: [number, number, number],
      target: readonly [number, number, number],
      k: number
    ) => {
      current[0] += (target[0] - current[0]) * k
      current[1] += (target[1] - current[1]) * k
      current[2] += (target[2] - current[2]) * k
    }
    const rgb = (c: [number, number, number]) =>
      `${Math.round(c[0])} ${Math.round(c[1])} ${Math.round(c[2])}`

    // Last-written values. Writing a CSS custom property on :root forces a
    // style recalc across every element that reads it, so we only write when
    // the *rounded* value actually changes. While the page rests between
    // chapter seams these are constant, so the per-frame cost drops to nil.
    let lastChromaRgb = ""
    let lastPulse = ""
    let lastBg = ""
    let lastFg = ""
    let lastAccent = ""

    const writeIfChanged = (prop: string, value: string, last: string) => {
      if (value !== last) root.style.setProperty(prop, value)
      return value
    }

    const tickerUpdate = () => {
      if (scrollState.chromaPulse > 0.001) {
        scrollState.chromaPulse *= 0.981
      } else {
        scrollState.chromaPulse = 0
      }

      const r = Math.round(scrollState.chromaTargetR * 255)
      const g = Math.round(scrollState.chromaTargetG * 255)
      const b = Math.round(scrollState.chromaTargetB * 255)
      lastChromaRgb = writeIfChanged("--chroma-rgb", `${r} ${g} ${b}`, lastChromaRgb)
      lastPulse = writeIfChanged("--chroma-pulse", scrollState.chromaPulse.toFixed(3), lastPulse)

      // ~0.04 per frame -> ~400ms to settle; mood shift reads across a seam.
      const k = 0.04
      lerpTriplet(theme.bg, scrollState.themeBgTarget, k)
      lerpTriplet(theme.fg, scrollState.themeFgTarget, k)
      lerpTriplet(theme.accent, scrollState.themeAccentTarget, k)
      lastBg = writeIfChanged("--bg", `rgb(${rgb(theme.bg)})`, lastBg)
      lastFg = writeIfChanged("--fg", `rgb(${rgb(theme.fg)})`, lastFg)
      lastAccent = writeIfChanged("--accent", `rgb(${rgb(theme.accent)})`, lastAccent)
    }
    gsap.ticker.add(tickerUpdate)

    // Mouse tracking for the precision cursor.
    const interactiveSelector = "a, button, [data-cursor='hover'], [role='button']"
    let activeHover: HTMLElement | null = null

    const onMouseMove = (e: MouseEvent) => {
      scrollState.pageMouseX = e.clientX
      scrollState.pageMouseY = e.clientY

      // Per-element radial glow — write the cursor's local position into
      // CSS variables on the currently hovered interactive element. The
      // .tool-pillar::before rule reads --gx / --gy to position its glow.
      if (activeHover) {
        const r = activeHover.getBoundingClientRect()
        const gx = ((e.clientX - r.left) / r.width) * 100
        const gy = ((e.clientY - r.top) / r.height) * 100
        activeHover.style.setProperty("--gx", `${gx}%`)
        activeHover.style.setProperty("--gy", `${gy}%`)
      }
    }
    window.addEventListener("mousemove", onMouseMove, { passive: true })

    // Hover detection for interactive cursor expansion + tracking the active
    // hover target so we can write per-element CSS vars from one global handler.
    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target || !target.closest) return
      const hit = target.closest<HTMLElement>(interactiveSelector)
      if (hit) {
        scrollState.hovering = true
        activeHover = hit
      }
    }
    const onOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target || !target.closest) return
      const hit = target.closest<HTMLElement>(interactiveSelector)
      if (hit) {
        scrollState.hovering = false
        if (activeHover === hit) activeHover = null
      }
    }
    document.addEventListener("mouseover", onOver, true)
    document.addEventListener("mouseout", onOut, true)

    ScrollTrigger.config({ ignoreMobileResize: true })
    ScrollTrigger.refresh()

    // Pinned/scrubbed triggers compute their start/end from layout, so any late
    // layout shift (web fonts swapping, images/media decoding) must trigger a
    // recalc or pins drift. Refresh once fonts are ready and again on full load.
    const onLoad = () => ScrollTrigger.refresh()
    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(() => ScrollTrigger.refresh()).catch(() => {})
    }
    window.addEventListener("load", onLoad)

    return () => {
      lenis.off("scroll", onScroll)
      gsap.ticker.remove(raf)
      gsap.ticker.remove(tickerUpdate)
      window.removeEventListener("load", onLoad)
      window.removeEventListener("mousemove", onMouseMove)
      document.removeEventListener("mouseover", onOver, true)
      document.removeEventListener("mouseout", onOut, true)
      lenis.destroy()
    }
  }, [])

  return <>{children}</>
}
