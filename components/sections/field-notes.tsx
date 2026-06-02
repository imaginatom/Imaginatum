"use client"

// FieldNotes — chapter 06.
// Three brief notes presented as a flat register. Each row is a single
// hyperlink with date, title and reading time — no card grid, no preview
// excerpts. The chapter is short by design; it should feel like the back
// matter of a printed object.

import { useRef } from "react"
import { MEASURE_ATTR } from "@/design-system/substrate"
import { SECTION_RHYTHM, PARALLAX } from "@/design-system/motion"
import { CHROMA_NOTES, THEME_NOTES } from "@/lib/chroma"
import { useChapterChroma } from "@/lib/use-chapter-chroma"
import { useReveal } from "@/lib/use-reveal"
import { useParallax } from "@/lib/use-parallax"

type Note = { date: string; title: string; min: number }

const NOTES: Note[] = [
  {
    date: "2026.01.14",
    title: "Pourquoi écrire le code à la main en 2026.",
    min: 4,
  },
  {
    date: "2026.01.07",
    title: "Le scroll comme partition.",
    min: 6,
  },
  {
    date: "2025.12.21",
    title: "Typographier un site comme un imprimé.",
    min: 5,
  },
]

export function FieldNotesSection() {
  const rootRef = useRef<HTMLElement>(null)

  useChapterChroma(rootRef, CHROMA_NOTES, THEME_NOTES)
  // Sparse back-matter — give it room (open) and slide the rows in from the
  // left so its entrance reads differently from every other chapter.
  useReveal(rootRef, { from: "left" })
  useParallax(rootRef, { speed: PARALLAX.subtle })

  return (
    <section
      id="notes"
      ref={rootRef}
      data-chapter
      data-section-id="notes"
      data-grid-tier="content"
      className="relative w-full"
      style={{
        paddingTop: SECTION_RHYTHM.open,
        paddingBottom: SECTION_RHYTHM.open,
      }}
    >
      <div className="section-shell section-shell--content">
      {/* Chapter header. */}
      <div
        className="mb-24 flex items-baseline justify-between"
        data-parallax
        data-parallax-speed="0.12"
      >
        <div className="mono-label">[/// 06 · NOTES · V.2026.01]</div>
        <div className="mono-label tabular" style={{ color: "var(--muted)" }}>
          03 · ENTRIES
        </div>
      </div>

      <h2
        data-reveal-item
        className="chapter-title font-display mb-32"
        style={{
          fontSize: "clamp(40px, 6vw, 96px)",
          fontWeight: 500,
          letterSpacing: "-0.025em",
          lineHeight: 0.95,
          color: "var(--fg)",
        }}
        {...{ [MEASURE_ATTR]: "TYPE / 96PX" }}
      >
        Field notes from the practice.
      </h2>

      <div
        style={{
          borderTop: "1px solid var(--hairline)",
          borderBottom: "1px solid var(--hairline)",
        }}
      >
        {NOTES.map((n, i) => (
          <a
            key={n.title}
            href="#"
            data-cursor="hover"
            data-reveal-item
            className="grid grid-cols-12 items-baseline gap-4 py-10 transition-colors"
            style={{
              borderTop: i === 0 ? "none" : "1px solid var(--hairline)",
            }}
            {...{ [MEASURE_ATTR]: `NOTE ${String(i + 1).padStart(2, "0")} / 03` }}
          >
            <div className="col-span-3 md:col-span-2">
              <div className="mono-label tabular" style={{ color: "var(--muted)" }}>
                {n.date}
              </div>
            </div>
            <div className="col-span-9 md:col-span-8">
              <h3
                className="font-display"
                style={{
                  fontSize: "clamp(20px, 2.4vw, 30px)",
                  fontWeight: 500,
                  letterSpacing: "-0.01em",
                  lineHeight: 1.15,
                  color: "var(--fg)",
                }}
              >
                {n.title}
              </h3>
            </div>
            <div className="col-span-12 md:col-span-2 md:text-right">
              <span className="mono-label tabular" style={{ color: "var(--muted)" }}>
                {n.min} MIN →
              </span>
            </div>
          </a>
        ))}
      </div>

      {/* Signed footer. */}
      <div
        className="mt-24 flex items-baseline justify-between"
        style={{ borderTop: "1px solid var(--hairline)", paddingTop: 24 }}
      >
        <div className="mono-label tabular" style={{ color: "var(--muted)" }}>
          SIGNED — IMAGINATUM · 2026.01
        </div>
        <div className="mono-label tabular" style={{ color: "var(--muted)" }}>
          ARCHIVE OPEN
        </div>
      </div>
      </div>
    </section>
  )
}
