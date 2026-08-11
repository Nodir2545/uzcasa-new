# UZCASA Social Proof Carousel Design

## Status

Approved visual direction: **Carousel with Draggable Transformation**.

The user approved a self-advancing testimonial carousel inspired by a centered active review with neighboring slide previews. Each active review pairs concise customer feedback with a draggable before-and-after comparison from the same project.

## Goal

Replace the root homepage's generic three-card testimonial grid with a modern, trustworthy social proof section that connects believable customer experiences to visible project results.

The section must:

- Mention painting quality, drywall repair, reliability, cleanliness, communication, and maintenance work across the review set.
- Keep each review short, specific, and believable.
- Show a before-and-after comparison tied to the same job as each review.
- Clearly identify the current reviews and images as sample content.
- Support verified Google reviews and a Google Leave a Review link later without showing a dead control now.
- Preserve the existing UZCASA visual language and leave every unrelated section unchanged.

## Current Section Assessment

The root reviews section currently uses a centered eyebrow, a centered heading, and three identical testimonial cards. The structure is readable, but it has several weaknesses:

- Three equal cards repeat a generic layout pattern.
- The reviews are shared placeholder data also consumed by `/warm` and `/bold`.
- The copy is more dramatic than necessary and does not cover the requested service breadth.
- The cards do not connect customer comments to visual project evidence.
- There is no transparent sample-content disclosure or future Google review action model.

The root redesign will isolate its content and component while preserving the shared `testimonials` export for `/warm` and `/bold` byte-for-byte.

## Design Read

This is a targeted preserve-redesign for homeowners evaluating an unfamiliar local contractor. The tone is professional, calm, specific, and reassuring.

- Design variance: 6
- Motion intensity: 4
- Visual density: 4
- Design system: existing Next.js, React, Tailwind v4, and Lucide icon system
- Theme: existing paper, cream, teal, terracotta, and warm-ink palette
- Typography: existing Poppins display and Inter body fonts
- Shape system: existing soft 16 to 24-pixel containers and full-pill controls

The increased motion level applies only to the carousel transition and automatic progression. It does not introduce page-level animation.

## Section Introduction

Use a vertically stacked, left-aligned introduction with no eyebrow.

Approved copy:

- Heading: `Homeowners notice the care`
- Supporting sentence: `Each review connects a homeowner's experience to the before-and-after result from that same project.`

The section preserves `id="reviews"` so the existing navigation link continues to work.

## Carousel Composition

### Desktop

At 1024 pixels and wider:

- Center one active slide inside an overflow-hidden carousel viewport.
- Show restrained portions of the previous and next slides at the left and right edges.
- Give the active slide visual priority through full opacity, centered placement, and a subtle warm-tinted shadow.
- Divide the active slide into a larger before-and-after comparison area and a smaller teal review panel.
- Keep the active slide within the existing `max-w-7xl` content boundary.

Neighboring slide previews are navigational context, not additional readable review cards. Mark their duplicated or incomplete content hidden from assistive technology.

### Tablet

From 768 to 1023 pixels:

- Show one full active slide without neighboring previews.
- Keep the comparison and review copy in two columns when both remain comfortable.
- Stack the media and quote when the available width would make either column cramped.

### Mobile

Below 768 pixels:

- Show one active slide only.
- Stack the before-and-after comparison above the testimonial copy.
- Keep carousel controls below the active slide.
- Do not implement outer-carousel touch swiping because it conflicts with the nested comparison drag gesture.
- Advance reviews through autoplay, previous and next buttons, and progress-dot buttons.
- Preserve at least 20 pixels of page padding and prevent horizontal overflow at 320 and 390 pixels.

## Before-and-After Interaction

Reuse `components/before-after.tsx` inside each review slide.

The comparison must:

- Start near a 50 percent split.
- Support pointer dragging across the comparison.
- Support left and right arrow keys through its existing slider semantics.
- Keep visible Before and After labels.
- Use `touch-pan-y` behavior so a homeowner can still scroll the page vertically on mobile.
- Pause carousel autoplay while the comparison is hovered, focused, pressed, or dragged.
- Resume autoplay only after interaction ends and the carousel itself is not manually paused.

The outer carousel does not claim the same horizontal drag gesture. This keeps the interaction predictable and accessible.

