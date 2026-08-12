import { ArrowRight } from "lucide-react"

import { HomeContact } from "@/components/home-contact"
import { HomeHero } from "@/components/home-hero"
import { HomeTestimonials } from "@/components/home-testimonials"
import { HowItWorks } from "@/components/how-it-works"
import { MobileContactBar } from "@/components/mobile-contact-bar"
import { MobileHeaderNav } from "@/components/mobile-header-nav"
import { ProofOfWork } from "@/components/proof-of-work"
import { ServicesSection } from "@/components/services-section"
import { Facebook, Instagram, TikTok } from "@/components/social-icons"
import { WhyChoose } from "@/components/why-choose"
import { contact } from "@/lib/content"
import { housePainterJsonLd } from "@/lib/seo"
import { serializeJsonLd } from "@/lib/structured-data"

export default function HomePage() {
  return (
    <div className="font-inter min-h-screen overflow-hidden bg-[#fcfbf8] text-[#30261f]">
      <a
        href="#main-content"
        className="sr-only fixed left-4 top-4 z-[70] rounded-full bg-[#235b57] px-4 py-3 text-sm font-semibold text-white focus:not-sr-only focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b85f42]"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-50 border-b border-[#30261f]/8 bg-[#fcfbf8]/94 backdrop-blur-md">
        <div className="relative mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
          <a href="#top" className="font-poppins inline-flex min-h-11 items-center text-2xl font-semibold tracking-[-0.04em]" aria-label="UZCASA home">
            UZCASA<span className="text-[#b85f42]">.</span>
          </a>
          <nav aria-label="Primary navigation" className="hidden items-center gap-8 text-sm font-medium text-[#6f6258] md:flex">
            <a href="#services" className="transition-colors hover:text-[#235b57]">Services</a>
            <a href="#work" className="transition-colors hover:text-[#235b57]">Our work</a>
            <a href="#process" className="transition-colors hover:text-[#235b57]">Process</a>
            <a href="#reviews" className="transition-colors hover:text-[#235b57]">Reviews</a>
          </nav>
          <a href="#contact" className="hidden min-h-11 items-center gap-2 rounded-full bg-[#235b57] px-5 text-sm font-semibold text-[#fffdf8] shadow-sm transition-colors hover:bg-[#1b4946] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235b57] md:inline-flex">
            Get a free quote
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <MobileHeaderNav />
        </div>
      </header>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(housePainterJsonLd),
        }}
      />

      <main id="main-content" tabIndex={-1}>
        <HomeHero />
        <ServicesSection />
        <ProofOfWork />
        <WhyChoose />
        <HowItWorks />
        <HomeTestimonials />
        <HomeContact />
      </main>

      <footer className="bg-[#fcfbf8] py-7 sm:py-9">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 text-center text-sm text-[#6f6258] sm:gap-5 sm:px-8 md:flex-row md:text-left lg:px-10">
          <a href="#top" className="font-poppins text-xl font-semibold text-[#30261f]" aria-label="UZCASA home">UZCASA<span className="text-[#b85f42]">.</span></a>
          <p>© {new Date().getFullYear()} UZCASA Painting &amp; Maintenance</p>
          <div className="flex gap-2">{[{ href: contact.instagram, icon: Instagram, label: "Instagram" }, { href: contact.facebook, icon: Facebook, label: "Facebook" }, { href: contact.tiktok, icon: TikTok, label: "TikTok" }].map((social) => <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={`Follow UZCASA on ${social.label}`} className="flex h-11 w-11 items-center justify-center rounded-full border border-[#30261f]/10 transition-colors hover:bg-[#f2f1ec] md:h-9 md:w-9"><social.icon className="h-4 w-4" /></a>)}</div>
        </div>
      </footer>

      <MobileContactBar />
    </div>
  )
}
