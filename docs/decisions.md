# Decisions — running architecture decision log

> One ADR per call. One paragraph. The point is not to write a thesis; the point is that future-me, future-operator, or future-collaborator can read this in 5 minutes and know why every important call was made.

Each ADR follows: **what** we decided, **why** (one paragraph), **what we rejected**, **status** (`proposed | accepted | superseded`).

---

## ADR-001 — The site enacts the brand name *(superseded by ADR-014)*

**Status**: superseded by **ADR-014** on 2026-04-26 — the *Field & Figure / condensation & dispersal* concept was rejected by the operator: it reads as branding agency or fashion house, not as a craft web-development studio. Kept as historical record. Do not re-quote in design conversations.

~~**Decision**: the conceptual through-line is *Field & Figure / condensation & dispersal*. Every signature move is either form *resolving out of* the field or form *returning into* it.~~

~~**Why**: "Imaginatum" is Latin for *that which has been brought into image*. The brand name is the brief. Without a single concept, twenty-five scroll effects read as twenty-five disconnected tricks. With the concept, every effect becomes a beat in the same argument. The site **is** the brand argument.~~

~~**Rejected alternatives**:~~

- ~~*Pastiche of three references* (the original brief's framing) — competent clone territory; not memorable.~~
- ~~*Print-press metaphor* (plate / ink / press) — too literal, motion possibilities are limited.~~
- ~~*The atelier* (workshop with tools visible) — too literal, reads as gimmick on a solo dev portfolio.~~

---

## ADR-002 — Section count: 7, not 12

**Status**: proposed

**Decision**: cut the section list from 12 to 7. Mergers:

- `Services` + `Processus` + `Stack` → **04 How I Work** (one rail, three internal modes).
- `Questions` → inlined into **05 Cost & Cadence** as a scrubbed accordion.
- `Footer` → fused into **07 Contact / Dispersal** as a colophon.
- `Notes` kept but compressed to a one-row, three-block compact section.

**Why**: top studio sites cut. A solo Next.js dev's portfolio targeting design-led clients does not need the generic French-studio 12-section pedestal. Each section needs to *earn* its place by carrying a unique moment. The new spine still serves every brief item the operator needs to communicate; it just refuses to give each item a generic pedestal.

**Rejected alternatives**:

- *Keep 12, lock the original brief.* — would produce a competent template, not a memorable site.
- *Cut even further to 4–5.* — would lose Cost & Cadence transparency (a deliberate selling point) and Field Notes (the personality wedge for design-conscious clients).

---

## ADR-003 — Cursor is a precision instrument *(supersedes original)*

**Status**: accepted (revised 2026-04-26 under the Specimen concept)

**Decision**: the cursor is a 12-pixel mono crosshair. On hover of any interactive or measurable element it shows a small mono callout next to itself with the element's computed dimensions, padding, and any other relevant numeric facts (`186 × 48 · padding 16 · radius 0`). On `pointer: coarse` (touch devices) and on `prefers-reduced-motion: reduce`, the system cursor returns and the custom cursor is not mounted.

**Why**: the Specimen concept is built on visible measurement. A cursor that shows dimensions on hover is the single strongest small expression of that concept. Engineers respect it; designers notice it; it has not been done at this level of polish on a studio site. It is *information*, not *atmosphere*, which is the right register for the document layer (see ADR-014).

**Rejected alternatives**:

- *Cursor as WebGL field participant* (the original ADR-003) — abandoned with the Field & Figure concept. Atmospheric trail is wrong for a document-layer cursor.
- *`mix-blend-difference` two-div cursor (v0 default)* — generic, contrast unpredictable over project imagery.
- *No custom cursor, system cursor only.* — defensible but throws away one of the cleanest small signature elements available.

**Edge cases**:

- Inside Moment 02's project shader planes, the cursor hides (the shader's hover behavior takes over).
- Inside Moment 03's signature trace, the cursor hides for the ~3 seconds of the ribbon settle.

---

## ADR-004 — The persistent canvas hosts named scenes only — no atmospheric wallpaper *(supersedes original)*

**Status**: accepted (revised 2026-04-26 under the Specimen concept)

**Decision**: the persistent `<Canvas>` stays mounted in the root layout (one instance, never unmounts), but its default state is **inert** — a transparent buffer with no fragment cost. The canvas hosts a small registry of named shader scenes:

