import { Check } from "lucide-react"

import { homeTrust } from "@/lib/content"

export function WhyChoose() {
  return (
    <section aria-labelledby="why-choose-heading" className="bg-[#fcfbf8] py-16 sm:py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl">
          <h2 id="why-choose-heading" className="font-poppins text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-4xl lg:text-5xl">
            Why Choose UZCASA
          </h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-[#6f6258]">
            Thoughtful work, clear communication, and respect for your home from start to finish.
          </p>
        </div>

        <div className="mt-9 grid gap-8 sm:mt-12 md:grid-cols-2 md:gap-0">
          <article className="rounded-2xl bg-[#235b57] p-6 text-[#fcfbf8] sm:p-8 lg:p-10">
            <p className="text-sm font-semibold text-[#e8b39f]">Craftsmanship</p>
            <ul className="mt-4">
              {homeTrust.craftsmanship.map((item, index) => (
                <li
                  key={item.title}
                  className={`grid grid-cols-[auto_1fr] gap-3 py-4 sm:gap-4 sm:py-5 ${
                    index === 0 ? "" : "border-t border-[#fcfbf8]/12"
                  }`}
                >
                  <Check className="mt-1 h-4 w-4 text-[#e8b39f]" strokeWidth={1.8} aria-hidden="true" />
                  <div>
                    <h3 className="font-poppins text-[1.0625rem] font-semibold tracking-[-0.015em] sm:text-lg">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-6 text-[#fcfbf8]/72 sm:mt-2">
                      {item.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </article>

          <article className="border-t border-[#30261f]/12 pt-7 md:border-l md:border-t-0 md:py-4 md:pl-10 lg:pl-14">
            <p className="text-sm font-semibold text-[#b85f42]">Service</p>
            <ul className="mt-4">
              {homeTrust.service.map((item, index) => (
                <li
                  key={item.title}
                  className={`grid grid-cols-[auto_1fr] gap-3 py-4 sm:gap-4 sm:py-5 ${
                    index === 0 ? "" : "border-t border-[#30261f]/10"
                  }`}
                >
                  <Check className="mt-1 h-4 w-4 text-[#b85f42]" strokeWidth={1.8} aria-hidden="true" />
                  <div>
                    <h3 className="font-poppins text-[1.0625rem] font-semibold tracking-[-0.015em] text-[#30261f] sm:text-lg">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-6 text-[#6f6258] sm:mt-2">
                      {item.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  )
}
