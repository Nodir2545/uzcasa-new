import { BeforeAfter } from "@/components/before-after"
import { proofOfWork } from "@/lib/content"

export function ProofOfWork() {
  const { feature, highlights } = proofOfWork

  return (
    <section id="work" className="bg-[#f7f1e7] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b85f42]">
            Proof of work
          </p>
          <h2 className="font-poppins mt-4 text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-5xl">
            See the care behind every transformation
          </h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-[#6f6258]">
            Drag to compare the featured project, then explore more finished work.
          </p>
        </div>

        <figure className="mt-12 sm:mt-14">
          <BeforeAfter
            before={feature.before}
            after={feature.after}
            alt={feature.alt}
            aspectClassName="aspect-[4/3] lg:aspect-[16/10]"
            className="shadow-[0_24px_60px_rgba(48,38,31,0.14)]"
            rounded="rounded-[1.5rem]"
          />
          <figcaption className="mt-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(18rem,0.75fr)] sm:items-end sm:gap-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#b85f42]">
                {feature.category}
              </p>
              <h3 className="font-poppins mt-2 text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">
                {feature.title}
              </h3>
            </div>
            <p className="text-sm leading-6 text-[#6f6258] sm:text-right">
              {feature.description}
            </p>
          </figcaption>
        </figure>

        <div className="mt-14 grid items-end gap-10 md:grid-cols-[1.2fr_0.8fr] md:gap-6 lg:gap-10">
          {highlights.map((project) => (
            <figure key={project.title}>
              <div
                className={`overflow-hidden rounded-[1.5rem] bg-[#d9cbbd] ${
                  project.aspect === "square" ? "aspect-square" : "aspect-[4/3]"
                }`}
              >
                <img
                  src={project.src}
                  alt={project.alt}
                  width={project.aspect === "square" ? 800 : 1000}
                  height={project.aspect === "square" ? 800 : 750}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#b85f42]">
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