- `M01_TitlePoints` — point cloud sampled from the headline (Moment 01).
- `M02_ProjectPlane[…]` — per-project shader planes (Moment 02).
- `M03_SignatureRibbon` — TubeGeometry traced along the wordmark path (Moment 03).

A scene activates only while its scroll-progress range is hit, with a one-frame fade at boundaries. When no scene is active, the canvas is transparent and the document layer's CSS dot-grid is what the visitor sees. There is **no** persistent indigo noise overlay anywhere.

**Why**: the Specimen concept demands restraint as the default. An always-on noise overlay contradicts the 90/10 split — it would make the page feel atmospheric throughout when it should feel quiet throughout, with three named eruptions of capability. Hosting all scenes in one canvas keeps the architecture clean (one WebGL context, shared uniforms, easier perf budget) without paying the visual cost of always-on shader output.

**Rejected alternatives**:

- *Pure additive indigo noise wallpaper (current v0).* — generic and contradicts the Specimen concept.
- *Subtractive field wallpaper (the original ADR-004).* — abandoned with Field & Figure; same problem at lower opacity.
- *Per-section local `<Canvas>` instances.* — multiple WebGL contexts is more memory and breaks the cleaner registry pattern.

**Risk**: viewport-region clipping for Moment 02's project planes inside the shared canvas is non-trivial. If it costs more than 1 day of slice 4, fall back to a single dedicated `<Canvas frameloop="demand" />` in the Selected Work section, kept dormant until that section enters the viewport. Persistent canvas remains for M01 and M03.

---

## ADR-005 — No `backdrop-filter` anywhere

**Status**: accepted

**Decision**: zero `backdrop-filter` usage. The current `Nav` violation (`components/global/nav.tsx` lines 51–53) is a slice-1 fix.

**Why**: the original brief explicitly bans glassmorphism and `backdrop-blur`. The brief is right — `backdrop-filter` is a 2020-era studio crutch and is performance-expensive (forces compositor reflows on Chromium, broken on Firefox). The Nav fade-in on scroll uses solid `var(--bg)` cross-fade or no background change at all.

**Rejected alternatives**: none.

---

## ADR-006 — Framer Motion stays only if a slice provably needs it

**Status**: proposed (re-evaluated at end of slice 5)

**Decision**: `framer-motion` is currently in `package.json` but unused in source. Drop in slice 1. If slice 5's stack hover or any micro-interaction provably needs FM's spring/gesture API beyond what GSAP and CSS can give cleanly, restore it. Otherwise stay dropped.

**Why**: every dependency is a tax (bundle, mental model, maintenance). The brief carved out FM for "cursor and micro-interactions ONLY." The cursor is now WebGL (ADR-003). If micro-interactions are simple enough for CSS or GSAP `quickTo`, FM does not earn its 30 KB.

**Rejected alternatives**: keep FM "just in case" — accumulates unused dependencies that someone eventually finds and uses badly.

---

## ADR-007 — No View Transitions API for this build

**Status**: accepted

**Decision**: the View Transitions API is not used. This is a one-page site; there are no page transitions to animate.

**Why**: scope discipline. View Transitions are excellent for multi-page apps. Adding them here would be infrastructure for a need that does not exist.

**Rejected alternatives**: none material.

---

## ADR-008 — Vertical slices, not phase-by-phase

**Status**: proposed

**Decision**: ship in 7 + 1 vertical slices (Slice 0 prototype + Slices 1–7), each shippable, each gated on perf + a11y + acceptance criteria. Reject the original brief's "15–25 phases × max 3 files each" structure.

**Why**: 25 phases × 3 files = 75 commits. Review fatigue ensures the back half lands unread. Vertical slices give the operator a watchable progress bar and let each slice be killed/iterated independently. "Max 3 files per phase" is also an inversion of cause and effect — the right unit of work is *the moment a visitor experiences*, not the file. Slice 1 alone touches ~13 files and is correct to do so.

**Rejected alternatives**: phase-by-phase (original brief).

---

## ADR-009 — Reduced-motion is a designed path, not a bail-out

**Status**: proposed

