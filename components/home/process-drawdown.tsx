"use client"

import { useEffect, useRef } from "react"

import { Icon } from "@/components/site/icons"
import { business, process } from "@/lib/content"

// A drawdown card: each step is one coat laid over the last, primer gray to finished green.
const coats = [
  { bg: "#c9c9c1", fg: "#141617" },
  { bg: "#f4f2ea", fg: "#141617" },
  { bg: "#7fa596", fg: "#141617" },
  { bg: "#1d4f45", fg: "#ffffff" },
] as const

export function ProcessDrawdown() {
  const ref = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const list = ref.current
    if (!list || typeof IntersectionObserver === "undefined") return
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    // steps already on screen stay painted; the rest get their coat as they scroll up past the middle
    const steps = Array.from(list.children).filter(
      (el): el is HTMLElement => el instanceof HTMLElement && el.getBoundingClientRect().top >= innerHeight * 0.8,
    )
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          ;(entry.target as HTMLElement).dataset.coat = "in"
          io.unobserve(entry.target)
        }
      },
      { rootMargin: "0px 0px -20% 0px" },
    )
    for (const step of steps) {
      step.dataset.coat = "pending"
      io.observe(step)
      // when the coat has gone on, the row itself carries the paint and the copy steps aside
      step.querySelector(".drawdown-coat")?.addEventListener("transitionend", () => {
        if (step.dataset.coat === "in") step.dataset.coat = "done"
      })
    }
    return () => {
      io.disconnect()
      for (const step of steps) delete step.dataset.coat
    }
  }, [])

  return (
    <section id="process" aria-labelledby="process-title" className="field-primer py-20 md:py-28">
      <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start" data-reveal data-reveal-group>
          <h2 id="process-title" className="display text-[clamp(38px,4.8vw,64px)]">From your first call to the walk-through</h2>
          <p className="mt-5 max-w-[40ch] text-[19px] text-muted">You get a written price before any work starts.</p>
          <div className="mt-8 hidden flex-col gap-3 lg:flex">
            <a href={business.phoneHref} className="btn btn-secondary self-start">
              <Icon name="phone" />
              <span className="tabular">Call {business.phoneDisplay}</span>
            </a>
          </div>
        </div>

        <div className="tint-label">
          <ol ref={ref} aria-label="Four steps from first call to finished room">
            {process.map((step, i) => {
              const c = coats[i % coats.length]
              return (
                <li
                  key={step.title}
                  className="drawdown-step relative grid min-h-[128px] grid-cols-[64px_1fr] border-t-2 border-ink first:border-t-0 sm:grid-cols-[88px_1fr] lg:min-h-[176px]"
                  style={{ ["--coat-bg" as string]: c.bg, ["--coat-fg" as string]: c.fg }}
                >
                  {/* the coat carries a painted copy of the step, so the text turns colour exactly at the wet edge */}
                  <div
                    className="drawdown-coat pointer-events-none select-none absolute inset-0 z-[2] grid-cols-[64px_1fr] sm:grid-cols-[88px_1fr]"
                    style={{ background: c.bg, color: c.fg }}
                    aria-hidden="true"
                  >
                    <span className="display tabular flex items-center justify-center border-r-2 border-ink text-[44px]">{i + 1}</span>
                    <div className="px-5 py-5">
                      <p className="text-[24px] font-extrabold leading-tight">{step.title}</p>
                      <p className="mt-1 max-w-[52ch] text-[18px] leading-snug">{step.body}</p>
                    </div>
                  </div>
                  <span className="display tabular relative z-[1] flex items-center justify-center border-r-2 border-ink text-[44px]" aria-hidden="true">
                    {i + 1}
                  </span>
                  <div className="relative z-[1] px-5 py-5">
                    <h3 className="text-[24px] font-extrabold leading-tight">
                      <span className="sr-only">Step {i + 1}: </span>{step.title}
                    </h3>
                    <p className="mt-1 max-w-[52ch] text-[18px] leading-snug">{step.body}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
