"use client"

// SelectedWork — chapter 03.
// Each project is presented as a build log: SKETCH → WIREFRAME → SHIPPED,
// three panels rendered side-by-side. The shipped panel is the rendered
// project surface — currently a tinted swatch; in the M02 slice it will be
// replaced with a per-project R3F shader plane that samples the project
// thumbnail. Until then, the structure is already production-shaped: each
// project tagged, signed, indexed, and measurable.

import { useRef } from "react"
import { gsap, ScrollTrigger } from "@/lib/gsap-register"
import { useIsoLayoutEffect } from "@/lib/use-isomorphic-layout-effect"
import { reducedMotion } from "@/lib/reduced-motion"
import { SCRUB_DEFAULT } from "@/design-system/motion"
import { MEASURE_ATTR } from "@/design-system/substrate"
import { CHROMA_WORK } from "@/lib/chroma"
import { useChapterChroma } from "@/lib/use-chapter-chroma"

type Project = {
  slug: string
  name: string
  meta: string
  year: string
  swatch: string
  paras: [string, string]
  status: "SHIPPED" | "DRAFT"
}

const PROJECTS: Project[] = [
  {
    slug: "addart",
    name: "AddArt",
    meta: "STUDIO D'ILLUSTRATION",
    year: "2026",
    swatch: "#3F4756",
    paras: [
      "Refonte complète du portfolio. Direction typographique forte, gabarit éditorial à pleine page.",
      "Galerie scroll-driven, transitions plein écran entre séries, espace administrateur léger.",
    ],
    status: "SHIPPED",
  },
  {
    slug: "doina-maziere",
    name: "Doina Maziere",
    meta: "PSYCHOLOGUE",
    year: "2026",
    swatch: "#27302A",
    paras: [
      "Site clinique, sobre, calé sur la lecture. Prise de rendez-vous discrète intégrée au flux.",
      "Hiérarchie typographique stricte, marges généreuses, aucun élément superflu.",
    ],
    status: "SHIPPED",
  },
  {
    slug: "katachi",
    name: "Katachi Studio",
    meta: "MOBILIER DESIGN — E-COMMERCE",
    year: "2026",
    swatch: "#1F2024",
    paras: [
      "Boutique sur mesure, catalogue dense, fiches produit traitées comme des planches.",
      "Tunnel de commande raccourci, paiement sécurisé, gestion stock automatisée par n8n.",
    ],
    status: "SHIPPED",
  },
  {
    slug: "noon",
    name: "Noon",
    meta: "CABINET D'ARCHITECTURE",
    year: "2026",
    swatch: "#2A2620",
    paras: [
      "Plateforme projets avec accès client privé. Documents, plans, échéanciers regroupés.",
      "Page d'accueil grand format, photographies en pleine surface, navigation au scroll.",
    ],
    status: "DRAFT",
  },
]

