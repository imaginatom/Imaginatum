"use client"

// GridOverlay — dev-only column / composition overlay.
//
// Reads each section's `data-grid-tier` attribute and renders the appropriate
// grid system for the section currently centred in the viewport:
//
//   read    → single 720px reading lane (no columns)
//   content → 12-column 1200px editorial grid
//   wide    → 12-column 1440px editorial grid
//   bleed   → 12×8 modular cell grid, full viewport (configurable per section
//             via data-bleed-cols / data-bleed-rows on the section element)
//
// Toggled with `g`. Dev-only — returns null in production builds.
// Uses mix-blend-mode: difference so the overlay is legible on any background.

import { useEffect, useState } from "react"

type Tier = "read" | "content" | "wide" | "bleed"

type ColumnTier = Exclude<Tier, "bleed">

const COLUMN_TIERS: Record<
  ColumnTier,
  { cols: number; color: string; label: string; shellClass: string }
> = {
  read: {
    cols: 1,
    color: "rgba(255, 255, 255, 0.22)",
    label: "READ · 720 · 1 COL",
    shellClass: "grid-overlay-shell--read",
  },
  content: {
    cols: 12,
    color: "rgba(255, 79, 216, 0.25)",
    label: "CONTENT · 1200 · 12 COL",
    shellClass: "grid-overlay-shell--content",
  },
  wide: {
    cols: 12,
    color: "rgba(99, 102, 241, 0.28)",
    label: "WIDE · 1440 · 12 COL",
    shellClass: "grid-overlay-shell--wide",
  },
}

const BLEED_COLOR = "rgba(255, 200, 0, 0.7)"
const BLEED_CELL_OUTLINE = "rgba(255, 200, 0, 0.15)"
const BLEED_SAFE_OUTLINE = "rgba(255, 200, 0, 0.4)"

const DEFAULT_BLEED_COLS = 12
const DEFAULT_BLEED_ROWS = 8

type ActiveSection = {
  tier: Tier
  bleedCols: number
  bleedRows: number
}

export function GridOverlay() {
  const [visible, setVisible] = useState(false)
  const [active, setActive] = useState<ActiveSection | null>(null)

  // Toggle visibility with `g`. Ignored while typing in inputs.
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /input|textarea/i.test(e.target.tagName)) return
      if (e.key === "g" || e.key === "G") setVisible((v) => !v)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  // Track which [data-grid-tier] section is most centred in the viewport.
  useEffect(() => {
    if (!visible) return
    const sections = document.querySelectorAll<HTMLElement>("[data-grid-tier]")
    if (sections.length === 0) return

    const pickActive = () => {
      const viewportCentre = window.innerHeight / 2
      let bestDistance = Infinity
      let bestSection: HTMLElement | null = null

      sections.forEach((section) => {
        const rect = section.getBoundingClientRect()
        if (rect.bottom < 0 || rect.top > window.innerHeight) return
        const sectionCentre = rect.top + rect.height / 2
        const distance = Math.abs(sectionCentre - viewportCentre)
        if (distance < bestDistance) {
          bestDistance = distance
          bestSection = section
        }
      })

      if (!bestSection) return
      const tier = (bestSection as HTMLElement).dataset.gridTier as Tier | undefined
      if (!tier) return

      const bleedCols = parseInt(
        (bestSection as HTMLElement).dataset.bleedCols ?? String(DEFAULT_BLEED_COLS),
        10
      )
      const bleedRows = parseInt(
        (bestSection as HTMLElement).dataset.bleedRows ?? String(DEFAULT_BLEED_ROWS),
        10
      )

      setActive((prev) => {
        if (
          prev &&
          prev.tier === tier &&
          prev.bleedCols === bleedCols &&
          prev.bleedRows === bleedRows
        ) {
          return prev
        }
        return { tier, bleedCols, bleedRows }
      })
    }

    pickActive()
    const onScroll = () => pickActive()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [visible])

  if (process.env.NODE_ENV !== "development") return null
  if (!visible || !active) return null

  // BLEED — modular cell grid over the full viewport.
  if (active.tier === "bleed") {
    const totalCells = active.bleedCols * active.bleedRows
    return (
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-100"
        style={{ mixBlendMode: "difference" }}
      >
        <div className="absolute inset-0" style={{ padding: "var(--page-pad-x)" }}>
          <div
            className="grid h-full w-full"
            style={{
              gridTemplateColumns: `repeat(${active.bleedCols}, 1fr)`,
              gridTemplateRows: `repeat(${active.bleedRows}, 1fr)`,
              outline: `1px dashed ${BLEED_SAFE_OUTLINE}`,
            }}
          >
            {Array.from({ length: totalCells }).map((_, i) => {
              const col = (i % active.bleedCols) + 1
              const row = Math.floor(i / active.bleedCols) + 1
              return (
                <div
                  key={i}
                  style={{
                    outline: `1px dashed ${BLEED_CELL_OUTLINE}`,
                    position: "relative",
                  }}
                >
                  <span
                    className="mono-label tabular"
                    style={{
                      position: "absolute",
                      left: 3,
                      top: 1,
                      color: BLEED_COLOR,
                      opacity: 0.5,
                      fontSize: 8,
                      lineHeight: 1,
                      letterSpacing: "0.05em",
                    }}
                  >
                    {col},{row}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        <div
          className="mono-label tabular"
          style={{
            position: "absolute",
            left: 8,
            top: 8,
            color: BLEED_COLOR,
            fontSize: 10,
            letterSpacing: "0.1em",
          }}
        >
          BLEED · {active.bleedCols}×{active.bleedRows} MODULAR
        </div>
      </div>
    )
  }

  // READ / CONTENT / WIDE — editorial column grid inside a centred shell.
  const config = COLUMN_TIERS[active.tier]
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-100"
      style={{ mixBlendMode: "difference" }}
    >
      <div
        className={`grid-overlay-shell ${config.shellClass}`}
        style={{ position: "absolute", inset: 0, height: "100%" }}
      >
        <div
          className="grid h-full w-full"
          style={{
            gridTemplateColumns: `repeat(${config.cols}, 1fr)`,
            columnGap: "var(--grid-gap, clamp(16px, 1.5vw, 24px))",
          }}
        >
          {Array.from({ length: config.cols }).map((_, i) => (
            <div key={i} style={{ background: config.color }} />
          ))}
        </div>
        <div
          className="mono-label tabular"
          style={{
            position: "absolute",
            left: 8,
            top: 8,
            color: config.color,
            fontSize: 10,
            letterSpacing: "0.1em",
          }}
        >
          {config.label}
        </div>
      </div>
    </div>
  )
}
