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
