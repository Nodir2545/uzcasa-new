"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent as ReactFocusEvent,
  type PointerEvent as ReactPointerEvent,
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
type SlideLayer = "outgoing" | "incoming"

type Props = {
  reviews: readonly [HomeTestimonial, ...HomeTestimonial[]]
  intervalMs?: number
}

const TRANSITION_MS = 420
const TRANSITION_EASING = "cubic-bezier(0.22, 1, 0.36, 1)"

function wrapIndex(index: number, total: number) {
  return (index + total) % total
}

function getLayerStyle(
  layer: SlideLayer,
  direction: Direction,
  running: boolean,
): CSSProperties {
  const travel = direction === 1 ? 1 : -1

  const transform =
    layer === "outgoing"
      ? running
        ? `translate3d(${travel * -4.5}%, 0, 0) scale(0.992)`
        : "translate3d(0, 0, 0) scale(1)"
      : running
        ? "translate3d(0, 0, 0) scale(1)"
        : `translate3d(${travel * 7}%, 0, 0) scale(0.992)`

  const opacity =
    layer === "outgoing" ? (running ? 0 : 1) : running ? 1 : 0

  return {
    transform,
    opacity,
    transition:
      `transform ${TRANSITION_MS}ms ${TRANSITION_EASING}, ` +
      `opacity ${TRANSITION_MS}ms ${TRANSITION_EASING}`,
    willChange: "transform, opacity",
  }
}

