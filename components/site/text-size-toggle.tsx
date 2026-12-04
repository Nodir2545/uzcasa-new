"use client"

import { useEffect, useState } from "react"

import { TEXT_SIZE_KEY as KEY } from "@/lib/text-size"

/** "A+" larger-text switch, remembered on this device (the first site's control, same storage key). */
export function TextSizeToggle({ className = "", wide = false }: { className?: string; wide?: boolean }) {
  const [big, setBig] = useState(false)

  useEffect(() => {
    setBig(document.documentElement.classList.contains("bigtext"))
  }, [])

  function toggle() {
    const next = !big
    setBig(next)
    document.documentElement.classList.toggle("bigtext", next)
    try { if (next) localStorage.setItem(KEY, "1"); else localStorage.removeItem(KEY) } catch { /* storage blocked */ }
  }

  if (wide) {
    return (
      <button type="button" onClick={toggle} aria-pressed={big} className={`btn btn-secondary ${className}`}>
        <span aria-hidden="true" className="font-extrabold">A+</span>
        {big ? "Normal text size" : "Larger text"}
      </button>
    )
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={big}
      aria-label={big ? "Use normal text size" : "Make the text larger"}
      title={big ? "Normal text size" : "Larger text"}
      className={`size-11 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-card text-[17px] font-extrabold text-ink transition-colors hover:bg-paper aria-pressed:border-forest aria-pressed:bg-forest aria-pressed:text-white ${className}`}
    >
      A<span className="text-[14px]">+</span>
    </button>
  )
}

