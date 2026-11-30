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
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") return
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (el.getBoundingClientRect().top < innerHeight * 0.85) return // already on screen: leave it painted
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.dataset.roll = "rolled"
          io.disconnect()
        }
      },
      { rootMargin: "0px 0px -20% 0px" },
    )
    el.dataset.roll = "armed"
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section id="process" aria-labelledby="process-title" className="field-primer py-20 md:py-28">
      <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 id="process-title" className="display text-[clamp(38px,4.8vw,64px)]">From your first call to the walk-through</h2>
          <p className="mt-5 max-w-[40ch] text-[19px] text-muted">You get a written price before any work starts.</p>
          <div className="mt-8 hidden flex-col gap-3 lg:flex">
            <a href={business.phoneHref} className="btn btn-secondary self-start">
              <Icon name="phone" />
              <span className="tabular">Call {business.phoneDisplay}</span>
            </a>
          </div>
        </div>

        <div className="tint-label overflow-hidden">
          <ol ref={ref} aria-label="Four steps from first call to finished room">
            {process.map((step, i) => {
              const c = coats[i % coats.length]
              return (
                <li
                  key={step.title}
                  className="relative grid min-h-[128px] grid-cols-[64px_1fr] border-t-2 border-ink first:border-t-0 sm:grid-cols-[88px_1fr]"
                  style={{ ["--coat-fg" as string]: c.fg }}
                >
                  <div className="drawdown-coat absolute inset-0" style={{ background: c.bg, transitionDelay: `${i * 160}ms` }} aria-hidden="true" />
                  <span className="drawdown-text display tabular relative z-[1] flex items-center justify-center border-r-2 border-ink text-[44px]" aria-hidden="true">
                    {i + 1}
                  </span>
                  <div className="drawdown-text relative z-[1] px-5 py-5">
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
