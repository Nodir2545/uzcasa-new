# Testimonial Carousel Motion Refinement Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the testimonial carousel's serial exit/enter snap with a continuous 420-millisecond overlapping cross-slide and guarantee a fresh 7-second autoplay interval after comparison interaction ends.

**Architecture:** Extend the shared `BeforeAfter` component with optional interaction callbacks, then let the root-only `TestimonialCarousel` own comparison pause state. The carousel keeps its current active index plus one transient outgoing index, renders both cards in one CSS grid cell during motion, and animates only their `transform` and `opacity` before removing the outgoing layer.

**Tech Stack:** Next.js 16 App Router, React 19 Client Components, TypeScript, Tailwind CSS v4, existing Lucide icons, in-app browser production-preview testing.

## Global Constraints

- Change only carousel motion and comparison-interaction timing on the root homepage.
- Preserve the current card composition, typography, colors, radii, imagery, review copy, disclosure, controls, mobile stack, desktop peeks, and 7-second interval.
- Use one 420-millisecond overlapping cross-slide for arrows, progress dots, and autoplay.
- Restart a complete 7-second interval only after every active pause condition clears.
- Reduced-motion content changes are immediate; explicit Play may enable autoplay but must not enable decorative movement.
- Animate only `transform` and `opacity`.
- Add no dependency.
- Preserve the existing Proof of Work comparison and the `/warm` and `/bold` pages.

---

### Task 1: Add an explicit comparison-interaction contract

**Files:**
- Modify: `components/before-after.tsx`

**Interfaces:**
- Consumes: existing `BeforeAfter` props and pointer-capture behavior.
- Produces: optional `onInteractionStart?: () => void` and `onInteractionEnd?: () => void` props. Existing consumers require no changes.

- [x] **Step 1: Confirm the callback contract is absent**

Run:

```bash
rg -n "onInteractionStart|onInteractionEnd" components/before-after.tsx
```

Expected: no matches.

- [x] **Step 2: Add the optional props and destructuring**

Change the prop type and component parameters to:

```tsx
type Props = {
  before: string
  after: string
  alt: string
  className?: string
  rounded?: string
  aspectClassName?: string
  loading?: "eager" | "lazy"
  onInteractionStart?: () => void
  onInteractionEnd?: () => void
}

export function BeforeAfter({
  before,
  after,
  alt,
  className = "",
  rounded = "rounded-2xl",
  aspectClassName = "aspect-[4/3]",
  loading = "lazy",
  onInteractionStart,
  onInteractionEnd,
}: Props) {
```

- [x] **Step 3: Report the complete pointer lifecycle**

Replace the comparison wrapper's pointer handlers with:

```tsx
onPointerDown={(event) => {
  onInteractionStart?.()
  event.currentTarget.setPointerCapture(event.pointerId)
  update(event.clientX)
}}
onPointerMove={handlePointer}
onPointerUp={() => onInteractionEnd?.()}
onPointerCancel={() => onInteractionEnd?.()}
onLostPointerCapture={() => onInteractionEnd?.()}
```

The duplicate end notification that can occur when pointer-up is followed by lost capture is safe because the carousel stores a boolean pause state.

- [x] **Step 4: Verify the shared component still type-checks**

Run:

```bash
./node_modules/.bin/tsc --noEmit --incremental false
```

Expected: exit code 0.

- [x] **Step 5: Commit the focused contract**

Run:

```bash
git add components/before-after.tsx
git commit -m "feat: expose comparison interaction state"
```

Expected: one commit modifying only `components/before-after.tsx`.

---

### Task 2: Replace serial motion with an overlapping cross-slide

**Files:**
- Modify: `components/testimonial-carousel.tsx`

**Interfaces:**
- Consumes: `BeforeAfter` interaction callbacks from Task 1 and `HomeTestimonial` content.
- Produces: one active accessible slide plus an optional `data-carousel-layer="outgoing"` visual layer during a 420-millisecond transition.

- [x] **Step 1: Replace the serial transition types and style helper**

Remove `TransitionPhase`, `getSlideStyle`, and the 260-millisecond constant. Keep `Direction` and add:

```tsx
type SlideLayer = "outgoing" | "incoming"

const TRANSITION_MS = 420
const TRANSITION_EASING = "cubic-bezier(0.22, 1, 0.36, 1)"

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
```

Also add the React pointer-event type to the existing React import:

```tsx
type PointerEvent as ReactPointerEvent,
```

Expected: both layers have their transition property from their first render, then a later animation-frame state change updates only transform and opacity.

- [x] **Step 2: Let previews dim without disappearing**

Add a `dimmed` prop to `ReviewPreview` and replace its fixed opacity class:

```tsx
function ReviewPreview({
  review,
  side,
  dimmed,
}: {
  review: HomeTestimonial
  side: "previous" | "next"
  dimmed: boolean
}) {
```

