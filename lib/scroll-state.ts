"use client"

// Mutable singleton consumed every frame by the persistent R3F canvas
// and updated by the Lenis-driven smooth scroll provider + cursor handler.
//
// Any field added here MUST have an obvious owner (writer) and an obvious
// consumer (reader). When that contract isn't clear, it doesn't belong here.

export type ActiveScene = "none" | "hero-points" | "work-plane"

export const scrollState = {
  // 0 → 1 across the entire document. Owner: SmoothScrollProvider.
  progress: 0,
  // Lenis velocity (px/frame-ish). Owner: SmoothScrollProvider.
  velocity: 0,

  // Normalized 0..1 mouse coords (origin top-left of viewport).
  mouseX: 0.5,
  mouseY: 0.5,
  // Smoothed counterparts — written by the cursor RAF loop, read by R3F.
  smoothMouseX: 0.5,
  smoothMouseY: 0.5,
  // Raw pixel mouse coords for the DOM cursor (origin top-left).
  pageMouseX: 0,
  pageMouseY: 0,

  // Whether the pointer is inside an interactive element. Owner: provider.
  // Consumer: the precision cursor (uses it to swap the readout style).
  hovering: false,

  // Bounding box of the current measurable target (a [data-measure] node).
  // Owner: cursor.tsx via ResizeObserver. Consumer: cursor.tsx itself —
  // exposed on the singleton so future sections can tag elements as
  // measurables without having to plumb refs through React.
  measureLabel: "",
  measureWidth: 0,
  measureHeight: 0,

  // Per-Moment progress channels. Owners: the section that hosts the
  // scrub timeline. Consumers: R3F scenes registered against that channel.
  // 0 when the moment is dormant; 0..1 across its sticky track.
  heroProgress: 0,
  workProgress: 0,

  // Which named scene the canvas should currently render. The canvas registry
  // reads this every frame; a value of "none" leaves the canvas inert.
  activeScene: "none" as ActiveScene,

  // Per-chapter chroma target. Owners: each chapter section sets these via
  // ScrollTrigger onEnter / onEnterBack. Consumer: AmbientScene exponentially
  // smooths toward the target every frame so the canvas tint morphs with scroll.
  // Stored as a normalised RGB triplet (0..1) so they can be uploaded directly
  // as a vec3 uniform without any per-frame conversion.
  chromaTargetR: 0.388,
  chromaTargetG: 0.4,
  chromaTargetB: 0.945,

  // Smoothed scroll velocity (0..1, normalised against a 1500px/s ceiling).
  // Owner: SmoothScrollProvider. Consumer: AmbientScene — drives the
  // displacement amplitude on the curl-noise field so the canvas reacts
  // to the energy of the scroll without ever flickering.
  velocityNorm: 0,

  // Chapter-seam pulse. Owner: useChapterChroma — set to 1.0 on every
  // chapter onEnter / onEnterBack. Consumer: AmbientScene — adds a
  // temporary brightness spike so each chapter handover is *felt*, not
  // just colour-graded. Decays toward 0 each frame in SmoothScrollProvider's
  // GSAP ticker (~600ms half-life).
  chromaPulse: 0,

  // For the M03 wordmark glow / future ambient channels (kept for backwards
  // compatibility with existing call sites — the contact section still tweens
  // this over its sticky range).
  intensity: 0,
}

export type ScrollState = typeof scrollState
