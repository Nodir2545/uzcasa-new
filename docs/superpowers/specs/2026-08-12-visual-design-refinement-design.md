# UZCASA Final Visual Design Refinement

**Date:** August 12, 2026  
**Status:** Approved design direction; ready for implementation planning

## Goal

Refine the existing UZCASA homepage so it feels custom, composed, and appropriate for a high-quality local painting and home-maintenance company. Preserve the established brand, content, conversion flow, responsive behavior, accessibility, and interactive features while removing visual patterns that resemble a generic generated landing page.

The approved direction slightly neutralizes the page backgrounds while preserving UZCASA's deep green and clay accents. The page will rely more on typography, real work imagery, spacing, and section-specific composition, and less on repeated rounded containers, icon circles, shadows, badges, and decorative UI.

## Approved Direction

This is a preservation redesign, not a new visual identity.

- Keep the UZCASA wordmark, typography, deep green, clay accent, dark contact tone, photography, and current conversion actions.
- Shift the dominant page surfaces from warm cream to quieter near-neutral ivory and stone.
- Reduce the number of visible cards and nested containers.
- Give each major section a distinct layout family.
- Retain only useful interaction: mobile navigation, before-and-after comparisons, testimonial controls, quote form behavior, and the sticky mobile contact bar.
- Add no new animation system, decorative effect, or dependency.

The final design should feel calm, capable, practical, and premium. It should not feel like a startup landing page, an agency concept, or a generic contractor template.

## Design Read

The homepage is for homeowners evaluating an unfamiliar local service provider. Trust must come from clear language, project evidence, calm organization, and easy contact rather than from decorative badges or invented metrics.

Design dials for this refinement:

- **Design variance: 6/10.** Use clear asymmetry and varied section composition without experimental layout.
- **Motion intensity: 2/10.** Keep the site mostly still. Motion is reserved for direct interaction and carousel state changes.
- **Visual density: 5/10.** Make information easy to scan without excessive whitespace or crowded UI.

## Visual System

### Color

Use one light page theme with restrained surface variation:

- primary canvas: near-neutral ivory `#fcfbf8`;
- alternate surface: soft stone `#f2f1ec`;
- primary text and closing section: existing dark brown `#30261f`;
- primary brand color: existing deep green `#235b57`;
- action accent: existing clay `#b85f42`;
- borders: low-opacity dark brown rather than separate gray families.

Retire the former warm cream `#f7f1e7` from homepage section backgrounds and structural panels. The homepage should read as neutral and grounded.

Do not introduce gradients. Do not introduce additional accent colors.

### Typography

Preserve the existing Poppins display and Inter body pairing and the current responsive type scale. Refine only spacing and measure where required by the new layouts.

- Headings remain left aligned.
- Body copy stays concise and readable at a maximum comfortable line length.
- Section headings do not repeat the same eyebrow, heading, paragraph stack.
- Keep the hero eyebrow and the Proof of Work label. Remove other decorative section eyebrows unless they convey essential content.
- Project category captions may remain because they describe real work and sit with the relevant project.

### Shape rules

Use a documented radius system:

- buttons remain pill shaped;
- form fields use a 12-pixel radius;
- structural panels use a 16-pixel radius;
- important photographs and comparison media use a 20-pixel radius on mobile and a 24-pixel radius from the small breakpoint upward;
- small icon containers are removed unless the container has an interaction or semantic purpose.

Avoid nested rounded panels. A section should normally have no more than one structural container layer.

### Shadows and borders

- Use shadow only on the hero image, the featured before-and-after comparison, and the testimonial carousel where elevation clarifies visual hierarchy.
- Reduce shadow intensity and use warm-tinted, diffuse values.
- Use negative space or a single quiet border for most grouping.
- Remove floating preview cards and decorative elevation that does not communicate state.

### Icons

Retain the current icon family because it is already installed and used consistently. Do not add another icon package during this preservation pass.

- Service icons remain only where they help scanning, rendered as quiet line icons without circular backgrounds.
- Trust points use minimal checks or simple typographic markers rather than repeated check circles.
- Social and contact icons remain because they identify real communication channels.
- Decorative sparkles and generic enhancement icons are removed where plain text is clearer.

## Page Composition

### Header

Preserve the current sticky header, wordmark, desktop navigation, mobile menu, and primary quote action.

