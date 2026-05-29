// design-system/substrate.ts
// The document substrate is the visible 24px dot grid behind every chapter.
// This file exposes the helpers that make that substrate self-documenting:
//   • `dataMeasure(width, height)` annotates an element with computed dims
//     that the precision cursor reads at hover time
//   • `signedRow(...)` produces the metadata strip every chapter ends with
//
// No styling lives here — only the structured-data contract between sections,
// the cursor, and the chapter signatures.

export type Measure = {
  // What the cursor reports on hover. Normally "WxH" auto-computed from
  // ResizeObserver, but a section can override it (e.g. "TYPE / 168PX").
  label?: string
}

export const MEASURE_ATTR = "data-measure"

// Tag any element so the cursor reports its bounding box on hover.
// Usage: <h1 {...measurable("HEADLINE")} />
export function measurable(label?: string) {
  return label ? { [MEASURE_ATTR]: label } : { [MEASURE_ATTR]: "" }
}

export type ChapterMeta = {
  // Two-digit ordinal — e.g. "01"
  num: string
  // Path-style chapter identifier, e.g. "/01/title-page"
  path: string
  // Edition / version stamp, displayed at the right of the metadata bar.
  version: string
  // Section status — DRAFT / SHIPPED / ARCHIVED. Displayed in accent colour.
  status: "DRAFT" | "SHIPPED" | "ARCHIVED"
}
