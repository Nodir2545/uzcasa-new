# UZCASA Testimonial Carousel Motion Refinement

Date: 2026-08-11  
Status: Approved interaction direction; awaiting written-spec review

## Objective

Refine the existing homepage testimonial carousel without changing its visual design. Manual and automatic navigation should feel continuous instead of snapping between an exit and an entrance. Autoplay must also give a visitor uninterrupted time to examine and adjust the before-and-after comparison.

## Scope

This refinement changes only carousel motion and comparison-interaction timing on the root homepage.

It preserves:

- the current card composition, typography, colors, radii, imagery, review copy, disclosure, and controls;
- the two desktop neighbor peeks;
- the current 7-second autoplay interval;
- the mobile stacked layout;
- the existing Proof of Work comparison and the `/warm` and `/bold` pages;
- the current reduced-motion behavior and conditional Google review hooks.

No dependency will be added.

## Approved Motion Treatment

Use one overlapping cross-slide lasting 420 milliseconds.

- The outgoing card and incoming card remain mounted at the same time in the same stage.
- For a forward transition, the outgoing card moves a short distance left while fading; the incoming card starts a short distance to the right and settles into place while becoming fully opaque.
- Previous navigation mirrors the directions.
- Both movements run concurrently with the same easing curve, so there is no midpoint replacement or blank-looking state.
- Motion remains subtle: the cards move only a small fraction of their width rather than traversing the full viewport.
- The stage keeps a stable footprint throughout the transition. Both cards share the same grid area, preventing layout shift.
- Desktop neighbor peeks remain present throughout the animation. Their opacity eases from `0.55` to `0.38` while the main cards overlap, then returns to `0.55` after the transition.
- Manual arrows, progress dots, and autoplay all use the same transition.
- Further navigation is ignored only for the short duration of the active transition.

When reduced motion is active, the target review replaces the current review immediately. Explicit Play may still override the stopped autoplay state, but it does not re-enable decorative movement while the reduced-motion preference remains active.

## Autoplay and Comparison Interaction

Autoplay pauses whenever a visitor is actively examining or adjusting the comparison.

Desktop behavior:

- Entering the carousel with the pointer pauses autoplay.
- The carousel remains paused while the pointer is over the comparison or the surrounding review card.
- Leaving the carousel starts a new, complete 7-second interval; it does not resume a partially elapsed timer.

Pointer and touch behavior:

- Pressing or dragging the before-and-after comparison pauses autoplay immediately.
- The comparison reports interaction start and interaction end explicitly to the carousel rather than relying only on generic parent pointer events.
- Releasing or cancelling the interaction starts a fresh 7-second interval if no other pause condition remains active.
- On desktop, pointer hover continues to hold the pause after release until the visitor leaves the carousel.
- On touch devices, release begins the fresh interval because touch has no persistent hover state.

Keyboard behavior:

- Focusing the comparison handle or a carousel control pauses autoplay.
- Arrow-key adjustment remains available and does not trigger a review change.
- Autoplay restarts with a fresh interval only after focus leaves the carousel.

Manual Pause remains authoritative: when the visitor presses Pause, no automatic transition occurs until they press Play. Document visibility and reduced-motion pause conditions also remain authoritative.

## Component Responsibilities

### `BeforeAfter`

Add optional interaction callbacks that do not affect existing consumers:

- `onInteractionStart` fires when pointer or touch adjustment begins.
- `onInteractionEnd` fires on pointer up, pointer cancel, or lost pointer capture.

The existing comparison mechanics, keyboard support, touch scrolling, and visual styling remain unchanged.

### `TestimonialCarousel`

Replace the serial `exit -> enter -> settling` transition with a bounded overlap state containing:

- the current review index;
- the requested next review index;
- the direction;
- whether the overlap animation is active.

During the overlap, render an outgoing visual layer and an incoming accessible slide layer in the same stage. At completion, promote the target index to the sole active slide and clear the transient transition state.

Track comparison interaction separately from generic pointer focus. The autoplay timeout runs only when all pause conditions are false and the carousel is idle. Every pause/resume state change cancels the old timeout; resumption schedules a complete new interval.

## Accessibility

- Exactly one review is exposed as the active carousel slide at any moment.
- The outgoing visual layer is `aria-hidden` during overlap.
- Manual navigation continues to update the polite live region.
- Disabled controls remain unavailable during the short overlap.
- Focus is not moved by transitions.
- Reduced-motion visitors receive immediate content changes without cross-slide animation.
- The draggable handle keeps its slider role, value range, current value, label, and arrow-key controls.

## Performance

- Animate only `transform` and `opacity`.
- Keep the transient second card mounted only during the 420-millisecond overlap.
- Reuse existing images and components.
- Do not add a carousel or motion library.
- Preserve explicit image dimensions and existing lazy-loading behavior.

## Verification

The refinement is complete when all of the following are proven in the production preview:

1. Clicking Next or Previous produces one continuous overlapping transition with no midpoint snap or stage-height change.
2. Progress dots and autoplay use the same motion.
3. Exactly two visual card layers exist only during the transition; exactly one accessible slide remains exposed.
4. Hovering over the carousel for more than 7 seconds prevents autoplay.
5. Dragging the comparison prevents autoplay and changes the slider value.
6. Leaving after hover, or releasing touch interaction, starts a fresh 7-second interval.
7. Keyboard focus and arrow-key adjustment pause autoplay until focus leaves.
8. Pause and Play retain their existing behavior.
9. Reduced-motion source and runtime behavior bypass decorative transition motion.
10. Desktop, tablet, and mobile layouts retain their current composition with no horizontal overflow.
11. The root Proof of Work comparison, `/warm`, and `/bold` retain their existing behavior and content.
12. TypeScript and the production build pass with no new runtime errors.
