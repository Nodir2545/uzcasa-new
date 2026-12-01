import Link from "next/link"

import { Icon } from "@/components/site/icons"
import { business } from "@/lib/content"

export default function NotFound() {
  return (
    <section className="field-paint field-yellow edge-roller py-24 md:py-32">
      <div className="wrap">
        <div className="tint-label max-w-[680px]">
          <div className="tint-label__head"><span>Mix not found</span><span className="tabular">404</span></div>
          <div className="px-6 py-8 sm:px-8">
            <h1 className="display text-[clamp(44px,6vw,80px)]">We couldn’t find that page.</h1>
            <p className="mt-4 text-[19px] text-muted">It may have moved when we repainted the site. Here’s where to go instead.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/" className="btn btn-primary">Back to the home page <Icon name="arrow" /></Link>
              <Link href="/our-work" className="btn btn-secondary">See our work</Link>
              <a href={business.phoneHref} className="btn btn-secondary"><Icon name="phone" /> {business.phoneDisplay}</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
