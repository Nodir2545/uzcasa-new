"use client"

import Link from "next/link"

/**
 * Goes to the estimate form. Pages that render their own quote ticket (id="quote") scroll to it
 * in place, so tool state and the request's source are kept; other pages go to the home form.
 */
export function QuoteLink({
  className,
  children,
  onNavigate,
}: {
  className?: string
  children: React.ReactNode
  onNavigate?: () => void
}) {
  return (
    <Link
      href="/#quote"
      className={className}
      onClick={(e) => {
        onNavigate?.()
        const target = document.getElementById("quote")
        if (!target) return
        e.preventDefault()
        // someone heading for the form gets it at once: its paint field is shown already painted
        const field = target.closest<HTMLElement>(".paint-scroll")
        if (field?.dataset.paint === "pending") field.dataset.paint = "done"
        field?.querySelectorAll<HTMLElement>('[data-reveal="pending"]').forEach((el) => (el.dataset.reveal = ""))
        const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
        target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" })
        history.replaceState(null, "", "#quote")
        // Focus the form's heading, not its first input, so phones don't pop the keyboard over the form.
        const heading = target.querySelector<HTMLElement>("h2")
        if (heading) {
          heading.tabIndex = -1
          window.setTimeout(() => heading.focus({ preventScroll: true }), reduce ? 0 : 450)
        }
      }}
    >
      {children}
    </Link>
  )
}
