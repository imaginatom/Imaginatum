# Vision — Imaginatum Studio

> One page. One concept. Discipline plus earned spectacle.
>
> *(Supersedes the earlier draft. The "Field & Figure / haunted dispersal" concept was rejected by the operator: it reads as branding agency or fashion house, not as a craft web-development studio. The pivot is below.)*

---

## The studio sells two things at once

Imaginatum Studio sells **discipline** — predictable timelines, fixed quotes, code that hands off cleanly, type-safe systems other engineers can read — *and* **spectacle** — custom WebGL, scroll-driven choreography, shaders that ship to production. The site has to argue both. That dual argument is the design problem.

A pure-spectacle site (the first draft) abandons discipline and reads like a brand agency.
A pure-document site (Klim Type Foundry pastiche) abandons spectacle and reads like a writer's blog.
Neither sells what the operator actually does.

The right concept holds both at once and lets the contrast itself become the brand argument.

---

## The concept — Specimen

> The site is a **specimen sheet**. A type foundry's specimen, a watchmaker's exhibition movement, an architect's beautifully drawn presentation drawing. A specimen exists to demonstrate capability through *controlled performance* — restrained where it counts, spectacular where it matters. The restraint earns the spectacle.

**90% of the page is a calm, gridded, signed, dated, measured technical document.** Long stretches of beautifully set type with no motion at all. Mono labels. File-path-style section headers. Dimensions visible on hover. Indigo only on small marks (version stamps, hover underlines, hairlines). A site that respects the visitor's scroll budget.

**10% of the page is earned visual capability.** Three signature WebGL moments, each technical *and* beautiful, each scoped to a named beat in the page's argument. Real shaders. Real instanced geometry. None are persistent atmospheric mood; all begin and end. They prove the studio can ship the WebGL experiences clients pay for — without the rest of the site begging for attention to do it.

The 90/10 split is the brand argument, made visually:

> *I know when to be quiet. I can also deliver when needed. I can tell the difference.*

This is the inversion of the standard studio template (90% spectacle, 10% information). It is genuinely distinctive in 2026. It also happens to be true to how the operator actually ships.

---

## Why this concept and not another

Tested against the brief's constraints:

| Constraint | Specimen fit |
|---|---|
| Solo Next.js dev practice in Franconville | A specimen is what one craftsperson makes and signs. |
| Targets design-led clients (agencies, premium brands, architecture) | Specimen sheets are the language of design-led clients already. |
| Must prove discipline | The 90% — gridded, signed, dated, measured — is the proof. |
| Must prove visual capability | The 10% — three WebGL moments — is the proof. |
| "Imaginatum" = *that which has been brought into image* | A specimen is exactly that: capability brought into image. |
| References: obsidian assembly / refokus / locomotive | Specimen takes the editorial discipline from these and adds the technical-document overlay. |
| Can not look like a brand agency / fashion site | Specimen is engineer-craft, not stylist-craft. |

The earlier "Field & Figure / haunted condensation" concept failed the third-from-last row. Specimen passes all rows.

---

## The 90 — the document layer

The default state of the page. What the visitor sees most of the time.

- **Engineering-paper substrate.** Subtle CSS dot-grid, ~24px lattice, indigo dots at 6% alpha. Not WebGL, not animated. The grid is *true* — components actually align to it.
- **Mono labels everywhere they earn it.** File paths (`/sections/01_title.tsx`), version stamps (`v.2026.01`), build hashes, dimensions, line-counts, percentages. Numbers are part of the typography.
- **Section headers are signed metadata blocks.** Not "01 — Hero." Closer to:
  ```
  /// 01 · TITLE PAGE
  /// version 2026.01 · last commit a3f2b1e · status DRAFT
  ```
- **Cursor as precision instrument.** Not a particle trail. Not `mix-blend-difference`. A 12-pixel crosshair. On hover of any interactive or measurable element, a small mono callout appears next to the cursor showing computed dimensions:
  ```
  ┼  186 × 48 · padding 16 · radius 0
  ```
  Engineers respect this. Designers notice it. It has not been done at this level of polish on a studio site.
- **Cost & Cadence is published.** Three rates with dates, not "Get a quote."
- **Long quiet stretches between moments.** Type is allowed to just sit, generously set, on the dot-grid, with no motion at all. Restraint is the design.

