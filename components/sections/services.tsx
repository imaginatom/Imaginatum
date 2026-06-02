"use client"

// Services — the engagement chapter, staged as a pinned cinematic moment.
//
// While the section is pinned, the copy column (engagement types) holds on the
// left and a CSS device mockup sits on the right. The offers stagger in from
// the left across the scrub so the text assembles as the reader holds.
//
// Desktop/tablet only for the pinned moment; below 768px it degrades to a
// simple stacked list (no pin) for touch performance.

import { useRef } from "react"
import { gsap, ScrollTrigger } from "@/lib/gsap-register"
import { useIsoLayoutEffect } from "@/lib/use-isomorphic-layout-effect"
import { reducedMotion } from "@/lib/reduced-motion"
import { PIN_TRACK, PARALLAX } from "@/design-system/motion"
import { MEASURE_ATTR } from "@/design-system/substrate"
import { CHROMA_PROCESS, THEME_PROCESS } from "@/lib/chroma"
import { useChapterChroma } from "@/lib/use-chapter-chroma"
import { useParallax } from "@/lib/use-parallax"

type Offer = {
  num: string
  title: string
  range: string
  duration: string
  body: string
}

const OFFERS: Offer[] = [
  {
    num: "01",
    title: "Site vitrine",
    range: "€X / €Y",
    duration: "5 JOURS",
    body: "Site éditorial à forte typographie, pensé pour les marques qui doivent paraître installées sans renoncer à la lisibilité. Direction art, intégration, mise en ligne, formation rédacteur.",
  },
  {
    num: "02",
    title: "Plateforme sur mesure",
    range: "€X / €Y",
    duration: "N SEMAINES",
    body: "Application métier avec base de données, espace administrateur, automatisations n8n. Pour cabinets, e-commerces verticaux, outils internes. Code TypeScript propre, livrable et maintenable.",
  },
  {
    num: "03",
    title: "Expérience WebGL",
    range: "DÈS €X",
    duration: "N SEMAINES",
    body: "Site événementiel ou page produit avec scène 3D, shaders personnalisés, scroll synchronisé. Pour collections capsule, lancements de marque, salons et installations.",
  },
]

export function ServicesSection() {
  const rootRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  useChapterChroma(rootRef, CHROMA_PROCESS, THEME_PROCESS)
  // Subtle drift on the header on mobile / non-pinned reading.
  useParallax(rootRef, { speed: PARALLAX.subtle })

  useIsoLayoutEffect(() => {
    if (typeof window === "undefined") return
    if (reducedMotion()) return
    const root = rootRef.current
    const stage = stageRef.current
    if (!root || !stage) return

    const mm = gsap.matchMedia()

    mm.add("(min-width: 768px)", () => {
      const offers = gsap.utils.toArray<HTMLElement>("[data-offer]", stage)

      // Build the timeline first so it has its full duration before the trigger
      // reads it, then attach the pinned, scrubbed ScrollTrigger.
      const tl = gsap.timeline()
      tl.from(offers, {
        xPercent: -30,
        autoAlpha: 0,
        stagger: 0.3,
        ease: "power3.out",
      }).to({}, { duration: 0.4 })

      const st = ScrollTrigger.create({
        trigger: stage,
        start: "top top",
        end: () => "+=" + window.innerHeight * (PIN_TRACK.services / 100),
        pin: stage,
        scrub: true,
        animation: tl,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        // Refresh after the projects pin (priority 1) so this trigger's start
        // is measured with the projects spacer already in place.
        refreshPriority: 0,
      })

      return () => {
        st.kill()
        tl.kill()
      }
    })

    return () => mm.revert()
  }, [])

  return (
    <section
      id="services"
      ref={rootRef}
      data-chapter
      data-section-id="services"
      data-grid-tier="wide"
      className="relative w-full"
    >
      <div
        ref={stageRef}
        className="relative flex min-h-[80vh] items-center justify-center md:h-screen"
      >
        {" "}
        <div className="section-shell section-shell--wide w-full">
          <div className="grid  grid-cols-1 gap-12 md:grid-cols-2">
            {/* Left: engagement copy. */}
            <div className="md:col-span-1">
              <div className="mb-10 flex items-baseline justify-between">
                <div className="mono-label">[/// 04 · SERVICES · V.2026.01]</div>
                <div className="mono-label tabular" style={{ color: "var(--muted)" }}>
                  03 · ENGAGEMENT TYPES
                </div>
              </div>

              <h2
                className="chapter-title font-display mb-12"
                style={{
                  fontSize: "clamp(40px, 6vw, 88px)",
                  fontWeight: 500,
                  letterSpacing: "-0.025em",
                  lineHeight: 0.95,
                  color: "var(--fg)",
                }}
                {...{ [MEASURE_ATTR]: "TYPE / 88PX" }}
              >
                Three ways to engage.
              </h2>

              <div>
                {OFFERS.map((o, i) => (
                  <div
                    key={o.num}
                    data-offer
                    className="grid grid-cols-12 gap-4 py-8"
                    style={{
                      borderTop: i === 0 ? "none" : "1px solid var(--hairline)",
                    }}
                  >
                    <div className="col-span-12 md:col-span-1">
                      <div className="mono-label tabular" style={{ color: "var(--muted)" }}>
                        {o.num}
                      </div>
                    </div>
                    <div className="col-span-12 md:col-span-7">
                      <h4
                        className="font-display"
                        style={{
                          fontSize: "clamp(24px, 2.6vw, 34px)",
                          fontWeight: 500,
                          letterSpacing: "-0.02em",
                          lineHeight: 1,
                          color: "var(--fg)",
                        }}
                      >
                        {o.title}
                      </h4>
                      <p
                        className="section-prose font-display mt-4"
                        style={{
                          fontSize: 15,
                          lineHeight: 1.55,
                          color: "var(--fg)",
                          opacity: 0.9,
                        }}
                      >
                        {o.body}
                      </p>
                    </div>
                    <div className="col-span-6 md:col-span-2 md:text-right">
                      <div className="mono-label">RANGE</div>
                      <div
                        className="mono-label tabular mt-2"
                        style={{ color: "var(--fg)", fontSize: 13 }}
                      >
                        {o.range}
                      </div>
                    </div>
                    <div className="col-span-6 md:col-span-2 md:text-right">
                      <div className="mono-label">DURÉE</div>
                      <div
                        className="mono-label tabular mt-2"
                        style={{ color: "var(--fg)", fontSize: 13 }}
                      >
                        {o.duration}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: CSS device mockup — a lightweight stand-in for the former
              WebGL phone. Pure CSS (transforms + a soft idle float), so it costs
              nothing on scroll. */}
            <div aria-hidden className="hidden items-center justify-center md:flex">
              <div className="device-mockup">
                <div className="device-mockup__notch" />
                <div className="device-mockup__screen" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
