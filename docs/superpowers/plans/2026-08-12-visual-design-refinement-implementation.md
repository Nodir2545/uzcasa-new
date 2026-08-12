# UZCASA Final Visual Design Refinement Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refine the UZCASA homepage into a neutral, craft-led, custom local-services website by reducing repeated cards, decorative labels, icon containers, shadows, and floating elements while preserving all content, interactions, conversion paths, and responsive behavior.

**Architecture:** Keep the homepage composition server rendered and make visual changes inside the existing section components. Preserve the four current Client Components and their public behavior; simplify only the testimonial carousel's decorative preview layers and the quote form's container styling. Use a small Node source-invariant test to make the approved palette and structural removals reproducible, then validate the final result through the existing behavior tests, TypeScript, production build, and browser viewport matrix.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, existing Lucide icons, Node test runner, in-app browser visual verification.

## Global Constraints

- Preserve the current information architecture, section order, anchor IDs, visible content, verified contact data, form field names/order, and generated email behavior.
- Use homepage canvas `#fcfbf8`, alternate surface `#f2f1ec`, text/dark section `#30261f`, green `#235b57`, and clay `#b85f42`.
- Remove `#f7f1e7` from homepage section backgrounds and structural panels; `/warm` and `/bold` remain out of scope.
- Add no gradient, new accent color, new font, new dependency, global client wrapper, or decorative animation.
- Buttons stay pill shaped; fields use 12-pixel radii; structural panels use 16 pixels; media uses 20 pixels on mobile and 24 pixels from `sm` upward.
- Preserve all current accessibility behavior, 44- to 48-pixel targets, focus styles, reduced-motion behavior, semantic HTML, and responsive layouts.
- Preserve mobile navigation, both before-and-after controls, testimonial controls/autoplay/pausing, quote form behavior, and sticky mobile contact-bar visibility.
- Keep below-the-fold image loading, explicit media dimensions/aspect ratios, and the page's current Client Component boundaries.
- Keep `/`, `/warm`, and `/bold` statically generated in the production build.

---

## File Structure

### Create

- `tests/visual-refinement.test.mjs`: source-level invariants for the approved neutral palette and the specific structural patterns being retired.

### Modify

- `app/layout.tsx`: align document canvas and browser theme color with the neutral homepage surface.
- `app/page.tsx`: update homepage/header/footer surfaces and footer hover treatment.
- `components/mobile-header-nav.tsx`: update menu panel and hover surfaces without changing behavior.
- `components/home-hero.tsx`: use the neutral alternate surface and simplify the assurance row.
- `components/services-section.tsx`: replace supporting cards with open service rows and remove decorative additional-service icon treatment.
- `components/proof-of-work.tsx`: use the stone surface and standardized media radii/shadow.
- `components/before-after.tsx`: align the light comparison label with the new canvas.
- `components/why-choose.tsx`: replace two matching panels with one green field and one open service list.
- `components/how-it-works.tsx`: replace cards and connector with a two-column editorial sequence.
- `components/home-testimonials.tsx`: align hover surface with the new palette.
- `components/testimonial-carousel.tsx`: remove decorative side previews and update the central review surface.
- `components/home-contact.tsx`: remove the decorative eyebrow and make the closing split one 16-pixel structural block.
- `components/quote-email-form.tsx`: make the light form a flush pane while preserving all behavior and controls.
- `docs/superpowers/plans/2026-08-12-visual-design-refinement-implementation.md`: track completed steps after verification.

No shared content type or data-flow change is required.

---

### Task 1: Neutral Surface Foundation and Hero Restraint

**Files:**
- Create: `tests/visual-refinement.test.mjs`
- Modify: `app/layout.tsx:6-40`
- Modify: `app/page.tsx:16-56`
- Modify: `components/mobile-header-nav.tsx:37-73`
- Modify: `components/home-hero.tsx:1-68`
- Modify: `components/services-section.tsx:10-80`
- Modify: `components/proof-of-work.tsx:8-29`
- Modify: `components/why-choose.tsx:36-80`
- Modify: `components/how-it-works.tsx:5-30`
- Modify: `components/home-testimonials.tsx:41-53`
- Modify: `components/testimonial-carousel.tsx:85-163`

