import { contact } from "@/lib/content"
import { HomeHero } from "@/components/home-hero"
import { ServicesSection } from "@/components/services-section"
import { ProofOfWork } from "@/components/proof-of-work"
import { WhyChoose } from "@/components/why-choose"
import { HowItWorks } from "@/components/how-it-works"
import { HomeTestimonials } from "@/components/home-testimonials"
import { HomeContact } from "@/components/home-contact"
import { ArrowRight } from "lucide-react"
import { Instagram, Facebook, TikTok } from "@/components/social-icons"

export default function HomePage() {
  return (
    <main className="font-inter min-h-screen overflow-hidden bg-[#fffdf8] text-[#30261f]">
      <header className="sticky top-0 z-50 border-b border-[#30261f]/8 bg-[#fffdf8]/92 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
          <a href="#top" className="font-poppins text-2xl font-semibold tracking-[-0.04em]" aria-label="UZCASA home">
            UZCASA<span className="text-[#b85f42]">.</span>
          </a>
          <nav aria-label="Primary navigation" className="hidden items-center gap-8 text-sm font-medium text-[#6f6258] md:flex">
            <a href="#services" className="transition-colors hover:text-[#235b57]">Services</a>
            <a href="#work" className="transition-colors hover:text-[#235b57]">Our work</a>
            <a href="#process" className="transition-colors hover:text-[#235b57]">Process</a>
            <a href="#reviews" className="transition-colors hover:text-[#235b57]">Reviews</a>
          </nav>
          <a href="#contact" className="inline-flex items-center gap-2 rounded-full bg-[#235b57] px-5 py-2.5 text-sm font-semibold text-[#fffdf8] shadow-sm transition-colors hover:bg-[#1b4946] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235b57]">
            <span className="hidden sm:inline">Get a free quote</span><span className="sm:hidden">Free quote</span>
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </header>

      <HomeHero />

      <ServicesSection />

      <ProofOfWork />

      <WhyChoose />

      <HowItWorks />

      <HomeTestimonials />

      <HomeContact />

      <footer className="bg-[#fffdf8] py-9">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-5 text-center text-sm text-[#6f6258] sm:px-8 md:flex-row md:text-left lg:px-10">
          <a href="#top" className="font-poppins text-xl font-semibold text-[#30261f]">UZCASA<span className="text-[#b85f42]">.</span></a>
          <p>© {new Date().getFullYear()} UZCASA Painting &amp; Maintenance</p>
          <div className="flex gap-2">{[{ href: contact.instagram, icon: Instagram, label: "Instagram" }, { href: contact.facebook, icon: Facebook, label: "Facebook" }, { href: contact.tiktok, icon: TikTok, label: "TikTok" }].map((social) => <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={social.label} className="flex h-9 w-9 items-center justify-center rounded-full border border-[#30261f]/10 transition-colors hover:bg-[#f7f1e7]"><social.icon className="h-4 w-4" /></a>)}</div>
        </div>
      </footer>
    </main>
  )
}
