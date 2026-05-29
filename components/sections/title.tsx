"use client"

// Title — chapter 01.
// Compose → Perform → Resolve, scrubbed across a long sticky track.
//
// Compose (page-load timeline, no scroll yet):
//   • Per-character stagger reveals the IMAGINATUM / STUDIO wordmark
//   • Dimensional callouts fade in at the edges, then out, like a draftsman
//     marking the page once and then withdrawing
//
// Perform (scroll 0.30 → 0.90):
//   • A black void circle blooms from the section's exact centre and
//     expands to swallow the chapter, killing the dot grid in its wake
//   • Where the circle eclipses the IMAGINATUM / STUDIO wordmark, the
//     wordmark switches to its outline-only twin — same letterforms,
//     drawn as 1px contour against the void (the Sign chapter's footer
//     trace, previewed inside the hero)
//   • scrollState.heroProgress still writes 0 → 1, driving the registered
//     `hero-points` scene on the persistent canvas
//   • State readout in the chapter header reads "PERFORM"
//
// Resolve (scroll 0.90 → 1.00):
//   • Point cloud collapses (heroProgress snaps back to 0)
//   • A signature line types in beneath the title — the chapter's last word
//   • The void holds at full size; the wordmark stays signed in outline

import { useRef } from "react"
import { gsap, ScrollTrigger } from "@/lib/gsap-register"
import SplitType from "split-type"
import { useIsoLayoutEffect } from "@/lib/use-isomorphic-layout-effect"
import { reducedMotion } from "@/lib/reduced-motion"
import { EASE } from "@/design-system/easings"
import { COMPOSE_STAGGER, SCRUB_DEFAULT } from "@/design-system/motion"
import { MEASURE_ATTR } from "@/design-system/substrate"
import { CHROMA_ACCENT } from "@/lib/chroma"
import { scrollState } from "@/lib/scroll-state"
import { useChapterChroma } from "@/lib/use-chapter-chroma"

const SIGNATURE = "/// 02 · MANIFESTO · V.2026.01 · STUDIO INDÉPENDANT · FRANCONVILLE 95"
const SUBTITLE_A = "Crafted Digital Experiences for Modern Brands"

