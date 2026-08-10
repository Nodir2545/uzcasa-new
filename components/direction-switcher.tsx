"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

const directions = [
  { href: "/", label: "01 · Minimal" },
  { href: "/warm", label: "02 · Warm" },
  { href: "/bold", label: "03 · Bold" },
]

export function DirectionSwitcher() {
  const pathname = usePathname()

  return (
    <div className="fixed bottom-4 left-1/2 z-[60] -translate-x-1/2">
      <div className="flex items-center gap-1 rounded-full border border-white/15 bg-neutral-900/90 p-1 text-sm shadow-2xl backdrop-blur">
        <span className="px-3 py-1.5 text-xs font-medium uppercase tracking-wider text-white/50">
          Direction
        </span>
        {directions.map((d) => {
          const active = pathname === d.href
          return (
            <Link
              key={d.href}
              href={d.href}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                active ? "bg-white text-neutral-900" : "text-white/70 hover:text-white"
              }`}
            >
              {d.label}
            </Link>
          )
        })}
      </div>
    </div>
  )
}
