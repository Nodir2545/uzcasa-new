"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useId, useRef, useState } from "react"

import { Icon } from "@/components/site/icons"
import { QuoteLink } from "@/components/site/quote-link"
import { TextSizeToggle } from "@/components/site/text-size-toggle"
import { business } from "@/lib/content"

const links = [
  { href: "/our-work", label: "Our work" },
  { href: "/#services", label: "Services" },
  { href: "/#process", label: "How it works" },
  { href: "/see-your-room", label: "See your room" },
  { href: "/design-your-room", label: "Design a room", phoneMenuOnly: true },
  { href: "/studio", label: "3D studio" },
] as const

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const panelId = useId()
  const toggleRef = useRef<HTMLButtonElement>(null)

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <header className="sticky top-0 z-50 border-b-2 border-ink bg-card [@media(max-height:560px)]:relative">
      <div className="wrap flex min-h-[76px] items-center gap-3 py-2 md:gap-4 lg:gap-2 xl:gap-3">
        <Link href="/" className="flex shrink-0 items-center gap-3 no-underline" aria-label="UZCASA Painting & Maintenance, home">
          <Image src="/brand/logo-round-sm.png" alt="" width={48} height={48} className="size-11 rounded-full sm:size-12" loading="eager" />
          <span className="leading-none">
            <span className="expanded block text-[18px] tracking-[0.16em] text-ink sm:text-[19px] sm:tracking-[0.2em]" translate="no">UZCASA</span>
            <span className="label-text mt-1 hidden text-[11px] min-[400px]:block md:hidden xl:block">Painting &amp; Maintenance</span>
          </span>
        </Link>

        <nav aria-label="Main" className="ml-auto hidden items-center gap-0.5 lg:flex xl:gap-1">
          {links.filter((l) => !("phoneMenuOnly" in l)).map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`inline-flex min-h-11 items-center whitespace-nowrap rounded-md px-2 text-[16px] font-semibold text-ink no-underline hover:bg-paper aria-[current=page]:underline xl:px-2 xl:text-[17px] `}
              aria-current={pathname === l.href ? "page" : undefined}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <TextSizeToggle className="ml-auto hidden sm:inline-flex lg:ml-1" />
        <a
          href={business.phoneHref}
          className="hidden shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-[18px] font-extrabold text-ink no-underline hover:bg-paper sm:flex"
        >
          <Icon name="phone" className="size-5" />
          <span className="tabular sr-only min-[1360px]:not-sr-only">{business.phoneDisplay}</span>
        </a>
        <QuoteLink className="btn btn-primary btn-sm hidden shrink-0 md:inline-flex">
          Free estimate
        </QuoteLink>

        <a href={business.phoneHref} className="btn btn-secondary btn-sm ml-auto !px-3 sm:hidden" aria-label={`Call ${business.phoneDisplay}`}>
          <Icon name="phone" />
          <span className="hidden min-[360px]:inline">Call</span>
        </a>
        <button
          ref={toggleRef}
          type="button"
          className="btn btn-ink btn-sm !px-3 sm:!px-4 lg:hidden"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
        >
          <Icon name={open ? "close" : "menu"} />
          <span className="sr-only sm:not-sr-only">{open ? "Close" : "Menu"}</span>
        </button>
      </div>

      <div
        id={panelId}
        hidden={!open}
        inert={!open}
        data-phone-menu
        className="absolute inset-x-0 top-full max-h-[calc(100dvh-76px)] overflow-y-auto border-t-2 border-ink bg-card lg:hidden"
        style={{ overscrollBehavior: "contain" }}
      >
        <nav aria-label="Main menu" className="wrap grid gap-1 py-4">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="flex min-h-14 items-center justify-between border-b-2 border-ink/15 text-[20px] font-bold text-ink no-underline">
              {l.label}
              <Icon name="arrow" className="size-5" />
            </Link>
          ))}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <a href={business.phoneHref} className="btn btn-secondary">
              <Icon name="phone" />
              Call {business.phoneDisplay}
            </a>
            <QuoteLink className="btn btn-primary" onNavigate={() => setOpen(false)}>Get a free estimate</QuoteLink>
            <TextSizeToggle wide className="sm:hidden" />
          </div>
        </nav>
      </div>
    </header>
  )
}
