# UZCASA Trust and Process Design

## Status

Approved visual direction: **Two-Part Promise**.

The user selected the composition that groups six trust qualities into two meaningful panels, followed by a light connected four-step process. The root page will use behavior-based credibility instead of unsupported figures, credentials, ratings, or guarantees.

## Goal

Refine the root homepage's trust and process sections so a homeowner who has never heard of UZCASA feels comfortable making contact.

The design must explain how UZCASA works, show respect for the customer's home, reduce uncertainty around the next steps, and preserve the established UZCASA visual language.

## Current Section Assessment

The current root trust section has a useful split composition, but its credibility depends on placeholder figures and unverified claims:

- `500+` projects completed
- `12yrs` serving locally
- `4.9` average rating
- `100%` satisfaction goal
- Licensed and insured crews
- Hundreds of local customers
- A satisfaction guarantee

Those claims must not appear on the root page until UZCASA provides verified facts. The replacement will build trust through specific service behaviors that the company can demonstrate in its work and communication.

The current process section has a strong teal color block and clear four-part rhythm. Its wording does not match the requested homeowner journey, and phrases such as `vetted crew` and `guarantee your satisfaction` add unsupported claims. The replacement keeps the four-step clarity while making the language more direct and comfortable.

## Design Read

This is a targeted preserve-redesign for local homeowners. The tone is professional but friendly, practical, and reassuring.

- Design variance: 6
- Motion intensity: 2
- Visual density: 4
- Design system: existing Next.js Server Components and Tailwind v4 utilities
- Theme: existing paper, cream, teal, terracotta, and warm-ink palette
- Typography: existing Poppins display and Inter body fonts
- Shape system: soft 16 to 24-pixel composite containers and full-pill interactive elements

## Why Choose UZCASA

### Section introduction

Use a vertically stacked introduction with no eyebrow. The heading itself clearly names the section and avoids repeating the page's existing eyebrow pattern.

Approved copy:

- Heading: `Why Choose UZCASA`
- Supporting sentence: `Thoughtful work, clear communication, and respect for your home from start to finish.`

### Two-part promise composition

Place two equal composite panels beneath the introduction.

The left panel represents craftsmanship:

- Use the existing UZCASA teal background.
- Use paper-colored titles, softened paper body text, and terracotta-pink check accents.
- Label the group `Craftsmanship`.
- Render three trust qualities as simple vertical entries separated by restrained internal lines.

The right panel represents customer service:

- Use the existing cream-tinted surface with a warm border.
- Use warm-ink titles, muted body text, and terracotta check accents.
- Label the group `Service`.
- Render three trust qualities using the same vertical rhythm as the craftsmanship panel.

The panels are meaningful groups, not six independent cards. Do not add statistics, badges, decorative patterns, photography, testimonials, or a call to action inside this section.

### Approved trust copy

#### Craftsmanship

1. `Quality Workmanship`
   `Careful preparation and solid finishes designed to look right and hold up.`
2. `Attention to Detail`
   `Edges, surfaces, and final touch-ups receive the same close care.`
3. `Clean & Respectful Work`
   `We protect your space, work neatly, and clean up when the job is done.`

#### Service

1. `Reliable Communication`
   `Clear updates keep you informed before, during, and after the work.`
2. `Flexible Maintenance Services`
   `One trusted team can handle painting, repairs, upkeep, and smaller home projects.`
3. `Customer Satisfaction`
   `We review the finished work with you and address any final details.`

## How It Works

### Section introduction

Place How It Works directly after Why Choose UZCASA. Use a cream background to create separation without introducing another full-page theme change.

Approved copy:

- Heading: `How It Works`
- Supporting sentence: `Four clear steps keep your project simple from first call to finished result.`

### Connected path composition

Use a semantic ordered list with four steps.

- Desktop: four equal columns connected by one restrained horizontal line behind the numbered markers.
- Tablet: two columns with comfortable spacing and no connector line.
- Mobile: one strict vertical column with no connector line.
- Use terracotta numbered circles as the only strong decorative device.
- Keep all text visible without hover, expansion, or animation.
- Do not wrap the steps in four independent card containers.

### Approved process copy

1. `Contact Us`
   `Tell us what your home needs and ask any questions.`
