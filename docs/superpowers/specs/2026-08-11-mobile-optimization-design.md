# UZCASA Mobile Optimization Design

**Date:** August 11, 2026  
**Status:** Approved design direction; ready for implementation planning

## Goal

Make the UZCASA homepage feel intentionally designed for phone users who arrive from Google and need to understand the company, inspect its work, and make contact quickly. Preserve the current visual language and desktop composition while improving mobile typography, spacing, imagery, navigation, tap targets, services, portfolio browsing, testimonials, and contact actions.

## Approved Direction

Direction A: **Mobile-first conversion**.

The mobile experience will use a compact menu, a shorter vertical rhythm, touch-oriented project browsing, and a small bottom contact bar. The bar appears only after the visitor has moved beyond the hero and hides when the final contact section is reached. This keeps phone and quote actions available during consideration without covering the hero, form, or footer.

## Scope and Constraints

- Optimize the primary homepage at `/` for phone and tablet widths.
- Preserve the current UZCASA cream, brown, teal, and terracotta palette; Poppins/Inter typography; photography; corner-radius system; and restrained motion.
- Preserve all current homepage sections and their content responsibilities.
- Preserve desktop layouts at `lg` widths unless a small shared adjustment is required for consistency or accessibility.
- Reuse the existing `contact`, content objects, icons, comparison component, and design tokens.
- Add no third-party UI, carousel, menu, or animation dependency.
- Keep client-side behavior isolated to small interactive leaf components.
- Retain native anchors and the existing email-draft quote form.
- Keep direct phone contact especially prominent.

The alternate `/warm` and `/bold` concepts are not part of the visual mobile redesign. Shared contact data must continue to work on those routes, and they must continue to build without regressions.

## Design Read

This is a preserve-style responsive redesign for homeowners arriving from mobile search. The visual language remains warm, premium, practical, and trust-first. Mobile density becomes moderately compact, motion stays restrained, and visual hierarchy favors real work imagery and contact actions over decorative interface elements.

## Mobile Shell

### Header and navigation

Below the desktop navigation breakpoint, the header contains:

- the existing UZCASA wordmark on the left;
- a minimum 44 by 44 pixel menu button on the right;
- no competing quote button in the header while the bottom contact bar is available.

Activating the button opens an in-flow panel immediately beneath the sticky header rather than a full-screen takeover. The panel contains Services, Our Work, Process, Reviews, and Contact anchor links. Links are at least 48 pixels high and use the existing cream, brown, and teal palette. Selecting a link closes the panel and moves to the section. The button exposes its expanded state, the panel has a clear navigation label, Escape closes it, and focus returns to the menu button.

At `md` and above, preserve the current horizontal navigation and header quote CTA.

### Sticky mobile contact bar

Add a fixed mobile-only contact bar with two actions:

1. `Call` links to `tel:+16175711114`.
2. `Get a Quote` links to `#contact`.

Behavior:

- hidden while any part of the hero intersects the viewport;
- revealed after the hero has fully left the viewport;
- hidden as soon as any part of the final contact section intersects the viewport;
- hidden at `md` and above;
- respects `env(safe-area-inset-bottom)`;
- uses a compact floating brown container, a quiet Call action, and a terracotta Get a Quote action;
- each action remains at least 48 pixels high;
- uses a restrained opacity/translation transition and becomes immediate under reduced-motion preferences;
- never changes document flow or produces horizontal overflow.

The page receives enough mobile bottom padding that the bar cannot cover the final content while visible.

## Responsive Type and Spacing System

Mobile section gutters remain 20 pixels, including at 320 pixels. Section spacing becomes consistent rather than inheriting desktop-style `py-20` stacks:

- primary mobile sections: 64 pixels of vertical padding, increasing to 80 pixels at the small/tablet breakpoint;
- compact transitions and adjacent related content: 48 pixels;
- tablet spacing progressively returns to the current desktop rhythm.

Mobile headings use a deliberate hierarchy:

- hero H1: 40 pixels at 320 pixels and 44 pixels from 380 pixels upward, with a compact line height, sized with the image so the primary message and image begin within the first viewport;
- section H2: 32 pixels on phones and 36 pixels from the small breakpoint upward;
- card titles: 19 pixels for supporting items and 24 pixels for featured items;
- body copy: 16 pixels with 1.55–1.7 line height;
- small labels never fall below 11 pixels and preserve sufficient contrast.