Use this class string on the wrapper:

```tsx
"pointer-events-none absolute inset-y-8 hidden w-full overflow-hidden rounded-[1.35rem] border border-[#30261f]/8 bg-[#f7f1e7] transition-opacity duration-[420ms] lg:block " +
(dimmed ? "opacity-[0.38] " : "opacity-[0.55] ") +
position
```

Expected: previews remain mounted through the overlap and fade from 0.55 to 0.38 opacity instead of vanishing.

- [x] **Step 3: Make `ReviewSlide` distinguish active and outgoing layers**

Replace the `style` prop with these props:

```tsx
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
```

Build the label once:

```tsx
const slideLabel =
  "Review " +
  (index + 1) +
  " of " +
  total +
  ": " +
  review.name +
  ", " +
  review.service
```

Change the `<article>` accessibility attributes to:

```tsx
role={accessible ? "group" : undefined}
aria-roledescription={accessible ? "slide" : undefined}
aria-label={accessible ? slideLabel : undefined}
aria-hidden={accessible ? undefined : true}
inert={accessible ? undefined : true}
```

Remove `style={style}` from the article. Pass the new callbacks to `BeforeAfter`:

```tsx
onInteractionStart={onComparisonInteractionStart}
onInteractionEnd={onComparisonInteractionEnd}
```

Use responsive minimum heights on the quote panel so all three sample reviews keep the same card height at narrow widths:

```tsx
className="flex min-h-[27.5rem] flex-col justify-between bg-[#235b57] p-7 text-[#fffdf8] min-[340px]:min-h-[25.5rem] min-[375px]:min-h-[23.5rem] sm:min-h-[19rem] sm:p-9 lg:min-h-full lg:p-10"
```

Expected: the outgoing visual card is hidden from assistive technology and removed from focus order by native `inert`; only the incoming/current card exposes slide semantics.

- [x] **Step 4: Replace phase state with bounded overlap state**

Use these transition and interaction states:

```tsx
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
```

Remove `pendingIndex`, `phase`, and `pointerInteracting`.

- [x] **Step 5: Add the two-frame transition lifecycle**

Replace the phase effect with:

```tsx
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
```

Expected: initial incoming/outgoing styles paint once before `transitionReady` triggers the 420-millisecond animation.

- [x] **Step 6: Make navigation promote the target immediately and keep the old card transiently**

Replace `navigate` with:

```tsx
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
  [activeIndex, prefersReducedMotion, reviews, total, transitioning],
)
```

Expected: reduced-motion users never receive decorative movement, even after explicit Play enables automatic progression.

- [x] **Step 7: Preserve a complete autoplay interval after every pause**

Keep the timeout-based autoplay effect, updating only its dependencies through the new `autoplayPaused` and `navigate` values:

```tsx
useEffect(() => {
  if (autoplayPaused || total < 2) return

  const timeout = window.setTimeout(() => {
    navigate(activeIndex + 1, 1, false)
  }, intervalMs)

  return () => window.clearTimeout(timeout)
}, [activeIndex, autoplayPaused, intervalMs, navigate, total])
```

Every change to hover, focus, comparison interaction, visibility, manual pause, or transition state cleans up the existing timeout. When all conditions clear, the effect creates a new timeout for the full `intervalMs` value.

- [x] **Step 8: Separate input modality tracking from comparison pause state**

Use these pointer handlers for focus-modality detection only:

```tsx
const handlePointerStart = () => {
  pointerInputRef.current = true
}

const handlePointerEnd = () => {
  pointerInputRef.current = false
}
```

Use pointer-type-aware hover handlers so a touch tap cannot create a sticky synthetic hover pause:

```tsx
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
```

Replace `onMouseEnter` and `onMouseLeave` on the carousel root with:

```tsx
onPointerEnter={handleCarouselPointerEnter}
onPointerLeave={handleCarouselPointerLeave}
```

Keep `handleFocus` and `handleBlur` unchanged. The active `BeforeAfter` callbacks set the explicit carousel pause:

```tsx
onComparisonInteractionStart={() => setComparisonInteracting(true)}
onComparisonInteractionEnd={() => setComparisonInteracting(false)}
```

- [x] **Step 9: Render stable overlapping layers in one grid cell**

Derive preview indices from the outgoing review during motion so the peeks do not swap until the overlap ends:

```tsx
const previewBaseIndex = outgoingIndex ?? activeIndex
const previousIndex = wrapIndex(previewBaseIndex - 1, total)
const nextIndex = wrapIndex(previewBaseIndex + 1, total)
```

Replace the current preview and slide block with:

```tsx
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
      style={getLayerStyle("outgoing", direction, transitionReady)}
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
        ? getLayerStyle("incoming", direction, transitionReady)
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
```

Change every control's disabled expression from `phase !== "idle"` to `transitioning`.

