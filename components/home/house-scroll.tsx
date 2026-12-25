"use client"

import { useEffect, useRef } from "react"

const FRAMES = 40
const STEPS = ["Before · scroll to paint", "Scrape and repair", "Prime and paint", "Finished"] as const

/** Loads coarse to fine, so a fast scroll always has a frame close by. */
const loadOrder = () => {
  const order: number[] = []
  for (const gap of [8, 4, 2, 1]) for (let i = 0; i < FRAMES; i += gap) if (!order.includes(i)) order.push(i)
  if (!order.includes(FRAMES - 1)) order.splice(5, 0, FRAMES - 1)
  return order
}

const clamp = (n: number) => Math.min(1, Math.max(0, n))

/**
 * The hero scene: scrolling repaints the house. A frame sequence on a canvas (never a seeked
 * <video>, which stutters on iPhones), over the server-rendered "before" picture and under the sharp
 * "after" one. When the hero is not pinned (short screens) the sequence plays once by itself. With
 * reduced motion or data saving nothing here loads: CSS shows the finished house.
 */
export function HouseScroll() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stepRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const hero = canvas?.closest<HTMLElement>("[data-hero]")
    const photo = canvas?.closest<HTMLElement>(".hero-photo")
    const ctx = canvas?.getContext("2d", { alpha: false })
    if (!canvas || !hero || !photo || !ctx) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    if (saveData) {
      hero.dataset.still = ""
      return
    }

    const phone = window.matchMedia("(max-width: 767px)").matches
    const url = (i: number) => `/images/hero/${phone ? "m" : "d"}/${String(i).padStart(2, "0")}.${phone ? "webp" : "avif"}`
    const frames: (HTMLImageElement | undefined)[] = new Array(FRAMES)
    let live = true
    let raf = 0
    let shown = -1
    let auto = 0
    let last = 0
    let dirty = true

    const load = async (queue: number[]) => {
      for (let i = queue.shift(); live && i !== undefined; i = queue.shift()) {
        const img = new Image()
        img.src = url(i)
        try {
          await img.decode()
          frames[i] = img
          dirty = true
          wake()
        } catch {
          // a frame that fails is skipped; its neighbours cover for it
        }
      }
    }

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(photo.clientWidth * ratio)
      canvas.height = Math.round(photo.clientHeight * ratio)
      dirty = true
      wake()
    }

    const near = (i: number, step: number) => {
      for (let k = i; k >= 0 && k < FRAMES; k += step) if (frames[k]) return k
      return -1
    }

    const paint = (img: HTMLImageElement, alpha: number) => {
      const { width: w, height: h } = canvas
      // keep in step with object-position on the still pictures
      const [px, py] = getComputedStyle(photo).getPropertyValue("--focus").split(" ").map(Number)
      const s = Math.max(w / img.naturalWidth, h / img.naturalHeight)
      const dw = img.naturalWidth * s
      const dh = img.naturalHeight * s
      ctx.globalAlpha = alpha
      ctx.drawImage(img, (w - dw) * (px / 100), (h - dh) * (py / 100), dw, dh)
    }

    const pinned = () => getComputedStyle(photo).position === "sticky"
    const target = (dt: number) => {
      if (!pinned()) {
        if (frames.filter(Boolean).length > FRAMES / 2) auto = clamp(auto + dt / 6)
        return auto
      }
      const top = Number.parseFloat(getComputedStyle(photo).top) || 0
      const track = Number.parseFloat(getComputedStyle(hero).getPropertyValue("--track")) || 190
      return clamp((top - hero.getBoundingClientRect().top) / ((track / 100) * window.innerHeight))
    }

    const tick = (now: number) => {
      raf = 0
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016)
      last = now
      const goal = target(dt)
      if (shown < 0) shown = goal
      shown += (goal - shown) * (1 - Math.exp(-dt * 10))
      if (Math.abs(goal - shown) < 0.0004) shown = goal

      const at = clamp((shown - 0.04) / 0.82) * (FRAMES - 1)
      const lo = near(Math.floor(at), -1)
      const hi = near(Math.ceil(at), 1)
      const a = lo >= 0 ? lo : hi
      if (a >= 0 && (dirty || shown !== goal || !pinned())) {
        paint(frames[a]!, 1)
        if (hi > a) paint(frames[hi]!, clamp((at - a) / (hi - a)))
        hero.dataset.ready = ""
        dirty = false
      }
      photo.style.setProperty("--p", shown.toFixed(4))
      photo.style.setProperty("--after", clamp((shown - 0.86) / 0.1).toFixed(3))
      const step = shown < 0.05 ? 0 : shown < 0.2 ? 1 : shown < 0.84 ? 2 : 3
      if (stepRef.current && stepRef.current.textContent !== STEPS[step]) stepRef.current.textContent = STEPS[step]
      if (shown !== goal || (!pinned() && auto < 1)) wake()
      else last = 0
    }
    const wake = () => {
      if (live && !raf) raf = requestAnimationFrame(tick)
    }

    const start = () => {
      const queue = loadOrder()
      // three at a time, so the frames never crowd out the form or the fonts
      for (let n = 0; n < 3; n++) void load(queue)
    }
    if (document.readyState === "complete") start()
    else window.addEventListener("load", start, { once: true })
    const ro = new ResizeObserver(resize)
    ro.observe(photo)
    window.addEventListener("scroll", wake, { passive: true })
    resize()

    return () => {
      live = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener("scroll", wake)
      window.removeEventListener("load", start)
    }
  }, [])

  return (
    <>
      <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />
      <span className="hero-tags">
        <span ref={stepRef} className="hero-step pin__tag" aria-hidden="true">
          {STEPS[0]}
        </span>
        <span className="pin__tag">Illustration</span>
      </span>
    </>
  )
}
