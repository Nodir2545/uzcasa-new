import { getImageProps } from "next/image"

import { HeroQuickForm } from "@/components/home/hero-quick-form"
import { HeroSeen } from "@/components/home/hero-seen"
import { HouseScroll } from "@/components/home/house-scroll"
import { Icon } from "@/components/site/icons"
import { QuoteLink } from "@/components/site/quote-link"
import { business } from "@/lib/content"

/** Phones get a tighter crop of the same picture, matching the crop of the phone frames. */
function HousePicture({ state, alt }: { state: "before" | "after"; alt: string }) {
  const first = state === "before"
  const common = { alt, loading: first ? ("eager" as const) : ("lazy" as const), fetchPriority: first ? ("high" as const) : ("low" as const) }
  const wide = getImageProps({ ...common, src: `/images/hero/house-${state}.jpg`, width: 2048, height: 1152, sizes: "100vw" }).props
  const phone = getImageProps({ ...common, src: `/images/hero/house-${state}-phone.jpg`, width: 1280, height: 1152, sizes: "110vw" }).props
  return (
    <picture>
      <source media="(max-width: 767px)" srcSet={phone.srcSet} sizes={phone.sizes} />
      <img {...wide} alt={alt} className={first ? "hero-still" : "hero-still hero-still--after"} />
    </picture>
  )
}

/**
 * A photoreal house that is repainted as the visitor scrolls, with one label card carrying the
 * headline and the working estimate form. The scene is an illustration, not a UZCASA job, and says
 * so; real jobs live in the work section. On phones the headline sits under the pinned scene and the
 * form slides up over both.
 */
export function Hero() {
  return (
    <section data-hero aria-labelledby="hero-title" className="hero relative isolate">
      <div className="hero-photo">
        <HousePicture
          state="before"
          alt="Illustration of a two-story New England house: old and peeling at first, repainted deep blue with white trim as you scroll"
        />
        <HouseScroll />
        <HousePicture state="after" alt="" />
        <span className="hero-stroke field-yellow" aria-hidden="true" />
      </div>

      <div className="hero-body wrap">
        <div className="tint-label hero-card">
          <div className="hero-intro">
            <div className="tint-label__head">
              <span translate="no">UZCASA custom mix</span>
              <span className="hidden min-[420px]:inline">{business.city}, {business.region}</span>
            </div>
            <div className="px-5 pb-4 pt-4 sm:px-7 sm:pt-6 lg:px-6 lg:pt-5">
              <h1 id="hero-title" className="display text-[36px] min-[420px]:text-[44px] lg:text-[clamp(42px,3.9vw,58px)]">
                Painting &amp; repairs in Greater Boston
              </h1>
              <p className="mt-2 max-w-[44ch] text-[18px] font-medium leading-snug text-muted">
                A licensed, fully insured local crew for interiors, exteriors, drywall and home upkeep.
              </p>
              <div className="hero-actions mt-4 grid grid-cols-2 gap-2 lg:hidden">
                <a href={business.phoneHref} className="btn btn-secondary btn-sm">
                  <Icon name="phone" />
                  Call
                </a>
                <QuoteLink className="btn btn-primary btn-sm">Free estimate</QuoteLink>
              </div>
            </div>
          </div>
          <div className="hero-form">
            <HeroQuickForm />
          </div>
        </div>
      </div>
      <HeroSeen />
    </section>
  )
}
