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

    const onScroll = ({
      scroll,
      limit,
      velocity,
    }: {
      scroll: number
      limit: number
      velocity: number
    }) => {
      const p = limit > 0 ? scroll / limit : 0
      scrollState.progress = p
      scrollState.velocity = velocity
      scrollState.velocityNorm = Math.min(Math.abs(velocity) / 1500, 1)
      ScrollTrigger.update()
    }
    lenis.on("scroll", onScroll)

    const raf = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    // Chapter-seam pulse decay (~600ms half-life at 60fps).
    const pulseDecay = () => {
      if (scrollState.chromaPulse <= 0.001) {
        scrollState.chromaPulse = 0
        return
      }
      scrollState.chromaPulse *= 0.981
    }
    gsap.ticker.add(pulseDecay)

    // Mouse tracking for the precision cursor.
    const interactiveSelector = "a, button, [data-cursor='hover'], [role='button']"
    let activeHover: HTMLElement | null = null

    const onMouseMove = (e: MouseEvent) => {
      scrollState.pageMouseX = e.clientX
      scrollState.pageMouseY = e.clientY
      scrollState.mouseX = e.clientX / Math.max(window.innerWidth, 1)
      scrollState.mouseY = e.clientY / Math.max(window.innerHeight, 1)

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

    return () => {
      lenis.off("scroll", onScroll)
      gsap.ticker.remove(raf)
      gsap.ticker.remove(pulseDecay)
      window.removeEventListener("mousemove", onMouseMove)
      document.removeEventListener("mouseover", onOver, true)
      document.removeEventListener("mouseout", onOut, true)
      lenis.destroy()
    }
  }, [])

  return <>{children}</>
}
