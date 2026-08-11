"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent as ReactFocusEvent,
} from "react"
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Star,
} from "lucide-react"

import { BeforeAfter } from "@/components/before-after"
import type { HomeTestimonial } from "@/lib/content"

type Direction = -1 | 1
type TransitionPhase = "idle" | "exit" | "enter" | "settling"

type Props = {
  reviews: readonly [HomeTestimonial, ...HomeTestimonial[]]
  intervalMs?: number
}

const TRANSITION_MS = 260

function wrapIndex(index: number, total: number) {
  return (index + total) % total
}

function getSlideStyle(
  phase: TransitionPhase,
  direction: Direction,
  prefersReducedMotion: boolean,
): CSSProperties {
  const incoming =
    direction === 1
      ? "translate3d(calc(100% + 1rem), 0, 0)"
      : "translate3d(calc(-100% - 1rem), 0, 0)"
  const outgoing =
    direction === 1
      ? "translate3d(calc(-100% - 1rem), 0, 0)"
      : "translate3d(calc(100% + 1rem), 0, 0)"

  const transform =
    phase === "exit"
      ? outgoing
      : phase === "enter"
        ? incoming
        : "translate3d(0, 0, 0)"

  const shouldTransition =
    !prefersReducedMotion && (phase === "exit" || phase === "settling")

  return {
    transform,
    opacity: phase === "exit" || phase === "enter" ? 0.62 : 1,
    transition: shouldTransition
      ? "transform 260ms cubic-bezier(0.16, 1, 0.3, 1), opacity 260ms cubic-bezier(0.16, 1, 0.3, 1)"
      : "none",
  }
}

function ReviewPreview({
  review,
  side,
}: {
  review: HomeTestimonial
  side: "previous" | "next"
}) {
  const position =
    side === "previous"
      ? "right-[calc(100%+1rem)]"
      : "left-[calc(100%+1rem)]"

  return (
    <div
      aria-hidden="true"
      className={
        "pointer-events-none absolute inset-y-8 hidden w-full overflow-hidden rounded-[1.35rem] border border-[#30261f]/8 bg-[#f7f1e7] opacity-[0.55] lg:block " +
        position
      }
    >
      <img
        src={review.after}
        alt=""
        width={1200}
        height={800}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover saturate-[0.75]"
      />
      <div className="absolute inset-0 bg-[#30261f]/18" />
    </div>
  )
}

function ReviewSlide({
  review,
  index,
  total,
  style,
}: {
  review: HomeTestimonial
  index: number
  total: number
  style: CSSProperties
}) {
  return (
    <article
      role="group"
      aria-roledescription="slide"
      aria-label={
        "Review " +
        (index + 1) +
        " of " +
        total +
        ": " +
        review.name +
        ", " +
        review.service
      }
      className="relative z-10 grid overflow-hidden rounded-[1.5rem] border border-[#30261f]/8 bg-[#f7f1e7] shadow-[0_24px_60px_rgba(48,38,31,0.13)] lg:min-h-[28rem] lg:grid-cols-[minmax(0,1.25fr)_minmax(18rem,0.75fr)]"
      style={style}
    >
      <BeforeAfter
        before={review.before}
        after={review.after}
        alt={review.alt}
        aspectClassName="aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:min-h-[28rem]"
        className="lg:h-full"
        rounded="rounded-none"
      />

      <figure className="flex min-h-[19rem] flex-col justify-between bg-[#235b57] p-7 text-[#fffdf8] sm:p-9 lg:min-h-full lg:p-10">
        <div
          className="flex text-[#e8b39f]"
          aria-label={review.rating + " out of 5 stars"}
        >
          {Array.from({ length: review.rating }, (_, starIndex) => (
            <Star
              key={starIndex}
              aria-hidden="true"
              className="h-4 w-4 fill-current"
            />
          ))}
        </div>

        <blockquote className="font-poppins my-8 text-xl leading-8 tracking-[-0.015em] sm:text-2xl sm:leading-9">
          “{review.quote}”
        </blockquote>

        <figcaption>
          <p className="font-semibold">{review.name}</p>
          <p className="mt-1 text-sm text-[#fffdf8]/66">{review.service}</p>
        </figcaption>
      </figure>
    </article>
  )
}

