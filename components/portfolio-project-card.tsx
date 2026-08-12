import Image from "next/image"

import type { PortfolioProject } from "@/lib/portfolio-projects"

type Props = {
  project: PortfolioProject
  headingLevel?: 2 | 3
  compact?: boolean
  sizes: string
  loading?: "eager" | "lazy"
  className?: string
}

export function PortfolioProjectCard({
  project,
  headingLevel = 2,
  compact = false,
  sizes,
  loading = "lazy",
  className = "",
}: Props) {
  const Heading = headingLevel === 2 ? "h2" : "h3"

  return (
    <article className={className}>
      <a
        href={`/our-work/${project.slug}`}
        className="group block rounded-[1.25rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#235b57]"
        aria-label={`View ${project.title} project`}
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-[#d9cbbd] sm:rounded-[1.5rem]">
          <Image
            src={project.after.src}
            alt={project.after.alt}
            fill
            sizes={sizes}
            loading={loading}
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025] motion-reduce:transition-none"
          />
        </div>
        <div className="mt-4 sm:mt-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#b85f42] sm:text-xs">
            {project.category}
          </p>
          <Heading className="font-poppins mt-2 text-xl font-semibold tracking-[-0.025em] text-[#30261f] transition-colors group-hover:text-[#235b57] sm:text-2xl">
            {project.title}
          </Heading>
          {!compact && (
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#6f6258] sm:text-base sm:leading-7">
              {project.summary}
            </p>
          )}
        </div>
      </a>
    </article>
  )
}
