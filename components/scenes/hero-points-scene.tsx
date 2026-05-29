"use client"

// HeroPointsScene — the M01 "perform" act, rendered into the persistent canvas.
//
// The Title section owns its scrub timeline and writes a 0..1 progress value
// into `scrollState.heroProgress`. This scene reads that value every frame
// and uses it to drive a single uniform (`uPerform`) inside one shader
// material. No additional state, no extra event listeners.
//
// Geometry is a flat instanced point grid that frames the headline area in
// world space. Per-point seeds (aSeed) make the cloud feel alive without
// breaking the disciplined letterform anchors. A future slice can swap the
// seed-based grid for a glyph-shape sampler — the rest of the pipeline
// (uniforms, shader, frame loop) is already production-shaped.

import { useFrame } from "@react-three/fiber"
import { useMemo, useRef } from "react"
import * as THREE from "three"
import { scrollState } from "@/lib/scroll-state"

const VERT = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uPerform;
  uniform float uPixelRatio;
  varying float vDepth;

  void main() {
    vec3 p = position;

    // 3D displacement — rises with perform, modulated per-point seed.
    float n =
      sin(p.x * 1.7 + uTime * 0.65 + aSeed * 6.28318) *
      cos(p.y * 1.55 - uTime * 0.42 + aSeed * 3.14159);
    p.z += n * uPerform * 1.15;

    // Lift the entire cloud upward as it performs.
    p.y += uPerform * 0.32;

    // Tiny per-point seeded jitter so points don't read as a perfect grid.
    p.x += (aSeed - 0.5) * 0.06 * uPerform;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;

    // Point size grows during perform; perspective falloff keeps depth legible.
    float baseSize = mix(1.4, 5.0, uPerform);
    gl_PointSize = baseSize * uPixelRatio * (60.0 / max(-mv.z, 0.001));
  }
`

const FRAG = /* glsl */ `
  precision highp float;
  varying float vDepth;
  uniform float uPerform;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;

    // Indigo (#6366F1) with depth-based brightness on the leading edge.
    vec3 indigo = vec3(0.388, 0.4, 0.945);
    float brightness = mix(0.55, 1.05, smoothstep(3.0, 0.5, vDepth));
    vec3 col = indigo * brightness;

    // Soft circular alpha; gated by perform so points fade in as the moment activates.
    float alpha =
      (1.0 - smoothstep(0.18, 0.5, d)) *
      mix(0.0, 0.85, smoothstep(0.0, 0.18, uPerform));

    gl_FragColor = vec4(col, alpha);
  }
`

export function HeroPointsScene() {
  const meshRef = useRef<THREE.Points>(null)
  const matRef = useRef<THREE.ShaderMaterial>(null)
  const smooth = useRef(0)

  // Flat instanced point grid that frames the headline area in world space.
  // 36 × 14 keeps the count under 600 — well below any GPU bottleneck on
  // typical client hardware while reading as a dense field.
  const geometry = useMemo(() => {
    const cols = 36
    const rows = 14
    const total = cols * rows
    const pos = new Float32Array(total * 3)
    const seeds = new Float32Array(total)
    let i = 0
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        pos[i * 3] = (c / (cols - 1) - 0.5) * 6.4
        pos[i * 3 + 1] = (r / (rows - 1) - 0.5) * 2.0
        pos[i * 3 + 2] = 0
        seeds[i] = Math.random()
        i++
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3))
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1))
    return g
  }, [])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPerform: { value: 0 },
      uPixelRatio: {
        value:
          typeof window !== "undefined"
            ? Math.min(window.devicePixelRatio, 2)
            : 1,
      },
    }),
    [],
  )

  useFrame((_, delta) => {
    if (!matRef.current || !meshRef.current) return
    // Exponential smoothing on the scroll-driven progress value so wheel
    // jitter doesn't propagate into uniform noise.
    const k = 1 - Math.pow(0.001, Math.min(delta, 0.05))
    smooth.current += (scrollState.heroProgress - smooth.current) * k * 1.6
    matRef.current.uniforms.uTime.value += delta
    matRef.current.uniforms.uPerform.value = smooth.current
    meshRef.current.rotation.y = smooth.current * 0.45 - 0.225
    meshRef.current.rotation.x = smooth.current * -0.16
  })

  return (
    <points ref={meshRef} geometry={geometry}>
      <shaderMaterial
        ref={matRef}
        vertexShader={VERT}
        fragmentShader={FRAG}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
