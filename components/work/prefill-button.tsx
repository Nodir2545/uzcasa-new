"use client"

import type { ServiceId } from "@/lib/quote/types"

/** Pre-fills the page's quote ticket (contract: uzcasa:quote-prefill) and scrolls to it. */
export function PrefillButton({ service, message, children }: { service: ServiceId; message: string; children: React.ReactNode }) {
  return (
    <a
      href="#quote"
      className="btn btn-primary"
      onClick={(e) => {
        const detail = { service, message, source: "our-work-job" }
        try { sessionStorage.setItem("uzcasa:quote-prefill", JSON.stringify(detail)) } catch { /* storage blocked */ }
        window.dispatchEvent(new CustomEvent("uzcasa:quote-prefill", { detail }))
        const target = document.getElementById("quote")
        if (!target) return
        e.preventDefault()
        const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
        target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" })
        history.replaceState(null, "", "#quote")
        const heading = target.querySelector<HTMLElement>("h2")
        if (heading) {
          heading.tabIndex = -1
          window.setTimeout(() => heading.focus({ preventScroll: true }), reduce ? 0 : 450)
        }
      }}
    >
      {children}
    </a>
  )
}