- Keep the 72-pixel height and existing responsive behavior.
- Retain subtle translucency but avoid a heavy floating-glass appearance.
- Preserve accessible names, focus styles, Escape behavior, and anchor targets.

### Hero

Preserve the approved split composition, copy, image, CTAs, and responsive crop.

- Keep the hero as the only prominent split text-and-image section.
- Replace the separated three-cell trust strip with one quieter assurance row.
- Retain the same three signals, but remove repeated dividers and check-circle styling.
- Keep the hero compact enough that the message, CTAs, and meaningful part of the image are visible in the initial desktop viewport and remain well composed on mobile.
- Do not add badges, overlays, gradients, or motion.

### Services

Change the services section from a card grid into an asymmetric capability layout.

- Remove the `What we do` eyebrow.
- Keep the featured painting service as the visual anchor in a solid deep-green field.
- Present the four supporting services as open rows in a two-column list with sparse dividers rather than four rounded cards.
- Use small service icons directly beside titles, without circular containers.
- Present `Other Home Improvement Services` as a natural full-width closing row separated by a top rule, with its quote action aligned to the content.
- On mobile, the featured service remains a single compact green panel and supporting services become full-width rows. The additional-services item remains a final row, not another card.

This section is the page's asymmetric capability composition and should not resemble the trust or process sections.

### Proof of Work

Keep Proof of Work as the strongest visual section.

- Preserve the featured before-and-after comparison, its keyboard and pointer behavior, and its restrained shadow.
- Keep the Proof of Work label because it gives the main evidence section a clear editorial cue.
- Let the feature image occupy the dominant width without additional decorative framing.
- Preserve the asymmetric supporting-image layout on desktop and the native scroll-snap rail on mobile.
- Remove unnecessary shadow or card framing from supporting projects.
- Keep captions outside images. Project categories remain functional captions, not badges.
- Preserve lazy loading and explicit image dimensions.

### Why Choose UZCASA

Recompose the trust content into one architectural two-column section.

- Keep the heading and supporting sentence, without an eyebrow.
- Use a single green craftsmanship field on one side.
- Present service-related trust points as an open list on the other side, separated by sparse rules and generous alignment rather than a second cream card.
- Remove repeated circular check containers. Use one small, consistent check mark or a typographic rule for each point.
- On mobile, stack the green field above the open service list. Only the green field is visually contained.

All six trust points and their current wording remain.

### How It Works

Replace the startup-style numbered card grid with a restrained service sequence.

- Use a two-column desktop composition: the section heading and introduction on the left, four numbered steps as a vertical sequence on the right.
- Each step is an open row with its number, title, and sentence. Use one divider between steps.
- Do not use individual rounded cards, floating number circles, or a decorative connector line.
- On mobile, use a single vertical list. Each step remains easy to scan and maintains the current concise wording.

This gives the section a distinct editorial-process layout and avoids repeating the Services or Why Choose structures.

### Testimonials

Keep the testimonial section focused on one review and its matched before-and-after proof.

- Preserve the current realistic placeholder reviews, disclosure, controls, autoplay rules, and interaction-aware pause behavior.
- Remove the large faded side-preview panels on desktop. They create unnecessary floating elements and make the carousel feel like a generic product component.
- Keep one clear central review composition with restrained elevation.
- Keep previous, next, position, and pause controls. Controls remain accessible and meet target-size requirements.
- Preserve the current mobile stacking and comparison proportions.

### Contact

Keep the dark closing section as the page's singular high-contrast conversion moment.

- Preserve verified phone, email, social links, form fields, email-draft behavior, and CTA labels.
- Reduce the outer structural radius to the shared panel scale.
- Replace the inset floating form card with a flush light form pane on the right side of the dark section.
- On mobile, the light form pane follows the dark contact information as one continuous structural block.
- Keep the form controls softly rounded, but remove unnecessary shadow and nested margin framing.
- Preserve the sticky mobile bar hiding behavior when the contact section intersects.

### Footer

Preserve the wordmark, copyright, and social links. Keep it quiet and compact. Do not add decorative columns, slogans, badges, or additional navigation.

## Layout Variation

The page will use seven distinct composition families:

1. asymmetric split hero;
2. asymmetric capability field and open service rows;
3. media-led portfolio with comparison and image rail;
4. contained craftsmanship field paired with an open trust list;
5. editorial two-column process sequence;
6. single evidence-led testimonial carousel;
7. high-contrast closing contact split.

