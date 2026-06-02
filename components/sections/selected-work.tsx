"use client"

// SelectedWork — chapter 03.
// A pinned stacked gallery: each project stays fixed for 60vh of scroll, then
// wipes to the next. Below the tablet breakpoint the gallery is a vertical stack.

import { useRef, useState, type RefObject } from "react"
import { gsap, ScrollTrigger } from "@/lib/gsap-register"
import { useIsoLayoutEffect } from "@/lib/use-isomorphic-layout-effect"
import { reducedMotion } from "@/lib/reduced-motion"
import { SECTION_RHYTHM } from "@/design-system/motion"
import { EASE } from "@/design-system/easings"
import { MEASURE_ATTR } from "@/design-system/substrate"
import { CHROMA_WORK, THEME_WORK, type Chroma, type RGB } from "@/lib/chroma"
import { useChapterChroma } from "@/lib/use-chapter-chroma"
import { scrollState } from "@/lib/scroll-state"
import { ModularGridOverlay } from "@/components/ModularGridBackground"

type ProjectTheme = {
  chroma: Chroma
  accent: RGB
  bg: RGB
  fg: RGB
}

type WorkGridSpan = {
  gridColumn: string
  gridRow: string
}

/** Bleed grid is 8 rows × 12 cols — normalize "3 /7" → "3 / 7" for valid placement. */
function workGridStyle(span: WorkGridSpan): React.CSSProperties {
  const normalize = (value: string) => value.replace(/\s*\/\s*/g, " / ").trim()

  return {
    gridColumn: normalize(span.gridColumn),
    gridRow: normalize(span.gridRow),
  }
}

type WorkAccent = {
  key: string
  grid: WorkGridSpan
  backgroundColor: string
  boxShadow?: string
}

type WorkAccentTile = {
  key: string
  title: string
  pieces: string
  image: string
}

type WorkAccentRow = {
  grid: WorkGridSpan
  tiles: WorkAccentTile[]
  /** Full-bleed horizontal strip past page padding; off when row shares cells with hero. */
  bleed?: boolean
}

type WorkHeroTheme = {
  key: string
  label: string
  image: string
}

type WorkHeroPlaque = {
  grid: WorkGridSpan
  description: string
  themes: [WorkHeroTheme, WorkHeroTheme, WorkHeroTheme]
}

type Project = {
  slug: string
  name: string
  meta: string
  year: string
  swatch: string
  // Optional card fill; defaults to PROJECT_BG when absent.
  cardBg?: string
  // Optional real media; when absent the card uses a flat base fill.
  media?: string
  paras: [string, string]
  status: "SHIPPED" | "DRAFT"
  theme: ProjectTheme
  // Bleed-grid placement per card (12 cols × 8 rows) — edit per project.
  grid: {
    title: WorkGridSpan
    copy: WorkGridSpan
  }
  // Optional decorative plaques on the bleed grid (behind title/copy).
  accents?: WorkAccent[]
  // Full-bleed band with 3×3-cell tiles on the parent 12×8 grid (subgrid).
  accentRow?: WorkAccentRow
  // Image hero overlay (e.g. Katachi mood board) — sits above accentRow.
  heroPlaque?: WorkHeroPlaque
}

