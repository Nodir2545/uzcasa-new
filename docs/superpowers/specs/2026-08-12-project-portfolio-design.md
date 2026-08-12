# UZCASA Project Portfolio Design

**Date:** 2026-08-12  
**Status:** Selected design direction  
**Scope:** Repair the homepage Proof of Work section and add a project index with six dedicated case-study pages.

## Context

The homepage Proof of Work section currently has a strong before-and-after interaction, but its supporting composition feels disconnected:

- The featured description sits in a narrow right-hand column, visually separated from the category and title it describes.
- The two supporting images use different desktop aspect ratios and are bottom-aligned, so their top edges and visual weight do not match.
- The section has no path to browse a complete body of work.
- Reviews and project imagery exist as separate experiences rather than being connected project by project.

UZCASA will eventually provide verified project photos, customer reviews, and possibly video. The initial version must therefore look intentional with representative placeholder material while making future replacement simple and honest.

## Design Read

This is a targeted evolution of a premium local home-services landing page for homeowners. It preserves UZCASA's current green, clay, neutral palette, Poppins and Inter typography, soft corner system, clear photography, and restrained motion.

- `DESIGN_VARIANCE: 5` - orderly and trustworthy, with enough asymmetry to avoid a template feel.
- `MOTION_INTENSITY: 3` - user-controlled before-and-after interactions and normal hover transitions only.
- `VISUAL_DENSITY: 4` - image-led, concise, and easy to scan on a phone.

No new design system or dependency is needed. The implementation will continue using Next.js, React, Tailwind CSS, `next/image`, the existing icon family, and the existing `BeforeAfter` component.

## Selected Direction

The selected direction is the second visual option: a clean, uniform project gallery.

The portfolio will use a clear three-level structure:

1. The homepage shows a compact preview of selected work.
2. `/our-work` presents all six projects in one consistent two-column grid.
3. `/our-work/[slug]` gives each project its own focused case-study page with matched imagery and a review.

The main navigation label remains `Our work`, but its destination changes from `#work` to `/our-work`. The homepage preview remains at `#work` for direct links and page structure, and it gains a `View all projects` link.

## Homepage Proof of Work

### Section header

Preserve the current headline and supporting sentence. The section remains left-aligned and image-led.

### Featured transformation

Retain the large before-and-after slider because it communicates transformation more effectively than two separate images.

The caption becomes one coherent unit:

- Category
- Project title
- One short project sentence

These three pieces stay together in one left-aligned content stack directly beneath the comparison. The project sentence must not float in a detached far-right column.

On desktop, `View all projects` may align to the right of the caption stack as a distinct action. On mobile, it stacks below the project sentence and spans only its content width.

### Supporting projects

Show two supporting project links beneath the featured comparison.

- Both image frames use the same 4:3 aspect ratio.
- Both figures align at the top.
- Both use the same caption spacing and typography.
- Each entire figure links to its project case study.
- No description is needed under these smaller previews.

The desktop layout is a balanced two-column row. Mobile uses horizontal scroll-snap cards because that interaction is already established on the site and preserves useful image size.

## Project Index at `/our-work`

### Header and navigation

The page uses the same site header and footer as the landing page. The header logo returns to `/`, `Services` links to `/#services`, `Our work` links to `/our-work`, `Process` links to `/#process`, and `Reviews` links to `/#reviews`.

The page header contains:

- One H1: `Our work`
- A short, natural sentence explaining that the projects represent painting, repair, cleaning, and maintenance work.
- No category filters in the initial release. Six projects are already easy to scan, and filters would add interface and JavaScript without improving discovery.

### Project grid

Present six project cards in a consistent two-column desktop grid and a single-column mobile list.

Every card contains:

- One 4:3 finished-project image
- Service category
- Specific project title
- One short outcome sentence
- A descriptive link target to the dedicated case study

The whole card is clickable, but the visible project title remains the descriptive link text. Hover treatment is limited to a small image scale and title color change. Reduced-motion preferences disable the scale transition.

The six initial representative projects map directly to the six service categories:

1. Interior & Exterior Painting: Craftsman Exterior Refresh
2. Decorative / Tile Painting: Hand-Painted Tile Detail
3. Drywall Repair: Living Room Wall Repair
4. Pressure Washing: Driveway Surface Clean
5. Home Maintenance: Entry and Trim Refresh
6. Other Home Improvement Services: Kitchen and Fixture Update

The `Other Home Improvement Services` project must still describe one specific completed-style job. It must not read as a vague catch-all card.

## Case Studies at `/our-work/[slug]`

Each case study uses the same page template and centralized project data.

### Page sequence

1. `Back to all projects` link
2. Service category
3. Specific project H1
4. One concise project introduction
5. Large before-and-after comparison
6. Short project summary
7. Two aligned supporting images
8. Project-matched customer review
9. `Get a Free Quote` CTA
10. Previous and next project navigation

### Project summary

The summary describes three practical points without marketing filler:

- Initial condition
- Work completed
- Finished result

Do not invent a customer address, city, project date, product brand, duration, price, or technical claim. Those fields can be added only when verified.

### Media composition

