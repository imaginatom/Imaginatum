# Audit — what v0 actually shipped

> Verified by reading every file. Not assumed.
>
> **Heads-up (2026-04-26 pivot):** the per-section *"what's wrong / target moves"* commentary in this file was written under the old *Field & Figure / haunted condensation* concept. That concept was rejected; the build now follows the **Specimen** concept (`vision.md`, ADR-014). The **bug findings, file paths, line counts, and "what's there" descriptions in this audit are still accurate** — those parts continue to drive the slice work. The *"what should it become"* descriptions need to be re-read against `vision.md` rather than taken at face value, and the contents of slices 0/2/3/4/6 in `plan.md` already reflect the Specimen targets. Don't re-quote concept-laden sentences from this file in design conversations; quote `vision.md` instead.

The original brief assumed v0 produced stubs. **It did not.** The foundation is more competent than expected — Lenis–GSAP sync is wired correctly, the WebGL canvas is real with a real fragment shader, the hero scatter is genuinely scroll-scrubbed. A gap analysis written from the brief's assumptions would mis-spend effort re-doing wired plumbing.

The real gap is at the level of **concept, originality, editorial discipline, and a few quiet bugs**.

Severity legend:

- **CRIT** — blocks shipping or violates the design contract.
- **HIGH** — concept-aligned redo (plumbing may be fine, but the *idea* is wrong).
- **MED** — refinement; existing motion is acceptable but not memorable.
- **COSMETIC** — pixel-level polish.
- **BUG** — works but contradicts the brief's own rules.

---

## A. Global concerns

### A.1 Persistent WebGL canvas — `components/global/field-canvas.tsx`

**What's there**

- 156 LOC. Real shader (`vert` + `frag`), real uniforms (`uTime`, `uScroll`, `uMouse`, `uVelocity`, `uIntensity`, `uResolution`).
- 4-octave fbm noise, radial mouse distortion, scroll-driven flow.
- Indigo (`#6366F1`) additive overlay clamped to alpha `0.15 + uIntensity * 0.20`.
- Smoothing on every uniform via exponential interpolation (correct).
- Fallback radial gradient div behind the `<Canvas>` so SSR + first paint isn't black.

**What's wrong**

- **The shader is wallpaper.** It is well-built but conceptually identical to every studio template's "indigo noise overlay" since 2023. It does no narrative work.
- **It is additive.** Every studio canvas adds glow on top. Subtractive is rarer and more distinctive.
- **The cursor *distorts* the field but does not *seed* it.** No trace, no memory, no flow.
- **No DPR cap or mid-tier degradation.** `dpr={[1, 2]}` will run at full retina on a 2017 MBA and tank FPS.

**Severity: HIGH** (concept redo; the plumbing — uniforms, smoothing, canvas mount — is reusable verbatim).

**Files to touch**: `components/global/field-canvas.tsx`, new `components/global/field-shader.glsl.ts` (extracted), new `lib/perf-degrade.ts`.

**Estimated LOC delta**: +200 / −80 (net +120).

---

### A.2 Lenis–GSAP sync — `components/providers/smooth-scroll.tsx`

**What's there** (92 LOC)

- `Lenis` initialized with sensible defaults (`duration: 1.15`, custom `easing`, `lerp: 0.1`).
- `gsap.ticker.add` drives `lenis.raf(time * 1000)` — the canonical pattern.
- `gsap.ticker.lagSmoothing(0)` — correct (we want consistent step over smoothed lag).
- `lenis.on('scroll', onScroll)` updates `scrollState` and calls `ScrollTrigger.update()`.
- `prefers-reduced-motion` short-circuits `smoothWheel`.
- Mouse + hover tracking installed here (correct location — global event source).
- Window-attached `__lenis` so the `Nav` can call `lenis.scrollTo()`.

**What's wrong**

- `prefers-reduced-motion` only disables `smoothWheel` — Lenis still mounts and still drives the GSAP ticker. The reduce-motion path should fully short-circuit and use native scroll. (See A.4 below — there is no *designed* reduced-motion path anywhere.)
- `interactiveSelector = "a, button, [data-cursor='hover'], [role='button']"` is fine for hover. Missing `input, textarea, select, summary` for keyboard parity.
- `__lenis` typed via `unknown as`. Acceptable but should live in a typed module declaration.