export function SelectedWorkSection() {
  const rootRef = useRef<HTMLElement>(null)

  useChapterChroma(rootRef, CHROMA_WORK)

  useIsoLayoutEffect(() => {
    if (typeof window === "undefined") return
    if (reducedMotion()) return
    if (!rootRef.current) return

    const ctx = gsap.context(() => {
      // Each project block crossfades in as it enters the viewport.
      // No sticky pin — the document layer keeps flowing — but the SHIPPED
      // panel of each project pulses its swatch by 0.04 opacity to suggest
      // the M02 shader breathing.
      const blocks = rootRef.current!.querySelectorAll<HTMLElement>(
        "[data-project-block]",
      )
      blocks.forEach((block) => {
        const shipped = block.querySelector<HTMLElement>("[data-shipped-panel]")
        if (!shipped) return
        gsap.fromTo(
          shipped,
          { opacity: 0.85 },
          {
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: block,
              start: "top 80%",
              end: "bottom 40%",
              scrub: SCRUB_DEFAULT,
            },
          },
        )
      })
    }, rootRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="work"
      ref={rootRef}
      data-chapter
      data-section-id="work"
      className="relative w-full px-6 py-[180px] md:px-10"
    >
      {/* Chapter header. */}
      <div className="mb-24 flex items-baseline justify-between">
        <div className="mono-label">
          /// 03 · WORK · 2026 ·{" "}
          <span style={{ color: "var(--accent)" }}>04 ENTRIES</span>
        </div>
        <div className="mono-label tabular" style={{ color: "var(--muted)" }}>
          BUILD-LOG VIEW
        </div>
      </div>

      <h2
        className="font-display mb-32"
        style={{
          fontSize: "clamp(40px, 6vw, 96px)",
          fontWeight: 500,
          letterSpacing: "-0.025em",
          lineHeight: 0.95,
          color: "var(--fg)",
          maxWidth: "20ch",
        }}
        {...{ [MEASURE_ATTR]: "TYPE / 96PX" }}
      >
        Selected work, signed and indexed.
      </h2>

      <div className="flex flex-col">
        {PROJECTS.map((p, i) => (
          <article
            key={p.slug}
            data-project-block
            className="grid grid-cols-1 gap-y-10 py-20 md:grid-cols-12 md:gap-x-8"
            style={{
              borderTop: "1px solid var(--hairline)",
            }}
          >
            {/* Left rail: project metadata. */}
            <div className="md:col-span-3">
              <div className="mono-label tabular mb-4">
                <span style={{ color: "var(--muted)" }}>/</span>
                {String(i + 1).padStart(2, "0")}
                <span style={{ color: "var(--muted)" }}>{" / 04 · "}</span>
                <span
                  style={{
                    color:
                      p.status === "SHIPPED" ? "var(--accent)" : "var(--muted)",
                  }}
                >
                  {p.status}
                </span>
              </div>
              <h3
                className="font-display"
                style={{
                  fontSize: "clamp(32px, 3.6vw, 48px)",
                  fontWeight: 500,
                  letterSpacing: "-0.02em",
                  lineHeight: 1,
                  color: "var(--fg)",
                }}
                {...{ [MEASURE_ATTR]: p.name.toUpperCase() }}
              >
                {p.name}
              </h3>
              <div
                className="mono-label tabular mt-4"
                style={{ color: "var(--muted)" }}
              >
                {p.meta}
                <br />
                {p.year}
              </div>
            </div>

            {/* Centre rail: build log — sketch / wireframe / shipped. */}
            <div className="md:col-span-6">
              <div
                className="mono-label mb-3 tabular"
                style={{ color: "var(--muted)" }}
              >
                BUILD LOG · SKETCH · WIREFRAME · SHIPPED
              </div>
              <div className="grid grid-cols-3 gap-2">
                <SketchPanel />
                <WireframePanel />
                <ShippedPanel swatch={p.swatch} name={p.name} />
              </div>
            </div>

            {/* Right rail: brief. */}
            <div className="md:col-span-3">
              <div className="flex flex-col gap-4">
                {p.paras.map((para, idx) => (
                  <p
                    key={idx}
                    className="font-display"
                    style={{
                      fontSize: 15,
                      lineHeight: 1.55,
                      color: "var(--fg)",
                    }}
                  >
                    {para}
                  </p>
                ))}
                <a
                  href="#"
                  data-cursor="hover"
                  className="mono-label tabular mt-4 inline-flex w-fit items-center gap-2"
                  style={{ color: "var(--fg)" }}
                >
                  <span
                    className="pb-1"
                    style={{
                      backgroundImage:
                        "linear-gradient(currentColor, currentColor)",
                      backgroundSize: "100% 1px",
                      backgroundPosition: "0 100%",
                      backgroundRepeat: "no-repeat",
                    }}
                  >
                    OPEN CASE FILE →
                  </span>
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Signed footer for the chapter. */}
      <div
        className="mt-24 flex items-baseline justify-between"
        style={{ borderTop: "1px solid var(--hairline)", paddingTop: 24 }}
      >
        <div className="mono-label tabular" style={{ color: "var(--muted)" }}>
          SIGNED — IMAGINATUM · 2026.01
        </div>
        <div className="mono-label tabular" style={{ color: "var(--muted)" }}>
          INDEX 04 · DRAFTS 01 · SHIPPED 03
        </div>
      </div>
    </section>
  )
}

// Three flat SVG panels — sketch, wireframe, shipped surface. They render at
// roughly 4:5 aspect and read as the three stages of a build.
function PanelFrame({
  children,
  label,
}: {
  children: React.ReactNode
  label: string
}) {
  return (
    <div
      className="relative"
      style={{
        aspectRatio: "4 / 5",
        background: "var(--surface)",
        border: "1px solid var(--hairline)",
        overflow: "hidden",
      }}
    >
      {children}
      <div
        className="mono-label tabular absolute bottom-2 left-2"
        style={{ color: "var(--muted)", fontSize: 10 }}
      >
        {label}
      </div>
    </div>
  )
}

function SketchPanel() {
  return (
    <PanelFrame label="01 · SKETCH">
      <svg
        viewBox="0 0 100 125"
        preserveAspectRatio="xMidYMid meet"
        className="absolute inset-0 h-full w-full"
        aria-hidden
      >
        <line x1="10" y1="20" x2="60" y2="20" stroke="#525252" strokeWidth="0.5" />
        <line x1="10" y1="28" x2="50" y2="28" stroke="#525252" strokeWidth="0.5" />
        <rect x="10" y="40" width="80" height="50" stroke="#525252" strokeWidth="0.5" fill="none" strokeDasharray="2 2" />
        <line x1="10" y1="100" x2="40" y2="100" stroke="#525252" strokeWidth="0.5" />
        <line x1="10" y1="108" x2="60" y2="108" stroke="#525252" strokeWidth="0.5" />
      </svg>
    </PanelFrame>
  )
}

function WireframePanel() {
  return (
    <PanelFrame label="02 · WIREFRAME">
      <svg
        viewBox="0 0 100 125"
        preserveAspectRatio="xMidYMid meet"
        className="absolute inset-0 h-full w-full"
        aria-hidden
      >
        <rect x="10" y="14" width="44" height="6" fill="#525252" opacity="0.5" />
        <rect x="10" y="22" width="32" height="3" fill="#525252" opacity="0.3" />
        <rect x="10" y="35" width="36" height="56" fill="#525252" opacity="0.18" />
        <rect x="50" y="35" width="40" height="26" fill="#525252" opacity="0.12" />
        <rect x="50" y="65" width="40" height="26" fill="#525252" opacity="0.12" />
        <rect x="10" y="100" width="80" height="2" fill="#525252" opacity="0.3" />
        <rect x="10" y="106" width="50" height="2" fill="#525252" opacity="0.2" />
      </svg>
    </PanelFrame>
  )
}

function ShippedPanel({ swatch, name }: { swatch: string; name: string }) {
  return (
    <div
      data-shipped-panel
      className="relative"
      style={{
        aspectRatio: "4 / 5",
        background: swatch,
        border: "1px solid var(--hairline)",
        overflow: "hidden",
      }}
    >
      {/* Indigo wash — placeholder for the M02 shader plane. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 60% at 30% 30%, rgba(99,102,241,0.22), transparent 70%)",
        }}
      />
      {/* Grain overlay so the swatch reads as a surface, not a flat fill. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(245,245,245,0.04) 0px, rgba(245,245,245,0.04) 1px, transparent 1px, transparent 3px)",
          mixBlendMode: "overlay",
        }}
      />
      <div
        className="mono-label tabular absolute left-2 top-2"
        style={{ color: "var(--fg)", fontSize: 10 }}
      >
        03 · SHIPPED
      </div>
      <div
        className="absolute bottom-2 left-2 right-2 font-display"
        style={{
          fontSize: 14,
          fontWeight: 500,
          letterSpacing: "-0.01em",
          color: "var(--fg)",
          opacity: 0.95,
        }}
      >
        {name}
      </div>
    </div>
  )
}
