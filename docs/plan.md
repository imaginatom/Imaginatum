# Plan — vertical slices, gates, acceptance

> 7 slices, not 25 phases. Each slice ends in a shippable, gateable, demo-able state. Fail a gate, fix it before moving on.
>
> **Concept: Specimen** — discipline plus earned spectacle. 90% gridded signed dated document layer; 10% three named WebGL moments (M01 Title, M02 Selected Work, M03 Signature). See `vision.md`. The slice structure below is unchanged from the previous draft; the *contents* of slices 0, 2, 3, 4, and 6 were rewritten on 2026-04-26 to match the Specimen concept.

---

## Why 7 slices instead of 25 phases

A 25-phase plan with "max 3 files each" generates ~60 commits. By commit 30 review fatigue ensures the rest land unread. Real production sites ship in 6–8 well-scoped vertical slices. Each one of mine is itself a small project with its own demo, perf check, and a11y check. The unit of work is the *moment a visitor experiences*, not the file.

Each slice has:

- **Goal** — what the visitor experiences differently after this slice.
- **Files** — the precise touch list (deletions + new files + edits).
- **Acceptance criteria** — operator-eyeballable, not ambiguous.
- **Gates** — perf + a11y numbers that must pass before the next slice.
- **Risk** — the thing most likely to go wrong.

---

## Dependency graph

```mermaid
flowchart LR
    S0[Slice 0<br/>Title-page Prototype] --> S1[Slice 1<br/>Foundation +<br/>Document Substrate]
    S1 --> S2[Slice 2<br/>Canvas registry +<br/>Precision Cursor]
    S2 --> S3[Slice 3<br/>M01 Title page<br/>compose-perform-resolve]
    S3 --> S4[Slice 4<br/>M02 Selected Work<br/>build log + shaders]
    S1 --> S5[Slice 5<br/>How I Work rail]
    S5 --> S6[Slice 6<br/>Cost / Notes /<br/>M03 Signature]
    S4 --> S6
    S6 --> S7[Slice 7<br/>Polish + Gate]
```

Slice 5 unlocks in parallel with Slice 2/3/4 because it does not depend on the canvas registry or M01 (it only consumes the cursor and the design system, both ready after Slice 2). In practice I'll still ship sequentially to keep review tractable.

---

## Slice 0 — Title-page Prototype Gate

**Goal**: prove Moment 01's three-act sequence (compose → perform → resolve) works *as a feeling* before committing to the full architecture. The prototype tests the rhythm and the discipline-to-spectacle handoff. If either feels wrong, the concept reconsiders before any production code is written.

**Files (touched, sandboxed)**

- New `app/(prototype)/title-page/page.tsx` — isolated route, can be deleted after the gate.
- New `components/prototype/title-page-stage.tsx` — the three-act stage.
- New `components/prototype/prototype-controls.tsx` — variant switcher (ease, shader-on/off).

No changes to `app/page.tsx`, no changes to existing `sections/*`. Sandbox only. The prototype intentionally bypasses the global field canvas to keep its own composition clean.

**Acceptance criteria**

1. Visit `/title-page`, see the headline `IMAGINATUM STUDIO` arrive composed onto a baseline grid, with brief mono dimension callouts (`168px`, `-0.03em`, `line-height 0.9`) appearing next to it for ~600ms then fading.
2. Scroll down. From 30%–70% scroll, the headline lifts off into a real R3F point-cloud sampled from its glyph shapes, displacing in 3D and rotating subtly. The motion is scrubbed by scroll progress, not time. Indigo points are visible.
3. From 70%–100% scroll, the points return to letterform; the headline re-locks; below it, a single mono signature line types itself in token-by-token (`/// 02 · MANIFESTO ····· v.2026.01`).
4. Reverse the scroll: the perform act runs in reverse cleanly; the title returns to the load state.
5. The prototype includes a small variant switcher (ease curves, shader on/off) so the operator can A/B feel.
6. Operator looks at it and says: "yes, this is the moment — discipline arrives, capability lifts off, document begins."

