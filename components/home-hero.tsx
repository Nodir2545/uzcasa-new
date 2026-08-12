import Image from "next/image"
import { ArrowRight, Check, Phone } from "lucide-react"

import { contact, homeHero } from "@/lib/content"

export function HomeHero() {
  return (
    <section id="top" className="bg-[#f7f1e7]">
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-14 lg:px-10 lg:py-10 xl:py-12">
        <div className="grid items-center gap-7 sm:gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-12 xl:gap-16">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#b85f42]">
              {homeHero.eyebrow}
            </p>
            <h1 className="font-poppins mt-4 text-balance text-[2.5rem] font-semibold leading-[0.96] tracking-[-0.04em] text-[#30261f] min-[380px]:text-[2.75rem] sm:mt-5 sm:text-6xl sm:leading-[0.98] lg:text-5xl 2xl:text-[3.5rem]">
              {homeHero.title}
            </h1>
            <p className="mt-4 max-w-lg text-pretty text-base leading-7 text-[#6f6258] sm:mt-6 sm:text-lg sm:leading-8">
              {homeHero.description}
            </p>
            <div className="mt-6 grid grid-cols-1 gap-2.5 min-[390px]:grid-cols-[1.18fr_0.82fr] sm:mt-8 sm:flex sm:gap-3">
              <a
                href="#contact"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#b85f42] px-4 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(184,95,66,0.2)] transition-colors hover:bg-[#a65138] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b85f42] sm:min-h-13 sm:w-auto sm:px-7"
              >
                Get a Free Quote
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={contact.phoneHref}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[#30261f]/15 bg-[#fffdf8]/60 px-4 text-sm font-semibold text-[#30261f] transition-colors hover:bg-[#fffdf8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235b57] sm:min-h-13 sm:w-auto sm:px-7"
              >
                <Phone className="h-4 w-4 text-[#235b57]" aria-hidden="true" />
                Call Now
              </a>
            </div>
          </div>

          <div className="overflow-hidden rounded-[1.5rem] bg-[#d9cbbd] shadow-[0_20px_50px_rgba(48,38,31,0.14)] sm:rounded-[2rem] lg:shadow-[0_28px_70px_rgba(48,38,31,0.16)]">
            <Image
              src={homeHero.image.src}
              alt={homeHero.image.alt}
              width={homeHero.image.width}
              height={homeHero.image.height}
              priority
              sizes="(min-width: 1280px) 650px, (min-width: 1024px) 54vw, (min-width: 640px) calc(100vw - 4rem), calc(100vw - 2.5rem)"
              className="aspect-[16/10] w-full object-cover object-center sm:aspect-[4/3] lg:aspect-[5/4]"
            />
          </div>
        </div>

        <ul
          aria-label="Service assurances"
          className="mt-5 grid grid-cols-3 border-t border-[#30261f]/10 text-center text-[10px] font-semibold leading-4 text-[#235b57] sm:mt-8 sm:text-xs"
        >
          {homeHero.trustSignals.map((signal) => (
            <li
              key={signal}
              className="flex min-h-11 items-center justify-center gap-1 border-r border-[#30261f]/10 px-1.5 py-2.5 last:border-r-0 sm:min-h-12 sm:gap-2 sm:px-2 sm:py-3"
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
