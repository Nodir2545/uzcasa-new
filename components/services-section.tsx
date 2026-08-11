import { ArrowRight } from "lucide-react"

import { homeServices } from "@/lib/content"

export function ServicesSection() {
  const FeaturedIcon = homeServices.featured.icon
  const AdditionalIcon = homeServices.additional.icon

  return (
    <section id="services" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b85f42]">
            What we do
          </p>
          <h2 className="font-poppins mt-4 text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-5xl">
            One trusted team for the work your home needs
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-7 text-[#6f6258]">
            Painting is our specialty, backed by reliable repairs and maintenance for the rest of your home.
          </p>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-[0.86fr_1.14fr]">
          <article className="flex min-h-80 flex-col justify-between rounded-2xl border border-[#235b57] bg-[#235b57] p-7 text-[#fffdf8] shadow-[0_18px_40px_rgba(35,91,87,0.14)] sm:min-h-88 sm:p-8 lg:min-h-108 lg:p-10">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#fffdf8]/15 bg-[#fffdf8]/8 text-[#e8b39f]">
              <FeaturedIcon className="h-6 w-6" strokeWidth={1.6} aria-hidden="true" />
            </span>
            <div className="max-w-md">
              <h3 className="font-poppins text-3xl font-semibold leading-tight tracking-[-0.025em] sm:text-4xl">
                {homeServices.featured.title}
              </h3>
              <p className="mt-4 max-w-sm text-base leading-7 text-[#fffdf8]/72">
                {homeServices.featured.description}
              </p>
            </div>
          </article>

          <div className="grid gap-4 sm:grid-cols-2">
            {homeServices.supporting.map((service) => {
              const ServiceIcon = service.icon

              return (
                <article
                  key={service.title}
                  className="flex flex-col rounded-2xl border border-[#30261f]/8 bg-[#f7f1e7]/55 p-6 sm:min-h-52 sm:p-7"
                >
                  <ServiceIcon
                    className="h-6 w-6 text-[#b85f42]"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <div className="mt-8">
                    <h3 className="font-poppins text-xl font-semibold leading-tight tracking-[-0.02em] text-[#30261f] sm:text-[1.375rem]">
                      {service.title}
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-[#6f6258]">
                      {service.description}
                    </p>
                  </div>
                </article>
              )
            })}
          </div>

          <article className="grid items-center gap-5 rounded-2xl border border-[#b85f42]/20 bg-[#b85f42]/[0.06] p-6 sm:grid-cols-[auto_1fr_auto] sm:p-7 lg:col-span-2">
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#b85f42]/18 bg-[#fffdf8] text-[#b85f42]">
              <AdditionalIcon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-poppins text-2xl font-semibold tracking-[-0.02em] text-[#30261f]">
                {homeServices.additional.title}
              </h3>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6f6258]">
                {homeServices.additional.description}
              </p>
            </div>
            <a
              href="#contact"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-[#30261f]/12 bg-[#fffdf8] px-5 text-sm font-semibold text-[#235b57] transition-colors hover:border-[#235b57]/30 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235b57] sm:w-auto"
            >
              Get a Free Quote
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </article>
        </div>
      </div>
    </section>
  )
}
