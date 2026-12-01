import Image from "next/image"

import { business, crewPhotos } from "@/lib/content"

export function Crew() {
  return (
    <section id="crew" aria-labelledby="crew-title" className="field-paint field-yellow edge-roller paint-scroll py-20 [overflow-x:clip] md:py-28">
      <span className="paint-roller" aria-hidden="true" />
      <div className="wrap grid items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="grid w-full max-w-[640px] grid-cols-2 gap-4" data-reveal data-reveal-group>
          <figure className="col-span-2">
            <div className="relative aspect-[16/9] overflow-hidden rounded-[var(--radius-md)] border-2 border-ink">
              <Image src={crewPhotos.team.src} alt={crewPhotos.team.alt} fill sizes="(min-width: 1024px) 34vw, 92vw" className="object-cover object-[52%_62%]" />
            </div>
            <figcaption className="mt-2 text-[16px] font-semibold">The crew on a job site</figcaption>
          </figure>
          <figure className="relative aspect-[3/4] overflow-hidden rounded-[var(--radius-md)] border-2 border-ink">
            <Image src={crewPhotos.backOfShirt.src} alt={crewPhotos.backOfShirt.alt} fill sizes="(min-width: 1024px) 17vw, 46vw" className="object-cover object-[50%_70%]" />
          </figure>
          <figure className="relative aspect-[3/4] overflow-hidden rounded-[var(--radius-md)] border-2 border-ink">
            <Image src={crewPhotos.portrait.src} alt={crewPhotos.portrait.alt} fill sizes="(min-width: 1024px) 17vw, 46vw" className="object-cover object-[50%_18%]" />
          </figure>
        </div>

        <div>
          <h2 id="crew-title" className="display text-[clamp(38px,4.8vw,64px)]">Look for the yellow shirt</h2>
          <p className="mt-6 max-w-[46ch] text-[20px] leading-relaxed">
            Our crew works in the UZCASA uniform, so you always know who is in your home. The number printed on the back of every shirt is the one you call for your free estimate.
          </p>
          <div className="tint-label mt-8 max-w-[520px]" data-reveal>
            <div className="tint-label__head"><span>Printed on every shirt</span></div>
            <a href={business.phoneHref} className="flex flex-wrap items-center justify-between gap-4 px-5 py-5 no-underline">
              <span>
                <span className="expanded block text-[16px] text-ink">Free estimate</span>
                <span className="display tabular block whitespace-nowrap text-[clamp(30px,12.5cqw,60px)] text-ink">{business.phoneDisplay}</span>
              </span>
              <span className="btn btn-primary btn-sm">Call now</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
