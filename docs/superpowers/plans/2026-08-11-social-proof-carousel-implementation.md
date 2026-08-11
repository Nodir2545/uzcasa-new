# UZCASA Social Proof Carousel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox ([ ]) syntax for tracking.

**Goal:** Replace the root testimonial card grid with an accessible, self-advancing carousel that pairs each believable sample review with a draggable before-and-after project comparison.

**Architecture:** Add root-specific typed social proof data without changing the shared testimonials used by alternate routes. Render the section shell as a Server Component and isolate carousel state, autoplay, and transitions in one Client Component that reuses the existing BeforeAfter comparison.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript 5.7, Tailwind CSS v4, existing Lucide icons

## Global Constraints

- Preserve the existing UZCASA paper, cream, teal, terracotta, warm-ink, Poppins, Inter, spacing, and radius system.
- Preserve id="reviews".
- Preserve the existing Testimonial type and testimonials export byte-for-byte for /warm and /bold.
- Add no carousel, animation, image, or gesture dependency.
- Use exactly three approved sample reviews and the matched before-and-after image pairs from the design specification.
- Render the approved visible sample-content disclosure.
- Do not render Google actions until real reviewsUrl or writeReviewUrl values exist.
- Autoplay uses a 7-second interval, pauses for interaction and document invisibility, and starts disabled for reduced-motion users.
- The before-and-after comparison owns horizontal dragging; the outer carousel has no swipe gesture.
- All new visible copy must contain zero em-dash or en-dash characters.
- Do not change any unrelated root section or alternate route.

---

### Task 1: Add root-specific social proof content

**Files:**
- Modify: lib/content.ts after homeProcessSteps and before the existing Testimonial type

**Interfaces:**
- Produces: HomeTestimonial, HomeTestimonialsContent, and homeTestimonials
- Preserves: existing Testimonial and testimonials declarations without edits
- Consumers: components/testimonial-carousel.tsx and components/home-testimonials.tsx

- [x] **Step 1: Confirm the root-specific data does not exist**

Run:

```bash
rg -n "HomeTestimonial|homeTestimonials" lib/content.ts
```

Expected: no matches and exit code 1.

- [x] **Step 2: Add the exact typed content**

Insert this block immediately before export type Testimonial:

```ts
export type HomeTestimonial = {
  id: string
  quote: string
  name: string
  service: string
  rating: 1 | 2 | 3 | 4 | 5
  before: string
  after: string
  alt: string
  sourceUrl?: string
}

export type HomeTestimonialsContent = {
  heading: string
  description: string
  disclaimer: string
  reviews: [HomeTestimonial, HomeTestimonial, HomeTestimonial]
  google: {
    reviewsUrl?: string
    writeReviewUrl?: string
  }
}

export const homeTestimonials: HomeTestimonialsContent = {
  heading: "Homeowners notice the care",
  description:
    "Each review connects a homeowner's experience to the before-and-after result from that same project.",
  disclaimer:
    "Sample review content and representative project imagery. Replace with verified reviews and matched photos before launch.",
  reviews: [
    {
      id: "exterior-painting",
      quote:
        "The siding and trim came out clean and even. They kept us updated, protected the plants, and cleaned up each afternoon.",
      name: "Elena M.",
      service: "Exterior Painting",
      rating: 5,
      before: "/portfolio/placeholders/exterior-feature-before.webp",
      after: "/portfolio/placeholders/exterior-feature-after.webp",
      alt: "Representative exterior painting transformation of a craftsman home",
    },
    {
      id: "drywall-repair",
      quote:
        "The drywall patches blend into the wall much better than I expected. They arrived when promised and left the room ready to use.",
      name: "Marcus T.",
      service: "Drywall Repair",
      rating: 5,
      before: "/portfolio/interior-before.png",
      after: "/portfolio/interior-after.png",
      alt: "Representative drywall repair and interior repaint transformation",
    },
    {
      id: "maintenance",
      quote:
        "They worked through our pressure washing and maintenance list carefully, explained what needed attention, and completed everything we discussed.",
      name: "Priya S.",
      service: "Pressure Washing & Maintenance",
      rating: 5,
      before: "/portfolio/driveway-before.png",
      after: "/portfolio/driveway-after.png",
      alt: "Representative pressure washing transformation of a residential driveway",
    },
  ],
  google: {},
}
```

