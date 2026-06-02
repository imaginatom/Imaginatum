import type { Metadata, Viewport } from "next"
import { Geist, JetBrains_Mono, Cormorant_Garamond } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { SmoothScrollProvider } from "@/components/providers/smooth-scroll"
import { Cursor } from "@/components/global/cursor"
import { Nav } from "@/components/global/nav"
import { ReactScan } from "@/components/dev/react-scan"
import { GridOverlay } from "@/components/dev/grid-overlay"

// PP Neue Montreal fallback — Geist Sans (per spec)
const display = Geist({
  subsets: ["latin"],
  variable: "--font-display",
})
// PP Editorial New italic fallback — Cormorant Garamond italic (per spec)
const editorial = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-editorial",
  style: ["italic"],
  weight: ["400", "500"],
})
// JetBrains Mono — labels, version numbers, meta
const monoUi = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono-ui",
})

export const metadata: Metadata = {
  title: "Imaginatum Studio — Développement web sur mesure, Île-de-France",
  description:
    "Studio de développement web indépendant à Franconville (95). Sites vitrines, plateformes sur mesure et expériences WebGL pour marques exigeantes.",
  generator: "v0.app",
  metadataBase: new URL("https://imaginatum.studio"),
  openGraph: {
    title: "Imaginatum Studio",
    description:
      "Studio de développement web indépendant à Franconville (95). Sites vitrines, plateformes sur mesure et expériences WebGL.",
    type: "website",
    locale: "fr_FR",
  },
}

export const viewport: Viewport = {
  themeColor: "#08090A",
  width: "device-width",
  initialScale: 1,
  userScalable: true,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr" className={`${display.variable} ${editorial.variable} ${monoUi.variable}`}>
      <body className="font-sans antialiased">
        {process.env.NODE_ENV === "development" && <GridOverlay />}
        <SmoothScrollProvider>
          <div
            aria-hidden
            className="pointer-events-none fixed inset-0"
            style={{ zIndex: 5, background: "rgba(8, 9, 10, 0.55)" }}
          />
          <Cursor />
          <Nav />
          <main id="top" className="relative z-10">
            {children}
          </main>
        </SmoothScrollProvider>
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  )
}
