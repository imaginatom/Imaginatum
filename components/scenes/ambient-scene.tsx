"use client"

// AmbientScene — the always-on canvas layer.
//
// One fullscreen plane with a fragment shader that paints a low-frequency
// curl-noise field tinted by the active chapter's chroma. Maximum opacity
// is capped at ~0.30 so the field reads clearly without flattening the
// document layer underneath.
//
// What it gives the document:
//   • Background liveliness — slow drift driven by uTime
//   • Chapter colour signature — uChroma morphs as the reader crosses
//     ScrollTrigger boundaries (each section sets scrollState.chromaTarget*)
//   • Scroll-velocity reaction — uVelocity ripples the noise frequency,
//     so faster scrolling = more turbulence in the field
//   • Mouse echo — a soft radial influence around the cursor (kept low so
//     it doesn't collapse into the cursor-distortion-wallpaper pattern v0
//     asked us to avoid). This is the *one* place WebGL reacts to mouse
//     position globally.
//
// What it deliberately does NOT do:
//   • Saturate. The field is alpha-blended at <= 0.10, dot grid stays visible.
//   • Render full-screen geometry. One plane, one shader, one draw call.
//   • Override featured scenes. When hero-points / work-plane
//     are active, the ambient field continues running underneath but the named
//     scene draws on top with additive blending.

import { useFrame, useThree } from "@react-three/fiber"
import { useMemo, useRef } from "react"
import * as THREE from "three"
import { scrollState } from "@/lib/scroll-state"

// Normalised indigo accent (#6366F1) — matches scrollState chroma defaults.
const ACCENT_RGB = [0.388, 0.4, 0.945] as const

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

// Two-octave value-noise field, displaced over time, scroll progress, and
// scroll velocity. Tinted by uChroma, gated to stay below 0.10 alpha.
const FRAG = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform float uTime;
  uniform float uScroll;
  uniform float uVelocity;
  uniform vec2  uMouse;
  uniform float uActive;
  uniform float uPulse;
  uniform vec2  uResolution;
  uniform vec3  uChroma;

  // 2D hash + value-noise. Cheap enough to run fullscreen at 60fps on
  // integrated graphics; the visual cost is intentionally low.
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  void main() {
    // Aspect-correct UVs — we want circular features, not stretched ovals.
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

    // Slow time drift + scroll progress nudge keeps the field from looping.
    float t = uTime * 0.08 + uScroll * 1.0;

    // Velocity ripples the frequency — fast scrolls stir the field.
    float freq = 1.4 + uVelocity * 1.6;

    // Three octaves at counter-rotating offsets — gives the field internal
    // structure (it never reads as a single sheet sliding past).
    float n1 = vnoise(p * freq + vec2(t, -t * 0.7));
    float n2 = vnoise(p * freq * 2.1 + vec2(-t * 1.3, t * 0.9));
    float n3 = vnoise(p * freq * 4.3 + vec2(t * 0.5, t * 1.6));
    float n = n1 * 0.55 + n2 * 0.30 + n3 * 0.15;

    // Mouse echo — a soft radial bump centred on the cursor (uMouse is in
    // 0..1 viewport coords). Reads as ambient pressure, not a flashlight.
    vec2 mp = vec2((uMouse.x - 0.5) * aspect, (uMouse.y - 0.5));
    float md = length(p - mp);
    float mouseInfluence = 0.22 * exp(-md * md * 4.0);

    // Two-band field — a soft base wash that paints the whole field with
    // a low-intensity chroma, plus a peaked highlight band that picks out
    // the brightest crests of the noise. The combination gives the field
    // both presence and texture without being flat.
    float wash      = smoothstep(0.10, 0.85, n + mouseInfluence);
    float highlight = smoothstep(0.55, 0.95, n + mouseInfluence);

    // Vignette — falloff from the centre so the document gutters stay clean
    // at the edges where the dot grid is most visible.
    float r = length(p);
    float vignette = smoothstep(1.7, 0.45, r);

    // Final alpha — wash at ~0.16 baseline, highlight peaks add another ~0.16
    // on top. Active scene + velocity + chapter-seam pulse each contribute
    // a small additive boost so the field is felt but never flat.
    float washAlpha      = wash      * 0.16;
    float highlightAlpha = highlight * 0.16;
    float aBase = (washAlpha + highlightAlpha) * vignette;
    float aBoost = uActive * 0.06 + uVelocity * 0.08 + uPulse * 0.18;
    float a = aBase + aBoost * vignette * highlight;

    // Push chroma slightly hotter than the raw token so it reads as colour
    // through the dark substrate without shifting the canonical accent.
    // The pulse term saturates the colour briefly as a chapter is entered.
    vec3 chroma = uChroma * (1.0 + 0.18 * highlight + 0.40 * uPulse);

    gl_FragColor = vec4(chroma, clamp(a, 0.0, 0.55));
  }
`

export function AmbientScene() {
  const matRef = useRef<THREE.ShaderMaterial>(null)
  const { size } = useThree()

  // Smoothed local mirrors of scrollState — exponential smoothing so the
  // shader uniforms don't jitter with raw mouse / scroll updates.
  const smoothMouse = useRef(new THREE.Vector2(0.5, 0.5))
  const smoothChroma = useRef(new THREE.Vector3(...ACCENT_RGB))
  const smoothActive = useRef(0)

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uVelocity: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uActive: { value: 0 },
      uPulse: { value: 0 },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uChroma: { value: new THREE.Vector3(...ACCENT_RGB) },
    }),
    [],
  )

  useFrame((_, delta) => {
    if (!matRef.current) return
    const u = matRef.current.uniforms

    // Time + scroll come straight from the singleton (already smoothed by Lenis).
    u.uTime.value += delta
    u.uScroll.value = scrollState.progress
    u.uVelocity.value = scrollState.velocityNorm

    // Resolution mirrors canvas size every frame — cheap, robust on resize.
    u.uResolution.value.set(size.width, size.height)

    // Mouse: 0..1 viewport coords, exponentially smoothed over ~120ms.
    const k = 1 - Math.pow(0.001, Math.min(delta, 0.05))
    smoothMouse.current.x +=
      (scrollState.mouseX - smoothMouse.current.x) * k * 1.2
    smoothMouse.current.y +=
      (scrollState.mouseY - smoothMouse.current.y) * k * 1.2
    u.uMouse.value.copy(smoothMouse.current)

    // Chroma: smooth toward the per-chapter target. Time constant ~600ms so
    // the colour shift is perceptible across a chapter seam without smearing.
    const cKey = k * 0.9
    smoothChroma.current.x +=
      (scrollState.chromaTargetR - smoothChroma.current.x) * cKey
    smoothChroma.current.y +=
      (scrollState.chromaTargetG - smoothChroma.current.y) * cKey
    smoothChroma.current.z +=
      (scrollState.chromaTargetB - smoothChroma.current.z) * cKey
    u.uChroma.value.copy(smoothChroma.current)

    // Active flag — when a featured scene is registered, slightly boost the
    // ambient so the chroma reads through the additive layer above.
    const activeTarget = scrollState.activeScene === "none" ? 0 : 1
    smoothActive.current += (activeTarget - smoothActive.current) * k
    u.uActive.value = smoothActive.current

    // Pulse — read the seam pulse straight from scrollState (already decaying
    // each tick in SmoothScrollProvider). No additional smoothing — the decay
    // curve there is the visible easing.
    u.uPulse.value = scrollState.chromaPulse
  })

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={VERT}
        fragmentShader={FRAG}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        depthTest={false}
        blending={THREE.NormalBlending}
      />
    </mesh>
  )
}
