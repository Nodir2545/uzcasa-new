import { ArrowRight } from "lucide-react"

import { MobileHeaderNav } from "@/components/mobile-header-nav"
import { primaryNavigation } from "@/lib/site-navigation"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-[#30261f]/8 bg-[#fcfbf8]/94 backdrop-blur-md">
      <div className="relative mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
        <a
          href="/"
          className="font-poppins inline-flex min-h-11 items-center text-2xl font-semibold tracking-[-0.04em]"
          aria-label="UZCASA home"
        >
          UZCASA<span className="text-[#b85f42]">.</span>
        </a>
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 text-sm font-medium text-[#6f6258] md:flex"
        >
          {primaryNavigation.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-[#235b57]"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <a
          href="/#contact"
          className="hidden min-h-11 items-center gap-2 rounded-full bg-[#235b57] px-5 text-sm font-semibold text-[#fffdf8] shadow-sm transition-colors hover:bg-[#1b4946] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235b57] md:inline-flex"
        >
          Get a free quote
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
        <MobileHeaderNav />
      </div>
    </header>
  )
}
