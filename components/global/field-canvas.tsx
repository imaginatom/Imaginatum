"use client"

// FieldCanvas — the persistent R3F canvas.
//
// Two layers always coexist:
//
//   1. <AmbientScene />   — always on. Low-frequency curl-noise field tinted
//                            by the active chapter's chroma, capped at <=0.10
//                            alpha. This is the document's ambient atmosphere
//                            and the colour signature of each chapter.
//
//   2. <SceneSwitch />    — featured scenes (M01 hero-points, M02 work-plane).
//                            Only one is rendered at a
//                            time, gated by `scrollState.activeScene`. They
//                            draw additively over the ambient.
//
// The Specimen rule still holds: featured scenes are rare, signed, and earned.
// The ambient layer is the *substrate* — same role as the dot grid, but in
// chromatic motion instead of static dots.

import { Canvas } from "@react-three/fiber"
import { useEffect, useState, Suspense } from "react"
import { scrollState, type ActiveScene } from "@/lib/scroll-state"
import { AmbientScene } from "@/components/scenes/ambient-scene"
import { HeroPointsScene } from "@/components/scenes/hero-points-scene"

function SceneSwitch() {
  // We poll scrollState.activeScene rather than subscribing because the
  // scrollState singleton has no event emitter — mutations come from
  // GSAP ScrollTrigger callbacks. A 60Hz poll is fine: it's ~one read/frame.
  const [scene, setScene] = useState<ActiveScene>(scrollState.activeScene)

  useEffect(() => {
    let raf = 0
    const tick = () => {
      if (scrollState.activeScene !== scene) {
        setScene(scrollState.activeScene)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [scene])

  if (scene === "hero-points") return <HeroPointsScene />

  // M02 / M03 land in dedicated slices. Until they do, the registry simply
  // renders nothing for those names — the ambient layer carries the chapter.
  return null
}

export function FieldCanvas() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0"
      style={{ zIndex: 0 }}
    >
      <Canvas
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        dpr={[1, 2]}
        frameloop="always"
        camera={{ position: [0, 0, 4.2], fov: 45, near: 0.1, far: 50 }}
      >
        <Suspense fallback={null}>
          <AmbientScene />
          <SceneSwitch />
        </Suspense>
      </Canvas>
    </div>
  )
}