export function TestimonialCarousel({
  reviews,
  intervalMs = 7000,
}: Props) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [pendingIndex, setPendingIndex] = useState(0)
  const [direction, setDirection] = useState<Direction>(1)
  const [phase, setPhase] = useState<TransitionPhase>("idle")
  const [manualPaused, setManualPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focusWithin, setFocusWithin] = useState(false)
  const [pointerInteracting, setPointerInteracting] = useState(false)
  const [documentVisible, setDocumentVisible] = useState(true)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const [motionOverride, setMotionOverride] = useState(false)
  const [announcement, setAnnouncement] = useState("")
  const pointerInputRef = useRef(false)

  const total = reviews.length
  const preferencePaused = prefersReducedMotion && !motionOverride
  const rotationStopped = manualPaused || preferencePaused
  const autoplayPaused =
    rotationStopped ||
    hovered ||
    focusWithin ||
    pointerInteracting ||
    !documentVisible ||
    phase !== "idle"

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")

    const updatePreference = () => {
      setPrefersReducedMotion(media.matches)
      if (media.matches) setMotionOverride(false)
    }

    updatePreference()
    media.addEventListener("change", updatePreference)
    return () => media.removeEventListener("change", updatePreference)
  }, [])

  useEffect(() => {
    const updateVisibility = () => {
      setDocumentVisible(document.visibilityState === "visible")
    }

    updateVisibility()
    document.addEventListener("visibilitychange", updateVisibility)
    return () =>
      document.removeEventListener("visibilitychange", updateVisibility)
  }, [])

  useEffect(() => {
    if (phase === "exit") {
      const timeout = window.setTimeout(() => {
        setActiveIndex(pendingIndex)
        setPhase("enter")
      }, TRANSITION_MS)

      return () => window.clearTimeout(timeout)
    }

    if (phase === "enter") {
      const frame = window.requestAnimationFrame(() => {
        setPhase("settling")
      })

      return () => window.cancelAnimationFrame(frame)
    }

    if (phase === "settling") {
      const timeout = window.setTimeout(() => {
        setPhase("idle")
      }, TRANSITION_MS)

      return () => window.clearTimeout(timeout)
    }
  }, [pendingIndex, phase])

  const navigate = useCallback(
    (
      nextIndex: number,
      nextDirection: Direction,
      announceChange: boolean,
    ) => {
      if (phase !== "idle" || total < 2) return

      const wrappedIndex = wrapIndex(nextIndex, total)
      if (wrappedIndex === activeIndex) return

      if (announceChange) {
        const nextReview = reviews[wrappedIndex]
        setAnnouncement(
          "Showing review " +
            (wrappedIndex + 1) +
            " of " +
            total +
            ": " +
            nextReview.name,
        )
      }

      if (prefersReducedMotion && !motionOverride) {
        setActiveIndex(wrappedIndex)
        setPendingIndex(wrappedIndex)
        return
      }

      setDirection(nextDirection)
      setPendingIndex(wrappedIndex)
      setPhase("exit")
    },
    [
      activeIndex,
      motionOverride,
      phase,
      prefersReducedMotion,
      reviews,
      total,
    ],
  )

  useEffect(() => {
    if (autoplayPaused || total < 2) return

    const timeout = window.setTimeout(() => {
      navigate(activeIndex + 1, 1, false)
    }, intervalMs)

    return () => window.clearTimeout(timeout)
  }, [activeIndex, autoplayPaused, intervalMs, navigate, total])

  const showPrevious = () => navigate(activeIndex - 1, -1, true)
  const showNext = () => navigate(activeIndex + 1, 1, true)

  const showReview = (index: number) => {
    const nextDirection: Direction = index > activeIndex ? 1 : -1
    navigate(index, nextDirection, true)
  }

  const toggleRotation = () => {
    if (rotationStopped) {
      setManualPaused(false)
      if (prefersReducedMotion) setMotionOverride(true)
      return
    }

    setManualPaused(true)
  }

  const handleFocus = () => {
    if (!pointerInputRef.current) {
      setFocusWithin(true)
    }
  }

  const handlePointerStart = () => {
    pointerInputRef.current = true
    setPointerInteracting(true)
  }

  const handlePointerEnd = () => {
    pointerInputRef.current = false
    setPointerInteracting(false)
  }

  const handleBlur = (event: ReactFocusEvent<HTMLDivElement>) => {
    if (
      !event.currentTarget.contains(event.relatedTarget as Node | null)
    ) {
      setFocusWithin(false)
    }
  }

  const previousIndex = wrapIndex(activeIndex - 1, total)
  const nextIndex = wrapIndex(activeIndex + 1, total)
  const slideStyle = getSlideStyle(
    phase,
    direction,
    prefersReducedMotion && !motionOverride,
  )

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Customer project reviews"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={handleFocus}
      onBlurCapture={handleBlur}
      onPointerDownCapture={handlePointerStart}
      onPointerUpCapture={handlePointerEnd}
      onPointerCancelCapture={handlePointerEnd}
    >
      <div className="relative overflow-hidden py-7 sm:py-9">
        <div className="relative mx-auto lg:w-[calc(100%-10rem)]">
          {phase === "idle" && total > 1 && (
            <>
              <ReviewPreview
                review={reviews[previousIndex]}
                side="previous"
              />
              <ReviewPreview review={reviews[nextIndex]} side="next" />
            </>
          )}

          <ReviewSlide
            key={reviews[activeIndex].id}
            review={reviews[activeIndex]}
            index={activeIndex}
            total={total}
            style={slideStyle}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={showPrevious}
          disabled={phase !== "idle"}
          aria-label="Show previous review"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-[#30261f]/12 bg-[#fffdf8] text-[#30261f] transition-colors hover:bg-[#f7f1e7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235b57] disabled:cursor-wait disabled:opacity-[0.45]"
        >
          <ChevronLeft aria-hidden="true" className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-1" aria-label="Choose a review">
          {reviews.map((review, index) => (
            <button
              key={review.id}
              type="button"
              onClick={() => showReview(index)}
              disabled={phase !== "idle"}
              aria-label={"Show review " + (index + 1) + " of " + total}
              aria-current={index === activeIndex ? "true" : undefined}
              className="group flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#235b57] disabled:cursor-wait"
            >
              <span
                aria-hidden="true"
                className={
                  "h-2 rounded-full transition-[width,background-color] " +
                  (index === activeIndex
                    ? "w-6 bg-[#b85f42]"
                    : "w-2 bg-[#30261f]/20 group-hover:bg-[#30261f]/35")
                }
              />
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={showNext}
          disabled={phase !== "idle"}
          aria-label="Show next review"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-[#30261f]/12 bg-[#fffdf8] text-[#30261f] transition-colors hover:bg-[#f7f1e7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235b57] disabled:cursor-wait disabled:opacity-[0.45]"
        >
          <ChevronRight aria-hidden="true" className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={toggleRotation}
          aria-label={
            rotationStopped
              ? "Play automatic review rotation"
              : "Pause automatic review rotation"
          }
          aria-pressed={rotationStopped}
          className="ml-1 inline-flex h-11 items-center gap-2 rounded-full border border-[#30261f]/12 bg-[#fffdf8] px-4 text-xs font-semibold text-[#6f6258] transition-colors hover:bg-[#f7f1e7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235b57]"
        >
          {rotationStopped ? (
            <Play aria-hidden="true" className="h-4 w-4" />
          ) : (
            <Pause aria-hidden="true" className="h-4 w-4" />
          )}
          {rotationStopped ? "Play" : "Pause"}
        </button>
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>
    </div>
  )
}
