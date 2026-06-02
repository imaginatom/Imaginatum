"use client"

import type { RefObject } from "react"
import { ScrollTrigger } from "@/lib/gsap-register"
import type { Chroma, ChapterTheme } from "@/lib/chroma"
import { THEME_BASE } from "@/lib/chroma"
import { scrollState } from "@/lib/scroll-state"
import { useIsoLayoutEffect } from "@/lib/use-isomorphic-layout-effect"

function applyChroma({ r, g, b }: Chroma) {
  scrollState.chromaTargetR = r
  scrollState.chromaTargetG = g
  scrollState.chromaTargetB = b
  scrollState.chromaPulse = 1
}

function applyTheme(theme: ChapterTheme) {
  scrollState.themeBgTarget = [...theme.bg] as [number, number, number]
  scrollState.themeFgTarget = [...theme.fg] as [number, number, number]
  scrollState.themeAccentTarget = [...theme.accent] as [number, number, number]
}

// Sets scrollState.chromaTarget* and (optionally) the document theme tokens when
// a chapter enters view, and fires chromaPulse. When no theme is supplied the
// chapter resolves the page back to the canonical dark base, so chapters that
// opt out of theming still hand the mood back cleanly.
export function useChapterChroma(
  ref: RefObject<HTMLElement | null>,
  chroma: Chroma,
  theme: ChapterTheme = THEME_BASE,
) {
  useIsoLayoutEffect(() => {
    const el = ref.current
    if (!el || typeof window === "undefined") return

    const enter = () => {
      applyChroma(chroma)
      applyTheme(theme)
    }

    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 60%",
      end: "bottom 40%",
      onEnter: enter,
      onEnterBack: enter,
    })

    return () => st.kill()
  }, [
    ref,
    chroma.r,
    chroma.g,
    chroma.b,
    theme.bg,
    theme.fg,
    theme.accent,
  ])
}
