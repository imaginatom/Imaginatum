"use client"

// HowIWork — chapter 04.
// Consolidates Services + Process + Stack into a single document.
// Three sub-sections, each one declarative and gridded:
//   • OFFER ........ three engagement types as a tariff sheet
//   • CADENCE ...... five-step process as a numbered timeline
//   • TOOLS ........ the stack as a versioned register
//
// All three are static content rendered against the document substrate;
// nothing pins, nothing scatters. The chapter ships its discipline rather
// than performing it.

import { useRef } from "react"
import { gsap, ScrollTrigger } from "@/lib/gsap-register"
import { useIsoLayoutEffect } from "@/lib/use-isomorphic-layout-effect"
import { reducedMotion } from "@/lib/reduced-motion"
import { SCRUB_DEFAULT, SECTION_RHYTHM, PARALLAX } from "@/design-system/motion"
import { MEASURE_ATTR } from "@/design-system/substrate"
import { CHROMA_PROCESS, THEME_PROCESS } from "@/lib/chroma"
import { useChapterChroma } from "@/lib/use-chapter-chroma"
import { useParallax } from "@/lib/use-parallax"

type Step = { range: string; title: string; detail: string }

const STEPS: Step[] = [
  {
    range: "J0 — J1",
    title: "Brief & devis",
    detail:
      "Conversation initiale, cadrage des objectifs, périmètre fonctionnel, devis fixe et planning chiffré.",
  },
  {
    range: "J2",
    title: "Direction & tokens",
    detail:
      "Direction typographique, palette, tokens design. Validation d'un cap visuel avant toute ligne de code.",
  },
  {
    range: "J3 — J4",
    title: "Build",
    detail:
      "Intégration TypeScript, mise en place base de données, intégrations tierces, animations scroll synchronisées.",
  },
  {
    range: "J5",
    title: "Polish & livraison",
    detail:
      "Calibrage des détails, accessibilité, performances, mise en ligne, formation aux interfaces d'édition.",
  },
  {
    range: "J6+",
    title: "Suite",
    detail:
      "Maintenance mensuelle optionnelle, ajout de modules, suivi analytique, itérations éditoriales encadrées.",
  },
]

type Tool = { name: string; version: string; role: string }

const TOOLS: Tool[] = [
  { name: "Next.js", version: "16", role: "FRAMEWORK" },
  { name: "React", version: "19", role: "VIEW LAYER" },
  { name: "TypeScript", version: "5", role: "TYPES" },
  { name: "Tailwind", version: "4", role: "STYLING" },
  { name: "GSAP", version: "3", role: "MOTION" },
  { name: "Lenis", version: "1", role: "SCROLL" },
  { name: "Three", version: "0.184", role: "WEBGL" },
  { name: "Supabase", version: "PG17", role: "DATA" },
  { name: "n8n", version: "—", role: "AUTOMATION" },
  { name: "Vercel", version: "—", role: "DEPLOY" },
]

