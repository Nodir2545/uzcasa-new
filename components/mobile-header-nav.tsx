"use client"

import { useEffect, useRef, useState } from "react"
import { Menu, X } from "lucide-react"

const links = [
  { href: "#services", label: "Services" },
  { href: "#work", label: "Our Work" },
  { href: "#process", label: "Process" },
  { href: "#reviews", label: "Reviews" },
  { href: "#contact", label: "Contact" },
]

export function MobileHeaderNav() {
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setOpen(false)
      buttonRef.current?.focus()
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [open])

  return (
    <div className="md:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={open}
        aria-controls="mobile-primary-navigation"
        onClick={() => setOpen((current) => !current)}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-[#30261f]/10 bg-[#fcfbf8] text-[#30261f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235b57] active:scale-[0.98]"
      >
        {open ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Menu className="h-5 w-5" aria-hidden="true" />
        )}
      </button>

      <nav
        id="mobile-primary-navigation"
        aria-label="Mobile navigation"
        aria-hidden={open ? undefined : true}
        inert={open ? undefined : true}
        className={
          "absolute inset-x-0 top-[calc(100%_-_0.15rem)] origin-top px-5 pb-3 transition-[transform,opacity] duration-200 motion-reduce:transition-none " +
          (open
            ? "scale-y-100 opacity-100"
            : "pointer-events-none scale-y-95 opacity-0")
        }
      >
        <div className="mx-auto grid max-w-7xl overflow-hidden rounded-2xl border border-[#30261f]/10 bg-[#fcfbf8]/98 p-2 shadow-[0_20px_50px_rgba(48,38,31,0.16)] backdrop-blur-md">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="flex min-h-12 items-center justify-between rounded-xl px-4 text-sm font-semibold text-[#30261f] transition-colors hover:bg-[#f2f1ec] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#235b57]"
            >
              {link.label}
              <span aria-hidden="true" className="text-[#b85f42]">
                →
              </span>
            </a>
          ))}
        </div>
      </nav>
    </div>
  )
}