const PROJECTS: Project[] = [
  {
    slug: "addart",
    name: "AddArt",
    meta: "STUDIO D'ILLUSTRATION",
    year: "2026",
    swatch: "#3F4756",
    cardBg: "#f128a7",
    paras: [
      "Refonte complète du portfolio. Direction typographique forte, gabarit éditorial à pleine page.",
      "Galerie scroll-driven, transitions plein écran entre séries, espace administrateur léger.",
    ],
    status: "SHIPPED",
    grid: {
      title: { gridColumn: "1 / 3", gridRow: "2 / 8" },
      copy: { gridColumn: "8 / -1", gridRow: "6 / -1" },
    },
    accents: [
      {
        key: "a",
        grid: { gridColumn: "4 / 7", gridRow: "2 / 5" },
        backgroundColor: "rgba(244, 240, 232, 0.94)",
        boxShadow: "0 20px 56px rgba(8, 9, 10, 0.32)",
      },
      {
        key: "b",
        grid: { gridColumn: "8 / -1", gridRow: "2 / 6" },
        backgroundColor: "rgba(248, 244, 236, 0.92)",
        boxShadow: "0 18px 48px rgba(8, 9, 10, 0.28)",
      },
      {
        key: "c",
        grid: { gridColumn: "4 / 7", gridRow: "6 / -1" },
        backgroundColor: "rgba(255, 252, 248, 0.9)",
        boxShadow: "0 16px 44px rgba(8, 9, 10, 0.26)",
      },
    ],
    theme: {
      chroma: { r: 0.45, g: 0.5, b: 0.7 },
      accent: [120, 150, 220],
      bg: [10, 12, 16],
      fg: [244, 246, 250],
    },
  },
  {
    slug: "photo-for-life",
    name: "PhotoPro",
    meta: "PhotoPro",
    year: "2026",
    swatch: "#27302A",
    paras: [
      "Site clinique, sobre, calé sur la lecture. Prise de rendez-vous discrète intégrée au flux.",
      "Hiérarchie typographique stricte, marges généreuses, aucun élément superflu.",
    ],
    status: "SHIPPED",
    cardBg: "#27302A",
    grid: {
      title: { gridColumn: "6 / -1", gridRow: "2 / 4" },
      copy: { gridColumn: "1 / 6", gridRow: "6/ -1" },
    },
    accents: [
      {
        key: "a",
        grid: { gridColumn: "1 / 5", gridRow: "2 / 6" },
        backgroundColor: "rgba(242, 248, 244, 0.94)",
        boxShadow: "0 20px 56px rgba(8, 13, 11, 0.35)",
      },
      {
        key: "b",
        grid: { gridColumn: "6 / -1", gridRow: "4 / -1" },
        backgroundColor: "rgba(230, 238, 232, 0.9)",
        boxShadow: "0 16px 48px rgba(8, 13, 11, 0.28)",
      },
      // {
      //   key: "c",
      //   grid: { gridColumn: "5 / 9", gridRow: "4 / 7" },
      //   backgroundColor: "rgba(248, 250, 246, 0.88)",
      //   boxShadow: "0 18px 52px rgba(8, 13, 11, 0.3)",
      // },
    ],
    theme: {
      chroma: { r: 0.3, g: 0.55, b: 0.42 },
      accent: [104, 200, 150],
      bg: [8, 13, 11],
      fg: [242, 248, 244],
    },
  },
  {
    slug: "katachi",
    name: "KATACHI",
    meta: "MOBILIER DESIGN — E-COMMERCE",
    year: "2026",
    swatch: "#1F2024",
    paras: [
      "Boutique sur mesure, catalogue dense, fiches produit traitées comme des planches.",
      "Gestion stock automatisée par n8n.",
    ],
    status: "SHIPPED",
    cardBg: "#1F2024",
    grid: {
      title: { gridColumn: "1 / 6", gridRow: "1/ 3" },
      copy: { gridColumn: "1 / 6", gridRow: "6 / -1" },
    },
    accentRow: {
      grid: { gridColumn: "1 / 8", gridRow: "2 / 7" },
      bleed: true,
      tiles: [
        {
          key: "t1",
          title: "ASSISE MODERNE",
          pieces: "8 pièces",
          image: "/katachi/modern-armchair-pillows.png",
        },
        {
          key: "t2",
          title: "DESIGN MODULAIRE",
          pieces: "6 pièces",
          image: "/katachi/modular-cushion-bench.png",
        },
        {
          key: "t3",
          title: "COLLECTION NUAGE",
          pieces: "4 pièces",
          image: "/katachi/cloud-white-sofa.png",
        },
        {
          key: "t4",
          title: "PIÈCES ARTISTIQUES",
          pieces: "5 pièces",
          image: "/katachi/distressed-artistic-chair.png",
        },
        {
          key: "t5",
          title: "CONTEMPORAIN",
          pieces: "7 pièces",
          image: "/katachi/green-modular-loveseat.png",
        },
        {
          key: "t6",
          title: "ARTISANAT TEXTURÉ",
          pieces: "3 pièces",
          image: "/katachi/braided-rope-loveseat.png",
        },
        {
          key: "t7",
          title: "ART MAXIMALISTE",
          pieces: "4 pièces",
          image: "/katachi/colorful-patchwork-sofa.png",
        },
        {
          key: "t8",
          title: "CONFORT SCANDINAVE",
          pieces: "6 pièces",
          image: "/katachi/minimalist-boucle-loveseat.png",
        },
        {
          key: "t9",
          title: "FORMES ABSTRAITES",
          pieces: "5 pièces",
          image: "/katachi/abstract-artistic-sofa.png",
        },
        {
          key: "t10",
          title: "TEXTURES LUXUEUSES",
          pieces: "8 pièces",
          image: "/katachi/textured-cream-loveseat.png",
        },
      ],
    },
    heroPlaque: {
      grid: { gridColumn: "6 / -1", gridRow: "2 / 8" },
      description:
        "Chaque pièce commence par les matériaux les plus fins, soigneusement sélectionnés pour leur beauté, leur durabilité et leurs origines durables.",
      themes: [
        {
          key: "pistache",
          label: "Pistache",
          image: "/katachi/pistache-interior.jpeg",
        },
        {
          key: "lunaire",
          label: "Lunaire",
          image: "/katachi/lunar-gray-interior.png",
        },
        {
          key: "martien",
          label: "Martien",
          image: "/katachi/martian-red-interior.png",
        },
      ],
    },
    theme: {
      chroma: { r: 0.6, g: 0.5, b: 0.42 },
      accent: [220, 170, 120],
      bg: [14, 12, 9],
      fg: [248, 246, 242],
    },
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
    cardBg: "#2A2620",
    grid: {
      title: { gridColumn: "1 / 5", gridRow: "4 / 6" },
      copy: { gridColumn: "10 / -1", gridRow: "3 / 7" },
    },
    accents: [
      {
        key: "a",
        grid: { gridColumn: "5 / 8", gridRow: "1 / 4" },
        backgroundColor: "rgba(246, 244, 249, 0.94)",
        boxShadow: "0 20px 56px rgba(8, 9, 10, 0.36)",
      },
      {
        key: "b",
        grid: { gridColumn: "1 / 4", gridRow: "1 / 3" },
        backgroundColor: "rgba(238, 234, 244, 0.9)",
        boxShadow: "0 18px 48px rgba(8, 9, 10, 0.3)",
      },
      {
        key: "c",
        grid: { gridColumn: "5 / 9", gridRow: "6 / -1" },
        backgroundColor: "rgba(230, 226, 238, 0.88)",
        boxShadow: "0 16px 44px rgba(8, 9, 10, 0.28)",
      },
    ],
    theme: {
      chroma: { r: 0.5, g: 0.42, b: 0.62 },
      accent: [170, 140, 220],
      bg: [12, 10, 15],
      fg: [246, 244, 249],
    },
  },
]