- [x] **Step 10: Run implementation checks**

Run:

```bash
./node_modules/.bin/tsc --noEmit --incremental false
npm run build -- --webpack
rg -n "TransitionPhase|pendingIndex|phase|pointerInteracting" components/testimonial-carousel.tsx
git diff --check
```

Expected:

- TypeScript exits 0.
- Production build lists `/`, `/warm`, and `/bold` as static routes.
- The obsolete state search returns no matches.
- `git diff --check` exits 0.

- [x] **Step 11: Commit the motion refinement**

Run:

```bash
git add components/testimonial-carousel.tsx
git commit -m "fix: smooth testimonial carousel motion"
```

Expected: one commit modifying only `components/testimonial-carousel.tsx`.

---

### Task 3: Verify the complete interaction contract in production

**Files:**
- Modify: `docs/superpowers/plans/2026-08-11-testimonial-carousel-motion-implementation.md` checkboxes only after verification passes.

**Interfaces:**
- Validates: the approved motion spec, existing homepage integration, shared comparison compatibility, and alternate-route isolation.
- Leaves: the production preview running at `http://127.0.0.1:3011/#reviews`.

- [x] **Step 1: Start the final production preview**

Run:

```bash
npm run start -- --hostname 127.0.0.1 --port 3011
```

Expected: Next.js reports Ready at `http://127.0.0.1:3011`.

- [x] **Step 2: Prove the overlapping transition structure and timing**

At 1280 by 900, reload `/#reviews`, click Next, and inspect at three points:

- Before click: one `[data-carousel-layer]`, one accessible slide, Elena M. active.
- Between 80 and 300 milliseconds: two `[data-carousel-layer]` elements, exactly one accessible slide, outgoing opacity between 0 and 1, incoming opacity between 0 and 1, unchanged stage dimensions.
- After 520 milliseconds: one `[data-carousel-layer]`, one accessible slide, Marcus T. active, and the outgoing layer absent.

Repeat with Previous and one progress dot. Let autoplay advance once and confirm it uses the same two-layer overlap.

Expected: no midpoint blank state, serial snap, height jump, or disappearing desktop peeks.

- [x] **Step 3: Prove the comparison pause and fresh-interval behavior**

Use the browser to verify:

1. Hover inside the active card for 8 seconds: the reviewer does not change.
2. Drag the comparison: its `aria-valuenow` changes and the reviewer does not change.
3. Keep the pointer over the carousel for another 8 seconds: the reviewer still does not change.
4. Move the pointer outside the carousel and wait 6.5 seconds: the reviewer still does not change.
5. Continue waiting past 7 seconds: the reviewer advances once.
6. Focus the comparison handle, press ArrowRight, and wait 8 seconds: the value changes but the reviewer does not.
7. Move focus outside the carousel and confirm a new 7-second interval begins.

Expected: hover, explicit comparison interaction, and keyboard focus each hold autoplay; resumption always starts a complete interval.

- [x] **Step 4: Verify manual pause, visibility, and reduced motion**

Confirm:

- Pause prevents review changes for at least 8 seconds.
- Play resumes with a complete 7-second interval.
- `visibilitychange` still drives `documentVisible`, which remains part of `autoplayPaused`.
- `prefers-reduced-motion` sets the default stopped state.
- `navigate` directly updates `activeIndex` whenever `prefersReducedMotion` is true, even if `motionOverride` allows autoplay.

Expected: the previous accessibility safeguards remain intact and explicit Play never restores decorative motion under reduced motion.

- [x] **Step 5: Verify responsive and regression scope**

Check:

- 768 by 900: one stacked card, no desktop peeks, no clipping or overflow.
- 390 by 844 and 320 by 720: comparison above quote, controls wrap, touch action remains `pan-y`, and `scrollWidth === innerWidth`.
- Root `#work`: comparison drag and ArrowLeft/ArrowRight still work.
- `/warm`: three existing testimonial cards and no root carousel.
- `/bold`: three existing testimonial cards and no root carousel.
- Browser logs contain no new application errors. The known local Vercel Web Analytics informational message is not an application error.

Expected: no visual or behavioral regressions outside the requested refinement.

- [x] **Step 6: Complete the checklist and final audit**

After every prior step passes, change every checkbox in this plan from `[ ]` to `[x]`, then run:

```bash
./node_modules/.bin/tsc --noEmit --incremental false
npm run build -- --webpack
git diff --check
git status --short
git log --oneline -6
```

Expected: all checks pass; after removing build-generated `next-env.d.ts` if it is untracked, only this plan is modified.

- [x] **Step 7: Commit the completed plan**

Run:

```bash
git add docs/superpowers/plans/2026-08-11-testimonial-carousel-motion-implementation.md
git commit -m "docs: complete testimonial motion plan"
```

Expected: worktree clean, final preview running, and the requested interaction refinement fully verified.