No two adjacent sections should repeat the same card grid, centered header, or boxed-panel rhythm.

## Content Preservation

- Keep the current information architecture and anchor IDs.
- Keep the single homepage H1 and current H2/H3 hierarchy.
- Keep existing service, trust, process, review, contact, and project copy unless a tiny punctuation or wrapping correction is required.
- Keep the verified phone, email, Instagram, Facebook, and TikTok values.
- Keep placeholder review and project disclosures visible until verified material replaces them.
- Do not add metrics, claims, certifications, years in business, service areas, or review totals that have not been provided.
- Do not change the quote form field names, order, validation, or generated email behavior.

## Interaction and Motion

No new motion is introduced.

Allowed motion:

- menu open and close state;
- button hover, focus, and active feedback;
- before-and-after slider movement;
- testimonial slide transitions and autoplay;
- sticky mobile contact bar visibility transition.

Remove or avoid decorative reveal animation, floating movement, parallax, shimmer, marquee, and hover effects that scale large photographs. All existing reduced-motion behavior remains.

## Responsive Behavior

- Preserve the mobile typography and spacing work already completed.
- Keep 20-pixel mobile gutters and all 44- to 48-pixel interactive targets.
- Open lists and divider-based layouts collapse to a single column below the relevant breakpoint.
- Portfolio supporting images retain native horizontal scroll snap on phones.
- Process steps become one vertical list on phones.
- The contact split becomes one continuous stacked block.
- The page must have no horizontal overflow at 320, 360, 390, 430, 768, or desktop widths.
- The sticky contact bar remains compact, safe-area aware, and unobtrusive.

## Accessibility and Performance

- Preserve semantic section, heading, figure, list, navigation, form, and footer elements.
- Preserve descriptive image alt text and keyboard-operable comparison sliders.
- Preserve visible focus states and contrast at WCAG AA or better.
- Do not hide meaningful content for visual simplification.
- Add no dependency and no global client wrapper.
- Prefer server-rendered markup and CSS layout changes.
- Keep below-the-fold images lazy loaded with explicit dimensions or aspect-ratio containers.
- Do not increase the page JavaScript bundle.
- Preserve `prefers-reduced-motion` behavior.

## Alternate Routes

The `/warm` and `/bold` concept routes are outside this visual refinement. They must continue to build and render, but the homepage at `/` remains the authoritative design.

## Acceptance Criteria

### Visual

- The dominant backgrounds read as neutral ivory and stone rather than beige-on-beige.
- Deep green and clay remain recognizable UZCASA brand accents.
- No gradients are visible on the homepage.
- Supporting services are not displayed as four repeated rounded cards.
- Why Choose uses one contained green field and one open list, not two matching cards.
- How It Works is an open service sequence, not four cards.
- Testimonial side previews are removed.
- The contact form pane is flush with the dark closing section rather than floating inside it.
- Section headings do not repeat an eyebrow on every section.
- Rounded panels, icon circles, badges, and shadows are visibly reduced.
- Portfolio imagery remains the strongest visual evidence on the page.

### Functional

- Header and mobile navigation behavior remain unchanged and accessible.
- Hero, navigation, and sticky-bar CTAs reach the existing phone and contact destinations.
- Both before-and-after comparisons work by pointer, touch, and keyboard.
- Testimonial previous, next, autoplay, pause, focus pause, and comparison-interaction pause behavior remain intact.
- Quote form validation and generated email draft remain unchanged.
- The sticky mobile contact bar remains hidden over the hero and contact section and visible between them.
- No new dependency is introduced.

### Verification

- Run unit tests and TypeScript without emitting.
- Run the production build and confirm `/`, `/warm`, and `/bold` remain statically generated.
- Review the complete homepage at 320x720, 390x844, 768x1024, and 1280x900.
- Confirm no horizontal overflow or layout shift is introduced.
- Confirm accessible target sizes and focus states remain intact.
- Compare desktop and mobile screenshots before and after to verify that visual quality improved without changing content or conversion intent.
- Confirm the browser console contains no application errors.

## Success Measure

The homepage should look like a professional designer composed it specifically for a local painting and home-maintenance company. A visitor should see a calm, capable brand, substantial project evidence, and clear contact paths. The page should no longer depend on repeated cards, badges, icon circles, shadows, or section-template repetition to appear designed.