function ReviewPreview({
  review,
  side,
  dimmed,
}: {
  review: HomeTestimonial
  side: "previous" | "next"
  dimmed: boolean
}) {
  const position =
    side === "previous"
      ? "right-[calc(100%+1rem)]"
      : "left-[calc(100%+1rem)]"

  return (
    <div
      aria-hidden="true"
      className={
        "pointer-events-none absolute inset-y-8 hidden w-full overflow-hidden rounded-[1.35rem] border border-[#30261f]/8 bg-[#f7f1e7] transition-opacity duration-[420ms] lg:block " +
        (dimmed ? "opacity-[0.38] " : "opacity-[0.55] ") +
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
  accessible,
  onComparisonInteractionStart,
  onComparisonInteractionEnd,
}: {
  review: HomeTestimonial
  index: number
  total: number
  accessible: boolean
  onComparisonInteractionStart?: () => void
  onComparisonInteractionEnd?: () => void
}) {
  const slideLabel =
    "Review " +
    (index + 1) +
    " of " +
    total +
    ": " +
    review.name +
    ", " +
    review.service

  return (
    <article
      role={accessible ? "group" : undefined}
      aria-roledescription={accessible ? "slide" : undefined}
      aria-label={accessible ? slideLabel : undefined}
      aria-hidden={accessible ? undefined : true}
      inert={accessible ? undefined : true}
      className="relative z-10 grid overflow-hidden rounded-[1.5rem] border border-[#30261f]/8 bg-[#f7f1e7] shadow-[0_24px_60px_rgba(48,38,31,0.13)] lg:min-h-[28rem] lg:grid-cols-[minmax(0,1.25fr)_minmax(18rem,0.75fr)]"
    >
      <BeforeAfter
        before={review.before}
        after={review.after}
        alt={review.alt}
        aspectClassName="aspect-[16/10] lg:aspect-auto lg:min-h-[28rem]"
        className="lg:h-full"
        rounded="rounded-none"
        onInteractionStart={onComparisonInteractionStart}
        onInteractionEnd={onComparisonInteractionEnd}
      />

      <figure className="flex min-h-[23rem] flex-col justify-between bg-[#235b57] p-6 text-[#fffdf8] min-[375px]:min-h-[21rem] sm:min-h-[19rem] sm:p-9 lg:min-h-full lg:p-10">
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

        <blockquote className="font-poppins my-6 text-lg leading-7 tracking-[-0.015em] sm:my-8 sm:text-2xl sm:leading-9">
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
  const [outgoingIndex, setOutgoingIndex] = useState<number | null>(null)
  const [direction, setDirection] = useState<Direction>(1)
  const [transitionReady, setTransitionReady] = useState(false)
  const [manualPaused, setManualPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focusWithin, setFocusWithin] = useState(false)
  const [comparisonInteracting, setComparisonInteracting] = useState(false)
  const [documentVisible, setDocumentVisible] = useState(true)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const [motionOverride, setMotionOverride] = useState(false)
  const [announcement, setAnnouncement] = useState("")
  const pointerInputRef = useRef(false)

  const total = reviews.length
  const transitioning = outgoingIndex !== null
  const preferencePaused = prefersReducedMotion && !motionOverride
  const rotationStopped = manualPaused || preferencePaused
  const autoplayPaused =
    rotationStopped ||
    hovered ||
    focusWithin ||
    comparisonInteracting ||
    !documentVisible ||
    transitioning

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
    if (outgoingIndex === null) return

    let secondFrame: number | undefined
    let completionTimer: number | undefined

    const firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        setTransitionReady(true)
        completionTimer = window.setTimeout(() => {
          setOutgoingIndex(null)
          setTransitionReady(false)
        }, TRANSITION_MS)
      })
    })

    return () => {
      window.cancelAnimationFrame(firstFrame)
      if (secondFrame !== undefined) {
        window.cancelAnimationFrame(secondFrame)
      }
      if (completionTimer !== undefined) {
        window.clearTimeout(completionTimer)
      }
    }
  }, [outgoingIndex])

  const navigate = useCallback(
    (
      nextIndex: number,
      nextDirection: Direction,
      announceChange: boolean,
    ) => {
      if (transitioning || total < 2) return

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

      if (prefersReducedMotion) {
        setActiveIndex(wrappedIndex)
        return
      }

      setDirection(nextDirection)
      setTransitionReady(false)
      setOutgoingIndex(activeIndex)
      setActiveIndex(wrappedIndex)
    },
    [
      activeIndex,
      prefersReducedMotion,
      reviews,
      total,
      transitioning,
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
  }

  const handlePointerEnd = () => {
    pointerInputRef.current = false
  }

  const handleCarouselPointerEnter = (
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    if (event.pointerType !== "touch") setHovered(true)
  }

  const handleCarouselPointerLeave = (
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    if (event.pointerType !== "touch") setHovered(false)
  }

  const handleBlur = (event: ReactFocusEvent<HTMLDivElement>) => {
    if (
      !event.currentTarget.contains(event.relatedTarget as Node | null)
    ) {
      setFocusWithin(false)
    }
  }

  const previewBaseIndex = outgoingIndex ?? activeIndex
  const previousIndex = wrapIndex(previewBaseIndex - 1, total)
  const nextIndex = wrapIndex(previewBaseIndex + 1, total)

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Customer project reviews"
      onPointerEnter={handleCarouselPointerEnter}
      onPointerLeave={handleCarouselPointerLeave}
      onFocusCapture={handleFocus}
      onBlurCapture={handleBlur}
      onPointerDownCapture={handlePointerStart}
      onPointerUpCapture={handlePointerEnd}
      onPointerCancelCapture={handlePointerEnd}
    >
      <div className="relative overflow-hidden py-5 sm:py-9">
        <div className="relative mx-auto lg:w-[calc(100%-10rem)]">
          {total > 1 && (
            <>
              <ReviewPreview
                review={reviews[previousIndex]}
                side="previous"
                dimmed={transitioning}
              />
              <ReviewPreview
                review={reviews[nextIndex]}
                side="next"
                dimmed={transitioning}
              />
            </>
          )}

          <div className="grid">
            {outgoingIndex !== null && (
              <div
                aria-hidden="true"
                data-carousel-layer="outgoing"
                className="pointer-events-none col-start-1 row-start-1"
                style={getLayerStyle(
                  "outgoing",
                  direction,
                  transitionReady,
                )}
              >
                <ReviewSlide
                  review={reviews[outgoingIndex]}
                  index={outgoingIndex}
                  total={total}
                  accessible={false}
                />
              </div>
            )}

            <div
              key={reviews[activeIndex].id}
              data-carousel-layer="active"
              className={
                "col-start-1 row-start-1 " +
                (transitioning ? "pointer-events-none" : "")
              }
              style={
                transitioning
                  ? getLayerStyle(
                      "incoming",
                      direction,
                      transitionReady,
                    )
                  : undefined
              }
            >
              <ReviewSlide
                review={reviews[activeIndex]}
                index={activeIndex}
                total={total}
                accessible
                onComparisonInteractionStart={() =>
                  setComparisonInteracting(true)
                }
                onComparisonInteractionEnd={() =>
                  setComparisonInteracting(false)
                }
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={showPrevious}
          disabled={transitioning}
          aria-label="Show previous review"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-[#30261f]/12 bg-[#fffdf8] text-[#30261f] transition-colors hover:bg-[#f7f1e7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235b57] disabled:cursor-wait disabled:opacity-[0.45]"
        >
          <ChevronLeft aria-hidden="true" className="h-5 w-5" />
        </button>

        <span className="inline-flex h-11 min-w-14 items-center justify-center rounded-full border border-[#30261f]/10 bg-[#f7f1e7] px-3 text-xs font-semibold tabular-nums text-[#6f6258] sm:hidden">
          {activeIndex + 1} / {total}
        </span>

        <div className="hidden items-center gap-1 sm:flex" aria-label="Choose a review">
          {reviews.map((review, index) => (
            <button
              key={review.id}
              type="button"
              onClick={() => showReview(index)}
              disabled={transitioning}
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
          disabled={transitioning}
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
          className="inline-flex h-11 items-center gap-2 rounded-full border border-[#30261f]/12 bg-[#fffdf8] px-4 text-xs font-semibold text-[#6f6258] transition-colors hover:bg-[#f7f1e7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235b57] sm:ml-1"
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
