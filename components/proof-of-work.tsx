import { ArrowRight } from "lucide-react"

import { BeforeAfter } from "@/components/before-after"
import { PortfolioProjectCard } from "@/components/portfolio-project-card"
import {
  featuredPortfolioProject,
  homepagePortfolioProjects,
} from "@/lib/portfolio-projects"

export function ProofOfWork() {
  const feature = featuredPortfolioProject

  return (
    <section id="work" aria-labelledby="work-heading" className="bg-[#f2f1ec] py-16 sm:py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b85f42]">
            Proof of work
          </p>
          <h2 id="work-heading" className="font-poppins mt-4 text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-4xl lg:text-5xl">
            See the care behind every transformation
          </h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-[#6f6258]">
            Drag to compare the featured project, then explore more finished work.
          </p>
        </div>

        <figure className="mt-9 sm:mt-14">
          <BeforeAfter
            before={feature.before.src}
            after={feature.after.src}
            alt={`${feature.title} representative ${feature.category.toLowerCase()} project`}
            aspectClassName="aspect-[4/3] lg:aspect-[16/10]"
            className="shadow-[0_22px_54px_rgba(48,38,31,0.11)]"
            rounded="rounded-[1.25rem] sm:rounded-[1.5rem]"
            sizes="(min-width: 1280px) 1200px, (min-width: 768px) calc(100vw - 5rem), calc(100vw - 2.5rem)"
          />
          <figcaption className="mt-5 grid gap-5 sm:mt-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#b85f42]">
                {feature.category}
              </p>
              <h3 className="font-poppins mt-2 text-xl font-semibold tracking-[-0.025em] sm:text-3xl">
                {feature.title}
              </h3>
              <p className="mt-3 text-sm leading-6 text-[#6f6258] sm:max-w-xl sm:text-base sm:leading-7">
                {feature.summary}
              </p>
            </div>
            <a
              href="/our-work"
              className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full border border-[#30261f]/15 px-5 text-sm font-semibold text-[#30261f] transition-colors hover:border-[#235b57]/35 hover:bg-[#fcfbf8] hover:text-[#235b57] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235b57]"
            >
              View all projects
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </figcaption>
        </figure>

        <div className="uz-scrollbar-none -mx-5 mt-10 flex snap-x snap-mandatory items-start gap-4 overflow-x-auto px-5 pb-3 md:mx-0 md:mt-14 md:grid md:grid-cols-2 md:items-start md:gap-6 md:overflow-visible md:px-0 md:pb-0 lg:gap-8">
          {homepagePortfolioProjects.map((project) => (
            <PortfolioProjectCard
              key={project.slug}
              project={project}
              headingLevel={3}
              compact
              sizes="(min-width: 1280px) 580px, (min-width: 768px) calc(50vw - 3.5rem), 82vw"
              className="w-[82vw] max-w-[22rem] shrink-0 snap-start md:w-auto md:max-w-none"
            />
          ))}
        </div>
      </div>
    </section>
  )
}