**Severity: MED** (works; refinements only).

**Files to touch**: `components/providers/smooth-scroll.tsx`, new `lib/reduced-motion.ts`, new `types/window.d.ts`.

**Estimated LOC delta**: +60 / −10.

---

### A.3 Custom cursor — `components/global/cursor.tsx`

**What's there** (88 LOC)

- Two `div`s: a `12px` ring (lightly smoothed, lerp 0.22) and a `2px` dot (raw position).
- Both use `mix-blend-difference`.
- Hover detection via `scrollState.hovering` flips the ring to `48px`.
- `pointer: coarse` early-returns.

**What's wrong**

- **The cursor is generic.** `mix-blend-difference` ring + dot is a 2021 signature.
- **It does not interact with the field.** It sets `uMouse` (good), but it leaves no trace and does not seed flow.
- **The `mix-blend-difference` mode is a liability** — it produces unpredictable contrast over the eventual project images / video and over the indigo accent. Any `data-cursor="hover"` text becomes hard to read for an instant.
- **No keyboard focus path.** With `cursor: none` on body, keyboard users have nothing showing focus on links unless we add a separate focus-visible style.

**Severity: HIGH** (concept redo; `cursor: none` rule is fine to keep).

**Files to touch**: replace `components/global/cursor.tsx` with a WebGL-participant implementation; update `app/globals.css` for `:focus-visible` rings; touch `components/providers/smooth-scroll.tsx` to widen `interactiveSelector`.

**Estimated LOC delta**: +180 / −88.

---

### A.4 Reduced-motion path — *missing*

**What's there**

- Each section's `useIsoLayoutEffect` early-returns on `prefers-reduced-motion: reduce`.
- `app/globals.css` has a `.reduced-motion-static` utility but it is unused.

**What's wrong**

- The reduced-motion path is bail-out, not designed. Every section just *fails to animate* — there is no static composition that's been art-directed. The page in reduce-motion mode is stylistically incomplete (e.g. hero paragraph stays at `opacity: 0` because the inline style is the bail-out source of truth, not a designed end-state).

