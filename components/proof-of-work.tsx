import Image from "next/image"

import { BeforeAfter } from "@/components/before-after"
import { proofOfWork } from "@/lib/content"

export function ProofOfWork() {
  const { feature, highlights } = proofOfWork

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
            before={feature.before}
            after={feature.after}
            alt={feature.alt}
            aspectClassName="aspect-[4/3] lg:aspect-[16/10]"
            className="shadow-[0_22px_54px_rgba(48,38,31,0.11)]"
            rounded="rounded-[1.25rem] sm:rounded-[1.5rem]"
            sizes="(min-width: 1280px) 1200px, (min-width: 768px) calc(100vw - 5rem), calc(100vw - 2.5rem)"
          />
          <figcaption className="mt-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(18rem,0.75fr)] sm:items-end sm:gap-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#b85f42]">
                {feature.category}
              </p>
              <h3 className="font-poppins mt-2 text-xl font-semibold tracking-[-0.025em] sm:text-3xl">
                {feature.title}
              </h3>
            </div>
            <p className="text-sm leading-6 text-[#6f6258] sm:text-right">
              {feature.description}
            </p>
          </figcaption>
        </figure>

        <div className="uz-scrollbar-none -mx-5 mt-10 flex snap-x snap-mandatory items-start gap-4 overflow-x-auto px-5 pb-3 md:mx-0 md:mt-14 md:grid md:grid-cols-[1.2fr_0.8fr] md:items-end md:gap-6 md:overflow-visible md:px-0 md:pb-0 lg:gap-10">
          {highlights.map((project) => (
            <figure
              key={project.title}
              className="w-[82vw] max-w-[20rem] shrink-0 snap-start md:w-auto md:max-w-none"
            >
              <div
                className={`relative overflow-hidden rounded-[1.25rem] bg-[#d9cbbd] sm:rounded-[1.5rem] ${
                  project.aspect === "square"
                    ? "aspect-[4/3] md:aspect-square"
                    : "aspect-[4/3]"
                }`}
              >
                <Image
                  src={project.src}
                  alt={project.alt}
                  fill
                  sizes={
                    project.aspect === "square"
                      ? "(min-width: 1280px) 464px, (min-width: 768px) 38vw, 82vw"
                      : "(min-width: 1280px) 696px, (min-width: 768px) 58vw, 82vw"
                  }
                  loading="lazy"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-3 sm:mt-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#b85f42] sm:text-xs">
                  {project.category}
                </p>
                <h3 className="font-poppins mt-2 text-xl font-semibold tracking-[-0.02em] sm:text-2xl">
                  {project.title}
                </h3>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
