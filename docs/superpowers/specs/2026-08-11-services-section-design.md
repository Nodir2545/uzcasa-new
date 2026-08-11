# UZCASA Services Section Design

## Status

Approved visual direction: **Clear Service Hierarchy**.

The selection was made from three visual concepts in the brainstorming companion. The user chose the composition with one dominant painting service, four compact supporting services, and one wide closing treatment for additional home improvement work.

## Goal

Refine only the root-page Services section so visitors can quickly understand UZCASA's core painting expertise and the range of repair and maintenance work available through the same team.

The section must feel premium and custom while preserving the established UZCASA visual language. It must not redesign the hero, portfolio, trust, process, reviews, contact, footer, navigation, or alternate concept routes.

## Current Section Assessment

The current section uses the correct brand colors, typography, icons, radius scale, and service categories. Its main weakness is the presentation: six same-size cards flatten the hierarchy and make the section feel like a generic feature grid. Recoloring only the first card does not give painting enough structural importance, and the current descriptions are longer than the requested one-sentence summaries.

The root page imports the shared `services` array used by `/warm` and `/bold`. The redesign must isolate homepage content and composition so the alternate concept routes remain unchanged.

## Design Read

This is a targeted preserve-redesign for homeowners evaluating a local painting and home maintenance company. The visual language remains warm, restrained, practical, and trust-first.

- Design variance: 6
- Motion intensity: 2
- Visual density: 4
- Design system: existing Next.js Server Components and Tailwind v4 utilities
- Theme: existing paper, cream, teal, terracotta, and warm-ink palette
- Typography: existing Poppins display and Inter body fonts
- Shape system: soft 16-pixel card radii and existing full-pill calls to action

## Approved Composition

### Section introduction

Keep the existing `#services` anchor and root-page section spacing. Use a vertically stacked introduction so the section has one clear reading path rather than a split headline with a separate floating paragraph.

Approved copy:

- Eyebrow: `What we do`
- Heading: `One trusted team for the work your home needs`
- Supporting sentence: `Painting is our specialty, backed by reliable repairs and maintenance for the rest of your home.`

### Featured painting service

Interior & Exterior Painting is the dominant service and occupies the large left side of the desktop composition.

- Use the existing UZCASA teal background and paper-colored text.
- Use the existing Paintbrush icon in the established terracotta-pink supporting color.
- Give the feature enough height and negative space to feel intentional rather than like a stretched standard card.
- Keep the title and description anchored toward the bottom of the feature.
- Do not add photography, a gradient, badge, decorative pattern, statistic, or animation.

Approved content:

- Title: `Interior & Exterior Painting`
- Description: `Crisp, durable finishes for rooms, trim, siding, and complete exteriors.`

### Supporting service grid

Place the four supporting services in a compact two-by-two grid to the right of the featured painting service on desktop.

- Use the existing cream-tinted surface, warm border, and terracotta icon treatment.
- Keep each service visually equal within this supporting group.
- Use one sentence per service.
- Use only the existing Lucide icon family and the page's current stroke weight.
- Avoid shadows unless a very subtle tinted shadow is required to separate the feature from the background.

Approved content:

1. `Decorative / Tile Painting`
   `Custom-painted tile and decorative details for kitchens, baths, and accent spaces.`
2. `Drywall Repair`
   `Holes, cracks, and damaged surfaces repaired and blended for a smooth finish.`
3. `Pressure Washing`
   `Siding, patios, walkways, and driveways cleaned with professional equipment.`
4. `Home Maintenance`
   `Reliable touch-ups, seasonal upkeep, and practical repairs that keep your home cared for.`

### Additional services closer

Place Other Home Improvement Services in a wide row below the feature and supporting grid.

- Use a restrained terracotta-tinted surface or border so the row reads as an invitation rather than another primary service card.
- Present the title and sentence as a natural continuation of the service list.
- Use the existing Sparkles icon.
- Include the existing `Get a Free Quote` label only if a link is needed. It must target `#contact` and use the same label already used for that conversion intent elsewhere on the page.
- Do not list every possible service or imply capabilities beyond the approved examples.

