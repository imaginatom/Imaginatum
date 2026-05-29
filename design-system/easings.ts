// design-system/easings.ts
// Three named curves. No defaults, no cubic-bezier strings inline.
// Specimen motion principle: snap, don't drift. All easings are asymmetric
// "out" curves that arrive sharp and settle, never linger or overshoot.

export const EASE = {
  // Hero arrivals — long tail decompression, sharp final lock.
  // Identical to GSAP's "expo.out" but the named token forbids drift.
  outExpo: "expo.out",
  // Default UI transitions — text reveals, swatch crossfades.
  outQuart: "power3.out",
  // Reciprocal in/out for masked wipes and continuous scrub timelines.
  inOutQuart: "power4.inOut",
} as const

// CSS counterparts. Keep these strings byte-identical to globals.css so
// runtime style props and stylesheet rules animate on the same curve.
export const CSS_EASE = {
  outExpo: "cubic-bezier(0.16, 1, 0.3, 1)",
  outQuart: "cubic-bezier(0.25, 1, 0.5, 1)",
  inOutQuart: "cubic-bezier(0.76, 0, 0.24, 1)",
} as const

export type EaseToken = keyof typeof EASE
