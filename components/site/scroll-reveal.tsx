"use client"

import { usePathname } from "next/navigation"
import { useEffect } from "react"

// shrinking gaps, so a group reads as one wave rather than a metronome
const delays = [0, 70, 130, 180, 220, 250]

/**
 * Scroll reveals for the whole site. Only elements that start below the screen are ever hidden, and
 * only by this script, so nothing disappears if it fails. Three kinds:
 * - `[data-reveal]`: rises in (a `data-reveal-group` staggers its direct children);
 * - `data-reveal-style="swatch"` groups: each child is swatched in on its own as it arrives;
 * - `.paint-scroll` fields: the paint is rolled on once, the moment the field arrives.
 * Reaching the bottom of the page reveals anything still waiting.
 */
export function ScrollReveal() {
  const pathname = usePathname()

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || typeof IntersectionObserver === "undefined") return

    const below = (el: Element) => el.getBoundingClientRect().top >= window.innerHeight
    // on phones the sticky call bar covers the bottom of the screen, so arrivals are measured above it
    const barEl = document.querySelector<HTMLElement>("[data-mobile-bar]")
    const bar = barEl && getComputedStyle(barEl).display !== "none" ? barEl.offsetHeight : 0
    // whatever a link points at (/#quote) is shown at once, never held back
    const pointed = window.location.hash ? document.getElementById(decodeURIComponent(window.location.hash.slice(1))) : null
    const held = (el: Element) => !!pointed && (pointed.contains(el) || el.contains(pointed))
    const revealed: HTMLElement[] = []
    const staggered: HTMLElement[] = []
    const promoted: HTMLElement[] = []
    // each child's place in its visual row, so a row always staggers left to right whatever the layout
    const rowRank = (children: HTMLElement[]) => {
      const rects = children.map((c) => c.getBoundingClientRect())
      return children.map((_, i) => rects.filter((r) => Math.abs(r.top - rects[i].top) < 8 && r.left < rects[i].left - 1).length)
    }

    // things hung on a field wait for its roller to pass; this is when each field's roll began
    const rollStart = new WeakMap<HTMLElement, number>()
    // reveals that arrive while their field is still unpainted wait for its roll to begin
    const queued = new Map<HTMLElement, HTMLElement[]>()
    const ROLLER_LEAD = 340
    const show = (el: HTMLElement) => {
      if (el.classList.contains("paint-scroll")) {
        if (el.dataset.paint !== "pending") return
        el.dataset.paint = "in"
        rollStart.set(el, performance.now())
        for (const waiting of queued.get(el) ?? []) show(waiting)
        queued.delete(el)
        // once the wall is painted it is just a wall: no clip and no roller. Wait on the field's own
        // roll, so a bubbling animationend from inside it can't end it early.
        requestAnimationFrame(() => {
          const roll = el.getAnimations().find((a) => (a as CSSAnimation).animationName === "field-roll")
          const done = () => {
            if (el.dataset.paint === "in") el.dataset.paint = "done"
          }
          if (roll) roll.finished.then(done).catch(() => {})
          else done()
        })
        return
      }
      if (el.dataset.reveal !== "pending") return
      const field = el.closest<HTMLElement>(".paint-scroll")
      if (field && field.dataset.paint === "pending") {
        queued.set(field, [...(queued.get(field) ?? []), el])
        return
      }
      // inside a field that is still rolling, wait only for the time the roller still needs
      const began = field && field.dataset.paint === "in" ? rollStart.get(field) : undefined
      if (began !== undefined) el.style.setProperty("--reveal-base", `${Math.max(0, Math.round(ROLLER_LEAD - (performance.now() - began)))}ms`)
      el.dataset.reveal = "in"
    }
    const arrive = (watcher: IntersectionObserver) => (entries: IntersectionObserverEntry[]) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        show(entry.target as HTMLElement)
        watcher.unobserve(entry.target)
      }
    }
    const vh = window.innerHeight
    const observer: IntersectionObserver = new IntersectionObserver((e) => arrive(observer)(e), {
      threshold: 0,
      rootMargin: `0px 0px -${Math.round(bar + vh * 0.06)}px 0px`,
    })
    // a field starts rolling once a good band of it is in sight, so the pass is seen, not missed
    const painter: IntersectionObserver = new IntersectionObserver((e) => arrive(painter)(e), {
      threshold: 0,
      rootMargin: `0px 0px -${Math.round(bar + vh * 0.18)}px 0px`,
    })
    const arm = (el: HTMLElement) => {
      if (held(el)) return
      const field = el.classList.contains("paint-scroll")
      if (field) el.dataset.paint = "pending"
      else el.dataset.reveal = "pending"
      revealed.push(el)
      ;(field ? painter : observer).observe(el)
    }

    for (const target of document.querySelectorAll<HTMLElement>("[data-reveal]")) {
      if (target.dataset.revealStyle === "swatch") {
        // paint chips are swatched one by one as each comes into view (on phones they arrive one at a time)
        const chips = Array.from(target.children).filter((c): c is HTMLElement => c instanceof HTMLElement)
        const ranks = rowRank(chips)
        chips.forEach((child, index) => {
          if (!below(child)) return
          child.dataset.revealStyle = "swatch"
          child.style.setProperty("--reveal-delay", `${delays[Math.min(ranks[index], delays.length - 1)]}ms`)
          staggered.push(child)
          promoted.push(child)
          arm(child)
        })
        continue
      }
      if (!below(target)) continue
      if (target.hasAttribute("data-reveal-group") && target.getBoundingClientRect().height > window.innerHeight * 0.6) {
        // a group taller than most of the screen reveals child by child, so nothing finishes out of sight
        const items = Array.from(target.children).filter((c): c is HTMLElement => c instanceof HTMLElement)
        const ranks = rowRank(items)
        items.forEach((child, index) => {
          child.style.setProperty("--reveal-delay", `${delays[Math.min(ranks[index], delays.length - 1)]}ms`)
          staggered.push(child)
          promoted.push(child)
          arm(child)
        })
        continue
      }
      if (target.hasAttribute("data-reveal-group")) {
        Array.from(target.children).forEach((child, index) => {
          if (!(child instanceof HTMLElement)) return
          child.style.setProperty("--reveal-delay", `${delays[Math.min(index, delays.length - 1)]}ms`)
          staggered.push(child)
        })
      }
      arm(target)
    }
    for (const field of document.querySelectorAll<HTMLElement>(".paint-scroll")) if (below(field)) arm(field)

    // at the very bottom nothing can scroll further into view, so let whatever is left arrive
    const flush = () => {
      if (window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 4) return
      for (const el of revealed) {
        if (el.dataset.reveal === "pending" || el.dataset.paint === "pending") {
          show(el)
          observer.unobserve(el)
          painter.unobserve(el)
        }
      }
    }
    window.addEventListener("scroll", flush, { passive: true })

    return () => {
      window.removeEventListener("scroll", flush)
      observer.disconnect()
      painter.disconnect()
      for (const el of revealed) {
        delete el.dataset.paint
        if (el.dataset.reveal !== undefined && !promoted.includes(el)) el.dataset.reveal = ""
      }
      for (const child of staggered) child.style.removeProperty("--reveal-delay")
      for (const el of revealed) el.style.removeProperty("--reveal-base")
      for (const child of promoted) {
        delete child.dataset.reveal
        delete child.dataset.revealStyle
      }
    }
  }, [pathname])

  return null
}