**Interfaces:**
- Consumes: existing `homeHero`, `contact`, `MobileHeaderNav`, and `MobileContactBar` APIs without changes.
- Produces: the authoritative homepage surface tokens `#fcfbf8` and `#f2f1ec`; a neutral header/footer/menu; the same hero content and CTAs with a quieter assurance list.

- [ ] **Step 1: Add the failing palette and hero-structure test**

Create `tests/visual-refinement.test.mjs` with:

```js
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import test from "node:test"

const projectRoot = new URL("../", import.meta.url)
const readSource = (path) => readFile(new URL(path, projectRoot), "utf8")

const homepageFiles = [
  "app/layout.tsx",
  "app/page.tsx",
  "components/mobile-header-nav.tsx",
  "components/home-hero.tsx",
  "components/services-section.tsx",
  "components/proof-of-work.tsx",
  "components/before-after.tsx",
  "components/why-choose.tsx",
  "components/how-it-works.tsx",
  "components/home-testimonials.tsx",
  "components/testimonial-carousel.tsx",
  "components/home-contact.tsx",
  "components/quote-email-form.tsx",
]

test("homepage uses the approved neutral surfaces", async () => {
  const sources = await Promise.all(homepageFiles.map(readSource))
  const homepageSource = sources.join("\n")
  const page = await readSource("app/page.tsx")
  const hero = await readSource("components/home-hero.tsx")

  assert.doesNotMatch(homepageSource, /#f7f1e7/i)
  assert.doesNotMatch(homepageSource, /bg-gradient|linear-gradient|radial-gradient/i)
  assert.match(page, /bg-\[#fcfbf8\]/)
  assert.match(hero, /bg-\[#f2f1ec\]/)
})

test("hero assurances are one quiet list without repeated dividers", async () => {
  const hero = await readSource("components/home-hero.tsx")

  assert.match(hero, /aria-label="Service assurances"/)
  assert.doesNotMatch(hero, /border-r/)
  assert.doesNotMatch(hero, /<Check/)
})
```

- [ ] **Step 2: Run the focused test and verify it fails**

Run:

```bash
node --test tests/visual-refinement.test.mjs
```

Expected: FAIL because current homepage files contain `#f7f1e7`, the canvas is `#fffdf8`, and the hero reassurance items use repeated borders and `Check` icons.

- [ ] **Step 3: Apply the neutral document, header, footer, and menu surfaces**

In `app/layout.tsx`, update the viewport and HTML class exactly:

