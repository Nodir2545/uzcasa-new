# UZCASA Hero Redesign Specification

## Purpose

Refine only the root-page hero so visitors immediately understand that UZCASA provides residential painting, repairs, and home maintenance; recognize the company as careful and professional; and see two clear next actions.

The redesign must preserve the existing UZCASA visual language and leave all sections below the hero unchanged.

## Approved Direction

Use an asymmetric split hero with concise copy on the left and one dominant worker-focused photograph on the right. A compact trust rail sits directly below the main hero composition.

This treatment replaces the existing generic luxury-home image, floating “Care in every coat” card, and unverified rating/project-count row within the hero.

## Design Read

This is a targeted, trust-first redesign for local homeowners. It preserves the established warm editorial design language and existing Tailwind utility system.

- Design variance: 6
- Motion intensity: 2
- Visual density: 3
- Theme: existing light cream and paper surfaces
- Typography: existing Poppins display and Inter body fonts
- Brand colors: existing terracotta, teal, warm ink, cream, and paper tokens
- Shape system: full-pill buttons and soft rounded media containers

## Desktop Composition

Keep the existing sticky header and navigation. The hero remains inside the root `#top` section and uses the existing `max-w-7xl` page container.

The main hero area uses a two-column grid:

- Left column: approximately 44 percent of the available width
- Right column: approximately 56 percent of the available width
- Copy and calls to action remain fully visible within the initial desktop viewport
- The image is large enough to establish the worker and jobsite immediately
- The hero does not use a floating copy card, rating row, gradient, or decorative animation

The trust rail spans the hero container beneath the main grid. It is visually connected to the hero but separated from the primary copy stack by spacing and a restrained top border.

## Approved Copy

Eyebrow:

> Painting & Home Maintenance

Headline:

> Painting, repairs, and home care, done right.

Supporting sentence:

> Careful preparation, clear communication, and quality work for every room, exterior, and repair.

Primary call to action:

> Get a Free Quote

The primary call to action links to the existing `#contact` section.

Secondary call to action:

> Call Now

The secondary call to action uses `contact.phoneHref`. The current phone number is placeholder data and must remain replaceable through `lib/content.ts` rather than being duplicated in the hero component.

Trust signals:

- Reliable Service
- Quality Work
- Free Estimates

## Image Direction

Generate one temporary, project-local hero image using the built-in image generation workflow. The image should depict a professional residential painter actively working inside a lived-in but tidy home.

Required visual details:

- Plain deep-teal work uniform with no text or logo
- Painter actively rolling or carefully cutting in a warm off-white wall
- Clean drop cloths, organized tools, and correct preparation visible
- Natural daylight and a candid contractor-portfolio feel
- Realistic residential scale rather than luxury-real-estate staging
- Composition that keeps the worker legible in a right-side hero crop
- No visible brand names, fake logos, text, watermark, or exaggerated smile-to-camera pose

Save the selected image as `public/hero/hero-painter-at-work.webp`. Keep its transferred size below 350 KB and preserve explicit dimensions.

The photograph is temporary. The media container and image data must make a future swap to official UZCASA uniformed-worker photography straightforward. A future video may reuse the same media slot, but video behavior, controls, and loading are outside this implementation.

## Responsive Behavior

At widths below the desktop split breakpoint:

- Collapse the hero to one column
- Render the copy and calls to action before the image
- Make both calls to action full-width on narrow mobile screens
- Use a 4:3 media frame on mobile
- Keep the trust rail below the image
- Keep the three trust signals in equal columns at supported mobile widths
- Allow a trust label to wrap to no more than two centered lines below 360 pixels wide
- Preserve at least 44 by 44 pixels of interactive target size
- Prevent horizontal overflow at 390 pixels wide

## Accessibility

- Keep one root-page `h1`
- Use concise alt text that describes the worker performing residential painting without claiming that the placeholder depicts an actual UZCASA employee
- Keep visible keyboard focus styles on both calls to action
- Use a real `tel:` link for “Call Now” through `contact.phoneHref`
- Preserve WCAG AA color contrast for button labels and supporting text
- Do not place text directly over the photograph
- Do not add automatic motion

## Performance

- Use `next/image` for the hero photograph
- Supply explicit width and height values to prevent layout shift
- Use a responsive `sizes` value matching the split and mobile layouts
- Mark the above-the-fold hero image for priority loading
- Store the final placeholder as WebP
- Do not add a new dependency
- Keep decorative DOM and client-side JavaScript out of the hero

## Component and Data Scope

Preferred implementation:

- Create `components/home-hero.tsx` as the focused root hero server component
- Add a typed `homeHero` export to `lib/content.ts` for the approved copy, trust labels, image path, dimensions, and alt text
- Reuse the existing `contact.phoneHref` value for the secondary action
- Replace only the root hero block in `app/page.tsx`
- Preserve the header, `#top` anchor, routes, form fields, navigation labels, and every section below the hero

The component must remain a Server Component because the approved hero requires no client-side state or animation.

## Out of Scope

- Redesigning the header or navigation
- Changing sections below the hero
- Adding a carousel, slideshow, lightbox, background video, or modal
- Creating video controls or video-loading behavior
- Adding testimonials, ratings, completed-project counts, licensing claims, or other unverified proof
- Introducing a new component library or animation dependency
- Replacing the current contact phone placeholder with an invented number

## Validation

The implementation is complete only when all of the following are verified:

- TypeScript passes with no errors
- The production build completes successfully
- The root hero renders without runtime or console errors
- `/warm` and `/bold` remain unchanged and render successfully
- Desktop review at 1280 by 720 confirms that the headline, supporting sentence, and both calls to action fit in the initial viewport
- Mobile review at 390 by 844 confirms a clean single-column flow and no horizontal overflow
- Both calls to action are keyboard accessible
- “Get a Free Quote” targets `#contact`
- “Call Now” resolves to `contact.phoneHref`
- The hero image loads with nonzero natural dimensions and no layout shift caused by missing dimensions
- The image remains visually clear at desktop and mobile crops
- No em-dash or en-dash characters are introduced in visible hero copy or alt text
- Git diff confirms that no unrelated page section was redesigned
