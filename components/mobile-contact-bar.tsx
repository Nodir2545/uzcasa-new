"use client"

import { useEffect, useState } from "react"
import { ArrowRight, Phone } from "lucide-react"

import { contact } from "@/lib/content"
import { shouldShowMobileContactBar } from "@/lib/mobile-contact"

type ObservedState = {
  heroIntersecting: boolean
  contactIntersecting: boolean
  heroMeasured: boolean
  contactMeasured: boolean
}

const initialState: ObservedState = {
  heroIntersecting: true,
  contactIntersecting: false,
  heroMeasured: false,
  contactMeasured: false,
}

type Props = {
  alwaysVisible?: boolean
  quoteHref?: string
}

export function MobileContactBar({
  alwaysVisible = false,
  quoteHref = "#contact",
}: Props) {
  const [state, setState] = useState<ObservedState>(initialState)

  useEffect(() => {
    if (alwaysVisible) return

    const hero = document.getElementById("top")
    const contactSection = document.getElementById("contact")

    if (!hero || !contactSection || !("IntersectionObserver" in window)) {
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        setState((current) => {
          const next = { ...current }

          for (const entry of entries) {
            if (entry.target === hero) {
              next.heroIntersecting = entry.isIntersecting
              next.heroMeasured = true
            }

            if (entry.target === contactSection) {
              next.contactIntersecting = entry.isIntersecting
              next.contactMeasured = true
            }
          }

          return next
        })
      },
      { threshold: 0 },
    )

    observer.observe(hero)
    observer.observe(contactSection)

    return () => observer.disconnect()
  }, [alwaysVisible])

  const measured = state.heroMeasured && state.contactMeasured
  const visible =
    alwaysVisible || (measured && shouldShowMobileContactBar(state))

  return (
    <aside
      data-mobile-contact-bar
      aria-label="Quick contact actions"
      aria-hidden={visible ? undefined : true}
      inert={visible ? undefined : true}
      className={
        "fixed inset-x-0 bottom-0 z-[60] px-3 pb-[calc(0.5rem_+_env(safe-area-inset-bottom))] transition-[transform,opacity] duration-300 motion-reduce:transition-none md:hidden " +
        (visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-[calc(100%_+_1rem)] opacity-0")
      }
    >
      <div className="mx-auto grid h-14 max-w-sm grid-cols-[0.8fr_1.2fr] gap-1.5 rounded-[1.15rem] border border-white/10 bg-[#30261f]/96 p-1 text-[#fffdf8] shadow-[0_16px_44px_rgba(48,38,31,0.28)] backdrop-blur-md">
        <a
          href={contact.phoneHref}
          aria-label={`Call UZCASA at ${contact.phone}`}
          className="inline-flex min-w-0 items-center justify-center gap-2 whitespace-nowrap rounded-[0.8rem] px-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#e8b39f] active:scale-[0.98]"
        >
          <Phone
            className="h-4 w-4 shrink-0 text-[#e8b39f]"
            aria-hidden="true"
          />
          Call
        </a>
        <a
          href={quoteHref}
          className="inline-flex min-w-0 items-center justify-center gap-2 whitespace-nowrap rounded-[0.8rem] bg-[#b85f42] px-3 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#fffdf8] active:scale-[0.98]"
        >
          Get a Quote
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </a>
      </div>
    </aside>
  )
}
