// design-system/motion.ts
// Centralised motion primitives. Nothing here owns DOM — these are factories
// that return GSAP tween configs so every section animates with consistent
// timing, easings, and stagger rhythm.

import { EASE } from "./easings"

// Compose-act stagger — the per-character entrance shared by the title,
// chapter headers, and signed footer wordmark.
export const COMPOSE_STAGGER = {
  duration: 1.05,
  ease: EASE.outExpo,
  stagger: { each: 0.018, from: "start" as const },
}

// Resolve-act snap — the sharp re-lock at the end of a Moment.
// Short, hard, no overshoot. The "snap, don't drift" principle.
export const RESOLVE_SNAP = {
  duration: 0.1,
  ease: EASE.outExpo,
}

// Default scrub timeline config — shared by every scroll-driven section.
// 0.6 frames of smoothing makes scrub feel responsive without flickering on
// fast wheel events.
export const SCRUB_DEFAULT = 0.6

// The amount of vertical track every Moment occupies inside its sticky shell.
// Title moment is 200vh (compose / perform / resolve); other moments use 100vh
// or 150vh as appropriate.
export const TRACK = {
  short: 100,
  standard: 150,
  long: 200,
} as const
