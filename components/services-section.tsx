import { ArrowRight } from "lucide-react"

import { homeServices } from "@/lib/content"

export function ServicesSection() {
  const FeaturedIcon = homeServices.featured.icon

  return (
    <section id="services" aria-labelledby="services-heading" className="bg-[#fcfbf8] py-16 sm:py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-3xl">
          <h2 id="services-heading" className="font-poppins text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-4xl lg:text-5xl">
            One trusted team for the work your home needs
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-7 text-[#6f6258]">
            Painting is our specialty, backed by reliable repairs and maintenance for the rest of your home.
          </p>
        </div>

        <div className="mt-9 grid gap-8 sm:mt-12 lg:grid-cols-[0.86fr_1.14fr] lg:gap-12">
          <article className="flex min-h-72 flex-col justify-between rounded-2xl bg-[#235b57] p-6 text-[#fcfbf8] sm:min-h-88 sm:p-8 lg:min-h-104 lg:p-10">
            <FeaturedIcon
              className="h-7 w-7 text-[#e8b39f]"
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <div className="mt-12 max-w-md">
              <h3 className="font-poppins text-2xl font-semibold leading-tight tracking-[-0.025em] sm:text-4xl">
                {homeServices.featured.title}
              </h3>
              <p className="mt-4 max-w-sm text-base leading-7 text-[#fcfbf8]/72">
                {homeServices.featured.description}
              </p>
            </div>
          </article>

          <div data-service-list className="grid border-t border-[#30261f]/10 sm:grid-cols-2">
            {homeServices.supporting.map((service, index) => {
              const ServiceIcon = service.icon

              return (
                <article
                  key={service.title}
                  className={`border-b border-[#30261f]/10 py-6 sm:min-h-48 sm:p-7 ${
                    index % 2 === 1 ? "sm:border-l sm:border-[#30261f]/10" : ""
                  }`}
                >
                  <ServiceIcon
                    className="h-5 w-5 text-[#b85f42]"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <h3 className="font-poppins mt-6 text-[1.1875rem] font-semibold leading-tight tracking-[-0.02em] text-[#30261f] sm:text-[1.375rem]">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[#6f6258] sm:mt-3">
                    {service.description}
                  </p>
                </article>
              )
            })}
          </div>
        </div>

        <article className="mt-8 grid items-center gap-5 border-t border-[#30261f]/12 pt-7 sm:grid-cols-[1fr_auto] sm:pt-8 lg:ml-[calc(43%+1.5rem)]">
          <div>
            <h3 className="font-poppins text-xl font-semibold tracking-[-0.02em] text-[#30261f] sm:text-2xl">
              {homeServices.additional.title}
            </h3>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6f6258]">
              {homeServices.additional.description}
            </p>
          </div>
          <a
            href="#contact"
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[#30261f]/12 bg-[#fcfbf8] px-5 text-sm font-semibold text-[#235b57] transition-colors hover:border-[#235b57]/30 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235b57] sm:w-auto"
          >
            Get a Free Quote
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </article>
      </div>
    </section>
  )
}
