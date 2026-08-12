import { ArrowUpRight } from "lucide-react"

import { TestimonialCarousel } from "@/components/testimonial-carousel"
import { homeTestimonials } from "@/lib/content"

export function HomeTestimonials() {
  const { heading, description, disclaimer, reviews, google } =
    homeTestimonials
  const hasGoogleActions = Boolean(
    google.reviewsUrl || google.writeReviewUrl,
  )

  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="py-16 sm:py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl">
          <h2 id="reviews-heading" className="font-poppins text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-4xl lg:text-5xl">
            {heading}
          </h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-[#6f6258] sm:mt-5">
            {description}
          </p>
        </div>

        <div className="mt-3 sm:mt-7">
          <TestimonialCarousel reviews={reviews} />
        </div>

        <div className="mt-5 flex flex-col gap-4 border-t border-[#30261f]/10 pt-4 sm:mt-6 sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:pt-5">
          <p className="max-w-2xl text-xs leading-5 text-[#6f6258]">
            {disclaimer}
          </p>

          {hasGoogleActions && (
            <div className="flex flex-wrap gap-3">
              {google.reviewsUrl && (
                <a
                  href={google.reviewsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#30261f]/12 px-4 text-sm font-semibold text-[#30261f] transition-colors hover:bg-[#f2f1ec] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235b57]"
                >
                  Read Google Reviews
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </a>
              )}

              {google.writeReviewUrl && (
                <a
                  href={google.writeReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#235b57] px-4 text-sm font-semibold text-[#fffdf8] transition-colors hover:bg-[#1b4946] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235b57]"
                >
                  Leave a Review
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
