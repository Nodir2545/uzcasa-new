import Image from "next/image"
import { ArrowRight, Check, Phone } from "lucide-react"

import { contact, homeHero } from "@/lib/content"

export function HomeHero() {
  return (
    <section id="top" className="bg-[#f7f1e7]">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-10 lg:py-10 xl:py-12">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-12 xl:gap-16">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#b85f42]">
              {homeHero.eyebrow}
            </p>
            <h1 className="font-poppins mt-5 text-balance text-5xl font-semibold leading-[0.98] tracking-[-0.04em] text-[#30261f] sm:text-6xl lg:text-5xl 2xl:text-[3.5rem]">
              {homeHero.title}
            </h1>
            <p className="mt-6 max-w-lg text-pretty text-lg leading-8 text-[#6f6258]">
              {homeHero.description}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href="#contact"
                className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-[#b85f42] px-7 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(184,95,66,0.2)] transition-colors hover:bg-[#a65138] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b85f42] sm:w-auto"
              >
                Get a Free Quote
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={contact.phoneHref}
                className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-full border border-[#30261f]/15 bg-[#fffdf8]/60 px-7 text-sm font-semibold text-[#30261f] transition-colors hover:bg-[#fffdf8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235b57] sm:w-auto"
              >
                <Phone className="h-4 w-4 text-[#235b57]" aria-hidden="true" />
                Call Now
              </a>
            </div>
          </div>

          <div className="overflow-hidden rounded-[2rem] bg-[#d9cbbd] shadow-[0_28px_70px_rgba(48,38,31,0.16)]">
            <Image
              src={homeHero.image.src}
              alt={homeHero.image.alt}
              width={homeHero.image.width}
              height={homeHero.image.height}
              priority
              sizes="(min-width: 1280px) 650px, (min-width: 1024px) 54vw, (min-width: 640px) calc(100vw - 4rem), calc(100vw - 2.5rem)"
              className="aspect-[4/3] w-full object-cover object-center lg:aspect-[5/4]"
            />
          </div>
        </div>

        <ul
          aria-label="Service assurances"
          className="mt-8 grid grid-cols-3 border-t border-[#30261f]/10 text-center text-[11px] font-semibold text-[#235b57] sm:text-xs"
        >
          {homeHero.trustSignals.map((signal) => (
            <li
              key={signal}
              className="flex min-h-12 items-center justify-center gap-1.5 border-r border-[#30261f]/10 px-2 py-3 last:border-r-0 sm:gap-2"
            >
              <Check className="h-3.5 w-3.5 shrink-0 text-[#b85f42]" aria-hidden="true" />
              <span>{signal}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