Approved content:

- Title: `Other Home Improvement Services`
- Description: `Have something else in mind? Ask about trim work, caulking, staining, minor repairs, and custom maintenance.`

## Component Architecture

### `components/services-section.tsx`

Create a focused root-page Server Component responsible for the complete Services section. It will:

- Render the vertically stacked section introduction
- Render the featured painting service
- Render the four supporting services from typed data
- Render the additional-services closer
- Preserve semantic `section` and `article` elements
- Keep icons decorative with `aria-hidden="true"`

The component requires no client-side state or animation.

### `lib/content.ts`

Add root-specific typed service content without changing the existing `services` export consumed by `/warm` and `/bold`.

The preferred root-specific structure is:

- `featured`: one `Service` item
- `supporting`: four `Service` items
- `additional`: one `Service` item

Reuse the existing `Service` type and Lucide icon imports. Do not add a new icon package or dependency.

### `app/page.tsx`

Replace only the inline root Services markup with `<ServicesSection />`. Remove the root page's direct `services` import. Preserve `SectionIntro` because later root-page sections still use it.

## Responsive Behavior

### Desktop, 1024 pixels and wider

- Use a two-column service composition with the painting feature on the left and the compact two-by-two supporting grid on the right.
- Keep the featured service approximately 40 to 45 percent of the main composition width.
- Keep the four supporting cards approximately 55 to 60 percent of the width.
- Span the additional-services closer across the full composition beneath both columns.

### Tablet, 640 to 1023 pixels

- Render the featured painting service full width.
- Keep the four supporting services in two columns when the titles and descriptions remain comfortable.
- Render the additional-services closer full width.

### Mobile, below 640 pixels

- Collapse to one strict column.
- Render the featured service first, followed by the four supporting services and the additional-services closer.
- Remove desktop minimum heights that create unnecessary empty space.
- Keep at least 20 pixels of horizontal page padding.
- Prevent horizontal overflow at 320 and 390 pixels wide.
- Allow long service titles to wrap naturally without clipping or crowding the icons.

## Accessibility

- Preserve the existing `#services` anchor.
- Keep one `h2` for the section and one `h3` per service.
- Mark decorative icons as hidden from assistive technology.
- Maintain WCAG AA contrast for cream text on teal and warm-ink text on light surfaces.
- Keep copy visible without hover or focus dependency.
- If the optional quote link is rendered, preserve a visible keyboard focus style and a minimum 44-pixel touch target.
- Add no automatic motion.

## Performance

- Keep the section as a Server Component.
- Add no images, video, motion library, or new dependency.
- Render icons from the Lucide package already present in the project.
- Avoid client-side JavaScript and layout measurement.
- Keep the DOM small and preserve stable layout dimensions.

## Out of Scope

- Changes to any page section outside Services
- Changes to the shared service layouts on `/warm` or `/bold`
- Service detail pages
- Accordion, filtering, carousel, modal, or hover-reveal behavior
- New photography or generated imagery
- Video placeholders or playback behavior
- New analytics events
- Backend, CMS, or quote-form behavior

## Verification

Implementation is complete only when all checks pass:

1. TypeScript and lint checks succeed.
2. The production build succeeds.
3. The root route loads without runtime or console errors.
4. `/warm` and `/bold` still render without errors and retain their existing service layouts.
5. The root Services section contains exactly six service offerings in the approved hierarchy.
6. Desktop review at 1280 by 800 confirms one dominant painting feature, a balanced two-by-two supporting grid, and a full-width additional-services closer.
7. Tablet review confirms a full-width feature with a two-column supporting grid.
8. Mobile review at 390 by 844 and 320 by 720 confirms a clear single-column flow with no horizontal overflow or clipped titles.
9. All visible service copy matches the approved text and contains no em-dash or en-dash characters.
10. Git diff confirms that no unrelated page section or alternate route was redesigned.