Expected: the new content contains all requested topics across three concise reviews and both Google URLs remain absent.

- [x] **Step 3: Run the source checks**

Run:

```bash
./node_modules/.bin/tsc --noEmit --incremental false
rg -n "export type Testimonial|export const testimonials" lib/content.ts
git diff --check
```

Expected: TypeScript exits 0, both shared declarations remain present, and the diff check is empty.

- [x] **Step 4: Commit the content boundary**

Run:

```bash
git add lib/content.ts
git commit -m "feat: add homepage social proof content"
```

Expected: one commit containing only the root-specific content addition.

---

### Task 2: Make the shared comparison mobile-scroll friendly

**Files:**
- Modify: components/before-after.tsx root className

**Interfaces:**
- Preserves: BeforeAfter props and all pointer and keyboard behavior
- Changes: touch action from blocking every touch gesture to reserving horizontal comparison dragging while allowing vertical page scrolling
- Consumers: ProofOfWork and the new testimonial carousel

- [x] **Step 1: Confirm the current touch behavior**

Run:

```bash
rg -n "touch-none|touch-pan-y" components/before-after.tsx
```

Expected: one touch-none match and no touch-pan-y match.

- [x] **Step 2: Apply the exact class change**

Replace:

```tsx
className={`group relative w-full touch-none select-none overflow-hidden bg-[#d9cbbd] ${aspectClassName} ${rounded} ${className}`}
```

with:

```tsx
className={`group relative w-full touch-pan-y select-none overflow-hidden bg-[#d9cbbd] ${aspectClassName} ${rounded} ${className}`}
```

Expected: no prop, markup, image, slider, keyboard, or visual change beyond the touch-action utility.

- [x] **Step 3: Verify the comparison still compiles**

Run:

```bash
./node_modules/.bin/tsc --noEmit --incremental false
rg -n "touch-none|touch-pan-y" components/before-after.tsx
git diff --check
```

Expected: TypeScript exits 0 and the file contains exactly one touch-pan-y match.

- [x] **Step 4: Commit the focused compatibility change**

Run:

```bash
git add components/before-after.tsx
git commit -m "fix: allow vertical scroll on comparisons"
```

Expected: one single-line implementation commit.

---

### Task 3: Build the interactive testimonial carousel

**Files:**
- Create: components/testimonial-carousel.tsx

**Interfaces:**
- Consumes: reviews as readonly [HomeTestimonial, ...HomeTestimonial[]]
- Produces: TestimonialCarousel
- Reuses: BeforeAfter
- Behavior: 7-second autoplay, previous/next/dot navigation, pause/play, interaction pauses, reduced-motion start state, document visibility handling, and transform-only slide transitions

- [x] **Step 1: Confirm the component is absent**

Run:

```bash
test -f components/testimonial-carousel.tsx
```

Expected: exit code 1.

- [x] **Step 2: Create the complete Client Component**

Create components/testimonial-carousel.tsx with:

```tsx
"use client"

import {
  useCallback,
  useEffect,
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
      onFocusCapture={() => setFocusWithin(true)}
      onBlurCapture={handleBlur}
      onPointerDownCapture={() => setPointerInteracting(true)}
      onPointerUpCapture={() => setPointerInteracting(false)}
      onPointerCancelCapture={() => setPointerInteracting(false)}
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
```

Expected: the component contains no third-party carousel import, no scroll listener, and only one interval-style timeout for autoplay.

- [x] **Step 3: Run static and TypeScript checks**

Run:

```bash
./node_modules/.bin/tsc --noEmit --incremental false
rg -n "setInterval|addEventListener..scroll|framer-motion|motion/react|embla|swiper" components/testimonial-carousel.tsx
rg -n "prefers-reduced-motion|visibilitychange|7000|Pause|Play|BeforeAfter" components/testimonial-carousel.tsx
git diff --check
```

Expected: TypeScript exits 0; the forbidden dependency and scroll scan has no matches; the required behavior scan finds all expected hooks and labels.

- [x] **Step 4: Commit the carousel component**

Run:

```bash
git add components/testimonial-carousel.tsx
git commit -m "feat: add testimonial proof carousel"
```

Expected: the commit creates only the Client Component.

---

### Task 4: Build the section shell and integrate the root route

**Files:**
- Create: components/home-testimonials.tsx
- Modify: app/page.tsx imports and testimonial section only

**Interfaces:**
- Consumes: homeTestimonials and TestimonialCarousel
- Produces: HomeTestimonials
- Preserves: every root section outside id="reviews", plus /warm and /bold

- [x] **Step 1: Confirm the root still uses the inline testimonial grid**

Run:

```bash
rg -n "testimonials|HomeTestimonials|id=.reviews.|Homeowners notice the difference" app/page.tsx
```

Expected: direct testimonials import and the inline reviews section are present; HomeTestimonials is absent.

- [x] **Step 2: Create the complete Server Component**

Create components/home-testimonials.tsx with:

```tsx
import { ArrowUpRight } from "lucide-react"

import { TestimonialCarousel } from "@/components/testimonial-carousel"
import { homeTestimonials } from "@/lib/content"

export function HomeTestimonials() {
  const { heading, description, disclaimer, reviews, google } =
    homeTestimonials
  const hasGoogleActions = Boolean(
    google.reviewsUrl || google.writeReviewUrl,
  )

  return (
    <section id="reviews" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl">
          <h2 className="font-poppins text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-5xl">
            {heading}
          </h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-[#6f6258]">
            {description}
          </p>
        </div>

        <div className="mt-5 sm:mt-7">
          <TestimonialCarousel reviews={reviews} />
        </div>

        <div className="mt-6 flex flex-col gap-5 border-t border-[#30261f]/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-xs leading-5 text-[#6f6258]">
            {disclaimer}
          </p>

          {hasGoogleActions && (
            <div className="flex flex-wrap gap-3">
              {google.reviewsUrl && (
                <a
                  href={google.reviewsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#30261f]/12 px-4 text-sm font-semibold text-[#30261f] transition-colors hover:bg-[#f7f1e7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235b57]"
                >
                  Read Google Reviews
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </a>
              )}

              {google.writeReviewUrl && (
                <a
                  href={google.writeReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#235b57] px-4 text-sm font-semibold text-[#fffdf8] transition-colors hover:bg-[#1b4946] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235b57]"
                >
                  Leave a Review
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
```

Expected: the section has no eyebrow, keeps id="reviews", and hides the Google action group when both URLs are absent.

- [x] **Step 3: Replace only the root inline testimonial section**

Change the imports at the top of app/page.tsx to:

```tsx
import { contact } from "@/lib/content"
import { HomeHero } from "@/components/home-hero"
import { ServicesSection } from "@/components/services-section"
import { ProofOfWork } from "@/components/proof-of-work"
import { WhyChoose } from "@/components/why-choose"
import { HowItWorks } from "@/components/how-it-works"
import { HomeTestimonials } from "@/components/home-testimonials"
import { Phone, Mail, ArrowRight } from "lucide-react"
import { Instagram, Facebook, TikTok } from "@/components/social-icons"
```

Replace the complete inline section beginning with section id="reviews" and ending immediately before section id="contact" with:

```tsx
      <HomeTestimonials />
```

Expected: app/page.tsx no longer imports testimonials or Star and every surrounding section is byte-for-byte unchanged.

- [x] **Step 4: Run integration and scope checks**

Run:

```bash
./node_modules/.bin/tsc --noEmit --incremental false
npm run build -- --webpack
rg -n "HomeTestimonials|testimonials|Star|id=.reviews." app/page.tsx components/home-testimonials.tsx
rg -n "—|–" components/home-testimonials.tsx components/testimonial-carousel.tsx lib/content.ts
git diff --check
```

Expected: TypeScript and production build exit 0; the root uses HomeTestimonials once; shared placeholder imports are absent from app/page.tsx; the dash scan and diff check are empty; the build generates /, /warm, and /bold.

- [x] **Step 5: Commit root integration**

Run:

```bash
git add app/page.tsx components/home-testimonials.tsx
git commit -m "feat: integrate homepage social proof"
```

Expected: the commit creates the Server Component and replaces only the root inline testimonial block.

---

### Task 5: Verify Google hooks, runtime behavior, responsiveness, and regressions

**Files:**
- Temporarily modify and then restore: lib/content.ts google values
- Update: docs/superpowers/plans/2026-08-11-social-proof-carousel-implementation.md checkboxes

**Interfaces:**
- Validates: every requirement in the approved design specification
- Leaves: google as an empty object in committed production content

- [x] **Step 1: Start the production preview**

Run:

```bash
npm run start -- --hostname 127.0.0.1 --port 3011
```

Expected: Next.js reports Ready at http://127.0.0.1:3011.

- [x] **Step 2: Verify the root DOM and automatic behavior**

At 1280 by 800 in the in-app browser, open http://127.0.0.1:3011/#reviews and verify:

- The heading is Homeowners notice the care.
- The root renders exactly one active slide and two partially visible desktop previews.
- Elena M. is active initially.
- The active comparison exposes slider semantics and responds to pointer and arrow-key changes.
- The active slide changes to Marcus T. after approximately 7 seconds when the page is visible and untouched.
- The Pause button prevents another change for at least 8 seconds.
- Play resumes automatic progression.
- Previous, next, and every progress dot select the expected review.
- Manual changes update the polite status text.
- The sample disclosure matches the approved sentence.
- Read Google Reviews and Leave a Review are absent.
- The document width equals the viewport width.
- Browser logs contain no application runtime errors.

Expected: every check passes.

- [x] **Step 3: Verify pause conditions and reduced-motion code path**

Use the browser and source evidence together:

- Hover over the carousel for at least 8 seconds and confirm the active reviewer does not change.
- Focus the comparison slider or a carousel control for at least 8 seconds and confirm the active reviewer does not change.
- Drag the comparison and confirm autoplay does not advance during the interaction.
- Switch to another browser tab for at least 8 seconds, return, and confirm the carousel did not advance while hidden.
- Confirm the media-query effect sets prefersReducedMotion, resets motionOverride when the preference becomes active, and includes preferencePaused in autoplayPaused.
- Confirm manual navigation bypasses transition motion when reduced motion is active and explicit Play is required to override the default stopped state.

Expected: runtime pause conditions pass and the reduced-motion branch is directly supported by the implemented state and effect logic.

- [x] **Step 4: Verify responsive layouts**

Review the root section at:

- 768 by 900: one active slide, no neighboring previews, comfortable two-column or stacked content, no clipping.
- 390 by 844: one stacked slide, comparison above quote, controls wrap cleanly, vertical page scrolling works while touching the comparison, no horizontal overflow.
- 320 by 720: all titles, quote text, labels, handle, controls, and disclosure remain visible without horizontal overflow.

Expected: document scrollWidth equals innerWidth at all three sizes.

- [x] **Step 5: Verify the existing portfolio and alternate routes**

Check:

- Root #work: the original Proof of Work comparison still drags, responds to keyboard arrows, and looks unchanged.
- /warm: existing testimonial names and three-card layout remain.
- /bold: existing testimonial names and three-card layout remain.
- /warm and /bold return HTTP 200 and have no new application runtime errors.

Expected: the shared BeforeAfter change introduces no regression and alternate routes retain their existing content.

- [x] **Step 6: Exercise both future Google actions, then restore production data**

Temporarily change the content block to:

```ts
  google: {
    reviewsUrl: "https://example.com/google-reviews",
    writeReviewUrl: "https://example.com/write-review",
  },
```

Run the TypeScript check and production build, restart the preview, and verify both Read Google Reviews and Leave a Review render as external links with target="_blank" and rel="noopener noreferrer".

Restore the production block to:

```ts
  google: {},
```

Run:

```bash
./node_modules/.bin/tsc --noEmit --incremental false
npm run build -- --webpack
git diff --check
```

Expected: both temporary actions were proven, the final build passes, and neither action appears in the final root DOM.

- [x] **Step 7: Complete the implementation plan and final commit audit**

Change every checkbox in this plan from [ ] to [x], then run:

```bash
git status --short
git log --oneline -6
git diff HEAD~4..HEAD --stat
```

Expected: only the plan, root-specific content, comparison utility change, two testimonial components, and root integration were added or modified. The worktree is clean after committing the completed plan with:

```bash
git add docs/superpowers/plans/2026-08-11-social-proof-carousel-implementation.md
git commit -m "docs: complete social proof carousel plan"
```