**Gate** — operator approval. If "no," we either iterate the prototype or revisit `vision.md` before continuing.

**Risk**: glyph sampling at full polish is non-trivial; the prototype may use a simplified flat point-grid that *evokes* the final glyph-cloud without sampling letterforms. That's acceptable for the gate — Slice 3 owns the production-grade glyph sampler. The prototype's job is to validate the *rhythm*, not the final shader.

**Estimate**: 1 day.

---

## Slice 1 — Foundation

**Goal**: clear the deck and lay the design-system rails. After this slice, no further work fights the codebase.

### 1A — Cleanup

**Delete**

- `styles/globals.css` (dead code, audit A.5)
- `components/ui/*` — entire folder except: nothing actually used by `sections/*`. Net deletion of 50+ files.
- `hooks/use-mobile.ts`, `hooks/use-toast.ts` (duplicates, audit A.7)
- `components.json` (shadcn config; not used anymore)
- `public/placeholder*` — unless any are referenced by an existing `<Image>`; check first.

**Edit**

- `package.json` — drop unused deps: `framer-motion` (unless slice 5 needs it; mark TBD), `embla-carousel-react`, `react-day-picker`, `react-hook-form`, `react-resizable-panels`, `recharts`, `vaul`, `cmdk`, `input-otp`, `sonner`, `date-fns`, `next-themes`, `@hookform/resolvers`, `zod`, `tw-animate-css`, all unused `@radix-ui/*`. Keep `@radix-ui/react-slot` only if the new button primitive uses it; otherwise drop.
- `next.config.mjs` — `ignoreBuildErrors: false`. Keep `images.unoptimized: true` until first project still lands.

**Acceptance**

- `npm install` then `npm run build` runs clean.
- `package.json` `dependencies` count drops from ~35 to ~10.
- Repo size shrinks visibly (`git diff --stat` shows ~12k LOC deleted).

### 1B — Design system

**New**

- `design-system/tokens.ts` — every CSS variable mirrored as a TS const. Source of truth for `bg`, `fg`, `accent`, `surface`, `muted`, `hairline`, plus the OKLCH palette path.
- `design-system/easings.ts` — named curves: `condense`, `disperse`, `enter`, `exit`, `magnetic`. Each returns a `cubic-bezier()` string and a `gsap`-ready easing function name. Asymmetric easing live here.
- `design-system/typography.ts` — fluid scale (`display-xl`, `display-lg`, `display-md`, `body-lg`, `body-md`, `mono-label`), letter-spacing tokens, line-height tokens.
- `design-system/grid.ts` — page horizontal padding (`6 / 10`), vertical rhythm (`32 / 80 / 200`), max-content-width (`1400`), max-measure (`60ch`).
- `design-system/motion.ts` — durations (`fast 200`, `medium 400`, `slow 700`), default scrub (`0.6`), default ScrollTrigger config.

**Acceptance**

- A new component imports `import { easings, tokens } from '@/design-system'`.
- All five existing `easings`/`tokens` references in CSS still resolve (the CSS vars stay; the TS module mirrors them).

### 1C — Reduced-motion + a11y baseline

**New**

- `lib/reduced-motion.ts` — singleton `prefersReducedMotion()` + `onChange(handler)` listener via `matchMedia`. Replaces inline `window.matchMedia` calls in every section.
- `lib/perf-hud.ts` — dev-only floating panel showing FPS, INP, LCP, scroll velocity. Mounted via `process.env.NODE_ENV === 'development'` guard in `app/layout.tsx`.

**Edit**

- `app/globals.css` — add `:focus-visible` ring tokens (since custom cursor hides system one); add `[data-reduced-motion="true"]` body attribute selector for designed static fallbacks.
- `components/global/nav.tsx` — kill `backdrop-filter` (audit B.2), retarget link list to the new seven anchors (`#title`, `#manifesto`, `#work`, `#how`, `#cost`, `#notes`, `#contact`); render links in a file-path style consistent with the document layer.

### 1D — Document substrate (NEW for Specimen)

**New**