Avoid narrow orphan lines where possible through balanced wrapping and sensible maximum widths. Mobile paragraphs stay left-aligned.

## Section-by-Section Treatment

### Hero

- Reduce mobile top and bottom padding.
- Use a 40–44 pixel heading instead of the current 48-pixel scale at the narrowest widths.
- Keep the supporting sentence concise and slightly tighten its vertical spacing.
- Keep both existing hero actions because they satisfy the approved hero design, but make them compact, 48 pixels high, and side-by-side from 390 pixels upward; stack them below 390 pixels.
- The sticky contact bar remains hidden throughout the hero, so the hero actions do not visually compete with it.
- Change the mobile hero image to a shorter landscape or near-landscape crop that still clearly shows the painter and completed interior context. Preserve the current desktop aspect ratio.
- Keep the trust signals directly below the image, improve wrapping, and ensure every label remains readable without increasing section height unnecessarily.

### Services

- Reduce the large featured service card's mobile minimum height and internal empty space.
- Preserve its teal emphasis, but make the icon, title, and description form one compact composition.
- Present the four supporting services as concise stacked rows or compact cards with icon, title, and one sentence aligned for quick scanning. Avoid six tall, repetitive cards.
- Keep `Other Home Improvement Services` visually distinct and retain its quote action, with a full-width mobile tap target.
- Maintain the current asymmetric desktop composition from `lg` upward.

### Proof of Work / Portfolio

- Keep the featured before-and-after comparison as the primary visual.
- Use a mobile-friendly aspect ratio that displays enough of the transformation without dominating more than one viewport.
- Keep the divider handle at least 48 pixels and make the Before/After labels slightly smaller and closer to the image edges on narrow screens.
- Tighten the featured caption and keep category, project title, and description visually connected.
- Present supporting project images in a horizontal scroll-snap rail on phones. Each item exposes a substantial image and its title; the next item is partially visible to communicate that the rail can be swiped.
- Keep the existing grid from `md` upward.
- Use native horizontal scrolling, scroll snap, and semantic figures; do not add carousel JavaScript.

### Why Choose UZCASA

- Preserve the two existing content groups and their contrasting teal/cream treatment.
- Reduce card padding and vertical gaps.
- Tighten each benefit into a compact icon-plus-copy row with smaller internal dividers.
- Keep the two groups stacked on phones and retain the current desktop arrangement.
- Do not remove any credibility point.

### How It Works

- Replace the long single-column step stack with a compact two-column grid from 360 pixels upward, falling back to one column below 360 pixels.
- Each step uses a visible numbered marker, title, and concise description in one contained unit.
- Remove decorative connector lines on phone widths when they do not improve comprehension.
- Retain the current desktop step layout.

### Testimonials

- Preserve the before-and-after evidence, realistic placeholder-review disclosure, autoplay rules, pause control, and manual previous/next navigation.
- Reduce excess fixed minimum height in the mobile quote panel while preventing visible height jumps between reviews.
- Use a shorter mobile comparison aspect ratio and tighter quote typography so the combined image/review card does not consume multiple unnecessary viewports.
- Keep navigation controls at least 44 pixels and arrange them as one clear control row.
- Continue pausing autoplay during focus, hover, document invisibility, and before/after interaction.

### Contact and conversion

- Preserve the approved dark-and-cream contact composition, verified contact details, social links, and email-draft behavior.
- Reduce mobile card radius and outer gutters slightly to reclaim space while keeping the current premium softness.
- Keep the prominent in-section `Call Now` action and the quote form; the sticky bar hides when this section is visible.
- Keep form controls at least 48 pixels high, labels above inputs, and adequate spacing for mobile keyboards.
- Add `scroll-margin`/scroll padding so `#contact` opens below the sticky header.
- Ensure disclosure text remains legible and the submit button is not covered by safe-area UI.

### Footer

- Reduce excess vertical spacing on phones.
- Maintain the wordmark, copyright line, and three real social links.
- Give social links at least 44-pixel touch targets on mobile.
- Include bottom safe-area spacing without leaving an exaggerated empty region after the sticky bar hides.

