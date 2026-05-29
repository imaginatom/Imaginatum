"use client"

// Nav — the document header.
//
// Specimen treats the nav as a metadata strip, not a chrome bar. No
// backdrop-filter, no opaque pill, no hover lozenges. Three columns:
//
//   left  — wordmark / file path                     IMAGINATUM / V.2026.01
//   centre— chapter table of contents (file paths)   /01 /02 /03 /04 /05 /06 /07
//   right — scroll progress readout                  37/100  ▓▓▓▓▓▓░░░░
//
// On scroll we don't fade in a translucent slab; we simply darken the
// strip's background to var(--bg) once the user has left the title page,
// and we draw a 1px accent line that grows with scroll progress so the
// nav itself becomes the document's progress bar.

import { useEffect, useRef, useState } from "react"
import { scrollState } from "@/lib/scroll-state"

type Link = { num: string; label: string; href: string }

const LINKS: Link[] = [
  { num: "01", label: "TITLE", href: "#title" },
  { num: "02", label: "STUDIO", href: "#studio" },
  { num: "03", label: "WORK", href: "#work" },
  { num: "04", label: "METHOD", href: "#method" },
  { num: "05", label: "COST", href: "#cost" },
  { num: "06", label: "NOTES", href: "#notes" },
  { num: "07", label: "SIGN", href: "#sign" },
]

export function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const counterRef = useRef<HTMLSpanElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let raf = 0
    const tick = () => {
      const y = window.scrollY
      setScrolled((prev) => {
        const next = y > 80
        return next === prev ? prev : next
      })
      const p = Math.min(100, Math.round(scrollState.progress * 100))
      if (counterRef.current) {
        counterRef.current.textContent = String(p).padStart(2, "0")
      }
      if (trackRef.current) {
        trackRef.current.style.transform = `scaleX(${scrollState.progress})`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const scrollTo = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    const el = document.querySelector(href) as HTMLElement | null
    const lenis = (
      window as unknown as {
        __lenis?: { scrollTo: (t: HTMLElement | number) => void }
      }
    ).__lenis
    if (el && lenis) lenis.scrollTo(el)
    else if (el) el.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <header
      className="fixed inset-x-0 top-0 flex h-12 items-center justify-between px-6 md:px-10"
      style={{
        zIndex: 60,
        color: "var(--fg)",
        backgroundColor: scrolled ? "var(--bg)" : "transparent",
        transition: "background-color 320ms var(--ease-out-quart)",
      }}
    >
      <a
        href="#top"
        onClick={scrollTo("#top")}
        data-cursor="hover"
        className="mono-label tabular flex items-center gap-2"
        style={{ color: "var(--fg)", fontWeight: 500 }}
      >
        <span>IMAGINATUM</span>
        <span style={{ color: "var(--muted)" }}>/</span>
        <span style={{ color: "var(--muted)" }}>V.2026.01</span>
      </a>

      <nav className="hidden md:block">
        <ul className="flex items-center gap-5">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                onClick={scrollTo(l.href)}
                data-cursor="hover"
                className="mono-label tabular"
                style={{ color: "var(--fg)" }}
              >
                <span style={{ color: "var(--muted)" }}>/</span>
                {l.num}
                <span style={{ margin: "0 4px", color: "var(--muted)" }}>·</span>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div
        className="mono-label tabular flex items-center gap-3"
        style={{ color: "var(--fg)" }}
      >
        <span ref={counterRef}>00</span>
        <span style={{ color: "var(--muted)" }}>/ 100</span>
      </div>

      {/* Bottom hairline — always visible at 1px, but a second indigo line
          tracks scroll progress (origin left, scaleX 0 → 1). */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px"
        style={{ background: "var(--hairline)" }}
      />
      <div
        aria-hidden
        ref={trackRef}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left"
        style={{ background: "var(--accent)", transform: "scaleX(0)" }}
      />
    </header>
  )
}
