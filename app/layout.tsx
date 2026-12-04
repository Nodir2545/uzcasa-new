import { Analytics } from "@vercel/analytics/next"
import type { Metadata, Viewport } from "next"
import { Archivo, Figtree } from "next/font/google"

import { MobileBar } from "@/components/site/mobile-bar"
import { ScrollReveal } from "@/components/site/scroll-reveal"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { SEO_DESCRIPTION, SEO_TITLE, SITE_NAME, housePainterJsonLd, siteOrigin, socialImage } from "@/lib/seo"
import { serializeJsonLd } from "@/lib/structured-data"
import { textSizeScript } from "@/lib/text-size"

import "./globals.css"
import "./motion-feedback.css"
import "./motion-scroll.css"

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-display-family",
  display: "swap",
})

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-body-family",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: { default: SEO_TITLE, template: "%s | UZCASA Painting & Maintenance" },
  description: SEO_DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE_NAME,
    locale: "en_US",
    title: SEO_TITLE,
    description: SEO_DESCRIPTION,
    images: [socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title: SEO_TITLE,
    description: SEO_DESCRIPTION,
    images: [socialImage.url],
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  formatDetection: { telephone: true },
}

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#fdfdfa",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${archivo.variable} ${figtree.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: textSizeScript }} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-ink focus:px-5 focus:py-3 focus:text-card"
        >
          Skip to main content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(housePainterJsonLd) }}
        />
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <MobileBar />
        <ScrollReveal />
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  )
}