- `design-system/substrate.ts` — generates the engineering-paper dot-grid as a CSS `background-image` (radial-gradient at the lattice intersections; ~24px lattice; indigo at 6% alpha). Exposes `substrateClass()` and `substrateCss()` utilities.

**Edit**

- `app/globals.css` — apply the substrate to `body`. Add token CSS variables that the TS design system mirrors (`--substrate-spacing`, `--substrate-dot-alpha`, `--substrate-dot-color`).
- `components/global/field-canvas.tsx` — *temporarily* set the existing additive shader to `intensity: 0` (the canvas stays mounted but renders nothing visible). Slice 2 replaces it with the registry pattern. This keeps the canvas hooks alive without contradicting Specimen restraint during the foundation slice.

**Acceptance**

- Toggle OS reduced-motion → page renders without animation but no element is invisible.
- Tab through the page → every link/button shows a visible focus ring.
- Dev mode → perf HUD visible bottom-right showing live FPS.
- The whole page sits on a faint dot-grid that aligns to the 24px baseline. The grid is true (resize the window, dot positions remain consistent; zoom in, dots stay crisp).
- The canvas is invisible — the page reads as a static document with no atmospheric overlay.

**Files (slice 1 total)**: 13 deleted (entire `components/ui/`), 6 new in `design-system/`, 2 new in `lib/`, 5 edits. Above the "max 3 files" guideline of the original brief because the original brief was wrong about the right unit of work.

**Gate**

- Build clean.
- `npm run build` bundle size: First Load JS ≤ 180 KB on the homepage route.
- Lighthouse on `/`: Perf ≥ 90, A11y ≥ 95, Best Practices ≥ 95, SEO ≥ 95 (operator owns SEO copy; this is the floor).
- No regression on existing motion (eyeball the hero scatter, manifesto reveal, index swatch crossfade).

**Risk**: deleting `components/ui/*` could break an unseen import. Mitigation — `tsc --noEmit` after deletion; if it screams, restore only what's needed.

**Estimate**: 1 day.

---

## Slice 2 — Canvas registry + Precision cursor

**Goal**: the persistent canvas becomes a scene registry instead of a wallpaper. Default state is *inert* — zero fragment cost. The cursor becomes a precision instrument with dimension callouts on hover. After this slice, the page is a calm document waiting for its three Moments.

**Files**

- Rewrite `components/global/field-canvas.tsx` — strip the always-on additive noise shader. Implement a small scene registry: `registerScene(id, { activeRange: [start, end], component: ReactNode })`. The canvas iterates the registry on each frame and renders only scenes whose scroll progress range is currently active. When zero scenes are active, the canvas is transparent (`gl.clear` only).
- New `components/global/canvas-registry.ts` — module-level registry singleton with `registerScene` / `unregisterScene` / `useActiveScenes`. Used by sections to mount/unmount their shader scenes.
- Rewrite `components/global/cursor.tsx` → `components/global/precision-cursor.tsx`:
  - 12px mono crosshair (CSS pseudo-elements drawing a `+`).
  - On hover of any element with `data-measure="true"` (or any interactive element by default), reads `getBoundingClientRect()` + `getComputedStyle(el)` and renders a small mono callout next to the cursor: `186 × 48 · pad 16 · radius 0`.
  - Hidden on `pointer: coarse` and `prefers-reduced-motion: reduce` (system cursor returns).
  - Uses `gsap.quickTo` for sub-frame position smoothing.
- Edit `lib/scroll-state.ts` — extend with `heroProgress`, `workProgress`, `signatureProgress`, `hoverX`, `hoverY`, `hoverElement`. Drop the wallpaper-era `paletteT` and `contactDispersal`.
- Edit `components/providers/smooth-scroll.tsx` — widen the interactive selector for the cursor's measurement detection to include `[data-measure="true"]`, `a`, `button`, `input`, `textarea`, `select`, `summary`.
- Edit `app/globals.css` — `body { cursor: none }` only when the precision cursor is mounted (toggled by a body data attribute set on mount); `:focus-visible` rings in indigo `2px outline + 2px offset`.