## Image and Performance Strategy

- Continue using `next/image` for the priority hero image with corrected mobile `sizes` values.
- Preserve lazy loading for below-the-fold portfolio and testimonial images.
- Use accurate width/height or aspect-ratio containers to avoid layout shift.
- Do not introduce video, autoplay media, large libraries, or new fonts in this pass.
- Use native CSS scrolling for the project rail.
- Limit the new Client Component surface to mobile navigation and sticky-bar visibility behavior.
- Use Intersection Observer for visibility state; avoid continuous scroll listeners.
- Keep the production output statically rendered.

## Accessibility and Interaction

- All interactive targets are at least 44 by 44 pixels; primary conversion targets are at least 48 pixels high.
- Mobile navigation uses a real button, exposes `aria-expanded` and `aria-controls`, and supports Escape dismissal.
- Sticky actions have accessible names that distinguish calling from opening the quote section.
- Visible focus indicators preserve the existing teal/terracotta system.
- Horizontal portfolio content remains keyboard reachable and does not trap vertical scrolling.
- Before-and-after controls retain keyboard arrow support and touch `pan-y` behavior.
- Motion respects `prefers-reduced-motion`.
- Text and controls maintain WCAG AA contrast.
- The page must not horizontally overflow at 320, 360, 390, 430, or 768 pixels.

## Component Architecture

Use focused boundaries rather than turning the homepage into one large Client Component:

- `MobileHeaderNav`: client leaf responsible for menu state, Escape handling, and link-close behavior.
- `MobileContactBar`: client leaf responsible for hero/contact visibility and the two fixed actions.
- `HomePage`: continues composing server-rendered sections and shared content.
- Existing section components: receive Tailwind responsive refinements only unless a small markup change is necessary for an explicit mobile layout.
- `ProofOfWork`: owns the native scroll-snap supporting-project rail.
- Existing `BeforeAfter`, `TestimonialCarousel`, `QuoteEmailForm`, content objects, and contact values remain authoritative.

No global state provider is required.

## Error and Edge Behavior

- If Intersection Observer is unavailable, the contact bar remains hidden until client hydration can safely determine visibility; direct header and hero contact actions remain available.
- Rapidly opening/closing the menu must not leave the page locked or focus stranded.
- Anchor navigation must work with JavaScript disabled; only menu convenience and sticky-bar visibility depend on hydration.
- At 320 pixels, labels remain on one line or shorten intentionally; no CTA text wraps.
- With a large mobile text setting, controls may grow vertically rather than clip content.

## Acceptance and Testing

### Source and build checks

- TypeScript passes without emitting.
- Existing quote-email unit tests pass.
- Production build succeeds and keeps `/`, `/warm`, and `/bold` statically generated.
- No new dependency is added.
- No invented contact values are reintroduced.

### Browser checks

Test the root homepage at 320×720, 360×800, 390×844, 430×932, 768×1024, and at least one desktop viewport.

Verify:

- no horizontal overflow at every size;
- mobile typography and section spacing form a consistent rhythm;
- header menu opens, closes, exposes state, handles Escape, and navigates to every anchor;
- all tap targets meet their minimum sizes;
- the hero image crop keeps the worker visible and does not push essential content excessively downward;
- service content is faster to scan and avoids tall repeated cards;
- portfolio comparison works by touch and keyboard;
- supporting work scrolls and snaps naturally on phones;
- the process layout is two columns when space permits and one column at the narrowest width;
- testimonial autoplay and interaction-pausing rules still work;
- the sticky bar is hidden in the hero, visible through middle sections, and hidden over the final contact section;
- Call resolves to the verified telephone link and Get a Quote reaches `#contact`;
- the bar does not cover content or ignore safe-area padding;
- the form remains valid, readable, and fully operable;
- desktop layout and navigation remain visually unchanged in intent;
- `/warm` and `/bold` still render without shared-data or build regressions;
- browser console contains no application errors or warnings.

## Success Measure

On a typical 390-pixel phone, a homeowner can understand UZCASA's offer within the first viewport, inspect services and project evidence with less vertical friction, and reach Call or Get a Quote from any middle section without the interface obscuring content. The result should look like a deliberately composed mobile site, not the desktop layout merely stacked into one column.