function applyPalette(t: ProjectTheme) {
  scrollState.chromaTargetR = t.chroma.r
  scrollState.chromaTargetG = t.chroma.g
  scrollState.chromaTargetB = t.chroma.b
  scrollState.chromaPulse = 1
  scrollState.themeBgTarget = [...t.bg] as [number, number, number]
  scrollState.themeFgTarget = [...t.fg] as [number, number, number]
  scrollState.themeAccentTarget = [...t.accent] as [number, number, number]
}

const PROJECT_BG = "#08090a"
const HOLD_PER_CARD = 0.6 // 60vh of scroll per project while panels stay fixed
const TRANSITION_PER_WIPE = 0.8 // 80vh of scroll per panel slide
// Fraction of the panel slide at which the incoming title finishes rising. The
// slide is linear, so 0.3 means the title lands when the panel covers ~30% of
// the viewport — it rides in on the panel, not after it.
const TITLE_LANDS_AT = 0.5
// Card 0 title pre-pin rise — starts when the gallery enters the viewport.
const CARD0_TITLE_START = "top 30%"
const CARD0_TITLE_END = "top 70%"
const CARD0_TITLE_OFFSET = "60vh"
const ADDART_TITLE_SRC = "/ADDART-title.svg"
const WORK_COPY_FONT_MAX = 22
const WORK_COPY_FONT_MIN = 9
const WORK_TITLE_FONT_MAX = 200
const WORK_TITLE_FONT_MIN = 36