**Acceptance**

1. Page reads as a calm document. The canvas is invisible. No indigo overlay anywhere.
2. Move the cursor across the page — the 12px crosshair tracks at sub-frame latency.
3. Hover any element with measurable bounds (a section header, a button, a card) → a small mono callout appears next to the cursor showing `WIDTH × HEIGHT · pad N · radius N`. The numbers are *true* (verified against DevTools).
4. Move off the element — the callout disappears in <100ms.
5. Open the canvas registry in dev tools — see `activeScenes: []` for chapters 02, 04, 05, 06. Scrolling into chapter 01 (after Slice 3) will register `M01_TitlePoints` here.
6. On `prefers-reduced-motion: reduce`, the system cursor returns; the precision cursor is not mounted; the dimension callouts are not shown.
7. On touch devices (`pointer: coarse`), system cursor / touch handling is normal.

**Gate**

- Sustained ≥ 60 FPS while idling (no scenes active, canvas inert).
- INP unchanged from slice 1 (precision cursor must not regress responsiveness).
- Lighthouse perf ≥ 92.
- A11y: focus-visible ring renders correctly on all interactive elements; tab traversal works.

**Risk**: querying `getComputedStyle()` per mousemove can be expensive. Mitigation — debounce element-change detection to one read per *target element*, not per frame; cache the read for as long as the cursor stays over the same element.

**Estimate**: 2 days.

---

## Slice 3 — M01 Title page (compose / perform / resolve)

**Goal**: the first signature moment. On page load the headline composes onto the baseline grid with dimension callouts; on scroll it lifts off into a real R3F point cloud sampled from its glyph shapes; resolves back into letterforms with the manifesto's first line typing in beneath. The page argues for itself in the first ~6 seconds.

**Files**

- Rewrite `components/sections/hero.tsx` → `components/sections/title.tsx`:
  - Composes the headline character-by-character on first paint with mono dimension callouts that fade after 600ms.
  - Section is `200vh` tall; sticky inner stage at `100vh` for the perform act.
  - Writes `heroProgress` to `scrollState`.
  - Below the perform stage, a `<TypedSignatureLine />` types in token-by-token on the resolve scroll progress.
- New `design-system/primitives/glyph-points.ts` — production glyph sampler:
  - Takes a target text element, renders it to an offscreen canvas at 2× DPI.
  - Reads the alpha channel; samples N points where alpha > threshold (Poisson-disk sampling for even distribution).
  - Returns a `Float32Array` of positions and a `Float32Array` of seed values for the vertex shader.
  - Memoizes per (text, font, size) tuple.
- New `components/global/scenes/m01-title-points.tsx` — registers itself with the canvas registry on mount; activates on `heroProgress` 0.30–1.0:
  - R3F instanced point geometry from the glyph sampler.
  - Custom shader (vert + frag) with `uPerform`, `uTime`, `uHeroProgress` uniforms.
  - Vertex displacement: noise-based 3D offset scaled by `uPerform`; rotation around Y-axis by `uPerform * 0.4`.
  - Fragment: indigo with depth-based brightness on the leading edge; circular point sprites with smooth alpha falloff.
- New `design-system/primitives/typed-tokens.ts` — types text token-by-token (whitespace-split) on a scroll-progress timeline.
- Edit `app/page.tsx` — rename import from `HeroSection` to `TitleSection`.

**Acceptance**

