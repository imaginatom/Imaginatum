"use client"

import type { RefObject } from "react"
import { ScrollTrigger } from "@/lib/gsap-register"
import type { Chroma } from "@/lib/chroma"
import { scrollState } from "@/lib/scroll-state"
import { useIsoLayoutEffect } from "@/lib/use-isomorphic-layout-effect"

function applyChroma({ r, g, b }: Chroma) {
  scrollState.chromaTargetR = r
  scrollState.chromaTargetG = g
  scrollState.chromaTargetB = b
  scrollState.chromaPulse = 1
}

// Sets scrollState.chromaTarget* and fires chromaPulse when a chapter enters view.
export function useChapterChroma(
  ref: RefObject<HTMLElement | null>,
  chroma: Chroma,
) {
  useIsoLayoutEffect(() => {
    const el = ref.current
    if (!el || typeof window === "undefined") return

    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 60%",
      end: "bottom 40%",
      onEnter: () => applyChroma(chroma),
      onEnterBack: () => applyChroma(chroma),
    })

    return () => st.kill()
  }, [ref, chroma.r, chroma.g, chroma.b])
}