```tsx
export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#fcfbf8',
}

// Inside RootLayout:
<html
  lang="en"
  className={`${inter.variable} ${playfair.variable} ${poppins.variable} ${spaceGrotesk.variable} light bg-[#fcfbf8]`}
>
```

In `app/page.tsx`, change only the relevant surface classes:

```tsx
<main className="font-inter min-h-screen overflow-hidden bg-[#fcfbf8] text-[#30261f]">
  <header className="sticky top-0 z-50 border-b border-[#30261f]/8 bg-[#fcfbf8]/94 backdrop-blur-md">
```

```tsx
<footer className="bg-[#fcfbf8] py-7 sm:py-9">
```

Change the footer social hover class from `hover:bg-[#f7f1e7]` to `hover:bg-[#f2f1ec]`.

In `components/mobile-header-nav.tsx`, change the menu button and panel surfaces to `bg-[#fcfbf8]`, and change link hover to `hover:bg-[#f2f1ec]`. Keep all state, ARIA, focus, and Escape code unchanged.

Apply the remaining homepage palette mappings without changing structure yet:

```text
components/services-section.tsx
  bg-[#f7f1e7]/55 -> bg-[#f2f1ec]/55

components/proof-of-work.tsx
  bg-[#f7f1e7] -> bg-[#f2f1ec]

components/why-choose.tsx
  bg-[#f7f1e7]/55 -> bg-[#f2f1ec]/55

components/how-it-works.tsx
  bg-[#f7f1e7] -> bg-[#f2f1ec]
  ring-[#f7f1e7] -> ring-[#f2f1ec]

components/home-testimonials.tsx
  hover:bg-[#f7f1e7] -> hover:bg-[#f2f1ec]

components/testimonial-carousel.tsx
  bg-[#f7f1e7] -> bg-[#f2f1ec]
```

- [ ] **Step 4: Simplify the hero assurance row**

In `components/home-hero.tsx`, replace the imports and section surface:

```tsx
import Image from "next/image"
import { ArrowRight, Phone } from "lucide-react"

// Inside HomeHero:
<section id="top" className="bg-[#f2f1ec]">
```

Update the secondary CTA to use `bg-[#fcfbf8]/70 hover:bg-[#fcfbf8]`. Update the hero image container to `rounded-[1.25rem] sm:rounded-[1.5rem]` and use one restrained shadow:

```tsx
<div className="overflow-hidden rounded-[1.25rem] bg-[#d9cbbd] shadow-[0_20px_50px_rgba(48,38,31,0.12)] sm:rounded-[1.5rem]">
```

Replace the assurance list with:

```tsx
<ul
  aria-label="Service assurances"
  className="mt-5 flex min-h-11 items-center justify-between gap-3 border-t border-[#30261f]/10 pt-4 text-[10px] font-semibold leading-4 text-[#235b57] sm:mt-8 sm:min-h-12 sm:justify-start sm:gap-10 sm:pt-5 sm:text-xs"
>
  {homeHero.trustSignals.map((signal) => (
    <li key={signal}>{signal}</li>
  ))}
</ul>
```

- [ ] **Step 5: Run focused checks**

Run:

```bash
node --test tests/visual-refinement.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
```

Expected: both tests PASS and TypeScript exits 0.

- [ ] **Step 6: Commit the foundation**

```bash
git add tests/visual-refinement.test.mjs app/layout.tsx app/page.tsx components/mobile-header-nav.tsx components/home-hero.tsx components/services-section.tsx components/proof-of-work.tsx components/why-choose.tsx components/how-it-works.tsx components/home-testimonials.tsx components/testimonial-carousel.tsx
git commit -m "feat: establish refined homepage surfaces"
```

---

### Task 2: Open, Asymmetric Services Composition

**Files:**
- Modify: `tests/visual-refinement.test.mjs`
- Modify: `components/services-section.tsx:1-90`

**Interfaces:**
- Consumes: `homeServices.featured`, `homeServices.supporting`, and `homeServices.additional` without content or type changes.
- Produces: one contained featured-service field, four open supporting-service rows, and one unboxed additional-services closing row with the existing contact CTA.

- [ ] **Step 1: Add the failing services-structure test**

Append to `tests/visual-refinement.test.mjs`:

```js
test("services use open rows instead of a repeated card grid", async () => {
  const services = await readSource("components/services-section.tsx")

  assert.doesNotMatch(services, /What we do/)
  assert.doesNotMatch(services, /AdditionalIcon/)
  assert.match(services, /data-service-list/)
  assert.match(services, /border-b border-\[#30261f\]\/10/)
  assert.match(services, /lg:grid-cols-\[0\.86fr_1\.14fr\]/)
})
```

- [ ] **Step 2: Run the focused test and verify it fails**

Run:

```bash
node --test tests/visual-refinement.test.mjs
```

Expected: the new services test FAILS because the eyebrow, `AdditionalIcon`, and rounded supporting cards still exist.

- [ ] **Step 3: Replace the services component with the approved composition**

Replace `components/services-section.tsx` with:

```tsx
import { ArrowRight } from "lucide-react"

import { homeServices } from "@/lib/content"

export function ServicesSection() {
  const FeaturedIcon = homeServices.featured.icon

  return (
    <section id="services" className="bg-[#fcfbf8] py-16 sm:py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-3xl">
          <h2 className="font-poppins text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-4xl lg:text-5xl">
            One trusted team for the work your home needs
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-7 text-[#6f6258]">
            Painting is our specialty, backed by reliable repairs and maintenance for the rest of your home.
          </p>
        </div>

        <div className="mt-9 grid gap-8 sm:mt-12 lg:grid-cols-[0.86fr_1.14fr] lg:gap-12">
          <article className="flex min-h-72 flex-col justify-between rounded-2xl bg-[#235b57] p-6 text-[#fcfbf8] sm:min-h-88 sm:p-8 lg:min-h-104 lg:p-10">
            <FeaturedIcon
              className="h-7 w-7 text-[#e8b39f]"
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <div className="mt-12 max-w-md">
              <h3 className="font-poppins text-2xl font-semibold leading-tight tracking-[-0.025em] sm:text-4xl">
                {homeServices.featured.title}
              </h3>
              <p className="mt-4 max-w-sm text-base leading-7 text-[#fcfbf8]/72">
                {homeServices.featured.description}
              </p>
            </div>
          </article>

          <div data-service-list className="grid border-t border-[#30261f]/10 sm:grid-cols-2">
            {homeServices.supporting.map((service, index) => {
              const ServiceIcon = service.icon

              return (
                <article
                  key={service.title}
                  className={`border-b border-[#30261f]/10 py-6 sm:min-h-48 sm:p-7 ${
                    index % 2 === 1 ? "sm:border-l sm:border-[#30261f]/10" : ""
                  }`}
                >
                  <ServiceIcon
                    className="h-5 w-5 text-[#b85f42]"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <h3 className="font-poppins mt-6 text-[1.1875rem] font-semibold leading-tight tracking-[-0.02em] text-[#30261f] sm:text-[1.375rem]">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[#6f6258] sm:mt-3">
                    {service.description}
                  </p>
                </article>
              )
            })}
          </div>
        </div>

        <article className="mt-8 grid items-center gap-5 border-t border-[#30261f]/12 pt-7 sm:grid-cols-[1fr_auto] sm:pt-8 lg:ml-[calc(43%+1.5rem)]">
          <div>
            <h3 className="font-poppins text-xl font-semibold tracking-[-0.02em] text-[#30261f] sm:text-2xl">
              {homeServices.additional.title}
            </h3>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6f6258]">
              {homeServices.additional.description}
            </p>
          </div>
          <a
            href="#contact"
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[#30261f]/12 bg-[#fcfbf8] px-5 text-sm font-semibold text-[#235b57] transition-colors hover:border-[#235b57]/30 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235b57] sm:w-auto"
          >
            Get a Free Quote
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </article>
      </div>
    </section>
  )
}
```

- [ ] **Step 4: Run focused checks**

Run:

```bash
node --test tests/visual-refinement.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
```

Expected: all visual-refinement tests PASS and TypeScript exits 0.

- [ ] **Step 5: Commit the services composition**

```bash
git add tests/visual-refinement.test.mjs components/services-section.tsx
git commit -m "feat: open up the services composition"
```

---

### Task 3: Portfolio Surface, Architectural Trust, and Editorial Process

**Files:**
- Modify: `tests/visual-refinement.test.mjs`
- Modify: `components/proof-of-work.tsx:8-79`
- Modify: `components/before-after.tsx:88-89`
- Modify: `components/why-choose.tsx:1-95`
- Modify: `components/how-it-works.tsx:1-45`

**Interfaces:**
- Consumes: existing `proofOfWork`, `homeTrust`, `homeProcessSteps`, and `BeforeAfter` props without changes.
- Produces: the stone portfolio surface, one green trust field paired with an open trust list, and a non-card process sequence.

- [ ] **Step 1: Add failing trust and process structure tests**

Append to `tests/visual-refinement.test.mjs`:

```js
test("trust uses one green field and one open list", async () => {
  const trust = await readSource("components/why-choose.tsx")

  assert.doesNotMatch(trust, /panels\.map/)
  assert.doesNotMatch(trust, /rounded-full/)
  assert.match(trust, /md:border-l/)
  assert.match(trust, /homeTrust\.craftsmanship\.map/)
  assert.match(trust, /homeTrust\.service\.map/)
})

test("process uses open numbered rows instead of cards", async () => {
  const process = await readSource("components/how-it-works.tsx")

  assert.doesNotMatch(process, /rounded-2xl/)
  assert.doesNotMatch(process, /left-\[12\.5%\]/)
  assert.match(process, /lg:grid-cols-\[0\.72fr_1\.28fr\]/)
  assert.match(process, /border-b border-\[#30261f\]\/12/)
})
```

- [ ] **Step 2: Run the focused test and verify it fails**

Run:

```bash
node --test tests/visual-refinement.test.mjs
```

Expected: the new trust and process tests FAIL against the two-panel trust map and numbered-card process layout.

- [ ] **Step 3: Align the portfolio with the neutral system**

In `components/proof-of-work.tsx`:

- keep the Task 1 section background `bg-[#f2f1ec]`;
- change the featured comparison shadow to `shadow-[0_22px_54px_rgba(48,38,31,0.11)]`;
- keep media radii `rounded-[1.25rem] sm:rounded-[1.5rem]`;
- keep the supporting figures unboxed, lazy loaded, and in their current desktop grid/mobile rail.

In `components/before-after.tsx`, change the light `After` label surface from `bg-[#fffdf8]/90` to `bg-[#fcfbf8]/92`. Do not change pointer, touch, keyboard, image loading, or slider semantics.

- [ ] **Step 4: Replace the trust section with one field and one open list**

Replace `components/why-choose.tsx` with:

```tsx
import { Check } from "lucide-react"

import { homeTrust } from "@/lib/content"

export function WhyChoose() {
  return (
    <section className="bg-[#fcfbf8] py-16 sm:py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl">
          <h2 className="font-poppins text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-4xl lg:text-5xl">
            Why Choose UZCASA
          </h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-[#6f6258]">
            Thoughtful work, clear communication, and respect for your home from start to finish.
          </p>
        </div>

        <div className="mt-9 grid gap-8 sm:mt-12 md:grid-cols-2 md:gap-0">
          <article className="rounded-2xl bg-[#235b57] p-6 text-[#fcfbf8] sm:p-8 lg:p-10">
            <p className="text-sm font-semibold text-[#e8b39f]">Craftsmanship</p>
            <ul className="mt-4">
              {homeTrust.craftsmanship.map((item, index) => (
                <li
                  key={item.title}
                  className={`grid grid-cols-[auto_1fr] gap-3 py-4 sm:gap-4 sm:py-5 ${
                    index === 0 ? "" : "border-t border-[#fcfbf8]/12"
                  }`}
                >
                  <Check className="mt-1 h-4 w-4 text-[#e8b39f]" strokeWidth={1.8} aria-hidden="true" />
                  <div>
                    <h3 className="font-poppins text-[1.0625rem] font-semibold tracking-[-0.015em] sm:text-lg">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-6 text-[#fcfbf8]/72 sm:mt-2">
                      {item.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </article>

          <article className="border-t border-[#30261f]/12 pt-7 md:border-l md:border-t-0 md:py-4 md:pl-10 lg:pl-14">
            <p className="text-sm font-semibold text-[#b85f42]">Service</p>
            <ul className="mt-4">
              {homeTrust.service.map((item, index) => (
                <li
                  key={item.title}
                  className={`grid grid-cols-[auto_1fr] gap-3 py-4 sm:gap-4 sm:py-5 ${
                    index === 0 ? "" : "border-t border-[#30261f]/10"
                  }`}
                >
                  <Check className="mt-1 h-4 w-4 text-[#b85f42]" strokeWidth={1.8} aria-hidden="true" />
                  <div>
                    <h3 className="font-poppins text-[1.0625rem] font-semibold tracking-[-0.015em] text-[#30261f] sm:text-lg">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-6 text-[#6f6258] sm:mt-2">
                      {item.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 5: Replace process cards with an editorial sequence**

Replace `components/how-it-works.tsx` with:

```tsx
import { homeProcessSteps } from "@/lib/content"

export function HowItWorks() {
  return (
    <section id="process" className="bg-[#f2f1ec] py-16 sm:py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16 lg:px-10">
        <div className="max-w-xl">
          <h2 className="font-poppins text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-4xl lg:text-5xl">
            How It Works
          </h2>
          <p className="mt-5 max-w-md text-base leading-7 text-[#6f6258]">
            Four clear steps keep your project simple from first call to finished result.
          </p>
        </div>

        <ol className="border-t border-[#30261f]/12">
          {homeProcessSteps.map((step) => (
            <li
              key={step.step}
              className="grid grid-cols-[2.5rem_1fr] gap-4 border-b border-[#30261f]/12 py-6 sm:grid-cols-[3rem_0.8fr_1.2fr] sm:items-start sm:gap-6 sm:py-7"
            >
              <span aria-hidden="true" className="font-poppins text-sm font-semibold text-[#b85f42]">
                {step.step.padStart(2, "0")}
              </span>
              <h3 className="font-poppins text-lg font-semibold leading-tight tracking-[-0.02em] text-[#30261f] sm:text-xl">
                {step.title}
              </h3>
              <p className="col-start-2 mt-1 text-sm leading-6 text-[#6f6258] sm:col-start-auto sm:mt-0">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
```

- [ ] **Step 6: Run focused and behavior checks**

Run:

```bash
node --test tests/visual-refinement.test.mjs
node --experimental-strip-types --test tests/mobile-contact.test.mjs tests/quote-email.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
```

Expected: visual invariants PASS, all six existing behavior tests PASS, and TypeScript exits 0.

- [ ] **Step 7: Commit the evidence and trust sections**

```bash
git add tests/visual-refinement.test.mjs components/proof-of-work.tsx components/before-after.tsx components/why-choose.tsx components/how-it-works.tsx
git commit -m "feat: refine work trust and process layouts"
```

---

### Task 4: Focused Testimonial and Unified Contact Close

**Files:**
- Modify: `tests/visual-refinement.test.mjs`
- Modify: `components/home-testimonials.tsx:14-63`
- Modify: `components/testimonial-carousel.tsx:65-104, 365-439`
- Modify: `components/home-contact.tsx:13-81`
- Modify: `components/quote-email-form.tsx:31-98`

**Interfaces:**
- Consumes: existing `TestimonialCarousel` props, `HomeTestimonial`, `contact`, `homeContact`, `QuoteEmailForm` props, and `buildQuoteMailto` behavior unchanged.
- Produces: one central testimonial composition without decorative side previews and a single continuous dark/light contact split without a floating form card.

- [ ] **Step 1: Add failing testimonial and contact structure tests**

Append to `tests/visual-refinement.test.mjs`:

```js
test("testimonial carousel has no decorative side previews", async () => {
  const carousel = await readSource("components/testimonial-carousel.tsx")

  assert.doesNotMatch(carousel, /function ReviewPreview/)
  assert.doesNotMatch(carousel, /side="previous"/)
  assert.doesNotMatch(carousel, /side="next"/)
  assert.match(carousel, /lg:max-w-6xl/)
})

test("contact form is a flush pane inside one structural block", async () => {
  const contact = await readSource("components/home-contact.tsx")
  const form = await readSource("components/quote-email-form.tsx")

  assert.doesNotMatch(contact, /homeContact\.eyebrow/)
  assert.match(contact, /rounded-2xl/)
  assert.doesNotMatch(form, /m-1\.5|sm:m-3|rounded-\[1\.25rem\]|sm:rounded-\[1\.5rem\]/)
  assert.match(form, /bg-\[#fcfbf8\]/)
  assert.match(form, /lg:border-l/)
})
```

- [ ] **Step 2: Run the focused test and verify it fails**

Run:

```bash
node --test tests/visual-refinement.test.mjs
```

Expected: the new tests FAIL because the preview component and inset form container still exist.

- [ ] **Step 3: Remove decorative carousel previews without changing state behavior**

In `components/testimonial-carousel.tsx`:

1. Delete the complete `ReviewPreview` function.
2. Keep the Task 1 `ReviewSlide` article surface `bg-[#f2f1ec]`.
3. Replace the carousel media wrapper with:

```tsx
<div className="relative overflow-hidden py-5 sm:py-9">
  <div className="relative mx-auto lg:max-w-6xl">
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
        className={`col-start-1 row-start-1 ${transitioning ? "pointer-events-none" : ""}`}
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
          onComparisonInteractionStart={() => setComparisonInteracting(true)}
          onComparisonInteractionEnd={() => setComparisonInteracting(false)}
        />
      </div>
    </div>
  </div>
</div>
```

Keep all state variables, timers, reduced-motion handling, navigation, live announcements, focus/hover pause, and before-and-after interaction pause unchanged. Delete the now-unused `previewBaseIndex`, `previousIndex`, and `nextIndex` declarations.

In `components/home-testimonials.tsx`, retain the Task 1 `hover:bg-[#f2f1ec]` treatment. Keep the section, copy, disclaimer, and optional Google actions unchanged.

- [ ] **Step 4: Make contact one continuous structural block**

In `components/home-contact.tsx`:

- change the outer container to `rounded-2xl` at all breakpoints;
- keep the dark surface, split grid, contact details, and social destinations;
- delete the rendered eyebrow paragraph;
- change the `Follow UZCASA` label to `className="text-sm font-semibold text-[#fcfbf8]/62"` so it reads as a subsection label rather than another wide-tracked eyebrow;
- keep phone, email, and social target sizes and focus styles unchanged.

The opening structure must be:

```tsx
<section id="contact" className="scroll-mt-18 bg-[#fcfbf8] px-3 pb-3 sm:px-8 sm:pb-8">
  <div className="mx-auto max-w-7xl overflow-hidden rounded-2xl bg-[#30261f] text-[#fcfbf8]">
    <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
      <div className="p-6 sm:p-12 lg:p-14">
        <h2 className="font-poppins text-balance text-[2rem] font-semibold leading-tight tracking-[-0.025em] sm:text-5xl">
          {homeContact.title}
        </h2>
```

In `components/quote-email-form.tsx`, change only the form container class to:

```tsx
className="bg-[#fcfbf8] p-5 text-[#30261f] sm:p-9 lg:border-l lg:border-[#30261f]/10 lg:p-12"
```

Keep the form ID, accessible label, submit handler, controls, validation attributes, field order, CTA, and note unchanged.

- [ ] **Step 5: Run all focused checks**

Run:

```bash
node --test tests/visual-refinement.test.mjs
node --experimental-strip-types --test tests/mobile-contact.test.mjs tests/quote-email.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
```

Expected: all visual tests PASS, all six behavior tests PASS, and TypeScript exits 0.

- [ ] **Step 6: Commit the testimonial and contact close**

```bash
git add tests/visual-refinement.test.mjs components/home-testimonials.tsx components/testimonial-carousel.tsx components/home-contact.tsx components/quote-email-form.tsx
git commit -m "feat: focus reviews and unify contact close"
```

---

### Task 5: Production Build and Full Visual Acceptance Audit

**Files:**
- Modify only if a verified regression is found: files changed in Tasks 1-4
- Modify: `docs/superpowers/plans/2026-08-12-visual-design-refinement-implementation.md`

**Interfaces:**
- Consumes: complete refined homepage and all preserved interactive components.
- Produces: verified production output, clean responsive screenshots, a completed plan checklist, and a clean Git worktree.

- [ ] **Step 1: Run the complete reproducible source audit**

Run:

```bash
node --test tests/visual-refinement.test.mjs
node --experimental-strip-types --test tests/mobile-contact.test.mjs tests/quote-email.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
git diff --check
```

Expected: every test passes, TypeScript exits 0, and `git diff --check` prints no errors.

- [ ] **Step 2: Build the production site**

Run:

```bash
npm run build -- --webpack
```

Expected:

- compilation succeeds;
- `/`, `/warm`, and `/bold` appear as statically generated routes;
- no runtime or type validation error appears.

If Next.js regenerates untracked `next-env.d.ts`, remove only that generated untracked file with `apply_patch`; do not remove any tracked user file.

- [ ] **Step 3: Start a fresh production preview**

Stop only the known UZCASA preview process bound to `127.0.0.1:3011`, then run:

```bash
npm run start -- --hostname 127.0.0.1 --port 3011
```

Expected: Next.js reports `Ready` and serves `http://127.0.0.1:3011/`.

- [ ] **Step 4: Verify the complete desktop composition at 1280x900**

Open `http://127.0.0.1:3011/` in the in-app browser at 1280x900 and capture a full-page screenshot.

Verify:

- canvas and alternate sections read as neutral ivory and stone;
- the hero remains a compact split with the same image, copy, and CTAs;
- hero assurances are one quiet row without cells or repeated dividers;
- Services uses one green field, open service rows, and one closing additional-services row;
- Proof of Work remains the strongest image-led section and all project images load;
- Why Choose uses one green field and one open list;
- How It Works uses a left heading and right vertical sequence;
- only one testimonial is visually presented, with no faded side cards;
- Contact is one continuous dark/light block with a flush form pane;
- footer remains compact;
- no gradient, decorative badge, unnecessary icon circle, or new animation is visible;
- there is no horizontal overflow.

- [ ] **Step 5: Verify mobile composition at 320x720 and 390x844**

At each width, capture the hero and one full-page screenshot.

Verify:

- mobile navigation still opens/closes, exposes `aria-expanded`, closes on Escape, and returns focus;
- hero copy and CTAs keep their approved responsive behavior;
- assurance labels fit without clipping;
- Services supporting items read as open rows, not repeated cards;
- the project rail scrolls horizontally and retains a next-item peek;
- both before-and-after sliders remain 48 pixels and respond to arrow keys;
- Why Choose stacks the green field above the open list;
- Process is a single open sequence with no cards;
- testimonial controls remain at least 44 pixels;
- contact form fields remain at least 48 pixels and the form pane is visually continuous;
- sticky Call and Get a Quote actions remain at least 46 pixels in the 56-pixel bar, hide over hero/contact, and show between them;
- no horizontal overflow or covered content appears.

- [ ] **Step 6: Verify the tablet transition at 768x1024**

At 768x1024, verify the desktop navigation is active, the mobile menu and sticky contact bar are hidden, Services and Why Choose use their intended two-column transitions, the project rail is a static grid, Process remains readable, and there is no horizontal overflow.

- [ ] **Step 7: Regression-test interactive behavior**

In the browser:

1. Move the featured portfolio slider with pointer and keyboard.
2. Click testimonial Next and verify a smooth transition to the next named review.
3. Focus and move the testimonial comparison slider, wait longer than 7 seconds, and verify autoplay remains paused while focus is within the carousel.
4. Toggle Pause/Play and verify its accessible label and `aria-pressed` state.
5. Submit the empty quote form and verify native focus lands on `name` with `name`, `phone`, and `project` invalid.
6. Verify phone links resolve to `tel:+16175711114` and quote links resolve to `#contact`.
7. Open `/warm` and `/bold`; verify both render without an application error or horizontal overflow.

- [ ] **Step 8: Fix any verified visual or responsive regressions**

Use this bounded correction table and edit only the smallest responsible component with `apply_patch`:

| Verified issue | Allowed correction |
| --- | --- |
| Horizontal overflow | Correct the responsible grid minimum, gap, negative margin, or fixed width; do not hide overflow on a new ancestor. |
| Target below 44 pixels | Use `h-11`, `min-h-11`, or `min-h-12` on the responsible interactive element. |
| CTA label wrap | Adjust its grid fraction or horizontal padding while preserving the label. |
| Section rhythm mismatch | Adjust only that section's `gap`, `mt`, `pt`, or `pb` utilities within the existing 64/80/112-pixel rhythm. |
| Image crop regression | Adjust `object-position` or the existing aspect utility; do not replace the image. |
| Carousel transition regression | Restore the prior state/timer code and limit changes to preview markup and wrapper width. |
| Contact or menu behavior regression | Restore the prior event/observer code and keep only approved class changes. |

After any correction, repeat Steps 1, 2, and the affected viewport or interaction check. Do not broaden the redesign or change copy to hide a layout problem.

- [ ] **Step 9: Complete the plan checklist and commit the audit**

Change every checkbox in this file from `[ ]` to `[x]`, then run:

```bash
git add docs/superpowers/plans/2026-08-12-visual-design-refinement-implementation.md
git commit -m "docs: complete visual refinement plan"
git status --short
```

Expected: the plan commit succeeds and `git status --short` is empty.

---

## Final Acceptance Summary

The implementation is complete only when all of the following are proven:

- the approved neutral palette is present and `#f7f1e7` is absent from homepage visual source files;
- all seven section layout families match the design specification;
- repeated rounded supporting cards, testimonial side previews, decorative contact eyebrow, and floating form shell are removed;
- all existing content, contact values, anchor destinations, and interaction behavior remain intact;
- no new dependency, font, animation library, or global Client Component is introduced;
- source invariants, six behavior tests, TypeScript, and production build pass;
- full browser checks pass at 320, 390, 768, and 1280 widths with no horizontal overflow;
- `/warm` and `/bold` remain buildable and renderable;
- the Git worktree is clean.
