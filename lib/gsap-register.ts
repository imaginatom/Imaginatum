import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { CustomEase } from "gsap/CustomEase"
import { Flip } from "gsap/Flip"
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin"

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, CustomEase, Flip, DrawSVGPlugin)
}

export { gsap, ScrollTrigger, CustomEase, Flip, DrawSVGPlugin }
