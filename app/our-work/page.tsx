import type { Metadata } from "next"
import Image from "next/image"

import { QuoteTicket } from "@/components/quote/quote-ticket"
import { JobPhoto } from "@/components/work/job-photo"
import { PrefillButton } from "@/components/work/prefill-button"
import { business, crewPhotos, services, work } from "@/lib/content"
import { socialImage } from "@/lib/seo"

export const metadata: Metadata = {
  title: "Our work",
  description: "UZCASA painting jobs around Greater Boston: a full exterior repaint and two bedrooms, with a free written estimate for yours.",
  alternates: { canonical: "/our-work" },
  openGraph: { url: "/our-work", title: "Our work | UZCASA Painting & Maintenance", description: "UZCASA painting jobs around Greater Boston, with a free written estimate for yours.", images: [socialImage] },
}

export default function OurWorkPage() {
  return (
    <>
      <section className="field-paint field-yellow edge-roller py-10 md:py-14">
        <div className="wrap">
          <h1 className="display max-w-[14ch] text-[clamp(46px,6.2vw,88px)]">Our work</h1>
          <p className="mt-5 max-w-[52ch] text-[20px]">
            Jobs around {business.area}. More are added as they’re finished.
          </p>
        </div>
      </section>

      <section className="field-primer py-16 md:py-24" aria-label="Jobs">
        <div className="wrap grid gap-16">
          {work.map((job, i) => {
            const portrait = job.height > job.width
            const serviceName = services.find((s) => s.id === job.service)?.name ?? "Painting"
            return (
              <article key={job.src} className={`grid items-start gap-6 lg:gap-10 ${portrait ? "md:grid-cols-[minmax(0,440px)_minmax(0,1fr)]" : "xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]"}`}>
                <JobPhoto
                  src={job.src}
                  alt={job.alt}
                  width={job.width}
                  height={job.height}
                  sizes={portrait ? "440px" : "(min-width: 1280px) 62vw, 100vw"}
                  priority={i === 0}
                  className={portrait ? "mx-auto max-w-[440px]" : ""}
                />
                <div className="tint-label md:sticky md:top-28">
                  <div className="tint-label__head"><span>Job ticket</span><span className="tabular">{String(i + 1).padStart(2, "0")}</span></div>
                  <div className="px-6 py-6">
                    <h2 className="display text-[34px] [font-stretch:86%] [letter-spacing:0] [line-height:1]">{job.title}</h2>
                    <p className="mt-2 text-[18px] text-muted">{job.note}</p>
                  </div>
                  <dl className="tint-label__rows">
                    <div className="tint-label__row"><dt>Service</dt><dd>{serviceName}</dd></div>
                    <div className="tint-label__row"><dt>In the photo</dt><dd>{job.scope}</dd></div>
                  </dl>
                  <div className="border-t-2 border-ink px-6 py-5">
                    <PrefillButton service={job.service} message={`I'd like an estimate for work like "${job.title}" (${serviceName.toLowerCase()}) on the UZCASA site.`}>
                      Get an estimate like this
                    </PrefillButton>
                  </div>
                </div>
              </article>
            )
          })}

          <article className="grid items-center gap-6 border-t-2 border-ink pt-14 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-10">
            <div className="relative aspect-[16/9] overflow-hidden rounded-[var(--radius-md)] border-2 border-ink">
              <Image src={crewPhotos.team.src} alt={crewPhotos.team.alt} fill sizes="(min-width: 1024px) 58vw, 100vw" className="object-cover object-[52%_60%]" />
            </div>
            <div>
              <h2 className="display text-[clamp(38px,4.8vw,64px)]">Want your house on this page next?</h2>
              <p className="mt-4 text-[19px] text-muted">Send a few photos of what needs doing and we’ll come back with a free written estimate.</p>
              <a href="#quote" className="btn btn-primary mt-6">Get a free estimate</a>
            </div>
          </article>
        </div>
      </section>

      <QuoteTicket source="our-work" />
    </>
  )
}