The primary before-and-after comparison uses the existing accessible slider. Its aspect ratio is 16:10 on desktop and 4:3 on mobile.

Supporting imagery uses two matching 4:3 frames. A representative placeholder may be reused when the current asset set does not contain a unique angle, but the data structure keeps every media path centralized for later replacement.

Video is not part of this release. The media section should remain componentized so a future project can replace a supporting image with a lightweight poster-first video without changing the case-study page structure.

### Review composition

Each case study contains one short review that describes a believable part of that exact project, such as finish quality, drywall repair, cleanliness, reliability, communication, or maintenance work.

The review sits beside a finished-project image in one shared section so the social proof and visible result reinforce each other. It uses semantic `blockquote` and `cite` markup.

Until verified reviews are supplied:

- The review is explicitly labeled `Sample review`.
- The attribution uses `Sample homeowner`, not a fabricated customer identity.
- No star rating, Google mark, verified badge, or customer portrait appears.
- Placeholder review data is isolated so it can be replaced or removed cleanly.

## Content and Component Architecture

Create one project-data module as the source of truth. A project record includes:

```ts
type PortfolioProject = {
  slug: string
  title: string
  category: string
  summary: string
  condition: string
  workCompleted: string
  result: string
  before: ProjectImage
  after: ProjectImage
  gallery: readonly [ProjectImage, ProjectImage]
  review: {
    quote: string
    attribution: string
    isSample: boolean
  }
}

type ProjectImage = {
  src: string
  alt: string
}
```

The architecture uses:

- A shared site header and footer extracted from the current homepage markup so routes stay visually and behaviorally consistent.
- A centralized portfolio data module consumed by the homepage preview, project index, project pages, sitemap, and metadata generation.
- A reusable project-card component for the index and homepage supporting items.
- A static `/our-work` page.
- A statically generated `/our-work/[slug]` route using `generateStaticParams`.
- Route-specific metadata and canonical URLs derived from verified project data.

Unknown slugs return Next.js `notFound()` rather than rendering an empty template.

## Responsive Behavior

### Mobile under 768px

- The homepage featured comparison is full width.
- Featured caption content stacks in one column.
- Supporting projects use 82-86vw scroll-snap cards with equal 4:3 media.
- The index becomes one column.
- The case-study header, summary, supporting images, review, and project navigation stack vertically.
- All interactive targets remain at least 44px high or wide.
- The existing sticky mobile contact bar remains present without covering page controls.

### Tablet from 768px

- The index uses two columns.
- Supporting images use two equal columns.
- Review and completed image may use two columns when space allows.

### Desktop from 1024px

- Content stays within the current `max-w-7xl` container.
- Homepage supporting projects remain equal in width and height.
- Case-study content uses deliberate maximum widths so text does not stretch across the full image width.

## Accessibility

- Preserve one H1 per page and logical H2/H3 order.
- Keep the existing keyboard-operable before-and-after slider and its value semantics.
- Use descriptive image alt text that identifies the project and view. The hidden before layer remains decorative where the accessible after image already describes the comparison.
- Use visible focus states for project cards, navigation, controls, and CTAs.
- Use a labelled primary navigation on every route.
- Use semantic `figure`, `figcaption`, `article`, `blockquote`, and `cite` elements.
- Preserve the skip link and make its target route-specific.
- Do not rely on hover to expose project titles or actions.

## Performance

- Keep the pages server-rendered except for the existing before-and-after slider.
- Add no new dependencies.
- Use `next/image` with explicit responsive `sizes` values and reserved aspect-ratio frames.
- Load only the first visible portfolio image eagerly when it is the route's likely LCP asset.
- Lazy-load all supporting and below-the-fold project images.
- Use transform and color transitions only.
- Avoid client-side filters, masonry scripts, autoplay, and gallery libraries.

## SEO

- Add `/our-work` and all six case-study URLs to the sitemap.
- Give the index and each case study a unique natural title, description, canonical URL, Open Graph image, and descriptive image alt text.
- Preserve the existing homepage canonical and LocalBusiness structured data.
- Do not add city placeholders or invented service-area details.
- Use specific project and service vocabulary naturally without keyword stuffing.
- Keep sample-review text out of structured review or rating data.

## Verification

Implementation is complete only after:

- The homepage description no longer floats in a detached column.
- Both supporting homepage images have identical rendered aspect ratios and aligned top edges.
- The `Our work` navigation item opens `/our-work` from every route.
- All six project cards open valid case-study pages.
- All case-study routes render the correct centralized data and return a real 404 for unknown slugs.
- Sample reviews are visibly disclosed and absent from structured review data.
- Heading, navigation, slider, focus, alt-text, and landmark checks pass.
- Mobile, tablet, and desktop screenshots show no overflow, overlap, caption detachment, or sticky-bar obstruction.
- TypeScript, automated tests, production build, and browser console checks pass.

## Out of Scope

- Real customer identities, ratings, portraits, or review verification
- Real service-area, address, project-date, pricing, or duration claims
- CMS or database integration
- Category filters or search
- Video playback
- Lightbox or full-screen gallery dependency
- Changes to unrelated landing-page sections
