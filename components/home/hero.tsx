import Image from "next/image"

import { HeroQuickForm } from "@/components/home/hero-quick-form"
import { HeroSeen } from "@/components/home/hero-seen"
import { business, work } from "@/lib/content"

const exterior = work[0]

/**
 * A real UZCASA job as the whole first screen, shown bright and untouched, with one
 * label card carrying the headline and the working estimate form. On phones the photo
 * stacks above the card and the card overlaps its lower edge.
 */
export function Hero() {
  return (
    <section data-hero aria-labelledby="hero-title" className="hero relative isolate">
      <div className="hero-photo">
        <Image
          src={exterior.src}
          alt={exterior.alt}
          fill
          loading="eager"
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-[50%_42%]"
        />
        <span className="hero-photo__tag pin__tag" aria-hidden="true">
          Our job<span className="hidden sm:inline"> · {exterior.title}</span>
        </span>
      </div>

      <div className="hero-body wrap">
        <div className="tint-label hero-card lg:max-w-[600px]">
          <div className="tint-label__head">
            <span translate="no">UZCASA custom mix</span>
            <span className="hidden min-[420px]:inline">{business.city}, {business.region}</span>
          </div>
          <div className="px-5 pb-4 pt-5 sm:px-7 sm:pt-6">
            <h1 id="hero-title" className="display text-[40px] min-[420px]:text-[46px] sm:text-[clamp(46px,5vw,72px)]">
              Painting &amp; repairs <span className="sm:whitespace-nowrap">in Greater Boston</span>
            </h1>
            <p className="mt-3 max-w-[44ch] text-[18px] font-medium leading-snug text-muted sm:text-[19px]">
              A licensed, fully insured local crew for interiors, exteriors, drywall and home upkeep.
            </p>
          </div>
          <HeroQuickForm />
        </div>
      </div>

      <div className="hero-stroke field-yellow roll-on" aria-hidden="true" />
      <HeroSeen />
    </section>
  )
}