## Carousel Behavior

### Automatic progression

- Start automatic progression only when the user does not request reduced motion.
- Advance to the next review every 7 seconds.
- Use a 500-millisecond transform-and-opacity transition with the existing restrained motion style.
- Pause while the carousel is hovered or contains keyboard focus.
- Pause while the comparison is being manipulated.
- Pause when the document is not visible.
- Keep a visible Pause control so automatic motion can be stopped permanently for the session.
- Change the Pause control to Play when progression is stopped.

### Manual controls

Render:

- A previous-review button.
- One progress-dot button per review.
- A next-review button.
- A Pause or Play button.

Controls must use the existing Lucide family, meet a 44 by 44-pixel target minimum, have visible focus treatment, and include specific accessible labels.

Manual navigation resets the 7-second progression interval. Moving past the first or last review wraps to the opposite end without exposing an empty state.

### Reduced motion

When `prefers-reduced-motion: reduce` is active:

- Do not start autoplay.
- Keep all manual controls available.
- Change slides without a moving track animation.
- Preserve the draggable comparison because it responds directly to user input rather than moving automatically.

## Approved Sample Reviews

The root carousel uses three sample reviews. These are layout content only and must be replaced with verified UZCASA reviews before launch.

### Slide 1

- Name: `Elena M.`
- Service: `Exterior Painting`
- Rating: `5`
- Quote: `The siding and trim came out clean and even. They kept us updated, protected the plants, and cleaned up each afternoon.`
- Before image: `/portfolio/placeholders/exterior-feature-before.webp`
- After image: `/portfolio/placeholders/exterior-feature-after.webp`
- Alt text: `Representative exterior painting transformation of a craftsman home`

This review covers painting quality, communication, and cleanliness.

### Slide 2

- Name: `Marcus T.`
- Service: `Drywall Repair`
- Rating: `5`
- Quote: `The drywall patches blend into the wall much better than I expected. They arrived when promised and left the room ready to use.`
- Before image: `/portfolio/interior-before.png`
- After image: `/portfolio/interior-after.png`
- Alt text: `Representative drywall repair and interior repaint transformation`

This review covers drywall repair, reliability, and cleanliness.

### Slide 3

- Name: `Priya S.`
- Service: `Pressure Washing & Maintenance`
- Rating: `5`
- Quote: `They worked through our pressure washing and maintenance list carefully, explained what needed attention, and completed everything we discussed.`
- Before image: `/portfolio/driveway-before.png`
- After image: `/portfolio/driveway-after.png`
- Alt text: `Representative pressure washing transformation of a residential driveway`

This review covers maintenance work, communication, and follow-through.

## Placeholder Disclosure

Render this disclosure below the carousel controls:

`Sample review content and representative project imagery. Replace with verified reviews and matched photos before launch.`

The disclosure must be visible, not stored only in comments or metadata. Style it as quiet supporting text, not a badge or warning banner.

Do not label sample reviewers as verified customers, verified buyers, Google reviewers, or repeat clients.

## Future Google Review Integration

Define optional Google action URLs in the root social proof content model:

- `reviewsUrl` for viewing the UZCASA Google review profile.
- `writeReviewUrl` for opening Google's Leave a Review flow.

Current values remain absent. Do not render either action until a real URL is supplied.

When URLs are available later:

- Render `Read Google Reviews` only when `reviewsUrl` exists.
- Render `Leave a Review` only when `writeReviewUrl` exists.
- Open external Google destinations safely with `target="_blank"` and `rel="noopener noreferrer"`.
- Keep the actions near the disclosure and carousel controls rather than adding a second call-to-action block.
- Do not show a Google logo, aggregate rating, review count, or verified badge unless the corresponding data is sourced and approved.

This task creates the optional data and rendering hooks only. It does not call the Google Business Profile API or add a third-party reviews widget.

## Component Architecture

### `components/home-testimonials.tsx`

Create a focused root-page Server Component that:

- Preserves `id="reviews"`.
- Renders the approved heading and supporting sentence.
- Passes root-specific review data to the client carousel.
- Renders the visible sample-content disclosure.
- Conditionally renders future Google actions only when their URLs exist.

### `components/testimonial-carousel.tsx`

Create an isolated Client Component that:

