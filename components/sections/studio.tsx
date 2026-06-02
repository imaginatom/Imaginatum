"use client"

// Studio — chapter 02.
// The manifesto, presented as a signed document column.
// Header: file path. Body: paragraph stack with line-by-line scrub reveal.
// Footer: signed and dated.

import { useRef } from "react"
import { gsap, ScrollTrigger } from "@/lib/gsap-register"
import SplitType from "split-type"
import { useIsoLayoutEffect } from "@/lib/use-isomorphic-layout-effect"
import { reducedMotion } from "@/lib/reduced-motion"
import { SCRUB_DEFAULT, SECTION_RHYTHM, PARALLAX } from "@/design-system/motion"
import { MEASURE_ATTR } from "@/design-system/substrate"
import { CHROMA_STUDIO, THEME_STUDIO } from "@/lib/chroma"
import { useChapterChroma } from "@/lib/use-chapter-chroma"
import { useParallax } from "@/lib/use-parallax"

type Para = { text: string; emphasis?: string }

const PARAS: Para[] = [
  {
    text: "Studio de développement web indépendant à Franconville, à vingt minutes au nord de Paris. Une seule personne aux commandes, du premier mot au déploiement.",
  },
  {
    text: "Pas d'agence, pas de chaîne de sous-traitance. La conversation reste directe, le code reste lisible, le résultat reste tenu.",
  },
  {
    text: "Le travail couvre les sites éditoriaux à forte typographie, les plateformes métier sur mesure et les expériences WebGL. ",
    emphasis: "Une troisième voie",
  },
  {
    text: "entre les modèles génériques et les agences parisiennes hors de prix.",
  },
  {
    text: "Chaque projet est traité comme un objet — gabarit imprimé, partition technique, document continu — et non comme un livrable.",
  },
]

export function StudioSection() {
  const rootRef = useRef<HTMLElement>(null)

  useChapterChroma(rootRef, CHROMA_STUDIO, THEME_STUDIO)
  useParallax(rootRef, { speed: PARALLAX.subtle })

  useIsoLayoutEffect(() => {
    if (typeof window === "undefined") return
    if (reducedMotion()) return
    if (!rootRef.current) return

    const ctx = gsap.context(() => {
      const paras = rootRef.current!.querySelectorAll<HTMLParagraphElement>("[data-manifesto-para]")
      paras.forEach((p) => {
        const split = new SplitType(p, { types: "lines", tagName: "span" })
        const lines = split.lines || []
        lines.forEach((line) => {
          const inner = document.createElement("span")
          inner.style.display = "inline-block"
          inner.style.willChange = "transform"
          inner.setAttribute("data-line-inner", "")
          while (line.firstChild) inner.appendChild(line.firstChild)
          line.appendChild(inner)
          ;(line as HTMLElement).style.display = "block"
          ;(line as HTMLElement).style.overflow = "hidden"
          ;(line as HTMLElement).style.lineHeight = "1.5"
        })

        const innerSpans = p.querySelectorAll<HTMLElement>("[data-line-inner]")

        gsap.fromTo(
          innerSpans,
          { yPercent: 100 },
          {
            yPercent: 0,
            ease: "none",
            stagger: 0.05,
            scrollTrigger: {
              trigger: p,
              start: "top 90%",
              end: "top 30%",
              scrub: SCRUB_DEFAULT,
            },
          }
        )
      })
    }, rootRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="studio"
      ref={rootRef}
      data-chapter
      data-section-id="studio"
      data-grid-tier="read"
      className="relative w-full"
      style={{
        paddingTop: SECTION_RHYTHM.open,
        paddingBottom: SECTION_RHYTHM.open,
      }}
    >
      <div className="section-shell section-shell--read">
        {/* Chapter header — left: file path, right: status. */}
        <div
          className="mb-32 flex items-baseline justify-between"
          data-parallax
          data-parallax-speed="0.12"
        >
          <div className="mono-label">[/// 02 · STUDIO · V.2026.01]</div>
          <div className="mono-label tabular" style={{ color: "var(--muted)" }}>
            MANIFESTO · 5 PARAGRAPHS
          </div>
        </div>

        {PARAS.map((p, i) => (
          <p
            key={i}
            data-manifesto-para
            {...{ [MEASURE_ATTR]: `PARA ${String(i + 1).padStart(2, "0")} / 05` }}
            className="section-prose font-display mb-10"
            style={{
              fontSize: 22,
              lineHeight: 1.5,
              color: "var(--fg)",
            }}
          >
            {p.emphasis ? (
              <>
                {p.text}
                <span className="font-italic" style={{ fontSize: 24 }}>
                  {" "}
                  {p.emphasis}
                </span>
              </>
            ) : (
              p.text
            )}
          </p>
        ))}

        {/* Signed footer — every chapter ends with one. */}
        <div
          className="mt-24 flex items-baseline justify-between"
          style={{ borderTop: "1px solid var(--hairline)", paddingTop: 24 }}
        >
          <div className="mono-label tabular" style={{ color: "var(--muted)" }}>
            SIGNED — IMAGINATUM · 2026.01
          </div>
          <div className="mono-label tabular" style={{ color: "var(--muted)" }}>
            45.8244° N — 2.2275° E
          </div>
        </div>
      </div>
    </section>
  )
}
