"use client"

// Signature — chapter 07. The colophon, signed.
//
// Header: chapter file path.
// Body: contact links presented as the studio's public address block.
// Footer: studio identity + technical colophon + legal links.

import { useRef } from "react"
import { MEASURE_ATTR } from "@/design-system/substrate"
import { SECTION_RHYTHM, PARALLAX } from "@/design-system/motion"
import { CHROMA_SIGN, THEME_SIGN } from "@/lib/chroma"
import { useChapterChroma } from "@/lib/use-chapter-chroma"
import { useReveal } from "@/lib/use-reveal"
import { useParallax } from "@/lib/use-parallax"

const BUILD_TS = "2026-01-15T09:14:00Z"

export function SignatureSection() {
  const rootRef = useRef<HTMLElement>(null)

  useChapterChroma(rootRef, CHROMA_SIGN, THEME_SIGN)
  // Colophon — closing chapter. Address columns slide in from the right.
  useReveal(rootRef, { from: "right" })
  useParallax(rootRef, { speed: PARALLAX.base })

  return (
    <section
      id="sign"
      ref={rootRef}
      data-chapter
      data-section-id="sign"
      data-grid-tier="content"
      className="relative w-full"
      style={{ paddingTop: SECTION_RHYTHM.base }}
    >
      <div className="section-shell section-shell--content">
      {/* Chapter header. */}
      <div className="mb-24 flex items-baseline justify-between">
        <div className="mono-label">
          /// 07 · SIGN · V.2026.01 ·{" "}
          <span style={{ color: "var(--accent)" }}>OPEN</span>
        </div>
      </div>

      <h2
        className="chapter-title font-display mb-20"
        style={{
          fontSize: "clamp(40px, 6vw, 96px)",
          fontWeight: 500,
          letterSpacing: "-0.025em",
          lineHeight: 0.95,
          color: "var(--fg)",
        }}
        {...{ [MEASURE_ATTR]: "TYPE / 96PX" }}
      >
        Signed, in person.
      </h2>

      {/* Address block — contact links read as a public address. */}
      <div
        className="grid grid-cols-1 gap-12 py-16 md:grid-cols-12"
        style={{
          borderTop: "1px solid var(--hairline)",
          borderBottom: "1px solid var(--hairline)",
        }}
      >
        <div className="md:col-span-4" data-reveal-item>
          <div className="mono-label mb-3">CORRESPONDANCE</div>
          <a
            href="mailto:hello@imaginatum.studio"
            data-cursor="hover"
            {...{ [MEASURE_ATTR]: "MAIL" }}
            className="font-display block"
            style={{
              fontSize: "clamp(22px, 2.6vw, 32px)",
              fontWeight: 500,
              letterSpacing: "-0.015em",
              lineHeight: 1.1,
              color: "var(--fg)",
            }}
          >
            hello@imaginatum.studio
          </a>
          <a
            href="tel:+33954307218"
            data-cursor="hover"
            {...{ [MEASURE_ATTR]: "TEL" }}
            className="font-display mt-3 block"
            style={{
              fontSize: "clamp(22px, 2.6vw, 32px)",
              fontWeight: 500,
              letterSpacing: "-0.015em",
              lineHeight: 1.1,
              color: "var(--fg)",
            }}
          >
            +33 9 54 30 72 18
          </a>
        </div>

        <div className="md:col-span-4" data-reveal-item>
          <div className="mono-label mb-3">ADRESSE</div>
          <div
            className="mono-label tabular"
            style={{ color: "var(--fg)", fontSize: 14, lineHeight: 1.8 }}
          >
            IMAGINATUM STUDIO
            <br />
            FRANCONVILLE 95130
            <br />
            ÎLE-DE-FRANCE
            <br />
            <span style={{ color: "var(--muted)" }}>
              45.8244° N — 2.2275° E
            </span>
          </div>
        </div>

        <div className="md:col-span-4" data-reveal-item>
          <div className="mono-label mb-3">DISPONIBILITÉ</div>
          <p
            className="section-prose font-display"
            style={{
              fontSize: 17,
              lineHeight: 1.55,
              color: "var(--fg)",
            }}
          >
            Réponse sous 24 h. Deux projets en parallèle. Démarrage selon
            disponibilité.
          </p>
        </div>
      </div>
      </div>

      {/* Wordmark — full-bleed. Strong parallax so it drifts against the
          colophon and reads as the closing flourish. */}
      <p
        data-parallax
        data-parallax-speed="0.28"
        className="font-display mt-24 mb-12 text-center"
        style={{
          fontSize: "clamp(48px, 16vw, 240px)",
          fontWeight: 500,
          letterSpacing: "-0.03em",
          lineHeight: 0.9,
          color: "var(--fg)",
        }}
      >
        IMAGINATUM
      </p>

      {/* Colophon footer — three columns. */}
      <div
        className="section-shell section-shell--content grid grid-cols-1 gap-12 py-16 md:grid-cols-3"
        style={{ borderTop: "1px solid var(--hairline)" }}
      >
        <div className="mono-label flex flex-col gap-2" style={{ color: "var(--muted)" }}>
          <div style={{ color: "var(--fg)" }}>STUDIO</div>
          <div>IMAGINATUM STUDIO</div>
          <div>FRANCONVILLE 95130</div>
          <div>ÎLE-DE-FRANCE</div>
          <div className="tabular">SIRET 000 000 000 00000</div>
        </div>

        <div className="mono-label flex flex-col gap-2" style={{ color: "var(--muted)" }}>
          <div style={{ color: "var(--fg)" }}>TECHNIQUE</div>
          <div>V.2026.01</div>
          <div>NEXT.JS 16 · REACT 19 · TS 5</div>
          <div>GSAP · LENIS · SPLITTYPE</div>
          <div>TAILWIND 4 · DEPLOYED VERCEL</div>
          <div className="tabular">BUILD {BUILD_TS}</div>
        </div>

        <div className="mono-label flex flex-col gap-2" style={{ color: "var(--muted)" }}>
          <div style={{ color: "var(--fg)" }}>LIENS</div>
          <a
            href="mailto:hello@imaginatum.studio"
            data-cursor="hover"
            className="hover:text-(--fg)"
          >
            HELLO@IMAGINATUM.STUDIO
          </a>
          <a
            href="tel:+33954307218"
            data-cursor="hover"
            className="hover:text-(--fg)"
          >
            +33 9 54 30 72 18
          </a>
          <a href="#" data-cursor="hover" className="hover:text-(--fg)">
            GITHUB →
          </a>
          <a href="#" data-cursor="hover" className="hover:text-(--fg)">
            READ.CV →
          </a>
          <a href="#" data-cursor="hover" className="hover:text-(--fg)">
            MENTIONS LÉGALES →
          </a>
        </div>
      </div>

      {/* Bottom indigo hairline — the only place the accent runs full-bleed. */}
      <div
        className="h-px w-full"
        style={{
          background: "var(--accent)",
          marginLeft: "calc(50% - 50vw)",
          width: "100vw",
        }}
      />
    </section>
  )
}
