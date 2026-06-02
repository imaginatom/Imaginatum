"use client"

// useParallax — depth through differential scroll speed.
//
// Sibling to useReveal: a hook tied to a section ref that drives any element
// tagged [data-parallax] at a fraction of the scroll rate. Layers moving at
// different speeds against the scroll is what reads as depth; without it every
// chapter scrolls at a flat 1:1 and feels like a stacked slide.
//
// Levers:
//   • hook-level `speed` sets the default magnitude for the whole section
//   • per-element `data-parallax-speed` overrides it for one layer
//   • `axis` switches between vertical (default) and horizontal drift
//
// Positive speed = the layer lags the scroll (moves up slower, the classic
// "background" feel). The tween is scrubbed across the full time the section is
// in view (top bottom -> bottom top) with ease:"none" so motion tracks scroll
// 1:1. Reduced-motion users get no drift.

import type { RefObject } from "react"
import { gsap } from "@/lib/gsap-register"
import { reducedMotion } from "@/lib/reduced-motion"
import { useIsoLayoutEffect } from "@/lib/use-isomorphic-layout-effect"

export type ParallaxAxis = "y" | "x"

export type ParallaxOptions = {
  speed?: number
  axis?: ParallaxAxis
  selector?: string
}

export function useParallax(
  ref: RefObject<HTMLElement | null>,
  opts: ParallaxOptions = {},
) {
  const { speed = 0.15, axis = "y", selector = "[data-parallax]" } = opts

  useIsoLayoutEffect(() => {
    const el = ref.current
    if (!el || typeof window === "undefined") return
    if (reducedMotion()) return

    const items = Array.from(el.querySelectorAll<HTMLElement>(selector))
    if (items.length === 0) return

    const speedOf = (t: Element): number => {
      const raw = (t as HTMLElement).dataset.parallaxSpeed
      const parsed = raw != null ? Number.parseFloat(raw) : NaN
      return Number.isFinite(parsed) ? parsed : speed
    }

    const prop = axis === "x" ? "xPercent" : "yPercent"

    const ctx = gsap.context(() => {
      items.forEach((item) => {
        const magnitude = speedOf(item) * 100
        gsap.fromTo(
          item,
          { [prop]: magnitude },
          {
            [prop]: -magnitude,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        )
      })
    }, ref)

    return () => ctx.revert()
  }, [ref, speed, axis, selector])
}