export function HowIWorkSection() {
  const rootRef = useRef<HTMLElement>(null)
  const lineRef = useRef<HTMLDivElement>(null)

  useChapterChroma(rootRef, CHROMA_PROCESS, THEME_PROCESS)
  useParallax(rootRef, { speed: PARALLAX.subtle })

  useIsoLayoutEffect(() => {
    if (typeof window === "undefined") return
    if (reducedMotion()) return
    if (!rootRef.current || !lineRef.current) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        lineRef.current,
        { scaleX: 0, transformOrigin: "left center" },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: lineRef.current,
            start: "top 80%",
            end: "top 30%",
            scrub: SCRUB_DEFAULT,
          },
        }
      )
    }, rootRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="method"
      ref={rootRef}
      data-chapter
      data-section-id="method"
      data-grid-tier="content"
      className="relative w-full"
      style={{
        paddingTop: SECTION_RHYTHM.tight,
        paddingBottom: SECTION_RHYTHM.tight,
      }}
    >
      <div className="section-shell section-shell--content">
      {/* Chapter header. */}
      <div
        className="mb-24 flex items-baseline justify-between"
        data-parallax
        data-parallax-speed="0.12"
      >
        <div className="mono-label">[/// 04 · METHOD · V.2026.01]</div>
        <div className="mono-label tabular" style={{ color: "var(--muted)" }}>
          CADENCE · TOOLS
        </div>
      </div>

      <h2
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
        How the studio runs.
      </h2>

      {/* CADENCE — five-step timeline. */}
      <div className="mb-32">
        <div
          className="mb-8 flex items-baseline justify-between"
          style={{ borderBottom: "1px solid var(--hairline)", paddingBottom: 12 }}
        >
          <div className="mono-label">04.2 · CADENCE</div>
          <div className="mono-label tabular" style={{ color: "var(--muted)" }}>
            05 · STEPS · J0 → J6+
          </div>
        </div>

        <div className="relative pt-12">
          {/* Hairline track. */}
          <div
            className="absolute left-0 right-0 top-3 h-px"
            style={{ background: "var(--hairline)" }}
          >
            <div
              ref={lineRef}
              className="absolute inset-0 origin-left"
              style={{ background: "var(--accent)", transform: "scaleX(0)" }}
            />
          </div>

          <ol className="grid grid-cols-2 gap-y-12 md:grid-cols-5 md:gap-y-0">
            {STEPS.map((s, i) => (
              <li
                key={s.title}
                className="relative flex flex-col items-start"
                {...{ [MEASURE_ATTR]: `STEP ${String(i + 1).padStart(2, "0")} / 05` }}
              >
                {/* Node dot. */}
                <div
                  className="absolute h-3 w-3 border-2"
                  style={{
                    top: -18,
                    left: 0,
                    borderColor: "var(--accent)",
                    background: "var(--bg)",
                  }}
                />
                <div className="mono-label tabular" style={{ color: "var(--accent)" }}>
                  {s.range}
                </div>
                <div
                  className="mt-4 font-display"
                  style={{
                    fontSize: 22,
                    fontWeight: 500,
                    letterSpacing: "-0.01em",
                    color: "var(--fg)",
                  }}
                >
                  {s.title}
                </div>
                <p
                  className="section-prose font-display mt-3"
                  style={{
                    fontSize: 13,
                    lineHeight: 1.55,
                    color: "var(--muted)",
                  }}
                >
                  {s.detail}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* TOOLS — versioned register. */}
      <div>
        <div
          className="mb-8 flex items-baseline justify-between"
          style={{ borderBottom: "1px solid var(--hairline)", paddingBottom: 12 }}
        >
          <div className="mono-label">04.3 · TOOLS</div>
          <div className="mono-label tabular" style={{ color: "var(--muted)" }}>
            10 · DEPENDENCIES
          </div>
        </div>

        <ul className="grid grid-cols-2 gap-px md:grid-cols-5">
          {TOOLS.map((t, i) => (
            <li
              key={t.name}
              data-cursor="hover"
              className="tool-pillar flex flex-col gap-3 p-6"
              style={{
                background: "var(--bg)",
                border: "1px solid var(--hairline)",
                marginTop: i >= 5 ? -1 : 0,
                marginLeft: i % 5 !== 0 ? -1 : 0,
              }}
              {...{ [MEASURE_ATTR]: `${t.name.toUpperCase()} ${t.version}` }}
            >
              <div className="mono-label tabular" style={{ color: "var(--muted)" }}>
                {String(i + 1).padStart(2, "0")}
              </div>
              <div
                className="font-display"
                style={{
                  fontSize: 22,
                  fontWeight: 500,
                  letterSpacing: "-0.01em",
                  color: "var(--fg)",
                }}
              >
                {t.name}
              </div>
              <div className="mono-label tabular" style={{ color: "var(--accent)" }}>
                v{t.version}
              </div>
              <div className="mono-label">{t.role}</div>
            </li>
          ))}
        </ul>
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
          DEVIS FIXE · ACOMPTE 30% · SOLDE LIVRAISON
        </div>
      </div>
      </div>
    </section>
  )
}
