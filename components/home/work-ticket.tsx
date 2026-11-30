"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"

import { services, work } from "@/lib/content"

// Leader lines name only surfaces visible in the photo, placed against the 16:10 crop.
type Pin = { x: number; y: number; text: string; flip?: boolean }
// Shown from 640px up; on phones the ticket's "In the photo" row carries the same list.
const pins: Record<string, { wide: Pin[] }> = {
  "/images/work/exterior-repaint.jpg": {
    wide: [
      { x: 59.5, y: 52, text: "Window trim" },
      { x: 33, y: 62, text: "Siding" },
      { x: 48, y: 86, text: "Garage doors", flip: true },
    ],
  },
}

function Pins({ list, className }: { list: Pin[]; className: string }) {
  return (
    <div className={className} aria-hidden="true">
      {list.map((p) => (
        <div
          key={p.text}
          className={`pin ${p.flip ? "flex-row-reverse" : ""}`}
          style={{ left: p.flip ? undefined : `${p.x}%`, right: p.flip ? `${100 - p.x}%` : undefined, top: `${p.y}%`, transform: `translate(${p.flip ? "8px" : "-8px"}, -50%)` }}
        >
          <span className="pin__dot" />
          <span className="pin__line" />
          <span className="pin__tag">{p.text}</span>
        </div>
      ))}
    </div>
  )
}

export function WorkTicket() {
  const [active, setActive] = useState(0)
  if (work.length === 0) return null
  const job = work[Math.min(active, work.length - 1)]
  const serviceName = services.find((s) => s.id === job.service)?.name ?? "Painting"
  const portrait = job.height > job.width
  const jobPins = pins[job.src]

  return (
    <section id="work" aria-labelledby="work-title" className="field-primer py-20 md:py-28">
      <div className="wrap">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 id="work-title" className="display max-w-[18ch] text-[clamp(38px,4.8vw,64px)]">Jobs around Greater Boston</h2>
          <p className="max-w-[44ch] text-[19px] text-muted">
            A full exterior and two bedrooms, photographed when the work was done.
          </p>
        </div>

        <div className={`mt-10 grid gap-6 ${portrait ? "md:grid-cols-[minmax(0,420px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,520px)_minmax(0,1fr)]" : "xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]"}`}>
          <figure className={`relative self-start overflow-hidden rounded-[var(--radius-md)] border-2 border-ink bg-ink ${portrait ? "mx-auto w-full max-w-[520px]" : ""}`}>
            <div className={`relative ${portrait ? "aspect-[3/4]" : "aspect-[16/10]"}`}>
              <Image
                key={job.src}
                src={job.src}
                alt={job.alt}
                fill
                sizes={portrait ? "(min-width: 1024px) 520px, 100vw" : "(min-width: 1024px) 60vw, 100vw"}
                className="object-cover"
              />
              {jobPins && <Pins list={jobPins.wide} className="absolute inset-0 hidden sm:block" />}
            </div>
          </figure>

          <div className="flex flex-col gap-5">
            <article className="tint-label" aria-live="polite">
              <div className="tint-label__head">
                <span>Job ticket</span>
                <span className="tabular">{String(active + 1).padStart(2, "0")} of {String(work.length).padStart(2, "0")}</span>
              </div>
              <div className="px-5 pb-5 pt-5">
                <h3 className="display text-[34px]">{job.title}</h3>
                <p className="mt-2 text-[18px] text-muted">{job.note}</p>
              </div>
              <dl className="tint-label__rows">
                <div className="tint-label__row"><dt>Service</dt><dd>{serviceName}</dd></div>
                <div className="tint-label__row"><dt>In the photo</dt><dd>{job.scope}</dd></div>
              </dl>
            </article>

            <div role="group" aria-label="Choose a job" className="grid grid-cols-3 gap-3">
              {work.map((w, i) => (
                <button
                  key={w.src}
                  type="button"
                  aria-pressed={i === active}
                  aria-label={w.title}
                  onClick={() => setActive(i)}
                  className={`relative aspect-square overflow-hidden rounded-[var(--radius-sm)] border-2 transition-[transform,box-shadow] duration-150 active:scale-[0.97] ${i === active ? "border-ink shadow-[0_0_0_4px_var(--color-uniform)]" : "border-ink/40 hover:border-ink"}`}
                >
                  <Image src={w.src} alt="" fill sizes="(min-width: 1024px) 140px, 30vw" className="object-cover" />
                </button>
              ))}
            </div>

            <Link href="/our-work" className="btn btn-secondary self-start">View the job photos larger</Link>
          </div>
        </div>
      </div>
    </section>
  )
}