1. **Compose**: page loads, preloader exits, the headline `IMAGINATUM STUDIO` arrives composed onto the baseline grid. As each character locks, mono dimension callouts (`168px`, `-0.03em`, `line-height 0.9`) appear next to the headline for 600ms then fade to muted, then to invisible by 1000ms.
2. **Perform**: scroll past 30vh — the headline opacity ramps from 1.0 → 0.05; in its place, a real point cloud sampled from the glyph shapes lifts ~80px into 3D space, rotates around Y-axis, indigo brightening on the leading edge. Motion is **scrubbed by scroll progress, not time** — scroll position fully controls the perform state.
3. **Resolve**: scroll past 90vh — the points return to letterforms; the headline opacity ramps back to 1.0; below the headline a single mono signature line types itself in token-by-token: `/// 02 · MANIFESTO ····· v.2026.01 ····· last commit a3f2b1e`.
4. Reverse scroll: every act runs in reverse cleanly. No visual artifacts at boundaries.
5. The canvas registry shows `M01_TitlePoints` active only between `heroProgress` 0.30 and 1.0; otherwise inactive. The canvas is transparent / inert above and below this range.
6. On `prefers-reduced-motion: reduce`: headline statically composed (no callouts, no perform, no resolve choreography); signature line statically visible. The point-cloud scene does not register.

**Gate**

- INP unchanged from slice 2.
- Sustained ≥ 55 FPS through the full perform act on 2018 MBA (low-power, CPU 4× throttle).
- Hero ScrollTrigger does NOT use `pin: true`. Confirmed via inspection.
- Glyph sampler memoization: a re-render of the title section does NOT re-sample (verified by console log in dev).
- The "compose" callouts are *true* (the values shown match the actual computed font-size and tracking).

**Risk**: glyph sampling at full polish on slow devices may take 60–100ms; if it blocks first paint, run the sampler in a `requestIdleCallback` *after* the static headline has rendered, then fade in the points scene. The static headline is always visible first; points are an enhancement.

**Estimate**: 2 days.

---

## Slice 4 — M02 Selected Work — build log + per-project shaders

**Goal**: the section that closes deals. Each project is presented as a *build progression* (sketch → wireframe → design system → shipped) with diff-style metadata blocks; the *shipped* frame for each project is a real R3F shader plane with a unique custom shader scoped to the project's brief. Four shaders for four projects = four discrete proofs of visual capability.

**Files**

- Rename `components/sections/index-projects.tsx` → `components/sections/selected-work.tsx`; rewrite to:
  - One vertical scroll-stack per project, with stages (`sketch`, `wireframe`, `design system`, `shipped`).
  - Each stage has a mono diff-style metadata block (`+ 234 / − 12 lines · 2 days · LCP 1.2s`). Real numbers where they exist; clearly placeholder otherwise.
  - On the `shipped` stage of each project, register the project's shader scene with the canvas registry.
- New `design-system/primitives/build-log.ts` — primitive: vertical stage-stack with `splitReveal` per stage and metadata block per stage.
- New `design-system/primitives/shader-plane.ts` — primitive: viewport-region-aligned R3F plane *inside the shared canvas*, with computed `<HtmlOverlay>`-style projection (read the project's DOM rect, project to NDC, set the plane's position + scale). Accepts a custom shader as prop.
- New `components/global/scenes/m02-project-shaders/` — four small shader scenes:
  - `addart-brushstroke.tsx` — brushstroke-displacement on a project still.
  - `doina-ripple.tsx` — ultra-restrained slow ripple.
  - `katachi-planar.tsx` — planar displacement showing three angles.
  - `noon-parallax.tsx` — depth-of-field parallax projection.
- New `public/projects/{addart,doina,katachi,noon}/cover.{webp,webm}` (operator supplies; placeholders fine).
- Edit `app/page.tsx` — rename import.

**Acceptance**

1. Scroll into Selected Work: first project's build progression appears as a vertical stack — `sketch` block first, with metadata `+ 23 / − 0 lines · 0.5 days · concept`.
2. Continue scrolling within the project: each stage reveals via line-mask split-reveal; the metadata block locks below it.
3. Reach the `shipped` stage: the project's custom shader scene activates on the canvas registry; a real R3F plane renders the project still with the project-specific shader (e.g. brushstroke-displacement for AddArt).
4. Cursor enters the shader plane area: cursor hides; shader's hover behavior takes over (mouse uniform displaces the shader).
5. Scroll to the next project: previous shader scene deactivates; new project's stages begin; new project's shader scene activates on its `shipped` stage.
6. All four projects have visibly *different* shader techniques. (This is the proof.)
7. Reverse scroll: shader scenes deactivate / reactivate cleanly at boundaries; build-log stages reverse-reveal cleanly.
8. On `prefers-reduced-motion: reduce`: build log stages are statically composed (no reveal); shader scenes do not register; the `shipped` frame is a static `<img>` of the project still.