const WORK_HEADER_GRID = { gridColumn: "1 / -1", gridRow: "1 / 2" } as const

function getSlotContentBox(slot: HTMLElement) {
  const s = getComputedStyle(slot)
  const padX = parseFloat(s.paddingLeft) + parseFloat(s.paddingRight)
  const padY = parseFloat(s.paddingTop) + parseFloat(s.paddingBottom)
  return {
    width: Math.max(0, slot.clientWidth - padX),
    height: Math.max(0, slot.clientHeight - padY),
  }
}

function useFitFontSize(
  slotRef: RefObject<HTMLElement | null>,
  innerRef: RefObject<HTMLElement | null>,
  max: number,
  min: number,
  deps: [unknown, ...unknown[]]
) {
  useIsoLayoutEffect(() => {
    const slot = slotRef.current
    const inner = innerRef.current
    if (!slot || !inner) return

    const fit = () => {
      const { width: maxW, height: maxH } = getSlotContentBox(slot)
      if (maxW <= 0 || maxH <= 0) return

      inner.style.maxWidth = `${maxW}px`
      inner.style.maxHeight = `${maxH}px`

      let size = max
      const step = inner.tagName === "H3" ? 1 : 0.5
      inner.style.fontSize = `${size}px`

      while (size > min && (inner.scrollHeight > maxH || inner.scrollWidth > maxW)) {
        size -= step
        inner.style.fontSize = `${size}px`
      }
    }

    const scheduleFit = () => requestAnimationFrame(fit)

    scheduleFit()
    document.fonts?.ready.then(scheduleFit).catch(() => {})

    const ro = new ResizeObserver(scheduleFit)
    ro.observe(slot)
    return () => ro.disconnect()
  }, deps)
}

function WorkAccentSurface({
  backgroundColor,
  boxShadow,
}: {
  backgroundColor: string
  boxShadow?: string
}) {
  return (
    <div
      className="work-accent-card__surface"
      style={{
        backgroundColor,
        boxShadow,
      }}
    />
  )
}

function WorkAccentCard({ accent }: { accent: WorkAccent }) {
  return (
    <div
      data-card-accent={accent.key}
      aria-hidden
      className="work-grid-slot work-accent-card work-accent-plaque pointer-events-none relative z-10"
      style={accent.grid}
    >
      <WorkAccentSurface backgroundColor={accent.backgroundColor} boxShadow={accent.boxShadow} />
    </div>
  )
}

