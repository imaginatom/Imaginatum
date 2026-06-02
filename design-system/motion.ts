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

// Vertical breathing room around a chapter, in px. Uniform spacing on every
// section is what reads as templated; pulling from a small, named scale lets
// spacing vary by *content density* (a quiet chapter gets `open`, a dense one
// gets `tight`) so the irregular rhythm reads as composed, not random.
export const SECTION_RHYTHM = {
  tight: 120,
  base: 180,
  open: 260,
} as const

export type SectionRhythm = keyof typeof SECTION_RHYTHM

// Parallax magnitudes — fraction of the element's own travel applied as
// counter-scroll drift. Layers at different speeds read as depth; keep text
// chapters subtle and reserve `strong` for media / signature moments.
export const PARALLAX = {
  subtle: 0.08,
  base: 0.15,
  strong: 0.3,
} as const

export type ParallaxScale = keyof typeof PARALLAX

// Pin-track lengths (in vh) for the cinematic moments that hold while their
// content scrubs. Projects scrubs one viewport per card; services holds the
// device while the copy swaps.
export const PIN_TRACK = {
  services: 160,
  // Projects is computed from card count at runtime (n * 100vh); this is the
  // per-card unit so the horizontal scrub stays 1:1 with vertical scroll.
  projectCard: 100,
} as const
