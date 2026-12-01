"use client"

import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"

import { Icon } from "@/components/site/icons"
import { QuoteLink } from "@/components/site/quote-link"
import { business } from "@/lib/content"
import { shouldShowMobileContactBar } from "@/lib/mobile-contact"

/** Phone-width call / estimate bar. Hidden while the hero or the quote form is on screen. */
export function MobileBar() {
  const pathname = usePathname()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const state = { heroIntersecting: false, contactIntersecting: false }
    const hero = document.querySelector("[data-hero]")
    const quote = document.getElementById("quote")
    state.heroIntersecting = !!hero
    const update = () => setVisible(shouldShowMobileContactBar(state))
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.target === hero) state.heroIntersecting = e.isIntersecting
          if (e.target === quote) state.contactIntersecting = e.isIntersecting
        }
        update()
      },
      { rootMargin: "0px 0px -15% 0px" },
    )
    if (hero) io.observe(hero)
    if (quote) io.observe(quote)
    update()
    return () => io.disconnect()
  }, [pathname])

  if (pathname === "/studio") return null

  return (
    <div
      data-mobile-bar
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 [@media(max-height:560px)]:hidden border-t-2 border-ink bg-card px-3 pt-3 transition-transform duration-300 ease-[var(--ease-out)] md:hidden motion-reduce:transition-none"
      style={{ transform: visible ? "translateY(0)" : "translateY(110%)" }}
      aria-hidden={!visible}
      inert={!visible}
    >
      <div className="grid grid-cols-2 gap-2 min-[360px]:gap-3">
        <a href={business.phoneHref} className="btn btn-secondary btn-sm">
          <Icon name="phone" />
          Call
        </a>
        <QuoteLink className="btn btn-primary btn-sm">Free estimate</QuoteLink>
      </div>
    </div>
  )
}
