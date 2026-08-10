# UZCASA Proof of Work Design

## Status

Approved visual direction: **Editorial Proof**.

The selection was made from three visual concepts in the brainstorming companion. The user chose the composition with one dominant before-and-after comparison and two quieter supporting media items.

## Goal

Make the Proof of Work section one of the strongest visual moments on the UZCASA homepage. The section must demonstrate transformation, craftsmanship, and trust immediately while preserving the existing page's warm, restrained design language.

## Current Section Assessment

The existing section has a strong foundation:

- Before-and-after interaction provides useful evidence.
- Project categories and short descriptions explain the work.
- The cream background, Poppins headings, terracotta accents, teal controls, and soft radii match the rest of the site.
- The comparison control is keyboard accessible.

The main weakness is repetition. Three nearly identical image-and-copy rows receive equal emphasis, so no single project becomes memorable. The repeated layout makes the section long and gives explanatory UI almost as much weight as the imagery.

## Design Read

This is a targeted preserve-redesign for homeowners choosing a trusted local contractor. The visual language is warm, restrained, and premium-craft, with photography doing most of the persuasive work.

- Design variance: 6
- Motion intensity: 2
- Visual density: 3
- Design system: the existing Tailwind v4 and shadcn-derived token system
- Theme: the existing light cream, terracotta, teal, and warm-ink palette

## Chosen Composition

### Section introduction

Keep the existing `#work` anchor and cream section background. Use a compact, vertically stacked introduction instead of the current split header and decorative result badge.

Approved copy:

- Eyebrow: `Proof of work`
- Heading: `See the care behind every transformation`
- Supporting sentence: `Drag to compare the featured project, then explore more finished work.`

The copy remains minimal and uses the established UZCASA voice.

### Featured transformation

The first and largest media item is an interactive before-and-after comparison for an exterior painting project.

- Use a wide 16:10 composition on desktop.
- Use a 4:3 composition on mobile so the work remains legible without creating an overly tall first item.
- Preserve pointer dragging and keyboard arrow controls.
- Keep a 48-pixel minimum interactive handle.
- Put project metadata in a caption below the image instead of adding decorative overlays.
- Use the established teal for the handle and terracotta for category text.

Approved placeholder content:

- Category: `Exterior Painting`
- Title: `Craftsman Exterior Refresh`
- Description: `Careful preparation and a crisp two-color finish brought the facade back to life.`

### Supporting media pair

Place two finished-work images below the featured comparison.

- Desktop: an asymmetric two-column grid, approximately 60/40.
- Tablet: retain two columns when both captions remain comfortable.
- Mobile: collapse to one full-width column.
- Use one landscape interior image and one square or near-square detail image.
- Place all category and title text below the image.
- Do not add hover overlays, gradients, decorative badges, or carousel controls.

Approved placeholder content:

1. `Interior Painting` / `Warm Kitchen Repaint`
2. `Decorative Tile Painting` / `Hand-Painted Tile Detail`

The media slots should be structurally simple enough to accept project video later. This phase does not add video data, playback controls, autoplay, poster behavior, or a video dependency.

## Placeholder Image Direction

Create a cohesive, clearly replaceable placeholder set because verified UZCASA project photography is not yet available.

The set should share:

- Photorealistic residential photography
- Natural daylight with warm but neutral color treatment
- Realistic surfaces and paint texture
- Clean architectural framing without luxury-real-estate exaggeration
- No visible logos, text, people facing the camera, or staged contractor poses
- Consistent contrast and white balance across all images

Required assets:

1. Matching exterior before and after images from the same camera position
2. Finished kitchen or living-space repaint
3. Decorative painted-tile detail

Store the assets under `public/portfolio/placeholders/` with these names so replacement is straightforward:

- `exterior-feature-before.webp`
- `exterior-feature-after.webp`
- `interior-kitchen-after.webp`
- `tile-detail-after.webp`

Add a code comment near the content data stating that imagery and project details must be replaced with verified UZCASA work before launch.

## Component Architecture

### `components/proof-of-work.tsx`

Create a server component responsible for the complete root-page portfolio section. It will:

- Render the section introduction
- Compose the existing client-side `BeforeAfter` control for the feature
- Render two semantic supporting `figure` elements
- Keep project captions and accessible alt text close to their media

Moving the section out of `app/page.tsx` keeps the page readable without refactoring unrelated sections.

### `components/before-after.tsx`

Retain the existing interaction model. Make only targeted improvements needed by the new composition:

- Accept responsive image sizing or loading hints if required
- Load below-the-fold images lazily
- Decode images asynchronously
- Preserve group and slider semantics
- Preserve keyboard behavior

Changes must remain compatible with the `/warm` and `/bold` routes.

### `lib/content.ts`

Add root-specific featured and supporting portfolio data without breaking the existing `projects` and `gallery` exports used by the alternate concept routes.

No video-specific schema is added in this phase. The future video decision should not increase current bundle size or component complexity.

## Performance

- Export the new placeholders in a web-optimized format such as WebP.
- Limit the feature images to the largest size needed for a 1280-pixel content area.
- Limit supporting images to their expected display size.
- Target a total portfolio media transfer below 1.5 MB for the root section.
- Lazy-load every Proof of Work image because the section is below the fold.
- Reserve media aspect ratios in CSS to prevent layout shift.
- Do not add a gallery, carousel, video, or animation dependency.

## Accessibility

- Keep the featured comparison operable by pointer, touch, and keyboard.
- Retain meaningful slider value semantics.
- Use descriptive alt text that identifies placeholder imagery as representative work where appropriate.
- Keep captions visible rather than hover-dependent.
- Preserve visible focus treatment and minimum touch target size.
- Maintain the existing reduced-motion behavior.

## Responsive Behavior

### Desktop, 1024 pixels and wider

- Wide featured comparison
- Caption directly below
- Asymmetric supporting pair beneath it
- Generous spacing consistent with the existing `sm:py-28` rhythm

### Tablet, 768 to 1023 pixels

- Featured comparison remains full width
- Supporting pair remains two columns if captions do not wrap awkwardly
- Reduce gaps before reducing media size

### Mobile, below 768 pixels

- Strict single column
- 4:3 featured comparison
- Supporting images stack full width
- Captions remain directly below each image
- No horizontal scrolling or hidden metadata

## Out of Scope

- Changes to any section outside Proof of Work
- Changes to navigation, hero, services, trust, process, reviews, contact, or footer
- Video playback or video content
- Portfolio filtering
- Lightbox or modal views
- Carousel behavior
- New animation libraries
- Backend or CMS work

## Verification

Implementation is complete only when all checks pass:

1. TypeScript check succeeds.
2. Production build succeeds.
3. Root route loads without runtime or console errors.
4. `/warm` and `/bold` still render without errors.
5. Featured comparison works with mouse, touch, and keyboard.
6. Desktop review at 1280 by 720 shows a dominant feature and balanced supporting pair.
7. Mobile review at 390 by 844 has no horizontal overflow, clipped captions, or undersized controls.
8. All portfolio images load with reserved aspect ratios.
9. Root portfolio media stays below the 1.5 MB transfer target.
10. No unrelated page section changes visually.