**Decision**: every section has a designed static composition for `prefers-reduced-motion: reduce`. The reduced-motion path is treated as a *target deliverable*, not as "we just early-return from `useEffect`."

**Why**: the brief asks for "short-circuit cleanly." `Cleanly` means the page still looks intentional with motion off, not that motion fails-without-error. Currently the v0 hero leaves the paragraph at `opacity: 0` because that's the inline-style starting point and the reduced-motion path doesn't draw it back to `opacity: 1`. Shipping motion-on-only is a WCAG 2.3.3 problem and a brand problem.

**Rejected alternatives**: bail-out (current behavior).

---

## ADR-010 — Persistent canvas hosts ALL WebGL planes

**Status**: proposed (revisited if slice 4 hits cost)

**Decision**: there is exactly one `<Canvas>` mounted in `app/layout.tsx`. The Selected Work shader plane (slice 4) renders into the same canvas, viewport-clipped to the project column's screen region. No second canvas is mounted.

**Why**: multiple `<Canvas>` instances each get their own WebGL context, doubling memory and breaking shared uniforms. One persistent canvas is the brief's mandate and is also the cleaner architecture for the field-and-figure concept (planes belong to the field's world; they cannot be in a separate world).

**Rejected alternatives**: per-section local `<Canvas>` (more isolated but more expensive and conceptually wrong).

**Risk**: viewport-region clipping for the project plane is non-trivial. If it costs more than 1 day of slice 4, fall back to a *single* extra `<Canvas>` with `frameloop="demand"` for that section; revisit this ADR.

---

## ADR-011 — Tokens live in TS, mirrored from CSS

**Status**: proposed

**Decision**: all design tokens (colors, easings, type scale, grid, motion durations) live in `design-system/*.ts` files. CSS variables in `app/globals.css` mirror the TS values. Source of truth is TS; CSS is generated/synced.

**Why**: TS gives type-safety, autocomplete, and one place to refactor. CSS variables alone scatter the truth across the file and produce drift between a `var(--accent)` and an inline `#6366F1`. Mirroring keeps Tailwind's `@theme` pipeline working without losing TS benefits.

**Rejected alternatives**: CSS-only (current v0); generates drift over a 7-slice build.

---

## ADR-012 — Operator owns ALL copy

