"use client"

// useReveal — the bidirectional entrance/exit primitive for document sections.
//
// Mirrors the shape of useChapterChroma: a hook that owns a gsap.context tied
// to a section ref, reads reduced-motion, and reverts cleanly on unmount. Any
// element tagged with [data-reveal-item] inside the ref animates in when it
// enters the viewport and animates *out* as it leaves — content "comes and
// goes" instead of just appearing once. That bidirectional pass is the core of
// the single-stage, cinematic feel.
//
// Two levers give every section its own character without bespoke code:
//   • hook-level `from` sets the default entrance direction for the section
//   • per-element `data-reveal="left|up|right|down"` overrides it for one item
//
// Entrances are directional (slide in from `from`); exits are a vertical fade
// in the scroll direction (content drifts up as you scroll past, down as you
// scroll back) so the motion always agrees with the reader's momentum.
//
// New sections opt in with zero wiring: add the hook, tag items with
// data-reveal-item.

import type { RefObject } from "react"
import { gsap, ScrollTrigger } from "@/lib/gsap-register"
import { EASE } from "@/design-system/easings"
import { reducedMotion } from "@/lib/reduced-motion"
import { useIsoLayoutEffect } from "@/lib/use-isomorphic-layout-effect"

export type RevealDir = "left" | "up" | "right" | "down"

export type RevealOptions = {
  from?: RevealDir
  start?: string
  end?: string
  stagger?: number
  distance?: number
  duration?: number
  selector?: string
  exit?: boolean
}

// Unit offsets per direction; scaled by `distance` at tween time. "up" means
// the element rises into place (starts below), "left" means it slides in from
// the left (starts offset to the left).
const OFFSET: Record<RevealDir, { x: number; y: number }> = {
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
  up: { x: 0, y: 1 },
  down: { x: 0, y: -1 },
}

export function useReveal(
  ref: RefObject<HTMLElement | null>,
  opts: RevealOptions = {},
) {
  const {
    from = "up",
    start = "top 88%",
    end = "bottom 12%",
    stagger = 0.06,
    distance = 32,
    duration = 0.9,
    selector = "[data-reveal-item]",
    exit = true,
  } = opts

  useIsoLayoutEffect(() => {
    const el = ref.current
    if (!el || typeof window === "undefined") return

    const items = Array.from(el.querySelectorAll<HTMLElement>(selector))
    if (items.length === 0) return

    // Reduced motion: leave everything at its natural state, no entrance/exit.
    if (reducedMotion()) {
      gsap.set(items, { clearProps: "all" })
      return
    }

    const dirOf = (target: Element): RevealDir => {
      const attr = (target as HTMLElement).dataset.reveal as
        | RevealDir
        | undefined
      return attr && attr in OFFSET ? attr : from
    }

    const animateIn = (els: Element[]) =>
      gsap.to(els, {
        autoAlpha: 1,
        x: 0,
        y: 0,
        duration,
        ease: EASE.outExpo,
        stagger,
        overwrite: true,
      })

    // sign -1 = leaving via the top (scrolling down), +1 = via the bottom.
    const animateOut = (els: Element[], sign: number) =>
      gsap.to(els, {
        autoAlpha: 0,
        y: sign * distance,
        x: 0,
        duration: duration * 0.6,
        ease: "power2.in",
        overwrite: true,
      })

    const ctx = gsap.context(() => {
      gsap.set(items, {
        autoAlpha: 0,
        x: (_i, t) => OFFSET[dirOf(t)].x * distance,
        y: (_i, t) => OFFSET[dirOf(t)].y * distance,
      })

      ScrollTrigger.batch(items, {
        start,
        end,
        onEnter: (els) => animateIn(els),
        onEnterBack: (els) => animateIn(els),
        onLeave: exit ? (els) => animateOut(els, -1) : undefined,
        onLeaveBack: exit ? (els) => animateOut(els, 1) : undefined,
      })
    }, ref)

    return () => ctx.revert()
  }, [ref, from, start, end, stagger, distance, duration, selector, exit])
}
