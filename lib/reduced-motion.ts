// lib/reduced-motion.ts
// One canonical reduced-motion check used by every section.
// Returning a boolean keeps callers ergonomic (just `if (reducedMotion()) return`).

const MQ = "(prefers-reduced-motion: reduce)"

export function reducedMotion(): boolean {
  if (typeof window === "undefined") return false
  return window.matchMedia(MQ).matches
}

// Subscribe — returns an unsubscribe fn. Used by the canvas registry to
// short-circuit any active scene when the user toggles the OS-level setting.
export function onReducedMotionChange(cb: (reduced: boolean) => void): () => void {
  if (typeof window === "undefined") return () => {}
  const mq = window.matchMedia(MQ)
  const handler = (e: MediaQueryListEvent) => cb(e.matches)
  mq.addEventListener("change", handler)
  return () => mq.removeEventListener("change", handler)
}