**Gate**

- Sustained ≥ 55 FPS through the section on 2018 MBA, with at most one shader scene active at a time (verified by registry inspection).
- LCP unchanged from slice 3 (the largest contentful paint should still be the title, not a project image).
- A11y: every project is an `<article>` with a heading; build-log stages are readable list items; shader plane has an `aria-label` describing the project still.
- The four shader scenes share the `shader-plane` primitive but each have a distinct custom GLSL fragment shader. Verified by file count and shader inspection.

**Risk**: viewport-region-aligned R3F planes inside the shared canvas require careful DOM-rect-to-NDC projection on every frame. If this costs more than 1.5 days of slice 4, fall back to a single dedicated `<Canvas frameloop="demand" />` mounted *inside the Selected Work section* (kept dormant until the section enters the viewport). M01 and M03 keep using the persistent canvas. Per ADR-004's risk note.

**Estimate**: 2.5 days.

---

## Slice 5 — How I Work rail

**Goal**: consolidate Services + Processus + Stack into a single horizontal rail with three modes. Drops the section count and tightens the spine. Stays in the document layer — no shader scenes register. Spectacle stays scarce.

**Files**

- New `components/sections/how-i-work.tsx`.
- Delete `components/sections/services.tsx`, `processus.tsx`, `stack.tsx`.
- Edit `app/page.tsx` — remove three imports, add one.
- Edit `components/global/nav.tsx` — link list updated to seven anchors (already done in slice 1; verify).

**Section structure** (one section, three internal modes):

1. **Mode 1 — Services**: three large editorial panels, scrubbed crossfade as you scroll horizontally. Big numeric watermark per panel as in v0. Reuses logic from old `services.tsx`.
2. **Mode 2 — Processus**: five-node connecting line, scrubbed line draw, hover detail per node. Reuses logic from old `processus.tsx`.
3. **Mode 3 — Stack**: seven vertical pillars with vertically-rotated names. On hover of a pillar, the precision cursor's dimension callout adapts to show the pillar's *technology metadata* (`Next.js · 16.2.4 · App Router`). No WebGL glow — that would violate the spectacle budget. The information layer carries the moment.