**Status**: accepted (operator's explicit constraint)

**Decision**: I do not write or edit any copy. Hero headlines, manifesto paragraphs, services descriptions, processus node titles, FAQ answers, notes previews, contact CTA — operator's domain. If a section's typography requires a shorter headline, I flag it in the slice's note; I do not rewrite.

**Why**: operator's voice. My voice would dilute it.

**Exception**: section *labels* (`01 — SERVICES`, `02 — INDEX`) and ARIA strings may be adjusted as part of the architectural reshape (e.g. the new spine numbers from `01` to `07`).

---

## ADR-013 — `next.config.mjs` `ignoreBuildErrors` flipped

**Status**: proposed (slice 1)

**Decision**: `typescript.ignoreBuildErrors: false` in `next.config.mjs`. Keep `images.unoptimized: true` until the first real project still lands, at which point flip it.

**Why**: shipping TS errors silently is the single most common cause of regressions in motion-heavy builds. The v0 default is wrong for this project.

**Rejected alternatives**: leave as is.

---

## ADR-014 — Concept is *Specimen* — discipline plus earned spectacle

**Status**: accepted (2026-04-26, supersedes ADR-001)

**Decision**: the conceptual through-line is **Specimen** — the site is a typographic / technical specimen sheet. 90% of the page is calm gridded signed dated documentation; 10% is three named WebGL moments (Title, Selected Work, Signature) that prove visual capability. The contrast itself is the brand argument: *I know when to be quiet. I can also deliver. I can tell the difference.*

**Why**: the operator sells two things at once — discipline (predictable timelines, fixed quotes, type-safe code) and spectacle (custom WebGL, scroll choreography). A pure-spectacle site abandons discipline and reads as branding agency. A pure-document site abandons spectacle and reads as a writer's blog. Specimen holds both at once. It also matches the operator's actual practice (one craftsperson, ships measured, with the work visible) and the references the operator quotes (Klim Type Foundry, Stripe Press, Rauno Freiberg) better than the original Field & Figure concept did. See `vision.md` for the full argument.

**Rejected alternatives**:

- *Field & Figure / haunted condensation* (original ADR-001) — branding-agency register; rejected by operator.
- *Pure document* (Klim pastiche) — abandons spectacle; doesn't sell visual capability.
- *Pastiche of three references* (original brief framing) — competent clone territory, not memorable.
- *Atelier / workshop with tools visible* — too literal; reads as gimmick.

---

## ADR-015 — Document substrate is CSS dot-grid, not WebGL

**Status**: accepted (2026-04-26)

**Decision**: the engineering-paper / dot-grid background of the document layer (the 90% of the page) is implemented in pure CSS — a `radial-gradient` or `background-image` lattice on the body, with indigo dots at ~6% alpha on a ~24px lattice. It is not animated. It is not WebGL.

**Why**: the substrate must be cheap (zero WebGL fragment cost when no Moment is active), accessible (works at any DPR, prints correctly, is in the document flow), and *true* (real components actually align to it). CSS gives all three at no cost. WebGL gives none of them well. This decision pairs with ADR-004 (canvas inert by default) — together they keep the page essentially static between the three Moments.

**Rejected alternatives**:

- *Quiet WebGL wallpaper* (the original ADR-004 even at low opacity) — contradicts Specimen restraint.
- *SVG dot-grid* — equivalent but heavier in DOM than a single body background-image.
- *No substrate at all* — flat black is too featureless for a document concept; the grid does work.

---

## ADR-016 — Three named Moments are the entire spectacle budget

**Status**: accepted (2026-04-26)

**Decision**: the build's WebGL/shader spectacle is exactly three named moments: M01 Title (compose / perform / resolve), M02 Selected Work (per-project shader planes), M03 Signature (wordmark traces, ribbon settles). Any other place where a visitor would notice "look, an effect" is cut. New shader ideas during the build go into a backlog, not into the page.

**Why**: principle 5 from `vision.md` — *spectacle is rare and named*. A site that's spectacular everywhere is spectacular nowhere. Three is the right count: it matches classical rule-of-three composition, leaves the visitor able to recall each individually, and gives the studio enough surface to demonstrate three *different* visual capabilities. More than three dilutes; fewer than three under-proves the spectacle claim.

**Rejected alternatives**:

- *Spectacle in every chapter* — kills restraint, fails the brand argument.
- *Two moments (Title + Signature only)* — under-proves; Selected Work is where deals close, it must show shader capability.
- *Four+ moments* — past three the visitor stops registering them as named events.

---

## ADR-017 — Numbers are part of the typography

**Status**: accepted (2026-04-26)

**Decision**: dimension callouts, version stamps, file paths, line counts, build hashes, scroll percentages, and similar numeric facts are treated as a first-class typographic element across the page. They are set in JetBrains Mono, sit at consistent scales (`mono-label` 11px / `mono-mono` 13px / `mono-callout` 14px), and appear *next to* the things they describe (margins, hover overlays, section headers) — not in a corner debug HUD.

**Why**: motion principle 1 — *every motion has a number*. Numbers earn trust on a developer's site and they integrate into the document aesthetic naturally. They also do double duty as the site's discipline signal — a visitor who sees `186 × 48 · padding 16` on hover understands without being told that the developer measures.

**Rejected alternatives**:

- *Numbers in a hidden dev HUD only* — doesn't communicate to the visitor; loses the discipline signal.
- *Numbers absent from the design* — leaves the document concept under-expressed.
- *Numbers as decoration* (random labels for vibes) — would read as fake. Numbers must be true to earn their place.

---

## Pending decisions (to be made during the build)

- **ADR-?? — Glyph-sampling resolution for Moment 01.** How dense is "dense enough" — 60 / 120 / 200 points per glyph. Defer until slice 3 with a real perf measurement on a 2018 MBA.
- **ADR-?? — Project media format** (still vs webm vs hybrid) for Moment 02. Defer until operator supplies first real cover.
- **ADR-?? — `lenis` `wheelMultiplier` and `touchMultiplier` final tuning.** Defer until slice 7 polish.
- **ADR-?? — Canvas DPR cap heuristic.** Defer until slice 2 lands and we have real perf telemetry from the HUD.
- **ADR-?? — `framer-motion` final fate.** Re-evaluated at end of slice 5 per ADR-006.