Indigo (`--accent #6366F1`) appears in the document layer at small scale only — version stamps, hover underlines, the focus-visible ring, hairlines. It is **not** an atmospheric overlay anywhere in this layer.

---

## The 10 — the three signature moments

Each moment is named, budgeted, and scoped. They are the only places where the page goes spectacular. Each has a clear narrative role.

### Moment 01 — Title page composes, performs, resolves

A three-act sequence over the first ~150vh of scroll.

1. **Compose** *(page load → first 30vh)*. Headline (`IMAGINATUM STUDIO`) arrives onto the page like type being set on a baseline grid. As each line locks, brief dimension callouts appear in mono next to it (`168px`, `-0.03em`, `line-height 0.9`, `tracking -3%`) — a Figma-inspector overlay made tasteful. Within 600ms after lock the callouts fade to muted gray; within another 400ms they're gone. The visitor saw the construction; now the title rests.

2. **Perform** *(30vh → 90vh of scroll)*. The headline lifts off the page. Each glyph's outline is sampled into a constellation of points (R3F instanced point geometry, 60–200 points per character, sampled from the rendered text via offscreen canvas → alpha threshold → position buffer). The point cloud rises ~80px in 3D space, rotates as a single body around a controlled axis, indigo brightening on the leading edge. This is a real custom shader: vertex displacement keyed to scroll progress, depth-tested rendering, point sprites with circular alpha. **Scrubbed by scroll** — the visitor controls the speed and can scroll back up to re-watch. Visual capability claimed in the first four seconds of engagement.

3. **Resolve** *(90vh → 150vh)*. The point cloud falls back into letterforms; the headline re-locks; below it, the manifesto's first line types itself in **token by token** — like watching a parser stream its output. The visitor enters the document.

The whole sequence is reversible — scroll back up, the perform act runs in reverse, the title returns to the original load state.

### Moment 02 — Selected Work as build log + per-project shader

Each project case is presented as a **build progression** — a vertical scroll through stages: sketch → wireframe → design system → shipped page. Each stage has a mono diff-style metadata block (`+ 234 / – 12 lines · 2 days · LCP 1.2s`). Where real numbers exist, real numbers are shown.

The **shipped frame** of each project is a real R3F shader plane — a *unique custom shader* scoped to that project's brief:

- *AddArt* (illustration studio) → brushstroke-displacement on a project still.
- *Doina Mazière* (psychologist) → ultra-restrained slow ripple, almost still — proof that the studio also knows how to do *less*.
- *Katachi* (mobilier design) → planar displacement showing the product from three angles.
- *Noon* (architecture) → depth-of-field parallax projection of a still.

Each is an order of magnitude smaller than Moment 01's shader. Each demonstrates a **different** visual capability. Four shaders for four projects = four discrete proofs that the studio can match a brief with a custom visual technique. This is the section that closes deals.

### Moment 03 — Contact signature

The last beat of the page. The big `IMAGINATUM` wordmark **traces itself** as an SVG path animation — single visible stroke, slow draw, like signing a drawing. As the path completes, the SVG positions seed a 3D ribbon (R3F TubeGeometry sampled along the path) that lifts off the wordmark, twists once, and settles back into the wordmark's silhouette. Total: ~3 seconds. Earned spectacle, closing the document.

The signature block follows immediately beneath: studio coordinates (`Franconville · 95130 · IDF`), SIRET, the build's commit hash, the last-commit timestamp, and the `prefers-reduced-motion` static-fallback indicator (which is invisible unless the visitor has it on). The wordmark has been signed.

---

## Five motion principles

These are the rules every motion in the build follows. Anything that fails one is cut.

1. **Every motion has a number.** Scroll progress, dimension callouts, version stamps, percentages, line counts — visible somewhere on or near the moving element. Numbers earn trust on a developer's site and they integrate naturally into the document aesthetic.

2. **Snap, don't drift.** Things lock to baseline grid. Lines rule into alignment. Captions settle to position. Asymmetric easings favor sharp arrival (`expo.out`, `power3.out`). The exception is the three signature moments, which are deliberately slow controlled performances — and even there, they begin and end on a snap.

3. **Show the seams.** Section headers are file paths, version stamps, line numbers. Hover any element → see its computed dimensions. The construction is visible because the construction is the point. We are a studio that says *here is how it was made*.

