import type { Metadata } from "next"
import Image from "next/image"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowRight } from "lucide-react"

import { BeforeAfter } from "@/components/before-after"
import { MobileContactBar } from "@/components/mobile-contact-bar"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { SiteSkipLink } from "@/components/site-skip-link"
import {
  getPortfolioProject,
  portfolioProjects,
} from "@/lib/portfolio-projects"

type Props = {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return portfolioProjects.map((project) => ({ slug: project.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const project = getPortfolioProject(slug)

  if (!project) return {}

  const title = `${project.title} | UZCASA Work`
  const canonical = `/our-work/${project.slug}`

  return {
    title,
    description: project.summary,
    alternates: { canonical },
    openGraph: {
      type: "article",
      url: canonical,
      title,
      description: project.summary,
      images: [{ url: project.after.src, alt: project.after.alt }],
    },
  }
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params
  const project = getPortfolioProject(slug)

  if (!project) notFound()

  const projectIndex = portfolioProjects.findIndex(
    (item) => item.slug === project.slug,
  )
  const previousProject =
    portfolioProjects[
      (projectIndex - 1 + portfolioProjects.length) % portfolioProjects.length
    ]
  const nextProject =
    portfolioProjects[(projectIndex + 1) % portfolioProjects.length]

  return (
    <div className="font-inter min-h-screen overflow-hidden bg-[#fcfbf8] pb-20 text-[#30261f] md:pb-0">
      <SiteSkipLink />
      <SiteHeader />

      <main id="main-content" tabIndex={-1}>
        <article>
          <header className="bg-[#f2f1ec] py-12 sm:py-16 lg:py-20">
            <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
              <a
                href="/our-work"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#235b57] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#235b57]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to all projects
              </a>
              <div className="mt-8 max-w-4xl sm:mt-10">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b85f42]">
                  {project.category}
                </p>
                <h1 className="font-poppins mt-4 text-balance text-[2.4rem] font-semibold leading-[1.03] tracking-[-0.04em] sm:text-5xl lg:text-6xl">
                  {project.title}
                </h1>
                <p className="mt-5 max-w-2xl text-base leading-7 text-[#6f6258] sm:text-lg sm:leading-8">
                  {project.summary}
                </p>
              </div>

              <figure className="mt-10 sm:mt-14">
                <BeforeAfter
                  before={project.before.src}
                  after={project.after.src}
                  alt={`${project.title} ${project.category.toLowerCase()} transformation`}
                  aspectClassName="aspect-[4/3] lg:aspect-[16/10]"
                  rounded="rounded-[1.25rem] sm:rounded-[1.5rem]"
                  loading="eager"
                  sizes="(min-width: 1280px) 1200px, (min-width: 768px) calc(100vw - 5rem), calc(100vw - 2.5rem)"
                  className="shadow-[0_22px_54px_rgba(48,38,31,0.11)]"
                />
                <figcaption className="mt-4 text-sm leading-6 text-[#6f6258]">
                  Drag the handle to compare the representative project before
                  and after.
                </figcaption>
              </figure>
            </div>
          </header>

          <section
            aria-labelledby="project-details-heading"
            className="py-16 sm:py-20 lg:py-24"
          >
            <div className="mx-auto grid max-w-7xl gap-9 px-5 sm:px-8 lg:grid-cols-[0.62fr_1.38fr] lg:gap-16 lg:px-10">
              <div>
                <h2
                  id="project-details-heading"
                  className="font-poppins text-3xl font-semibold tracking-[-0.03em] sm:text-4xl"
                >
                  Project details
                </h2>
                <p className="mt-4 max-w-sm text-sm leading-6 text-[#6f6258] sm:text-base sm:leading-7">
                  A concise look at the condition, work, and finished result.
                </p>
              </div>
              <dl className="border-t border-[#30261f]/15">
                {[
                  ["Initial condition", project.condition],
                  ["Work completed", project.workCompleted],
                  ["Finished result", project.result],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="grid gap-2 border-b border-[#30261f]/15 py-6 sm:grid-cols-[10rem_1fr] sm:gap-8 sm:py-7"
                  >
                    <dt className="text-sm font-semibold text-[#30261f]">
                      {label}
                    </dt>
                    <dd className="text-sm leading-6 text-[#6f6258] sm:text-base sm:leading-7">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <section
            aria-labelledby="project-gallery-heading"
            className="bg-[#f2f1ec] py-16 sm:py-20 lg:py-24"
          >
            <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
              <h2
                id="project-gallery-heading"
                className="font-poppins text-3xl font-semibold tracking-[-0.03em] sm:text-4xl"
              >
                A closer look
              </h2>
              <div className="mt-8 grid gap-5 md:grid-cols-2 lg:mt-10 lg:gap-8">
                {project.gallery.map((image, index) => (
                  <figure key={`${image.src}-${index}`}>
                    <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-[#d9cbbd] sm:rounded-[1.5rem]">
                      <Image
                        src={image.src}
                        alt={image.alt}
                        fill
                        sizes="(min-width: 1280px) 580px, (min-width: 768px) calc(50vw - 3.5rem), calc(100vw - 2.5rem)"
                        loading="lazy"
                        className="object-cover"
                      />
                    </div>
                  </figure>
                ))}
              </div>
            </div>
          </section>

          <section
            aria-labelledby="project-review-heading"
            className="bg-[#235b57] py-16 text-[#fffdf8] sm:py-20 lg:py-24"
          >
            <div className="mx-auto grid max-w-7xl items-center gap-9 px-5 sm:px-8 md:grid-cols-2 lg:gap-16 lg:px-10">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-[#1b4946] sm:rounded-[1.5rem]">
                <Image
                  src={project.after.src}
                  alt={project.after.alt}
                  fill
                  sizes="(min-width: 1280px) 580px, (min-width: 768px) calc(50vw - 3.5rem), calc(100vw - 2.5rem)"
                  loading="lazy"
                  className="object-cover"
                />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e8b39f]">
                  Sample review
                </p>
                <h2 id="project-review-heading" className="sr-only">
                  Project review
                </h2>
                <blockquote className="font-poppins mt-5 text-balance text-2xl font-medium leading-[1.35] tracking-[-0.025em] sm:text-3xl">
                  &ldquo;{project.review.quote}&rdquo;
                </blockquote>
                <cite className="mt-6 block text-sm not-italic text-[#fffdf8]/75">
                  {project.review.attribution}
                </cite>
              </div>
            </div>
          </section>

          <section
            aria-labelledby="project-cta-heading"
            className="py-14 sm:py-16"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
              <div>
                <h2
                  id="project-cta-heading"
                  className="font-poppins text-2xl font-semibold tracking-[-0.03em] sm:text-3xl"
                >
                  Have a project in mind?
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#6f6258] sm:text-base">
                  Tell us what your home needs and request a free estimate.
                </p>
              </div>
              <a
                href="/#contact"
                className="inline-flex min-h-12 w-fit items-center gap-2 rounded-full bg-[#b85f42] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#9f4f36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b85f42]"
              >
                Get a Free Quote
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </section>

          <nav
            aria-label="Browse projects"
            className="border-t border-[#30261f]/10"
          >
            <div className="mx-auto grid max-w-7xl divide-y divide-[#30261f]/10 px-5 sm:px-8 md:grid-cols-2 md:divide-x md:divide-y-0 lg:px-10">
              <a
                href={`/our-work/${previousProject.slug}`}
                className="group py-7 pr-5 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#235b57] md:py-9"
              >
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6f6258]">
                  Previous project
                </span>
                <span className="font-poppins mt-2 block text-lg font-semibold tracking-[-0.02em] transition-colors group-hover:text-[#235b57]">
                  {previousProject.title}
                </span>
              </a>
              <a
                href={`/our-work/${nextProject.slug}`}
                className="group py-7 pl-0 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#235b57] md:py-9 md:pl-8 md:text-right"
              >
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6f6258]">
                  Next project
                </span>
                <span className="font-poppins mt-2 block text-lg font-semibold tracking-[-0.02em] transition-colors group-hover:text-[#235b57]">
                  {nextProject.title}
                </span>
              </a>
            </div>
          </nav>
        </article>
      </main>

      <SiteFooter />
      <MobileContactBar alwaysVisible quoteHref="/#contact" />
    </div>
  )
}
