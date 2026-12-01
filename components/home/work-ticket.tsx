"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState, type CSSProperties } from "react"

import { services, work } from "@/lib/content"

// Leader lines name only surfaces visible in the photo and inside the job's listed scope.
// x/y are percentages of the photo itself. Shown from 640px up; on phones the ticket's
// "In the photo" row carries the same list.
type Pin = { x: number; y: number; text: string; flip?: boolean }
const pins: Record<string, Pin[]> = {
  "/images/work/exterior-repaint.jpg": [
    { x: 59.5, y: 52, text: "Window trim" },
    { x: 33, y: 62, text: "Siding" },
    { x: 48, y: 86, text: "Garage doors", flip: true },
  ],
  "/images/work/bedroom-bay-window.jpg": [
    { x: 68, y: 44, text: "Bay window", flip: true },
    { x: 21, y: 69, text: "Baseboards" },
  ],
  "/images/work/bedroom-botanical-wall.jpg": [
    { x: 17, y: 52, text: "Closet doors" },
    { x: 95, y: 72, text: "Door trim", flip: true },
  ],
}

// One roller pass paints the next job over the last. The CSS reads this as --roll-ms and
// eases it with --ease-pass, cubic-bezier(0.4, 0, 0.4, 1).
const ROLL_MS = 720
// pins show from 640px up, where the frame is 16:10
const FRAME_RATIO = 16 / 10

/** When the roller edge, eased by --ease-pass, reaches `at` (0–1) of the frame width. */
function rollTime(at: number) {
  const curve = (s: number, p1: number, p2: number) => 3 * p1 * s * (1 - s) ** 2 + 3 * p2 * s ** 2 * (1 - s) + s ** 3
  for (let s = 0; s <= 1; s += 0.01) if (curve(s, 0, 1) >= at) return curve(s, 0.4, 0.4)
  return 1
}

type Dir = "ltr" | "rtl"

/**
 * Turn an animation around where it stands. Animation.reverse() auto-rewinds an animation that
 * is at its start, which would jump a pass that has barely begun straight to fully painted.
 */
function turn(a: Animation) {
  const t = a.currentTime
  a.playbackRate = -a.playbackRate
  a.currentTime = t
  // a pass turned back at its very start is simply finished; play() would rewind it to the end
  if (!(a.playbackRate < 0 && Number(t ?? 0) <= 0)) a.play()
}
// A pass is one job's layer on the stack: still rolling on, rolling back off, or painted.
type Pass = { job: number; dir: Dir; id: number; state: "rolling" | "unrolling" | "done" }

function Pins({ list, dir, span }: { list: Pin[]; dir: Dir; span: number }) {
  return (
    <div className="absolute inset-0 hidden sm:block" aria-hidden="true">
      {list.map((p) => {
        // each pin starts as the roller edge reaches its dot (span maps photo width to frame width)
        const frameX = 0.5 + (p.x / 100 - 0.5) * span
        const at = dir === "ltr" ? frameX : 1 - frameX
        const style = {
          left: p.flip ? undefined : `${p.x}%`,
          right: p.flip ? `${100 - p.x}%` : undefined,
          top: `${p.y}%`,
          transform: `translate(${p.flip ? "8px" : "-8px"}, -50%)`,
          "--pin-delay": `${Math.max(0, Math.round(rollTime(at) * ROLL_MS) - 30)}ms`,
        } as CSSProperties
        return (
          <div key={p.text} className={`pin ${p.flip ? "flex-row-reverse" : ""}`} data-flip={p.flip ? "" : undefined} style={style}>
            <span className="pin__dot" />
            <span className="pin__line" />
            <span className="pin__tag">{p.text}</span>
          </div>
        )
      })}
    </div>
  )
}