2. `Get a Free Estimate`
   `We review the work and provide a clear, no-obligation estimate.`
3. `Schedule the Work`
   `Choose a time that works, then we confirm the plan.`
4. `Enjoy the Finished Result`
   `We complete the work, clean up, and review the result with you.`

## Component Architecture

### `components/why-choose.tsx`

Create a focused root-page Server Component that:

- Renders the Why Choose UZCASA introduction
- Renders the craftsmanship and service panels
- Uses semantic lists for the six trust qualities
- Uses the existing Lucide Check icon as a decorative visual
- Contains no client state or animation

### `components/how-it-works.tsx`

Create a focused root-page Server Component that:

- Preserves `id="process"`
- Renders the How It Works introduction
- Renders the four steps as an ordered list
- Adds the desktop-only connector as a decorative element
- Contains no client state or animation

### `lib/content.ts`

Add root-specific typed content for the approved trust qualities and four process steps.

Preserve the existing `whyChoose`, `steps`, and `stats` exports byte-for-byte because `/warm` and `/bold` still consume them. The root route must stop importing those shared placeholder exports.

### `app/page.tsx`

Replace only the inline root trust and process sections with `<WhyChoose />` and `<HowItWorks />`.

Remove the root page's direct imports of `whyChoose`, `steps`, and `stats`. Remove the root page's unused Check icon import after the inline trust section is deleted. Also remove the root-only `SectionIntro` helper and `palette` constant because no remaining root section uses them.

## Responsive Behavior

### Desktop, 1024 pixels and wider

- Stack the Why Choose UZCASA introduction above two equal promise panels.
- Keep three entries in each promise panel.
- Render the process as four equal columns with the connected horizontal path.

### Tablet, 640 to 1023 pixels

- Keep the two promise panels side by side when each entry remains comfortable.
- Render the process in two columns.
- Remove the process connector line.

### Mobile, below 640 pixels

- Stack the craftsmanship panel before the service panel.
- Stack all four process steps in order.
- Remove the process connector line.
- Preserve at least 20 pixels of page padding.
- Prevent horizontal overflow at 320 and 390 pixels wide.
- Allow long trust and process titles to wrap naturally.

## Accessibility

- Use one `h2` per section.
- Keep trust group labels and trust item headings in a logical hierarchy.
- Use a semantic ordered list for the process sequence.
- Mark check icons, numbered-path decoration, and connector lines as hidden from assistive technology where appropriate.
- Maintain WCAG AA contrast on teal, cream, and paper surfaces.
- Keep all content visible without hover or pointer interaction.
- Add no automatic motion.

## Performance

- Keep both sections as Server Components.
- Add no image, video, motion library, or new dependency.
- Reuse the Lucide package already present in the project.
- Avoid client-side JavaScript, layout measurement, and scroll listeners.
- Keep the DOM limited to the content and one desktop connector line.

## Out of Scope

- Adding or verifying licenses, insurance, ratings, project counts, years in business, warranties, or guarantees
- Changing the testimonials section
- Changing the contact form or CTA labels
- Changing the hero, services, portfolio, reviews, footer, or navigation
- Changing the trust and process layouts on `/warm` or `/bold`
- Adding animation, accordion behavior, tabs, carousel behavior, or video
- Adding a CMS, backend, or analytics events

## Verification

Implementation is complete only when all checks pass:

1. TypeScript succeeds.
2. The production build succeeds.
3. The root route loads without runtime or console errors.
4. `/warm` and `/bold` still render successfully and retain their existing trust and process layouts.
5. The root page no longer renders the four placeholder statistics or unsupported trust claims.
6. Why Choose UZCASA renders exactly six approved trust qualities in two meaningful panels.
7. How It Works renders exactly four approved steps in the correct order.
8. Desktop review at 1280 by 800 confirms two balanced trust panels and one connected four-column path.
9. Tablet review at 768 by 900 confirms two trust panels, a two-column process, and no connector line.
10. Mobile review at 390 by 844 and 320 by 720 confirms a strict single-column flow with no clipping or horizontal overflow.
11. All visible trust and process copy matches the approved text and introduces no em-dash or en-dash characters.
12. Git diff confirms that no unrelated page section or alternate route was redesigned.
