import { HomeContact } from "@/components/home-contact"
import { HomeHero } from "@/components/home-hero"
import { HomeTestimonials } from "@/components/home-testimonials"
import { HowItWorks } from "@/components/how-it-works"
import { MobileContactBar } from "@/components/mobile-contact-bar"
import { ProofOfWork } from "@/components/proof-of-work"
import { ServicesSection } from "@/components/services-section"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { SiteSkipLink } from "@/components/site-skip-link"
import { WhyChoose } from "@/components/why-choose"
import { housePainterJsonLd } from "@/lib/seo"
import { serializeJsonLd } from "@/lib/structured-data"

export default function HomePage() {
  return (
    <div className="font-inter min-h-screen overflow-hidden bg-[#fcfbf8] text-[#30261f]">
      <SiteSkipLink />
      <SiteHeader />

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

      <SiteFooter />

      <MobileContactBar />
    </div>
  )
}