export function TitleSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const lineARef = useRef<HTMLSpanElement>(null)
  const lineBRef = useRef<HTMLSpanElement>(null)
  const titleLayerRef = useRef<HTMLDivElement>(null)
  const titleOutlineLayerRef = useRef<HTMLDivElement>(null)
  const titleWrapRef = useRef<HTMLDivElement>(null)
  const subtitleRef = useRef<HTMLDivElement>(null)
  const outlineLineARef = useRef<HTMLDivElement>(null)
  const outlineLineBRef = useRef<HTMLDivElement>(null)
  const glassCardRef = useRef<HTMLDivElement>(null)
  const voidCircleRef = useRef<HTMLDivElement>(null)
  const calloutsRef = useRef<HTMLDivElement>(null)
  const sigLineRef = useRef<HTMLDivElement>(null)
  const progressNumRef = useRef<HTMLSpanElement>(null)
  const stateLabelRef = useRef<HTMLSpanElement>(null)

  useChapterChroma(sectionRef, CHROMA_ACCENT)

  useIsoLayoutEffect(() => {
    if (typeof window === "undefined") return
    if (!sectionRef.current || !lineARef.current || !lineBRef.current || !subtitleRef.current)
      return

    const reduced = reducedMotion()

    if (reduced) {
      // Static fallback. Title is locked, signature is visible — same end-state, no scrub.
      if (titleWrapRef.current) titleWrapRef.current.style.opacity = "1"
      if (calloutsRef.current) calloutsRef.current.style.opacity = "0"
      if (sigLineRef.current) sigLineRef.current.style.opacity = "1"
      return
    }

    const ctx = gsap.context(() => {
      const splitA = new SplitType(lineARef.current!, {
        types: "chars",
        tagName: "span",
      })
      const splitB = new SplitType(lineBRef.current!, {
        types: "chars",
        tagName: "span",
      })
      const splitSubtitle = new SplitType(subtitleRef.current!, {
        types: "chars",
        tagName: "span",
      })
      const composeAChars = splitA.chars || []
      const composeBChars = splitB.chars || []
      const composeSubtitleChars = splitSubtitle.chars || []

      gsap.set(titleWrapRef.current, { opacity: 1 })
      gsap.set(composeAChars, {
        x: -96,
        y: 10,
        opacity: 0,
        willChange: "transform, opacity",
      })
      gsap.set(composeBChars, {
        x: 96,
        y: 10,
        opacity: 0,
        willChange: "transform, opacity",
      })
      gsap.set(composeSubtitleChars, {
        opacity: 0,
        willChange: "opacity",
      })
      gsap.set([lineARef.current, outlineLineARef.current], { xPercent: -10 })
      gsap.set([lineBRef.current, outlineLineBRef.current], { xPercent: 20 })
      gsap.set(calloutsRef.current, { opacity: 0 })
      gsap.set(sigLineRef.current, { opacity: 0 })
      gsap.set(glassCardRef.current, {
        opacity: 0,
        scale: 0.85,
        y: 0,
        transformOrigin: "50% 50%",
      })
      // Void circle + outline twin start collapsed. The whole effect is
      // scrubbed off a single CSS custom property (`--mask-r`) on the
      // section, so the visible disc and the outline-text clip-path can
      // never desynchronise — they read the same number every frame.
      gsap.set(sectionRef.current, { "--mask-r": "0px", "--title-depth": 0 })

      // Pre-split signature so we can type each character on resolve.
      let sigChars: HTMLElement[] = []
      if (sigLineRef.current) {
        const sigSplit = new SplitType(sigLineRef.current, {
          types: "chars",
          tagName: "span",
        })
        sigChars = sigSplit.chars || []
        gsap.set(sigChars, { opacity: 0 })
      }

      // ---- ACT 1 — COMPOSE (page load, not scroll-driven)
      const composeTl = gsap.timeline({ delay: 0.2 })
      composeTl.to(composeAChars, {
        x: 0,
        y: 0,
        opacity: 1,
        ...COMPOSE_STAGGER,
      })
      composeTl.to(
        composeBChars,
        {
          x: 0,
          y: 0,
          opacity: 1,
          ...COMPOSE_STAGGER,
        },
        "<+0.08"
      )
      composeTl.to(
        composeSubtitleChars,
        {
          opacity: 1,
          ...COMPOSE_STAGGER,
        },
        "<+0.06"
      )
      composeTl.to(
        calloutsRef.current,
        { opacity: 1, duration: 0.45, ease: EASE.outQuart },
        "-=0.55"
      )
      composeTl.to(
        calloutsRef.current,
        { opacity: 0, duration: 0.55, ease: EASE.inOutQuart },
        "+=0.7"
      )

      // ---- ACT 2 / ACT 3 — PERFORM + RESOLVE (scroll-scrubbed)
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "+=150%",
          scrub: SCRUB_DEFAULT,
          snap: {
            snapTo: [0, 0.3 / 1.5, 0.9 / 1.5, 1],
            delay: 0,
            inertia: false,
            directional: true,
            duration: { min: 0.18, max: 0.5 },
            ease: EASE.inOutQuart,
          },
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress
            const performing = p >= 0.3 && p < 0.9
            scrollState.heroProgress = performing ? (p - 0.3) / 0.6 : 0
            scrollState.activeScene = performing ? "hero-points" : "none"
            if (progressNumRef.current) {
              progressNumRef.current.textContent = String(Math.round(p * 100)).padStart(2, "0")
            }
            if (stateLabelRef.current) {
              const label = p < 0.3 ? "COMPOSE" : p < 0.9 ? "PERFORM" : "RESOLVE"
              if (stateLabelRef.current.textContent !== label) {
                stateLabelRef.current.textContent = label
              }
            }
          },
        },
      })

      // 0.00 → 0.30 — title glides from its top anchor into visual centre.
      const centerShift = () => {
        const topOffset = window.innerWidth >= 768 ? 128 : 96
        const titleHeight = titleWrapRef.current?.offsetHeight ?? 0
        return Math.max(window.innerHeight / 2 - topOffset - titleHeight / 2, 0)
      }
      tl.to(
        [titleLayerRef.current, titleOutlineLayerRef.current],
        {
          y: () => centerShift(),
          duration: 0.3,
          ease: EASE.inOutQuart,
        },
        0
      )
      tl.to(
        [
          lineARef.current,
          outlineLineARef.current,
          lineBRef.current,
          outlineLineBRef.current,
          subtitleRef.current,
        ],
        {
          xPercent: 0,
          duration: 0.3,
          ease: EASE.inOutQuart,
        },
        0
      )

      // 0.90 → 1.50 — post-bloom parallax: once the black plate fully
      // covers the hero, both lines drift upward with clear separation.
      tl.to(
        [lineARef.current, outlineLineARef.current],
        {
          y: () => -window.innerHeight * 0.9,
          duration: 0.6,
          ease: "none",
        },
        0.9
      )
      tl.to(
        [lineBRef.current, outlineLineBRef.current],
        {
          y: () => -window.innerHeight * 0.62,
          duration: 0.6,
          ease: "none",
        },
        0.9
      )
      tl.to(
        [subtitleRef.current],
        {
          y: () => -window.innerHeight * 0.75,
          duration: 0.6,
          ease: "none",
        },
        0.9
      )
      // 1.40 → 1.50 (140vh → 150vh) — centered liquid-glass card enters.
      tl.to(
        glassCardRef.current,
        {
          opacity: 1,
          scale: 1,
          duration: 0.1,
          ease: EASE.inOutQuart,
        },
        1.4
      )

      // 0.30 → 0.90 — perform: void circle blooms from centre, point
      // cloud rises behind it. The mask radius is recomputed on refresh
      // (function getter + invalidateOnRefresh) so the disc always lands
      // exactly at the section's diagonal radius regardless of viewport.
      const maxMaskR = () => Math.hypot(window.innerWidth, window.innerHeight) / 2 + 24
      tl.to(
        sectionRef.current,
        {
          "--mask-r": () => `${maxMaskR()}px`,
          duration: 0.6,
          ease: EASE.inOutQuart,
        },
        0.3
      )
      tl.to(
        sectionRef.current,
        {
          "--title-depth": 8,
          duration: 0.6,
          ease: EASE.inOutQuart,
        },
        0.3
      )
      tl.to(
        subtitleRef.current,
        {
          color: "#ff4fd8",
          duration: 0.6,
          ease: EASE.inOutQuart,
        },
        0.3
      )

      // 0.90 → 1.00 — resolve: sig types in. The void
      // and the outline wordmark hold at full size — the chapter signs
      // off as a black plate with the wordmark inscribed in 1px contour.
      if (sigChars.length) {
        tl.to(sigLineRef.current, { opacity: 1, duration: 0.04, ease: "none" }, 0.9)
        tl.to(
          sigChars,
          {
            opacity: 1,
            duration: 0.06,
            ease: "none",
            stagger: { each: 0.1 / Math.max(sigChars.length, 1), from: "start" },
          },
          0.9
        )
      }
    }, sectionRef)

    return () => {
      ctx.revert()
    }
  }, [])

  return (
    <section
      id="title"
      ref={sectionRef}
      data-chapter
      data-section-id="title"
      className="relative w-full"
      style={{ height: "300vh" }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/*
          The void disc.
          A pure-black plate, full-bleed, clipped to a circle whose radius
          is driven by `--mask-r` on the section. As the radius grows, the
          disc eats the dot grid and any canvas content beneath it,
          producing the "negative space" the chapter resolves into.
        */}
        <div
          ref={voidCircleRef}
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            zIndex: 12,
            backgroundColor: "var(--bg)",
            backgroundImage: "url('/floating-island.png')",
            backgroundRepeat: "no-repeat",
            backgroundPosition: "left -11% bottom -48%",
            backgroundSize: "min(40vw, 760px) auto",
            clipPath: "circle(var(--mask-r, 0px) at 50% 50%)",
            WebkitClipPath: "circle(var(--mask-r, 0px) at 50% 50%)",
            willChange: "clip-path",
          }}
        />

        {/* Top chapter header — file path on the left, state machine on the right.
            Positioned below the global nav (h-12, 48px) plus margin. */}
        <div className="absolute left-0 right-0 top-16 z-20 flex items-start justify-between px-6 md:top-20 md:px-10">
          <div className="mono-label">
            [/// 01 · TITLE · V.2026.01 · ]<span style={{ color: "var(--accent)" }}>SHIPPED</span>
          </div>
          <div className="mono-label tabular flex flex-col items-end gap-1">
            <span>
              <span ref={progressNumRef}>00</span>
              <span style={{ color: "var(--muted)" }}> / 100</span>
            </span>
            <span style={{ color: "var(--muted)" }}>
              STATE —{" "}
              <span ref={stateLabelRef} style={{ color: "var(--fg)" }}>
                COMPOSE
              </span>
            </span>
          </div>
        </div>

        {/*
          Outline twin of the wordmark.
          A full-section overlay that mirrors the headline's flex centring
          so its H1 lands at exactly the same on-screen position as the
          filled wordmark. Rendered as transparent fill with a 1px contour
          stroke, then clipped to the same `--mask-r` circle as the void.
          Stacked above the void (z 14 > 12) so it reads as the wordmark
          re-emerging — in pure outline — inside the bloom.
        */}
        <div
          ref={titleOutlineLayerRef}
          aria-hidden
          className="pointer-events-none absolute left-0 right-0 top-24 flex justify-center px-6 md:top-32 md:px-10"
          style={{
            zIndex: 14,
            clipPath: "circle(var(--mask-r, 0px) at 50% 50%)",
            WebkitClipPath: "circle(var(--mask-r, 0px) at 50% 50%)",
            willChange: "clip-path, filter",
          }}
        >
          <h1
            className="font-display text-center"
            style={{
              fontWeight: 500,
              letterSpacing: "-0.03em",
              lineHeight: 0.9,
              fontSize: "clamp(48px, 11vw, 168px)",
              color: "#000",
              WebkitTextFillColor: "#000",
              WebkitTextStroke: "1px var(--fg)",
              filter:
                "drop-shadow(calc(var(--title-depth, 0) * 1px) calc(var(--title-depth, 0) * 1px) 0 var(--fg))",
              margin: 0,
            }}
          >
            <div ref={outlineLineARef}>
              <div>IMAGINATUM</div>
            </div>
            <div ref={outlineLineBRef} style={{ marginTop: "-0.05em" }}>
              <div>STUDIO</div>
            </div>
          </h1>
        </div>

        {/* Headline — sits above the canvas but below the metadata bars. */}
        <div
          ref={titleLayerRef}
          className="absolute left-0 right-0 top-24 z-10 flex justify-center px-6 md:top-32 md:px-10"
        >
          <div ref={titleWrapRef} className="relative" style={{ opacity: 0 }}>
            <h1
              className="font-display text-center"
              style={{
                fontWeight: 500,
                letterSpacing: "-0.03em",
                lineHeight: 0.9,
                fontSize: "clamp(48px, 11vw, 168px)",
                color: "var(--fg)",
              }}
            >
              <span ref={lineARef} className="block" {...{ [MEASURE_ATTR]: "TYPE / 168PX" }}>
                IMAGINATUM
              </span>
              <div
                ref={subtitleRef}
                className="font-italic italic"
                style={{
                  marginTop: "0.16em",
                  marginBottom: "0.2em",
                  fontSize: "clamp(16px, 2.1vw, 28px)",
                  letterSpacing: "0.01em",
                  lineHeight: 1,
                  textAlign: "center",
                }}
              >
                {SUBTITLE_A}
              </div>
              <span
                ref={lineBRef}
                className="block"
                style={{ marginTop: "-0.05em" }}
                {...{ [MEASURE_ATTR]: "TYPE / 168PX" }}
              >
                STUDIO
              </span>
            </h1>

            {/* Dimensional callouts — appear during compose, fade out, gone for the rest. */}
            <div ref={calloutsRef} className="pointer-events-none absolute inset-0" aria-hidden>
              <div
                className="mono-label tabular absolute"
                style={{
                  left: -130,
                  top: "8%",
                  color: "var(--accent)",
                  whiteSpace: "nowrap",
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    width: 80,
                    height: 1,
                    background: "var(--accent)",
                    marginRight: 8,
                    verticalAlign: "middle",
                  }}
                />
                168px
              </div>

              <div
                className="mono-label tabular absolute"
                style={{
                  right: -150,
                  top: "34%",
                  color: "var(--accent)",
                  whiteSpace: "nowrap",
                }}
              >
                −0.03em tracking
                <span
                  style={{
                    display: "inline-block",
                    width: 80,
                    height: 1,
                    background: "var(--accent)",
                    marginLeft: 8,
                    verticalAlign: "middle",
                  }}
                />
              </div>

              <div
                className="mono-label tabular absolute"
                style={{
                  left: "50%",
                  bottom: -34,
                  transform: "translateX(-50%)",
                  color: "var(--accent)",
                  whiteSpace: "nowrap",
                }}
              >
                LINE-HEIGHT 0.9
              </div>
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute inset-0 z-18 flex items-center justify-center">
          <div
            ref={glassCardRef}
            className="rounded-3xl border border-white/20"
            style={{
              width: "80vw",
              height: "80vh",
              maxWidth: "80vw",
              maxHeight: "80vh",
              background:
                "linear-gradient(145deg, rgba(255,255,255,0.2), rgba(255,255,255,0.08) 38%, rgba(255,255,255,0.03)), url('/Allyvera.jpg')",
              backgroundSize: "cover, cover",
              backgroundPosition: "center center, center center",
              backgroundRepeat: "no-repeat",
              backdropFilter: "blur(18px) saturate(130%)",
              WebkitBackdropFilter: "blur(18px) saturate(130%)",
              boxShadow:
                "inset 0 1px 0 rgba(255,255,255,0.34), inset 0 -1px 0 rgba(255,255,255,0.12), 0 24px 80px rgba(0,0,0,0.38)",
            }}
          />
        </div>

        {/* Bottom — signature line + scroll affordance. */}
        <div className="absolute bottom-0 left-0 right-0 z-20 px-6 pb-7 md:px-10 md:pb-9">
          <div
            ref={sigLineRef}
            className="mono-label tabular mb-6 text-center"
            style={{ color: "var(--muted)", fontSize: 12 }}
          >
            {SIGNATURE}
          </div>
          <div className="flex items-center justify-between">
            <div className="mono-label">↓ SCROLL TO PERFORM</div>
            <div className="mono-label tabular" style={{ color: "var(--muted)" }}>
              POINTS — <span style={{ color: "var(--fg)" }}>504</span>
              <span style={{ margin: "0 8px" }}>·</span>
              EASE — <span style={{ color: "var(--fg)" }}>EXPO.OUT</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
