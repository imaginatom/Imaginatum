// Normalised RGB triplets (0..1) for per-chapter ambient canvas tints.
// #6366F1 accent = (0.388, 0.4, 0.945).

export type Chroma = { r: number; g: number; b: number }

export const CHROMA_ACCENT: Chroma = { r: 0.388, g: 0.4, b: 0.945 }
export const CHROMA_STUDIO: Chroma = { r: 0.35, g: 0.42, b: 0.92 }
export const CHROMA_WORK: Chroma = { r: 0.45, g: 0.35, b: 0.95 }
export const CHROMA_PROCESS: Chroma = { r: 0.3, g: 0.55, b: 0.85 }
export const CHROMA_COST: Chroma = { r: 0.38, g: 0.38, b: 0.88 }
export const CHROMA_NOTES: Chroma = { r: 0.42, g: 0.38, b: 0.9 }
export const CHROMA_SIGN: Chroma = CHROMA_ACCENT

// Per-chapter document theme — drives the runtime CSS tokens (--bg/--fg/--accent)
// so the whole page shifts mood as you cross into a chapter. Stored as 0..255
// RGB triplets so SmoothScrollProvider can lerp them numerically each frame and
// compose rgb() strings without per-frame parsing.
export type RGB = readonly [number, number, number]
export type ChapterTheme = { bg: RGB; fg: RGB; accent: RGB }

// Canonical dark base — the document's default mood. Other chapters tint away
// from this and resolve back to it via the smooth tween.
export const THEME_BASE: ChapterTheme = {
  bg: [8, 9, 10],
  fg: [245, 245, 245],
  accent: [99, 102, 241],
}

export const THEME_STUDIO: ChapterTheme = {
  bg: [9, 10, 14],
  fg: [244, 245, 248],
  accent: [110, 116, 245],
}
export const THEME_WORK: ChapterTheme = {
  bg: [12, 9, 14],
  fg: [246, 244, 248],
  accent: [139, 110, 247],
}
export const THEME_PROCESS: ChapterTheme = {
  bg: [8, 12, 14],
  fg: [242, 247, 248],
  accent: [86, 150, 224],
}
export const THEME_COST: ChapterTheme = {
  bg: [10, 10, 13],
  fg: [245, 245, 247],
  accent: [104, 104, 230],
}
export const THEME_NOTES: ChapterTheme = {
  bg: [11, 10, 14],
  fg: [245, 244, 248],
  accent: [120, 108, 240],
}
export const THEME_SIGN: ChapterTheme = THEME_BASE