function WorkHeroPlaquePanel({ plaque }: { plaque: WorkHeroPlaque }) {
  const [active, setActive] = useState(0)
  const theme = plaque.themes[active]

  return (
    <div
      data-card-hero-plaque
      className="work-grid-slot work-hero-plaque work-accent-plaque relative z-10 overflow-hidden rounded-3xl"
      style={workGridStyle(plaque.grid)}
    >
      <div className="work-hero-plaque__bg pointer-events-none absolute inset-0 z-0" aria-hidden>
        {plaque.themes.map((t, i) => (
          <div
            key={t.key}
            className="absolute inset-0 transition-opacity duration-700 ease-in-out"
            style={{ opacity: i === active ? 1 : 0 }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={t.image}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              draggable={false}
            />
          </div>
        ))}
        <div className="absolute inset-0 bg-black/30" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/50" />
      </div>

      <div className="work-hero-plaque__content absolute inset-0 z-10 flex flex-col justify-between p-5 text-white sm:p-6">
        <div className="min-w-0">
          <h2 className="font-display text-3xl font-bold drop-shadow-2xl sm:text-4xl lg:text-5xl">
            {theme.label}
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-white/95 drop-shadow-lg sm:text-base">
            {plaque.description}
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
          {plaque.themes.map((t, i) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setActive(i)}
              className={`rounded-full px-5 py-2.5 text-sm font-medium backdrop-blur-xl transition-colors duration-300 sm:px-6 sm:py-3 ${
                i === active
                  ? "bg-white text-neutral-900 shadow-2xl"
                  : "bg-white/20 text-white hover:bg-white/30"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function WorkAccentCatalogTile({ tile }: { tile: WorkAccentTile }) {
  return (
    <article data-card-accent={tile.key} className="work-accent-tile group shrink-0 cursor-pointer">
      <div className="work-accent-catalog-card relative w-full overflow-hidden rounded-3xl shadow-2xl">
        <div className="work-accent-catalog-card__media relative aspect-4/5 w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={tile.image}
            alt={tile.title}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-60"
            aria-hidden
          />
        </div>
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="translate-y-2.5 px-4 text-center text-white opacity-90">
            <h3 className="work-accent-catalog-card__title mb-1 font-display text-base font-bold tracking-wider drop-shadow-2xl sm:text-lg">
              {tile.title}
            </h3>
            <p className="work-accent-catalog-card__pieces text-xs opacity-95 drop-shadow-lg sm:text-sm">
              {tile.pieces}
            </p>
          </div>
        </div>
      </div>
    </article>
  )
}

function WorkAccentRowBand({ row }: { row: WorkAccentRow }) {
  return (
    <div
      data-card-accent-row
      className={`work-accent-row relative z-0${row.bleed ? " work-accent-row--bleed" : ""}`}
      style={workGridStyle(row.grid)}
    >
      <div className="work-accent-row__track gap-3">
        {row.tiles.map((tile) => (
          <WorkAccentCatalogTile key={tile.key} tile={tile} />
        ))}
      </div>
    </div>
  )
}

function WorkCardHeader({
  index,
  status,
  meta,
  year,
}: {
  index: number
  status: Project["status"]
  meta: string
  year: string
}) {
  return (
    <div className="relative z-10 flex items-baseline justify-between" style={WORK_HEADER_GRID}>
      <div className="mono-label tabular">
        <span style={{ color: "var(--muted)" }}>/</span>
        {String(index + 1).padStart(2, "0")}
        <span style={{ color: "var(--muted)" }}>{" / 04 · "}</span>
        <span style={{ color: status === "SHIPPED" ? "var(--accent)" : "var(--muted)" }}>
          {status}
        </span>
      </div>
      <div className="mono-label tabular text-right" style={{ color: "var(--muted)" }}>
        {meta}
        <br />
        {year}
      </div>
    </div>
  )
}

function WorkProjectTitle({ name, grid }: { name: string; grid: WorkGridSpan }) {
  const slotRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)

  useFitFontSize(slotRef, titleRef, WORK_TITLE_FONT_MAX, WORK_TITLE_FONT_MIN, [name] as [string])

  return (
    <div ref={slotRef} className="work-grid-slot work-title-slot relative z-10" style={grid}>
      <h3
        ref={titleRef}
        data-card-title
        className="font-display will-change-transform"
        {...{ [MEASURE_ATTR]: name.toUpperCase() }}
      >
        {name}
      </h3>
    </div>
  )
}

function useAddArtTitleFrameSize(frameRef: RefObject<HTMLDivElement | null>) {
  useIsoLayoutEffect(() => {
    const frame = frameRef.current
    if (!frame) return

    const sync = () => {
      const w = frame.clientWidth
      const h = frame.clientHeight
      if (w <= 0 || h <= 0) return
      frame.style.setProperty("--addart-slot-w", `${w}px`)
      frame.style.setProperty("--addart-slot-h", `${h}px`)
    }

    sync()
    const ro = new ResizeObserver(sync)
    ro.observe(frame)
    return () => ro.disconnect()
  }, [])
}

function AddArtProjectTitle({ grid }: { grid: WorkGridSpan }) {
  const frameRef = useRef<HTMLDivElement>(null)
  useAddArtTitleFrameSize(frameRef)

  return (
    <div
      data-card-title
      className="work-grid-slot work-title-slot work-title-slot--addart relative z-10 will-change-transform"
      style={grid}
      {...{ [MEASURE_ATTR]: "ADDART" }}
    >
      <div ref={frameRef} className="work-title-slot--addart__frame" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={ADDART_TITLE_SRC} alt="AddArt" draggable={false} />
      </div>
    </div>
  )
}

function WorkProjectCopy({
  paras,
  grid,
  variant = "default",
}: {
  paras: [string, string]
  grid: WorkGridSpan
  variant?: "default" | "addart"
}) {
  const slotRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)

  useFitFontSize(slotRef, innerRef, WORK_COPY_FONT_MAX, WORK_COPY_FONT_MIN, [paras] as [
    [string, string],
  ])

  return (
    <div
      ref={slotRef}
      className={`work-grid-slot work-copy-slot relative z-10${variant === "addart" ? " work-copy-slot--addart" : ""}`}
      style={grid}
    >
      <div ref={innerRef} className="work-copy-slot__inner font-display">
        {paras.map((para, idx) => (
          <p key={idx}>{para}</p>
        ))}
        <a
          href="#"
          data-cursor="hover"
          className="mono-label tabular inline-flex w-fit max-w-full items-center gap-2"
        >
          <span
            className="pb-1"
            style={{
              backgroundImage: "linear-gradient(currentColor, currentColor)",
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
  )
}

export function SelectedWorkSection() {
  const rootRef = useRef<HTMLElement>(null)
  const pinRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  useChapterChroma(rootRef, CHROMA_WORK, THEME_WORK)

  useIsoLayoutEffect(() => {
    if (typeof window === "undefined") return
    if (reducedMotion()) return
    const pin = pinRef.current
    const track = trackRef.current
    if (!pin || !track) return

    const mm = gsap.matchMedia()

    // Desktop / tablet: pinned stacked mask reveals.
    mm.add("(min-width: 768px)", () => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-card]", track)

      // Stack cards in place; the markup stays a vertical list by default so
      // reduced-motion and no-JS users get a readable stack.
      gsap.set(pin, { height: "100vh", overflowX: "visible", overflowY: "hidden" })
      gsap.set(track, { position: "relative", width: "100%", height: "100vh" })
      cards.forEach((card, i) => {
        const hasCatalogRow = Boolean(card.querySelector("[data-card-accent-row]"))
        gsap.set(card, {
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100vh",
          overflowX: hasCatalogRow ? "visible" : "hidden",
          overflowY: "hidden",
          willChange: "transform",
          zIndex: i + 1,
          xPercent: i === 0 ? 0 : 100,
        })
      })

      const holdStep = () => window.innerHeight * HOLD_PER_CARD
      const transitionStep = () => window.innerHeight * TRANSITION_PER_WIPE
      const totalScroll = () => holdStep() * cards.length + transitionStep() * (cards.length - 1)

      let activePalette = -1
      const setActivePalette = (i: number) => {
        if (i === activePalette) return
        activePalette = i
        applyPalette(PROJECTS[i].theme)
      }

      const activeCardAtTime = (t: number) => {
        let cursor = holdStep()
        if (t < cursor) return 0
        for (let i = 0; i < cards.length - 1; i++) {
          const transEnd = cursor + transitionStep()
          if (t < transEnd) return t < cursor + transitionStep() * 0.5 ? i : i + 1
          cursor = transEnd + holdStep()
          if (t < cursor) return i + 1
        }
        return cards.length - 1
      }

      const scrollTween = gsap.timeline({
        scrollTrigger: {
          trigger: pin,
          pin: pin,
          start: "top top",
          end: () => "+=" + totalScroll(),
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          refreshPriority: 1,
          onUpdate: () => setActivePalette(activeCardAtTime(scrollTween.time())),
        },
      })

      // Card 0 — title rises as the gallery scrolls into view, before the pin
      // locks. Later projects ride in on their sliding panel instead.
      const title0 = cards[0].querySelector<HTMLElement>("[data-card-title]")
      if (title0) {
        gsap.set(title0, { y: CARD0_TITLE_OFFSET })
        gsap.fromTo(
          title0,
          { y: CARD0_TITLE_OFFSET },
          {
            y: 0,
            ease: "none",
            immediateRender: false,
            scrollTrigger: {
              trigger: pin,
              start: CARD0_TITLE_START,
              end: CARD0_TITLE_END,
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
          }
        )
      }

      scrollTween.to({}, { duration: holdStep(), ease: "none" })

      for (let i = 0; i < cards.length - 1; i++) {
        const current = cards[i]
        const next = cards[i + 1]
        const titleCur = current.querySelector<HTMLElement>("[data-card-title]")
        const titleNext = next.querySelector<HTMLElement>("[data-card-title]")
        const mediaNext = next.querySelector<HTMLElement>("[data-card-media]")
        const exitStep = transitionStep()
        const exitLabel = `exit-${i}`

        scrollTween.addLabel(exitLabel)

        // The next PANEL slides in from the right (xPercent 100 -> 0) over the
        // exitStep window. The panel IS the mask: its left edge carries the
        // title on the project's own background, so the project arrives as one
        // moving object. It's stacked above the current card, so as it slides it
        // progressively covers the outgoing one — the moving edge is the wipe.
        scrollTween.to(next, { xPercent: 0, duration: exitStep, ease: "none" }, exitLabel)

        // Optional outgoing drift: nudge the current panel slightly left as it's
        // covered, for a touch of parallax between the two layers.
        scrollTween.to(current, { xPercent: -8, duration: exitStep, ease: "none" }, exitLabel)

        if (mediaNext) {
          scrollTween.fromTo(
            mediaNext,
            { xPercent: 6 },
            { xPercent: 0, duration: exitStep, ease: "none" },
            exitLabel
          )
        }

        // The incoming title rises from the bottom AS the panel slides in, and
        // settles by the time the panel covers ~TITLE_LANDS_AT of the viewport.
        // It lives on the panel's leading (left) edge, so it reads as part of the
        // arriving project rather than a separate label.
        if (titleNext) {
          gsap.set(titleNext, { y: "60vh" })
          scrollTween.to(
            titleNext,
            { y: 0, duration: exitStep * TITLE_LANDS_AT, ease: "none" },
            exitLabel
          )
        }

        // Rest on the arrived project for 60vh before the next wipe.
        scrollTween.to({}, { duration: holdStep(), ease: "none" })
      }

      setActivePalette(0)

      return () => {
        // matchMedia revert handles ScrollTrigger + tween cleanup.
      }
    })

    // Mobile: no pin/scrub. Cards stack vertically; fade each in as it enters.
    mm.add("(max-width: 767px)", () => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-card]", track)
      cards.forEach((card, i) => {
        const title = card.querySelector<HTMLElement>("[data-card-title]")

        gsap.from(card, {
          autoAlpha: 0,
          y: 40,
          duration: 0.8,
          ease: EASE.outQuart,
          scrollTrigger: { trigger: card, start: "top 85%" },
        })

        if (title) {
          gsap.set(title, { y: "40vh" })

          gsap.fromTo(
            title,
            { y: "60vh" },
            {
              y: 0,
              ease: "none",
              immediateRender: false,
              scrollTrigger: {
                trigger: card,
                start: "top bottom",
                end: "top 70%",
                scrub: 0.6,
              },
            }
          )

          gsap.fromTo(
            title,
            { y: 0 },
            {
              y: "-40vh",
              ease: "none",
              immediateRender: false,
              scrollTrigger: {
                trigger: card,
                start: "top top",
                end: "bottom top",
                scrub: 0.6,
              },
            }
          )
        }

        ScrollTrigger.create({
          trigger: card,
          start: "top 60%",
          end: "bottom 40%",
          onEnter: () => applyPalette(PROJECTS[i].theme),
          onEnterBack: () => applyPalette(PROJECTS[i].theme),
        })
      })
    })

    return () => mm.revert()
  }, [])

  return (
    <section
      id="work"
      ref={rootRef}
      data-chapter
      data-section-id="work"
      data-grid-tier="bleed"
      className="relative w-full"
    >
      {/* Chapter header — normal flow, scrolls away before the gallery pins. */}
      <div
        className="section-bleed-pad"
        style={{ paddingTop: SECTION_RHYTHM.tight, paddingBottom: 64 }}
      >
        <div className="mb-24 flex items-baseline justify-between">
          <div className="mono-label">
            [/// 03 · WORK · 2026 · ]<span style={{ color: "var(--accent)" }}>04 ENTRIES</span>
          </div>
          <div className="mono-label tabular" style={{ color: "var(--muted)" }}>
            GALLERY VIEW
          </div>
        </div>

        <h2
          className="chapter-title font-display"
          style={{
            fontSize: "clamp(40px, 6vw, 96px)",
            fontWeight: 500,
            letterSpacing: "-0.025em",
            lineHeight: 0.95,
            color: "var(--fg)",
          }}
          {...{ [MEASURE_ATTR]: "TYPE / 96PX" }}
        >
          Selected work, signed and indexed.
        </h2>
      </div>

      {/* Gallery stage. Vertical stack by default; upgrades to a pinned
          stacked mask gallery on desktop when motion is allowed. */}
      <div ref={pinRef} className="relative">
        <div ref={trackRef} className="flex flex-col">
          {PROJECTS.map((p, i) => (
            <article
              key={p.slug}
              data-card
              className={`relative w-full shrink-0 ${p.accentRow ? "overflow-x-visible overflow-y-hidden" : "overflow-hidden"}`}
              style={{
                minHeight: "78vh",
                borderBottom: "1px solid var(--hairline)",
                display: "grid",
                gridTemplateColumns: "repeat(12, 1fr)",
                gridTemplateRows: "repeat(8, 1fr)",
                padding: "var(--page-pad-x)",
              }}
            >
              {/* Parallaxed media background — flat base, optional cover image. */}
              <div
                data-card-media
                aria-hidden
                className="absolute top-0 h-full"
                style={{
                  left: "-14%",
                  width: "128%",
                  backgroundColor: p.cardBg ?? PROJECT_BG,
                  ...(p.media
                    ? {
                        backgroundImage: `url(${p.media})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                      }
                    : {}),
                  willChange: "transform",
                }}
              >
                {p.slug === "noon" && (
                  <ModularGridOverlay lineColor={`rgba(${p.theme.fg.join(", ")}, 0.08)`} />
                )}
              </div>

              {p.accentRow && <WorkAccentRowBand row={p.accentRow} />}

              {p.heroPlaque && <WorkHeroPlaquePanel plaque={p.heroPlaque} />}

              {p.accents?.map((accent) => (
                <WorkAccentCard key={accent.key} accent={accent} />
              ))}

              {p.slug === "addart" ? (
                <AddArtProjectTitle grid={p.grid.title} />
              ) : (
                <WorkProjectTitle name={p.name} grid={p.grid.title} />
              )}

              <WorkCardHeader index={i} status={p.status} meta={p.meta} year={p.year} />

              <WorkProjectCopy
                paras={p.paras}
                grid={p.grid.copy}
                variant={p.slug === "addart" ? "addart" : "default"}
              />
            </article>
          ))}
        </div>
      </div>

      {/* Signed footer for the chapter. */}
      <div
        className="section-bleed-pad mt-24 flex items-baseline justify-between"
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