export function WorkTicket() {
  const [stack, setStack] = useState<Pass[]>([{ job: 0, dir: "ltr", id: 0, state: "done" }])
  const [selected, setSelected] = useState(0)
  const [prevTicket, setPrevTicket] = useState<number | null>(null)
  // nothing animates until the visitor switches jobs
  const [passes, setPasses] = useState(0)
  // below the fold, the frame and the ticket wait blank until the first job is painted and printed
  const [waiting, setWaiting] = useState(false)
  const nextId = useRef(1)
  const layers = useRef(new Map<number, HTMLDivElement>())
  const bars = useRef(new Map<number, HTMLSpanElement>())
  const ticketStack = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLElement>(null)
  const passesNow = useRef(0)
  passesNow.current = passes

  // The first time the section scrolls into view, the first job is rolled on into the empty frame
  // and its ticket prints. Skipped when it is already on screen at load, or when motion is reduced.
  useEffect(() => {
    const el = frame.current
    if (!el || typeof IntersectionObserver === "undefined") return
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (el.getBoundingClientRect().top < innerHeight) return
    // below the fold: the frame waits as bare primer and the ticket blank until the first job arrives
    setStack([])
    setWaiting(true)
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        setWaiting(false)
        if (passesNow.current > 0) return
        setStack((s) => [...s, { job: 0, dir: "ltr", id: nextId.current++, state: "rolling" }])
        setPasses(1)
      },
      { threshold: 0.15 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  if (work.length === 0) return null

  /** Run a pass's roller the other way from wherever it is now, and settle the stack when it lands back at the start. */
  function turnAround(pass: Pass, to: Pass["state"]) {
    // Only the roller and its bar turn around. The pins stay put: the wet edge covers them on the way
    // back, and any pin still waiting to land holds still instead of appearing on a retreating pass.
    const layer = layers.current.get(pass.job)
    const roller = layer?.getAnimations()[0]
    layer
      ?.getAnimations({ subtree: true })
      .filter((a) => a !== roller && a.playState !== "finished")
      .forEach((a) => (to === "unrolling" ? a.pause() : a.play()))
    const drop = () => setStack((s) => s.filter((p) => !(p.id === pass.id && p.state === "unrolling")))
    if (!roller) {
      if (to === "unrolling") setStack((s) => s.filter((p) => p.id !== pass.id))
      return
    }
    ;[roller, ...(bars.current.get(pass.id)?.getAnimations() ?? [])].forEach(turn)
    // the ticket prints on whatever time the roller has left, so label and photo still land together
    const done = Number(roller.currentTime ?? 0)
    const left = to === "unrolling" ? done : ROLL_MS - done
    ticketStack.current?.style.setProperty("--feed-ms", `${Math.max(240, Math.round(left))}ms`)
    setStack((s) => s.map((p) => (p.id === pass.id ? { ...p, state: to } : p)))
    if (to === "unrolling") roller.finished.then(drop).catch(() => {})
  }

  function choose(i: number) {
    if (i === selected) return
    setWaiting(false)
    setPrevTicket(selected)
    setSelected(i)
    setPasses((n) => n + 1)
    // A job still on the stack is never pulled out from under the others (that would flash
    // the empty frame). Every pass above it rolls back off instead, and if it was itself
    // rolling back off, it turns around and rolls on again.
    const k = stack.findIndex((p) => p.job === i)
    if (k >= 0) {
      if (stack[k].state === "unrolling") turnAround(stack[k], "rolling")
      stack.slice(k + 1).forEach((p) => {
        if (p.state === "rolling") turnAround(p, "unrolling")
      })
      return
    }
    ticketStack.current?.style.removeProperty("--feed-ms")
    const dir: Dir = i > selected ? "ltr" : "rtl"
    const id = nextId.current++
    setStack((s) => [...s, { job: i, dir, id, state: "rolling" }])
  }

  function landed(job: number) {
    // a pass that finished rolling on covers everything under it
    setStack((s) => {
      const k = s.findIndex((p) => p.job === job)
      if (k < 0 || s[k].state !== "rolling") return s
      return [{ ...s[k], state: "done" }, ...s.slice(k + 1)]
    })
  }

  const pad = (n: number) => String(n).padStart(2, "0")

  return (
    <section id="work" aria-labelledby="work-title" className="field-primer py-20 md:py-28">
      <div className="wrap">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between" data-reveal data-reveal-group>
          <h2 id="work-title" className="display max-w-[18ch] text-[clamp(38px,4.8vw,64px)]">Jobs around Greater Boston</h2>
          <p className="max-w-[44ch] text-[19px] text-muted">
            A full exterior and two bedrooms, photographed when the work was done.
          </p>
        </div>

        <div className="job-grid mt-10" style={{ "--roll-ms": `${ROLL_MS}ms` } as CSSProperties}>
          <figure ref={frame} className="job-grid__photo relative overflow-hidden rounded-[var(--radius-md)] border-2 border-ink bg-paper">
            <div className="relative aspect-[4/3] sm:aspect-[16/10]">
              {work.map((w, j) => {
                const pos = stack.findIndex((p) => p.job === j)
                const pass = pos >= 0 ? stack[pos] : null
                const portrait = w.height > w.width
                const jobPins = pins[w.src]
                const dir = pass?.dir ?? "ltr"
                return (
                  <div
                    // a fresh pass remounts the layer so its roller always starts from the edge
                    key={pass ? `${w.src}-${pass.id}` : w.src}
                    ref={(el) => {
                      if (el) layers.current.set(j, el)
                      else layers.current.delete(j)
                    }}
                    className={`job-layer absolute inset-0 ${portrait ? "field-forest" : ""}`}
                    data-role={pass ? "shown" : undefined}
                    data-dir={dir}
                    data-rolling={passes > 0 && pass && pass.state !== "done" ? "" : undefined}
                    style={{ zIndex: pass ? 1 + pos * 2 : 0 }}
                    aria-hidden={j !== selected}
                    onAnimationEnd={(e) => {
                      if (e.target !== e.currentTarget || pass?.state !== "rolling") return
                      // only a pass that finished playing forward has landed; one that was rolled back
                      // and sent on again reports an end at its start
                      const roller = e.currentTarget.getAnimations()[0]
                      if (!roller || (roller.playbackRate > 0 && Number(roller.currentTime ?? 0) >= ROLL_MS - 1)) landed(j)
                    }}
                  >
                    {portrait ? (
                      // portrait jobs hang on a forest paint mat inside the same frame
                      <div className="job-layer__print" style={{ aspectRatio: `${w.width} / ${w.height}` }}>
                        <Image src={w.src} alt={j === selected ? w.alt : ""} fill loading="eager" sizes="(min-width: 1280px) 30vw, 60vw" className="object-cover" />
                        {jobPins && <Pins list={jobPins} dir={dir} span={w.width / w.height / FRAME_RATIO} />}
                      </div>
                    ) : (
                      <>
                        <Image src={w.src} alt={j === selected ? w.alt : ""} fill loading="eager" sizes="(min-width: 1280px) 60vw, 100vw" className="object-cover" />
                        {jobPins && <Pins list={jobPins} dir={dir} span={1} />}
                      </>
                    )}
                  </div>
                )
              })}
              {passes > 0 &&
                stack.map((p, pos) =>
                  p.state === "done" ? null : (
                    <span
                      key={p.id}
                      ref={(el) => {
                        if (el) bars.current.set(p.id, el)
                        else bars.current.delete(p.id)
                      }}
                      className="roll-bar"
                      data-dir={p.dir}
                      style={{ zIndex: 2 + pos * 2 }}
                      aria-hidden="true"
                    />
                  ),
                )}
            </div>
          </figure>

          <div role="group" aria-label="Choose a job" className="job-grid__thumbs job-thumbs relative grid gap-3">
            {work.map((w, i) => (
              <button
                key={w.src}
                type="button"
                aria-pressed={i === selected}
                aria-label={w.title}
                onClick={() => choose(i)}
                className={`job-thumb relative aspect-square overflow-hidden rounded-[var(--radius-sm)] border-2 transition-[transform,border-color] duration-150 active:scale-[0.97] motion-reduce:active:scale-100 ${i === selected ? "border-ink" : "border-ink/40 hover:border-ink"}`}
              >
                <Image src={w.src} alt="" fill sizes="(min-width: 1280px) 140px, 120px" className="job-thumb__img object-cover" />
              </button>
            ))}
            <span
              className="job-thumbs__ring"
              aria-hidden="true"
              style={{ transform: `translateX(calc(${selected} * (100% + 12px)))` }}
            />
          </div>

          <article className="job-grid__ticket tint-label" aria-live="polite">
            <div className="tint-label__head">
              <span>Job ticket</span>
              <span className="tabular">
                <span className="ticket-count-window">
                  <span key={selected} className="ticket-count" data-tick={passes > 0 ? "" : undefined}>{pad(selected + 1)}</span>
                </span>{" "}
                of {pad(work.length)}
              </span>
            </div>
            {/* every ticket sits in the same cell so the label keeps the tallest one's height and nothing below it moves */}
            <div className="ticket-stack" ref={ticketStack} data-waiting={waiting ? "" : undefined}>
              {work.map((w, i) => (
                <div
                  key={w.src}
                  className="ticket-body"
                  data-current={i === selected ? "" : undefined}
                  data-feed={passes > 0 && i === selected ? "" : undefined}
                  data-prev={passes > 0 && i === prevTicket ? "" : undefined}
                  aria-hidden={i !== selected}
                >
                  <div className="px-5 pb-5 pt-5">
                    <h3 className="display text-[34px]">{w.title}</h3>
                    <p className="mt-2 text-[18px] text-muted">{w.note}</p>
                  </div>
                  <dl className="tint-label__rows">
                    <div className="tint-label__row"><dt>Service</dt><dd>{services.find((s) => s.id === w.service)?.name ?? "Painting"}</dd></div>
                    <div className="tint-label__row"><dt>In the photo</dt><dd>{w.scope}</dd></div>
                  </dl>
                </div>
              ))}
            </div>
          </article>

          <Link href="/our-work" className="job-grid__more btn btn-secondary self-start justify-self-start">View the job photos larger</Link>
        </div>
      </div>
    </section>
  )
}