**Severity: CRIT** (blocks shipping under WCAG 2.1 SC 2.3.3 expectations and contradicts the brief's "short-circuits cleanly" item).

**Files to touch**: `lib/reduced-motion.ts` (new singleton + observer), every `sections/*.tsx` (one-line guard at top), `app/globals.css` (designed static fallbacks).

**Estimated LOC delta**: +120 / −0.

---

### A.5 Two competing `globals.css` files

**What's there**

- `app/globals.css` (121 LOC) — the real one, imported by `app/layout.tsx`. Tailwind v4 `@theme`, project tokens, the `mono-label` utility, font feature settings. Correct.
- `styles/globals.css` (126 LOC) — **NOT imported anywhere**. Pure shadcn/v0 default tokens (oklch greys, dark variant, sidebar tokens, chart-N tokens). Dead code.

**Severity: CRIT** — bug magnet. Anyone landing on this repo will read `styles/globals.css` first because it's bigger and at the more conventional path, and rewrite the wrong file.

**Files to touch**: delete `styles/globals.css`.

**Estimated LOC delta**: −126.

---

### A.6 `next.config.mjs`

```mjs
typescript: { ignoreBuildErrors: true },
images: { unoptimized: true },
```

**What's wrong**

- `ignoreBuildErrors: true` — any TypeScript error ships to production. v0 default. Must be flipped.
- `images: { unoptimized: true }` — defensible while there's no real imagery; remove the moment the first project still lands.

**Severity: CRIT** (TS errors silently shipping is the single most common cause of regressions in this kind of build).

**Files to touch**: `next.config.mjs`.

**Estimated LOC delta**: −2.

---

### A.7 Dead and duplicated code

**Duplicates**

- `components/ui/use-mobile.tsx` ≡ `hooks/use-mobile.ts` (566 bytes both).
- `components/ui/use-toast.ts` ≡ `hooks/use-toast.ts` (3945 bytes both).

**Unused shadcn UI library**

- 50+ components in `components/ui/` (`accordion`, `calendar`, `chart`, `command`, `context-menu`, `dialog`, `drawer`, `dropdown-menu`, `menubar`, `pagination`, `resizable`, `sheet`, `sidebar` (21KB!), `tabs`, `toast`, etc.).
- **None** are imported by any `sections/*.tsx`. None will be needed for the spine in `vision.md`.

**Unused dependencies in `package.json`**

- `framer-motion` — not imported anywhere. Brief allows it for "cursor and micro-interactions ONLY"; if no slice provably needs it, remove.
- `embla-carousel-react`, `react-day-picker`, `react-hook-form`, `react-resizable-panels`, `recharts`, `vaul`, `cmdk`, `input-otp`, `sonner`, `date-fns`, `react-day-picker`, `next-themes`, `@hookform/resolvers`, `zod`, `tw-animate-css` and most `@radix-ui/*` — all unused.

**Severity: HIGH** (bundle weight + cognitive load + signal loss to anyone reading the repo).

**Files to touch**: delete `components/ui/*` (all unused), `hooks/use-mobile.ts`, `hooks/use-toast.ts`; trim `package.json`; delete `components.json`.

**Estimated LOC delta**: −12,000 net (mostly from `components/ui/sidebar.tsx` and friends).

---

### A.8 No `design-system/` folder

**What's there**

- Tokens scattered: CSS variables in `app/globals.css`, easings inline in component styles, breakpoints implicit in Tailwind defaults.
- No `easings.ts`, no `tokens.ts`, no `motion.ts`, no `typography.ts`, no `grid.ts`.

**Severity: HIGH** (drives consistency across 7 slices; without it, each slice will reinvent its own easing curve).

**Files to touch**: new folder `design-system/` with five files (see `setup` section in `plan.md`).

**Estimated LOC delta**: +250.

---

### A.9 No animation primitives library

**What's there** — every section reimplements `gsap.context` + `SplitType` + `ScrollTrigger.create` from scratch.

**What's wrong** — `hero.tsx` and `manifesto.tsx` both build line-mask reveals. `services.tsx`, `index-projects.tsx`, and (proposed) `how-i-work` all build sticky-stack crossfades. Repetition guarantees drift between sections.

**Severity: HIGH** (refactor enabler).

**Primitives needed (justified by section needs):**

- `splitReveal` — line-mask reveal with `SplitType` lines + inner `yPercent` translate. Used by Manifesto, FAQ, project paragraphs.
- `charCondense` — seeded-random scatter ↔ resolved position, scrubbable in either direction. Used by Hero (in) and Contact (out).
- `stickyStackReveal` — opacity + y-translate stacked panels driven by outer scroll. Used by Selected Work, How I Work / Services-mode, How I Work / Stack-mode (vertical).
- `shaderPlaneCrossfade` — R3F plane sampling textures with `uMix` + displacement spike. Used by Selected Work.
- `scrollPalette` — OKLCH page-level color drift across project boundaries. Used by Selected Work; Contact for end-of-page warmth shift.
- `magneticHover` — hover ring that pulls toward target center via spring. Used by Stack pillars, Contact links. (Framer Motion if we keep it; otherwise GSAP.)
- `marqueeRow` — asymmetric scroll-velocity-tied marquee. Used by Field Notes (one row, three entries) and possibly Footer wordmark.

**Files to touch**: new `design-system/primitives/*.ts` (seven files).

**Estimated LOC delta**: +600.

---

## B. Section-by-section

### B.1 Preloader — `components/global/preloader.tsx`

**What's there** — 90 LOC. Mask-wipe of "IMAGINATUM" via `yPercent` `expo.out`, counter `00 → 100` via `power2.inOut`, exit `yPercent: -100` via `power4.inOut`. `sessionStorage` skip on revisit. Correct.

**Gap** — minor. Final exit easing makes the preloader feel like a slide; for the field-and-figure concept, the preloader should *dissolve* into the field, not slide up. Replace exit with `opacity` + uniform `uHeroProgress` ramp.

**Severity: COSMETIC.** Touch in slice 7 polish.

**Files**: `components/global/preloader.tsx`. **LOC delta**: ~+15 / −10.

---

### B.2 Nav — `components/global/nav.tsx` 🐛

**What's there** — 103 LOC. Fixed top, mono links, `00 / 100` counter tied to `scrollState.progress`. `lenis.scrollTo()` integration. Hairline at bottom.

**🐛 Bug** — lines 51–53:
```ts
backgroundColor: scrolled ? "color-mix(in oklab, var(--bg) 70%, transparent)" : "transparent",
backdropFilter: scrolled ? "blur(10px)" : "none",
```

The brief explicitly bans `backdrop-filter`. Replace with a solid `var(--bg)` cross-fade or with no background change at all.

**Other gaps**

- Nav links still reference six legacy section IDs; spine in `vision.md` reduces to four (`#index`, `#how`, `#tarifs`, `#contact`).
- `scrolled` boolean from `setState` is wasteful — use a `requestAnimationFrame` read from `scrollState.progress > threshold` directly.
- The `00 / 100` counter is read every RAF; the `useEffect` already does this. Acceptable.

**Severity: BUG + MED.**

**Files**: `components/global/nav.tsx`. **LOC delta**: +20 / −15.

---

### B.3 Hero — `components/sections/hero.tsx`

**What's there** — 189 LOC. SplitType per char, initial fade-in stagger, scroll-scrubbed scatter to seeded-random offsets, scrubbed paragraph reveal, scrubbed "↓ Continuer" reveal. Mono labels TL/TR/BL/BR. **The motion is the right kind (scrubbed) and the seeding is deterministic.**

**Gap** — the *direction* is wrong for the concept.

Currently: characters start in place, scatter outward as the visitor scrolls.
Target: characters start scattered (seeded-random in field area), condense to position over scroll, *then* on continued scroll, disperse back into the field as the visitor enters the manifesto.

The infrastructure is the same; the timeline is reversed and extended.

Additional gap — the field's `uIntensity` should inversely track hero character resolution. Currently they are decoupled; only the contact section pumps `uIntensity`.

**Severity: HIGH** (concept redo on top of correct plumbing).

**Files**: `components/sections/hero.tsx`, plus a new `useHeroProgress` hook that publishes `0..1` into `scrollState` for the canvas. **LOC delta**: +90 / −40.

---

### B.4 Manifesto — `components/sections/manifesto.tsx`

**What's there** — 120 LOC. SplitType `lines` per paragraph, each line wrapped in an inner span, inner span scrubbed `yPercent: 100 → 0`. Editorial body scale, `60ch` measure, italic emphasis. **This is the best section in v0.**

**Gap** — the manifesto can do more on a moderate budget:

- Body inherits color from `--fg` only. A subtle scrubbed *color* shift across the section (paragraph 1 = `--muted` desaturated, paragraph 5 = full `--fg`) would dramatize the resolution.
- The italic emphasis on paragraph 3 (`Une troisième voie`) should be a small choreographed moment — italic word *enters from above* with a softer easing while the line beneath it slides in.
- `200px` top/bottom padding is generous; lock to a scale token.

**Severity: MED** (refinement, not redo).

**Files**: `components/sections/manifesto.tsx`. **LOC delta**: +40 / −10.

---

### B.5 Services — `components/sections/services.tsx`

**What's there** — 179 LOC. Sticky `300vh` container, three absolute panels, scrubbed opacity + y crossfade between panels. Big numeric watermark per panel. Three-panel system works.

**Gap** — under the new spine, this section *no longer exists standalone*. It becomes mode 1 of "How I Work" (the rail). Three panels collapse from sticky-vertical-stack to horizontal-scrubbed-rail entries.

**Severity: HIGH** (architecture change). Restructure rather than rewrite — most of the panel JSX is reusable.

**Files**: deleted `components/sections/services.tsx`; new `components/sections/how-i-work.tsx`. **LOC delta**: +320 / −179 (net +141, but absorbs Processus and Stack too — see below).

---

### B.6 Index — `components/sections/index-projects.tsx`

**What's there** — 268 LOC. **This has the most ambitious motion in v0.**

- Right-column scrolling articles (one per project, each `min-h-screen`).
- Left-column sticky media swatch with `aspect-ratio: 4/5`, scroll-tied background-color crossfade between project swatches via `gsap.to`.
- Project label crossfade in the swatch (`labelNumRef`, `labelNameRef`).
- `data-cursor="hover"` on the project link.
- **An explicit `TODO` comment at lines 197–198** acknowledging the swatch should be a real R3F plane with a wave-displacement shader — v0 left a marker.

**Gap** — three jobs:

1. Replace the CSS swatch `<div>` with a real R3F plane that lives *inside* the persistent canvas (single canvas; the left column projects a billboard quad onto its viewport region). Sample project textures (still or webm). Crossfade via `uMix` and a displacement amplitude spike.
2. Wire page-level OKLCH color drift across the four projects (see primitive `scrollPalette`). The drift applies to `--surface` and to a wash uniform on the canvas.
3. Project metadata should *type itself in* in mono, character-by-character on a scrubbed timeline (scrubbable both ways, no time-based typewriter).

**Severity: HIGH** (the section is the reason to hire; plumbing is largely correct, only the swatch becomes the shader plane).

**Files**: `components/sections/index-projects.tsx` rename → `components/sections/selected-work.tsx`, plus `design-system/primitives/shader-plane-crossfade.ts`, plus `design-system/primitives/scroll-palette.ts`, plus `public/projects/{name}/cover.{webp,webm}` (operator supplies media; placeholders fine until then).

**LOC delta**: +260 / −120.

---

### B.7 Stack — `components/sections/stack.tsx`

**What's there** — 133 LOC. Seven full-height columns, vertically-rotated (`writing-mode: vertical-rl`, `transform: rotate(180deg)`) name. Hover triggers CSS background change + indigo radial-gradient div opacity transition. Scrubbed `yPercent` reveal of pillar names per column.

**Gap** — same architectural absorption as Services: this becomes mode 3 of "How I Work."

But also — **the indigo glow on hover is CSS-only**. The brief explicitly required "hover causing localized WebGL glow uniform spike." The plumbing for that does not exist (no `uHoverX`, `uHoverY`, `uHoverIntensity` uniforms in the shader, no per-pillar publish into `scrollState`).

**Severity: HIGH** (architectural absorption + missing the WebGL hook).

**Files**: absorbed into `components/sections/how-i-work.tsx`; new uniforms in `field-shader.glsl.ts`; `scrollState` extended with `hoverX, hoverY, hoverIntensity, hoverActive`.

---

### B.8 Processus — `components/sections/processus.tsx`

**What's there** — 173 LOC. Five-node timeline with scrubbed line draw, hover detail panels (per-node CSS transition).

**Gap** — same architectural absorption: mode 2 of "How I Work."

The line-draw + hover-detail mechanic is reusable. The horizontal `grid-cols-5` layout becomes a horizontal scroll-rail node sequence inside the consolidated section.

**Severity: HIGH** (architectural absorption).

**Files**: absorbed into `components/sections/how-i-work.tsx`.

---

### B.9 Tarifs — `components/sections/tarifs.tsx`

**What's there** — 89 LOC. Three-row price table with Edwardian leader dots (`".".repeat(120)`). Top + bottom hairlines. **Beautifully restrained.**

**Gap** — under the new spine, this gains the inline FAQ accordion (from B.10). Pricing rows themselves need only two refinements:

- Leader dots are a CSS affordance; they should be a `<span>` with `text-overflow: clip` and tabular-nums, currently they overflow on certain viewport widths because `whitespace-nowrap` is set without measuring the available width.
- Each row should reveal on scroll via the `splitReveal` primitive — currently rows pop in at full opacity.

**Severity: MED** (refinement) + **HIGH** (FAQ inlining).

**Files**: `components/sections/tarifs.tsx` rename → `components/sections/cost-and-cadence.tsx`. **LOC delta**: +180 / −20 (most of the gain is the absorbed FAQ).

---

### B.10 Questions — `components/sections/questions.tsx`

**What's there** — 95 LOC. Six Q/A pairs. Question in italic Cormorant, answer in Geist body. Hairline separators. Indexed `01 / 06`. **Static** — no motion.

**Gap** — under the new spine, `Questions` ceases to exist as a standalone section. The Q/A pairs inline into Cost & Cadence as a scrubbed accordion (height + line-mask reveal, no opacity fade-in).

**Severity: HIGH** (architecture change).

**Files**: deleted `components/sections/questions.tsx`; absorbed into `cost-and-cadence.tsx`.

---

### B.11 Notes — `components/sections/notes.tsx`

**What's there** — 92 LOC. Three-card grid, hairline borders, dates + previews + read-time. `data-cursor="hover"`. Static.

**Gap** — keep but compress. One row of three editorial blocks with a horizontal-scroll-velocity-tied subtle drift on the row container (`marqueeRow` primitive at low intensity). Each card should have a scrubbed reveal as it enters.

The header (`07 — NOTES` + `Trois textes.`) deserves less pomp — combine into a single mono-label-plus-title line.

**Severity: MED.**

**Files**: `components/sections/notes.tsx` rename → `components/sections/field-notes.tsx`. **LOC delta**: +80 / −30.

---

### B.12 Contact — `components/sections/contact.tsx`

**What's there** — 119 LOC. `Un projet ?` headline at `clamp(56px, 10vw, 96px)`. Two contact links (email + phone) on a `mailto:` / `tel:`. Indigo accent underline on hover. **Already pumps `scrollState.intensity` 0 → 1 → 0** — this is the only section that drives the canvas globally beyond the cursor. Good.

**Gap** — Moment 03 belongs here. The `Un projet ?` headline should **disperse** as the visitor scrolls into the section: characters split (SplitType chars) and translate to seeded-random positions in the field, mirroring the hero condensation in reverse. The intensity ramp is already wired.

The footer (B.13) fuses in.

**Severity: HIGH** (concept moment).

**Files**: `components/sections/contact.tsx` rename → `components/sections/contact-dispersal.tsx`; absorbed footer JSX. **LOC delta**: +200 / −80.

---

### B.13 Footer — `components/sections/footer.tsx`

**What's there** — 92 LOC. Three columns of mono colophon (Studio / Technique / Liens), big wordmark `clamp(72px, 14.5vw, 240px)`, indigo hairline at the bottom.

**Gap** — fuses into Contact / Dispersal as a colophon. The big wordmark moves *with* the dispersal — it's the figure that finally surrenders to the field. The "FRAMER MOTION" line in the technique colophon either becomes truth or comes off (currently `framer-motion` is in `package.json` but unused in code — see A.7).

**Severity: HIGH** (fusion).

**Files**: deleted `components/sections/footer.tsx`; absorbed into `contact-dispersal.tsx`.

---

## C. Summary table

| ID | Item | Severity | Net LOC |
|----|------|----------|---------|
| A.1 | WebGL canvas — concept redo | HIGH | +120 |
| A.2 | Lenis–GSAP — refinement | MED | +50 |
| A.3 | Cursor — concept redo | HIGH | +90 |
| A.4 | Reduced-motion designed path | CRIT | +120 |
| A.5 | Delete duplicate `styles/globals.css` | CRIT | −126 |
| A.6 | Fix `next.config.mjs` | CRIT | −2 |
| A.7 | Delete unused `components/ui/`, hooks, deps | HIGH | −12,000 |
| A.8 | New `design-system/` folder | HIGH | +250 |
| A.9 | Animation primitives library | HIGH | +600 |
| B.1 | Preloader — dissolve exit | COSMETIC | +5 |
| B.2 | Nav — kill backdrop-blur, retarget links | BUG+MED | +5 |
| B.3 | Hero — reverse direction (condense) | HIGH | +50 |
| B.4 | Manifesto — color drift + italic moment | MED | +30 |
| B.5–B.8 | Consolidate Services + Processus + Stack → How I Work | HIGH | +141 |
| B.6 | Selected Work — real R3F plane + palette + typed metadata | HIGH | +140 |
| B.9–B.10 | Tarifs + Questions → Cost & Cadence | HIGH | +160 |
| B.11 | Notes → Field Notes (compressed) | MED | +50 |
| B.12–B.13 | Contact + Footer → Contact / Dispersal (Moment 03) | HIGH | +120 |
| **Net** | | | **−10,297** (mostly from A.7 deletions) |

---

## D. What's *not* a gap

So I don't waste the operator's review time defending the obvious wins:

- Lenis–GSAP ticker integration is canonical.
- The Hero scatter is genuinely scrubbed.
- The Manifesto line-mask reveal is well-built.
- Tarifs typography is restrained and correct.
- The Questions section is well-set despite being static.
- The Preloader's session-storage skip is the right behavior.
- The Selected Work right-column / left-sticky layout is a strong skeleton.
- The font choices and the design tokens at the CSS level are correct.
- The mono `00 — STUDIO` / `01 — SERVICES` numbering is on-brand.

**Conclusion: v0 produced a credible foundation. The work is to push it from "competent" to "memorable," and the leverage points are the canvas concept, the hero direction, the cursor, and the section consolidation — not the plumbing.**
