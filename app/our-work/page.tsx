import type { Metadata } from "next"

import { MobileContactBar } from "@/components/mobile-contact-bar"
import { PortfolioProjectCard } from "@/components/portfolio-project-card"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { SiteSkipLink } from "@/components/site-skip-link"
import {
  featuredPortfolioProject,
  portfolioProjects,
} from "@/lib/portfolio-projects"

export const metadata: Metadata = {
  title: "Our Work | UZCASA Painting & Home Maintenance",
  description:
    "Explore representative UZCASA painting, drywall repair, pressure washing, decorative tile painting, and home maintenance projects.",
  alternates: { canonical: "/our-work" },
  openGraph: {
    type: "website",
    url: "/our-work",
    title: "Our Work | UZCASA Painting & Home Maintenance",
    description:
      "Explore representative UZCASA painting, repair, cleaning, and maintenance projects.",
    images: [
      {
        url: featuredPortfolioProject.after.src,
        alt: featuredPortfolioProject.after.alt,
      },
    ],
  },
}

export default function OurWorkPage() {
  return (
    <div className="font-inter min-h-screen overflow-hidden bg-[#fcfbf8] pb-20 text-[#30261f] md:pb-0">
      <SiteSkipLink />
      <SiteHeader />

      <main id="main-content" tabIndex={-1}>
        <section
          aria-labelledby="our-work-heading"
          className="py-14 sm:py-20 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
            <div className="max-w-3xl">
              <h1
                id="our-work-heading"
                className="font-poppins text-balance text-[2.5rem] font-semibold leading-[1.02] tracking-[-0.04em] text-[#30261f] sm:text-5xl lg:text-6xl"
              >
                Our work
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-[#6f6258] sm:text-lg sm:leading-8">
                Explore painting, repair, cleaning, and maintenance projects
                through the details that shape each finished result.
              </p>
              <p className="mt-6 border-l-2 border-[#b85f42] pl-4 text-sm leading-6 text-[#6f6258]">
                Representative project imagery and sample reviews will be
                replaced with verified UZCASA work.
              </p>
            </div>

            <div className="mt-12 grid gap-x-7 gap-y-12 md:grid-cols-2 lg:mt-16 lg:gap-x-10 lg:gap-y-16">
              {portfolioProjects.map((project, index) => (
                <PortfolioProjectCard
                  key={project.slug}
                  project={project}
                  headingLevel={2}
                  loading={index === 0 ? "eager" : "lazy"}
                  sizes="(min-width: 1280px) 580px, (min-width: 768px) calc(50vw - 3.5rem), calc(100vw - 2.5rem)"
                />
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <MobileContactBar alwaysVisible quoteHref="/#contact" />
    </div>
  )
}