- Owns the active review index and autoplay state.
- Renders the carousel viewport, active slide, neighboring previews, and controls.
- Reuses `BeforeAfter` for the active slide comparison.
- Uses no external carousel or motion dependency.
- Cleans up intervals, media-query listeners, visibility listeners, and interaction state.
- Uses only transform and opacity for automatic motion.

### `components/before-after.tsx`

Make the smallest reusable adjustment required for nested use:

- Change the root touch behavior from `touch-none` to `touch-pan-y`.
- Preserve existing pointer and keyboard comparison behavior.
- Keep the Proof of Work section visually and functionally unchanged.

### `lib/content.ts`

Add typed root-specific testimonial content with:

- `id`
- `quote`
- `name`
- `service`
- `rating`
- `before`
- `after`
- `alt`
- optional `sourceUrl`

Add optional `reviewsUrl` and `writeReviewUrl` values at the section level.

Preserve the existing `Testimonial` type and `testimonials` export byte-for-byte because `/warm` and `/bold` still consume them.

### `app/page.tsx`

Replace only the inline root testimonial section with `<HomeTestimonials />`.

Remove the root page's direct `testimonials` import and `Star` icon import. Preserve the contact section and every other root section unchanged.

## Accessibility

- Give the carousel an accessible label and `aria-roledescription="carousel"`.
- Give each review `aria-roledescription="slide"` and an `x of y` label.
- Keep only the active slide exposed as current readable content; hide visual neighboring previews from assistive technology.
- Use semantic `blockquote`, `figure`, and `figcaption` structures.
- Keep star icons decorative while providing one readable rating label.
- Provide previous, next, dot, pause, and play controls as actual buttons.
- Keep focus order logical: comparison slider, previous, dots, next, pause or play, then optional Google actions.
- Announce manual slide changes through a polite status region.
- Do not announce every automatic slide change.
- Stop autoplay on hover and focus.
- Honor reduced-motion preferences.
- Maintain WCAG AA contrast and visible keyboard focus.

## Performance

- Add no carousel, animation, image, or gesture dependency.
- Keep only one small Client Component responsible for motion and timing.
- Reuse the existing comparison component and Lucide package.
- Reserve image dimensions with a fixed aspect ratio to prevent layout shift.
- Use lazy loading and asynchronous decoding for review images because the section is below the fold.
- Limit the initial sample set to three slides and six images.
- Avoid scroll listeners and layout work on every animation frame.

## Out of Scope

- Fetching live Google review data.
- Embedding a third-party Google reviews widget.
- Publishing placeholder reviews as real customer endorsements.
- Creating or verifying a Google Business Profile.
- Adding customer headshots or avatars.
- Adding outer-carousel swipe gestures.
- Changing the Proof of Work layout.
- Changing testimonials on `/warm` or `/bold`.
- Changing the hero, services, trust, process, contact, footer, or navigation.

## Verification

Implementation is complete only when all checks pass:

1. TypeScript succeeds.
2. The production build succeeds.
3. The root route loads without application runtime errors.
4. `/warm` and `/bold` still render and retain their existing testimonial content and layouts.
5. The root page renders exactly three approved sample reviews in the correct order.
6. Each review uses the approved matched before-and-after image pair.
7. The visible sample-content disclosure matches the approved text.
8. No Google action renders while both optional Google URLs are absent.
9. Adding a test URL to each optional field renders the corresponding accessible external action.
10. Autoplay advances at approximately 7-second intervals when motion is allowed.
11. Hover, focus, comparison interaction, manual pause, and document invisibility stop autoplay.
12. Reduced-motion mode starts without autoplay and changes slides without track motion.
13. Previous, next, progress dots, pause, play, and comparison keyboard controls work.
14. Desktop review at 1280 by 800 shows the centered active slide and restrained neighboring previews.
15. Tablet review at 768 by 900 shows one unclipped active slide without neighboring previews.
16. Mobile review at 390 by 844 and 320 by 720 shows one stacked slide, usable controls, vertical page scrolling, and no horizontal overflow.
17. The before-and-after comparison remains functional in the existing Proof of Work section.
18. All visible new copy contains no em-dash or en-dash characters.
19. Git diff confirms no unrelated section or alternate route was redesigned.
