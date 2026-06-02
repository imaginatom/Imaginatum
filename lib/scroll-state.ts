"use client"

// Mutable singleton updated by the Lenis-driven smooth scroll provider, the
// cursor handler, and the per-chapter chroma hook. Read by the nav progress
// bar, the precision cursor, and the per-frame CSS-token lerp.
//
// Any field added here MUST have an obvious owner (writer) and an obvious
// consumer (reader). When that contract isn't clear, it doesn't belong here.

export const scrollState = {
  // 0 → 1 across the entire document. Owner: SmoothScrollProvider.
  // Consumers: Nav (progress counter + scrub bar).
  progress: 0,

  // Raw pixel mouse coords for the DOM cursor (origin top-left).
  // Owner: SmoothScrollProvider. Consumer: cursor.tsx.
  pageMouseX: 0,
  pageMouseY: 0,

  // Whether the pointer is inside an interactive element. Owner: provider.
  // Consumer: the precision cursor (uses it to swap the readout style).
  hovering: false,

  // Bounding box / label of the current measurable target (a [data-measure]
  // node). Owner: cursor.tsx. Consumer: cursor.tsx itself.
  measureLabel: "",
  measureWidth: 0,
  measureHeight: 0,

  // Per-chapter chroma target (normalised 0..1 RGB). Owners: useChapterChroma
  // + SelectedWork. Consumer: SmoothScrollProvider, which mirrors it onto the
  // --chroma-rgb CSS var that drives the chapter-seam bleed in globals.css.
  chromaTargetR: 0.388,
  chromaTargetG: 0.4,
  chromaTargetB: 0.945,

  // Per-chapter document theme targets (0..255 RGB). Owner: useChapterChroma
  // (set on chapter onEnter / onEnterBack). Consumer: SmoothScrollProvider,
  // which lerps the live CSS tokens --bg / --fg / --accent toward these every
  // frame so the page mood morphs across chapter boundaries.
  themeBgTarget: [8, 9, 10] as [number, number, number],
  themeFgTarget: [245, 245, 245] as [number, number, number],
  themeAccentTarget: [99, 102, 241] as [number, number, number],

  // Chapter-seam pulse. Owner: useChapterChroma — set to 1.0 on every chapter
  // onEnter / onEnterBack. Consumer: SmoothScrollProvider (decays it toward 0
  // each tick and mirrors it onto --chroma-pulse, brightening the seam bleed).
  chromaPulse: 0,
}

export type ScrollState = typeof scrollState