4. **Restraint, deliberately.** Long stretches of beautifully set type with no motion at all between the three moments. The discipline IS the design. The restraint IS what earns the spectacle when it comes.

5. **Spectacle is rare and named.** The three signature moments are the entire spectacle budget for the build. Anything beyond them gets cut. A site that's spectacular everywhere is spectacular nowhere. Three is the right number — it matches the rule of three in classical composition and it leaves the visitor able to recall each one.

---

## Voice and feel

- **Precise.** Versions, dates, hashes, dimensions. Numbers are part of the typography.
- **Signed.** Every section, project, and claim is attributed to the operator and dated.
- **Editorial.** Type is law. Margins are generous. Hierarchy is strict.
- **Discipline-first.** The site refuses to over-promise. Restraint is the loudest signal.
- **Capable.** When the spectacle moments come, they are *very* good — engineered, not improvised.

The page reads like the offspring of three references:

- *Klim Type Foundry's specimen pages* — for the gridded editorial discipline.
- *Stripe Press / Rauno Freiberg / Robin Rendle* — for the engineer's voice.
- *A WebGL portfolio that has actually shipped to production* — for the rare bursts of real visual technique.

---

## Section spine — 7 chapters

The original 12-section v0 layout is replaced by a 7-chapter spine. Each chapter has a single role; each WebGL moment lives in exactly one chapter.

```
00  Preloader            measured progress; build-log feel; no motion theatrics
00  Nav                  file-path-style links; no backdrop-filter; signed left mark

01  Title                MOMENT 01 — compose, perform, resolve
02  Manifesto            chapter — typed-in line by line as if parsed
03  Selected Work        MOMENT 02 — build log + per-project shaders
04  How I Work           chapter — Services + Processus + Stack as one rail
05  Cost & Cadence       chapter — published rates + FAQ inline
06  Field Notes          chapter — three signed notes, one row
07  Contact / Signature  MOMENT 03 — wordmark traces, ribbon settles, signature block
```

Each chapter is dated and signed. Each has a metadata block at its top. Each respects the document discipline of the 90% layer; only chapters 01, 03, and 07 contain the spectacle 10%.

---

## What persistent canvas? — answered

The concept resolves the persistent-canvas question deliberately.

- The persistent R3F canvas **stays mounted** in the root layout, single instance, never unmounts. (The original brief's mandate holds — and we'll need a single canvas to host shaders that span Moments 01, 02, and 03.)
- Its **default state is visually quiet** — not "subtle indigo noise wallpaper," but **inert** for most of the page. The dot-grid substrate of the document layer is CSS, not WebGL.
- The canvas **erupts at the three moments** into the dedicated shader for that moment, then returns to inert.
- Implementation-wise: the canvas hosts a small registry of shader scenes (point cloud for M01, project planes for M02, ribbon for M03). Each scene activates only while its scroll-progress range is hit, with a one-frame fade at boundaries. When no scene is active, the canvas renders a transparent buffer (zero fragment cost) and the document layer's CSS dot-grid is what the visitor sees.

This gives us the cost model of a static page 90% of the time and the visual capability of a real WebGL studio 10% of the time. Same lesson as the concept itself.

---

## What we are NOT doing

In addition to the original brief's hard-banned patterns:

- **Atmospheric WebGL wallpaper.** No persistent indigo noise overlay. WebGL appears at three named moments, period.
- **Particle-trail / `mix-blend-difference` cursor.** The cursor is a precision instrument with dimension callouts.
- **Decorative scroll-fade, decorative magnetic hover, decorative section dividers.** Generic studio template gestures don't earn their place.
- **Sequential entrance animations on every section.** Kills restraint. Most chapters arrive without motion.
- **`backdrop-filter` / glassmorphism.** (Already a brief rule. Holds.)
- **Three-card SaaS pricing grid.** (Already a brief rule. Holds.)
- **Any motion that doesn't either *measure* something or *demonstrate* a specific capability.** The new rule.

---

## The bar — success criterion

A visitor leaves the site and tells a colleague:

> "Imagine if Klim Type Foundry could ship custom WebGL. The whole site reads like a signed technical document — gridded, dated, dimensions visible on hover — but the title page resolves into a 3D point cloud, every project ends in a custom shader, and the wordmark traces itself at the bottom. It's a developer who has discipline AND can deliver visuals. I want to brief him."

If we can produce that sentence in the visitor's mouth, the build is done.
