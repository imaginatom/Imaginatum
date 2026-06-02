"use client"

// Cost — chapter 05.
// Published tariffs as a tabbed register, followed by the FAQ as a
// numbered Q&A column. Both are flat document content; no scrub on this
// chapter — the discipline is the layout itself.

import { useRef } from "react"
import { MEASURE_ATTR } from "@/design-system/substrate"
import { SECTION_RHYTHM, PARALLAX } from "@/design-system/motion"
import { CHROMA_COST, THEME_COST } from "@/lib/chroma"
import { useChapterChroma } from "@/lib/use-chapter-chroma"
import { useReveal } from "@/lib/use-reveal"
import { useParallax } from "@/lib/use-parallax"

type Row = { type: string; range: string; duration: string }

const ROWS: Row[] = [
  { type: "Site vitrine", range: "€X / €Y", duration: "5 JOURS" },
  { type: "Plateforme sur mesure", range: "€X / €Y", duration: "N SEMAINES" },
  { type: "Expérience WebGL", range: "DÈS €X", duration: "N SEMAINES" },
]

type Pair = { q: string; a: string }

const PAIRS: Pair[] = [
  {
    q: "Travailler avec un studio d'une seule personne, est-ce un risque ?",
    a: "Le périmètre est limité par construction, les engagements sont publiés, et chaque projet est cadré par un devis fixe. La continuité technique est documentée pour permettre une reprise par un tiers si nécessaire.",
  },
  {
    q: "Quels types de marques sont accompagnés ?",
    a: "Cabinets indépendants, studios créatifs, marques de mobilier ou de mode confidentielles, structures culturelles, jeunes entreprises soignées sur la forme. Le point commun : une exigence éditoriale claire.",
  },
  {
    q: "Le code est-il livré au client ?",
    a: "Oui. Dépôt Git remis au client, infrastructure documentée, accès complet aux comptes Vercel et Supabase. Aucune dépendance opaque, aucun contrat de location déguisé.",
  },
  {
    q: "Une refonte est-elle envisageable sans changer toute la marque ?",
    a: "Oui, l'identité existante est respectée si elle est cohérente. Le travail consiste alors à traduire correctement la direction art en typographie, en motion et en architecture technique.",
  },
  {
    q: "Comment se passe la maintenance ?",
    a: "Forfait mensuel optionnel pour mises à jour, corrections, ajout ponctuel de pages. Une intervention par mois en moyenne, conversation directe, sans ticket ni service desk intermédiaire.",
  },
  {
    q: "Quels sont les délais réalistes ?",
    a: "Site vitrine en cinq jours ouvrés, plateforme sur mesure entre quatre et huit semaines, expérience WebGL entre six et douze semaines selon la portée. Démarrage selon disponibilité, deux projets en parallèle maximum.",
  },
]

export function CostSection() {
  const rootRef = useRef<HTMLElement>(null)

  useChapterChroma(rootRef, CHROMA_COST, THEME_COST)
  // Dense register (tariff table + FAQ) — keep it tight and let rows rise in.
  useReveal(rootRef, { from: "up" })
  useParallax(rootRef, { speed: PARALLAX.subtle })

  return (
    <section
      id="cost"
      ref={rootRef}
      data-chapter
      data-section-id="cost"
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
        <div className="mono-label">[/// 05 · COST · V.2026.01]</div>
        <div className="mono-label tabular" style={{ color: "var(--muted)" }}>
          PUBLISHED · DEVIS FIXE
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
        Tariffs are published.
      </h2>

      {/* Tariff register. */}
      <div
        className="mb-32"
        style={{
          borderTop: "1px solid var(--hairline)",
          borderBottom: "1px solid var(--hairline)",
        }}
      >
        {ROWS.map((row, i) => (
          <div
            key={row.type}
            data-reveal-item
            className="grid grid-cols-12 items-baseline gap-4 py-10"
            style={{
              borderTop: i === 0 ? "none" : "1px solid var(--hairline)",
            }}
          >
            <div className="col-span-12 md:col-span-5">
              <span
                className="font-display"
                style={{
                  fontSize: "clamp(24px, 3vw, 36px)",
                  fontWeight: 500,
                  letterSpacing: "-0.01em",
                  color: "var(--fg)",
                }}
              >
                {row.type}
              </span>
            </div>
            <div
              className="col-span-12 hidden overflow-hidden whitespace-nowrap md:col-span-3 md:block"
              style={{ color: "var(--muted)" }}
              aria-hidden
            >
              {".".repeat(120)}
            </div>
            <div className="col-span-6 md:col-span-2">
              <div className="mono-label">RANGE</div>
              <div className="mono-label tabular mt-1" style={{ color: "var(--fg)" }}>
                {row.range}
              </div>
            </div>
            <div className="col-span-6 md:col-span-2 md:text-right">
              <div className="mono-label">DURATION</div>
              <div className="mono-label tabular mt-1" style={{ color: "var(--fg)" }}>
                {row.duration}
              </div>
            </div>
          </div>
        ))}
      </div>

      <p className="mono-label tabular mb-32 text-center" style={{ color: "var(--muted)" }}>
        DEVIS FIXE — ACOMPTE 30 % — SOLDE À LA LIVRAISON.
      </p>

      {/* FAQ — inlined. */}
      <div
        className="mb-8 flex items-baseline justify-between"
        style={{ borderBottom: "1px solid var(--hairline)", paddingBottom: 12 }}
      >
        <div className="mono-label">05.X · QUESTIONS</div>
        <div className="mono-label tabular" style={{ color: "var(--muted)" }}>
          06 · FREQUENT
        </div>
      </div>

      <div>
        {PAIRS.map((p, i) => (
          <div
            key={i}
            data-reveal-item
            className="grid grid-cols-12 gap-6 py-12"
            style={{
              borderTop: i === 0 ? "none" : "1px solid var(--hairline)",
            }}
          >
            <div className="col-span-2 md:col-span-1">
              <div className="mono-label tabular" style={{ color: "var(--muted)" }}>
                {String(i + 1).padStart(2, "0")}
              </div>
            </div>
            <div className="col-span-10 md:col-span-11">
              <h3
                className="font-italic"
                style={{
                  fontSize: 26,
                  lineHeight: 1.25,
                  color: "var(--fg)",
                }}
                {...{ [MEASURE_ATTR]: "QUESTION" }}
              >
                {p.q}
              </h3>
              <p
                className="section-prose font-display mt-4"
                style={{ fontSize: 17, lineHeight: 1.6, color: "var(--fg)" }}
              >
                {p.a}
              </p>
            </div>
          </div>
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
          RÉPONSE SOUS 24H
        </div>
      </div>
      </div>
    </section>
  )
}
