import Image from "next/image"

import { HeroQuickForm } from "@/components/home/hero-quick-form"
import { Icon } from "@/components/site/icons"
import { business, crewPhotos } from "@/lib/content"

const formula = [
  ["Prep", "Floors and furniture covered, walls patched and primed"],
  ["Finish", "Edges cut in by hand, rooms left clean every day"],
  ["Price", "A written estimate before any work starts"],
] as const

export function Hero() {
  return (
    <section data-hero aria-labelledby="hero-title" className="relative bg-paper [overflow-x:clip]">
      <div className="field-paint field-yellow edge-roller roll-on absolute inset-0" aria-hidden="true" />
      <div className="wrap relative z-[3] grid items-center gap-10 py-8 md:py-10 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-10 lg:py-10">
        <div className="tint-label min-w-0">
          <div className="tint-label__head">
            <span translate="no">UZCASA custom mix</span>
            <span className="hidden min-[420px]:inline">{business.city}, {business.region}</span>
          </div>
          <div className="flex">
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="px-5 pb-5 pt-5 sm:px-7 sm:pt-6">
              <h1 id="hero-title" className="display text-[40px] min-[420px]:text-[46px] sm:text-[clamp(46px,6.2vw,88px)]">
                Painting &amp; repairs <span className="sm:whitespace-nowrap">in Greater Boston</span>
              </h1>
              <div className="mt-3 flex items-center gap-3">
                <Image src={crewPhotos.hero.src} alt="" width={56} height={56} className="hidden size-14 flex-none rounded-full border-2 border-ink object-cover object-[62%_30%] min-[360px]:block sm:hidden" />
                <p className="max-w-[46ch] text-[18px] font-medium leading-snug text-muted sm:text-[20px]">
                  A licensed, fully insured local crew for interiors, exteriors, drywall and home upkeep.
                </p>
              </div>
            </div>
            <HeroQuickForm />
            <dl className="tint-label__rows">
              {formula.map(([k, v]) => (
                <div key={k} className="tint-label__row">
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="barcode my-6 mr-2.5 w-[10px] opacity-90 sm:my-7 sm:mr-4 sm:w-5" aria-hidden="true" />
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[420px] lg:max-w-none">
          <div className="can-lid">
            <div className="can-lid__dab">
              <Image
                src={crewPhotos.hero.src}
                alt={crewPhotos.hero.alt}
                fill
                sizes="(min-width: 1024px) 38vw, 80vw"
                className="object-cover object-[62%_40%]"
                priority
                fetchPriority="high"
              />
            </div>
          </div>
          <a
            href={business.phoneHref}
            className="absolute -bottom-2 left-0 flex max-w-[calc(100vw-48px)] -rotate-3 items-center gap-3 rounded-md border-2 border-ink bg-ink px-4 py-3 text-card no-underline shadow-[0_18px_30px_-12px_rgb(0_0_0/0.5)] sm:-left-6"
          >
            <Icon name="phone" className="size-6 text-uniform" />
            <span className="leading-tight">
              <span className="label-text block !text-uniform">Call for a free estimate</span>
              <span className="tabular block whitespace-nowrap text-[20px] font-extrabold min-[360px]:text-[22px]">{business.phoneDisplay}</span>
            </span>
          </a>
          <p className="absolute -right-1 top-3 hidden rotate-6 rounded-md border-2 border-ink bg-card px-3 py-2 text-center xl:block shadow-[0_12px_24px_-10px_rgb(0_0_0/0.45)] sm:right-2">
            <span className="label-text block !text-ink">Look for the</span>
            <span className="expanded block text-[15px]">Yellow uniform</span>
          </p>
        </div>
      </div>
    </section>
  )
}