The section uses a single sticky outer container with horizontal pan inside. NO `pin: true` on a full-section container (per the brief's failed-pattern ban). Internally, mode boundaries are scroll-progress slices (0–0.33, 0.33–0.66, 0.66–1.0).

**Acceptance**

1. Scroll into How I Work — three editorial service panels advance horizontally as scroll progresses.
2. Continue — the panels release and a five-node timeline draws itself across the viewport. Hover any node, detail appears beneath.
3. Continue — seven vertical stack pillars appear. Hover any pillar — the precision cursor's callout switches from generic dimensions to the pillar's tech metadata (e.g. `Next.js · 16.2.4 · App Router · Turbopack`). The hover effect is *informational*, not atmospheric.
4. Reverse scroll: section runs backwards cleanly.
5. Mobile (< 768px): horizontal rail collapses to vertical stack of the three modes; stack pillars become a 2-column grid.

**Gate**

- Sustained ≥ 60 FPS (no shader scenes active in this section).
- Hover-callout latency ≤ 16 ms (one frame).
- Internal section progress is one ScrollTrigger only; no `pin: true` on the outer container.
- Canvas registry shows zero active scenes throughout this section. Verified in dev panel.

**Risk**: cramming three modes risks one feeling rushed. Mitigation — give each mode a `33vh` of horizontal pan, total section height is `300vh` of sticky.

**Estimate**: 2 days.

---

## Slice 6 — Cost & Cadence + Field Notes + M03 Signature

**Goal**: close the experience. Cost & Cadence and Field Notes stay in the document layer (no shaders, only typography and discipline). The Signature moment is the page's last note: the wordmark traces itself, then a 3D ribbon lifts off the path and settles back.

**Files**

- Rename `components/sections/tarifs.tsx` → `components/sections/cost-and-cadence.tsx`; absorb FAQ inline as scrubbed accordion. Delete `components/sections/questions.tsx`.
- Rename `components/sections/notes.tsx` → `components/sections/field-notes.tsx`; compress to one row, three editorial blocks (each signed and dated).
- Rename `components/sections/contact.tsx` → `components/sections/signature.tsx`; absorb footer JSX. Delete `components/sections/footer.tsx`.
- New `design-system/primitives/scrubbed-accordion.ts` — height + line-mask reveal; no opacity fade.
- New `design-system/primitives/svg-trace.ts` — primitive: takes an SVG path element, animates `stroke-dashoffset` from `pathLength` to `0` over a scroll-progress range, returns a callback fired when the trace completes.
- New `components/global/scenes/m03-signature-ribbon.tsx` — registers with the canvas registry; activates on `signatureProgress` 0.6–1.0:
  - Reads the wordmark SVG path and samples N points along it.
  - Constructs an R3F `TubeGeometry` along the sampled curve.
  - Vertex shader: ribbon "lifts off" the path (Z displacement keyed to `uLift`), twists once around its tangent (rotation keyed to `uTwist`), then `uLift` returns to 0.
  - Fragment: indigo with subtle gradient along arc length; matte material (no emissive).
- Edit `app/page.tsx` — final spine: 7 sections + Nav + Preloader.

**Acceptance — Cost & Cadence**

1. Three rate rows with leader dots; each row reveals via `splitReveal` as you scroll.
2. Below: FAQ list, each pair collapsed by default. Click a question → `scrubbed-accordion` opens via height + per-line slide-up. Click again → closes via line-mask slide-down. No opacity fade-in.
3. The cursor's dimension callout shows the rate row's `width × height · pad N` on hover, like every other measurable element. Discipline holds.

**Acceptance — Field Notes**

1. One row of three editorial blocks. Each block has a date, title, preview, read-time, and is *signed* (`— Imaginatum · 2026`).
2. No motion beyond the ambient scroll. The chapter is allowed to just sit. Restraint by design.

**Acceptance — M03 Signature**

1. Scroll into Signature: contact information appears in the document layer (email, phone, coordinates, SIRET, hours).
2. Continue scrolling → the big `IMAGINATUM` wordmark begins to **trace itself**: the SVG path's `stroke-dashoffset` animates from full to zero over the next ~30vh of scroll. Single visible stroke, slow draw.
3. As the trace completes, the canvas registers `M03_SignatureRibbon`: a 3D tube along the wordmark's path lifts off the page (`uLift` 0 → 1), twists once around its tangent (`uTwist` 0 → 1), then settles back (`uLift` 1 → 0) over the final ~20vh of scroll.
4. Below the wordmark, the signature block reveals: `Franconville · 95130 · IDF`, SIRET, `build · ${commit-hash}`, `last commit · ${timestamp}`, `prefers-reduced-motion · ${user setting}`. Indigo hairline at the absolute bottom.
5. Reverse scroll: ribbon dissolves back into the path; trace un-draws cleanly; signature block scrolls out cleanly.
6. On `prefers-reduced-motion: reduce`: wordmark renders as a static filled SVG (no trace, no ribbon); signature block is statically composed; the M03 scene does not register.

**Gate**

- Sustained ≥ 55 FPS through the M03 ribbon settle on 2018 MBA.
- A11y: contact email and phone are reachable by keyboard, focus-visible ring shows; the M03 motion does NOT affect screen-reader output (the wordmark has correct `aria-label`; the signature block's text is in the DOM at all times regardless of trace state).
- Canvas registry shows `M03_SignatureRibbon` active only between `signatureProgress` 0.60–1.00; otherwise inactive.

**Risk**: aligning the R3F TubeGeometry exactly to the SVG path's screen-space positions is non-trivial (DPR, viewport scale, camera FOV all interact). Mitigation — use an orthographic R3F camera scoped to this scene only, and compute the tube positions in the SVG's coordinate space, then apply a single uniform world transform to align with the screen.

**Estimate**: 2 days.

---

## Slice 7 — Polish gate (perf + a11y + reduced-motion + cross-browser)

**Goal**: ship-ready. Numbers locked.

**Files** — multi-pass; touch list is "everything as needed."

**Tasks**

1. **Perf pass** — bundle audit, image audit, font subset audit, R3F static-import vs dynamic-import audit. Critical CSS inlined for above-the-fold. Defer all third-party JS (Vercel Analytics is already prod-only).
2. **A11y pass** — axe-core clean; keyboard pass through entire page including Cost & Cadence accordion; VoiceOver pass on hero, selected work, contact.
3. **Reduced-motion pass** — every section has a designed static composition. Toggle the OS setting; every section should still look intentional, not broken.
4. **Cross-browser** — Safari (Lenis quirks), Firefox (R3F instanced points), iOS Safari (touch + reduced-motion + low-end GPU), Android Chrome.
5. **Cosmetic polish** — preloader `dissolve` exit (audit B.1); manifesto color drift (B.4); leader-dot overflow fix (B.9).

**Final gates** (the build is not done until ALL pass):

| Metric | Target |
|--------|--------|
| LCP (Fast 3G, 4× throttle) | < 1.8 s |
| INP | < 200 ms |
| CLS | < 0.05 |
| FCP | < 1.0 s |
| First Load JS | < 220 KB |
| Lighthouse Perf | ≥ 92 |
| Lighthouse A11y | ≥ 95 |
| Lighthouse Best Practices | ≥ 95 |
| Sustained scroll FPS (2018 MBA, low-power) | ≥ 55 |
| Axe-core violations | 0 |
| Keyboard nav full traversal | yes |
| `prefers-reduced-motion` designed fallback | every section |
| Safari + Firefox parity | yes |

**Estimate**: 1.5 days.

---

## Total estimate

~14 working days (~3 calendar weeks at full focus). The Specimen pivot adds ~1.5 days to slices 3 and 6 (real glyph sampler in M01; SVG-traced ribbon in M03 are slightly more work than the original condensation/dispersal scope).

| Slice | Days |
|-------|------|
| 0 — Title-page Prototype | 1.0 |
| 1 — Foundation + Document Substrate | 1.0 |
| 2 — Canvas Registry + Precision Cursor | 2.0 |
| 3 — M01 Title page | 2.0 |
| 4 — M02 Selected Work | 2.5 |
| 5 — How I Work rail | 2.0 |
| 6 — Cost / Notes / M03 Signature | 2.0 |
| 7 — Polish gate | 1.5 |

---

## Operator review cadence

After each slice, operator gets:

- A 30-second screen recording of the new behavior.
- The acceptance-criteria checklist with each item visibly satisfied.
- The current Lighthouse + bundle-size numbers vs. previous slice.
- A one-paragraph note on anything that surprised me (good or bad).

Then operator either authorizes the next slice, asks for changes, or kills the plan and rethinks.

No slice merges to `main` without operator sign-off. No slice starts without the previous one's gate passing.

---

## What this plan does *not* include

- **Copy.** Operator owns. I won't touch `manifesto.tsx`'s paragraphs, `services.tsx`'s descriptions, `questions.tsx`'s answers, etc. If a section's typography requires a shorter headline, I flag it; I don't rewrite it.
- **SEO metadata.** Operator owns.
- **OG image.** Operator owns.
- **Analytics.** Already wired (Vercel Analytics, prod-only).
- **Deploy config.** Operator owns.
- **Image optimization** (until real images land — placeholder webm/png until then).
- **CMS or admin UI.** Out of scope — this is a static one-pager.
- **i18n.** French only per `<html lang="fr">`. If English ever needed, separate project.
- **Audio reactivity.** Tempting; wrong fit. v2 maybe.
- **A `404`, `500`, `loading.tsx` story.** One-page site; the only route is `/`. If routes are added later, then yes.
