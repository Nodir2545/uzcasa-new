# UZCASA Trust and Process Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the root homepage's unsupported trust claims and generic process wording with the approved two-part promise and connected four-step homeowner journey.

**Architecture:** Add root-specific typed trust and process content to `lib/content.ts`, create two focused Server Components, and replace only the inline root trust and process sections in `app/page.tsx`. Preserve the shared `whyChoose`, `steps`, and `stats` exports used by `/warm` and `/bold`.

**Tech Stack:** Next.js 16 App Router, React 19 Server Components, TypeScript 5.7, Tailwind CSS 4, existing Lucide icons.

## Global Constraints

- Use the exact copy approved in `docs/superpowers/specs/2026-08-11-trust-process-design.md`.
- Remove the four placeholder statistics and all unsupported root claims about licensing, insurance, ratings, project counts, years in business, guarantees, and vetted crews.
- Render exactly six trust qualities grouped as three Craftsmanship items and three Service items.
- Render exactly four process steps in the approved order.
- Preserve `id="process"`.
- Preserve the existing paper, cream, teal, terracotta, and warm-ink palette.
- Preserve Poppins for headings and Inter for body copy.
- Keep both new sections as Server Components with no client state or automatic motion.
- Reuse the existing Lucide package with no new dependency.
- Add no image, video, statistic, badge, testimonial, accordion, tab, carousel, or modal.
- Keep `/warm` and `/bold` unchanged by preserving the shared `whyChoose`, `steps`, and `stats` exports.
- Introduce no visible em-dash or en-dash characters in the two sections.
- Prevent horizontal overflow at 320 and 390 pixels wide.

---

### Task 1: Add root-specific trust and process content

**Files:**
- Modify: `lib/content.ts`

**Interfaces:**
- Consumes: no new dependencies
- Produces: `TrustPoint`, `HomeTrustContent`, `homeTrust`, `HomeProcessStep`, and `homeProcessSteps`

- [ ] **Step 1: Add the approved typed content**

Insert this block immediately after the existing `steps` export and before `Testimonial`:

```ts
export type TrustPoint = {
  title: string
  description: string
}

export type HomeTrustContent = {
  craftsmanship: [TrustPoint, TrustPoint, TrustPoint]
  service: [TrustPoint, TrustPoint, TrustPoint]
}

export const homeTrust: HomeTrustContent = {
  craftsmanship: [
    {
      title: "Quality Workmanship",
      description:
        "Careful preparation and solid finishes designed to look right and hold up.",
    },
    {
      title: "Attention to Detail",
      description:
        "Edges, surfaces, and final touch-ups receive the same close care.",
    },
    {
      title: "Clean & Respectful Work",
      description:
        "We protect your space, work neatly, and clean up when the job is done.",
    },
  ],
  service: [
    {
      title: "Reliable Communication",
      description:
        "Clear updates keep you informed before, during, and after the work.",
    },
    {
      title: "Flexible Maintenance Services",
      description:
        "One trusted team can handle painting, repairs, upkeep, and smaller home projects.",
    },
    {
      title: "Customer Satisfaction",
      description:
        "We review the finished work with you and address any final details.",
    },
  ],
}

export type HomeProcessStep = {
  step: string
  title: string
  description: string
}

export const homeProcessSteps: [
  HomeProcessStep,
  HomeProcessStep,
  HomeProcessStep,
  HomeProcessStep,
] = [
  {
    step: "1",
    title: "Contact Us",
    description: "Tell us what your home needs and ask any questions.",
  },
  {
    step: "2",
    title: "Get a Free Estimate",
    description:
      "We review the work and provide a clear, no-obligation estimate.",
  },
  {
    step: "3",
    title: "Schedule the Work",
    description: "Choose a time that works, then we confirm the plan.",
  },
  {
    step: "4",
    title: "Enjoy the Finished Result",
    description:
      "We complete the work, clean up, and review the result with you.",
  },
]
```

Expected: all approved root copy is represented in exact typed tuples, while the existing shared exports remain unchanged.

- [ ] **Step 2: Run the TypeScript check**

Run:

```bash
./node_modules/.bin/tsc --noEmit --incremental false
```

Expected: exit code `0`.

---

### Task 2: Build the Why Choose UZCASA Server Component

**Files:**
- Create: `components/why-choose.tsx`

**Interfaces:**
- Consumes: `homeTrust` from `lib/content.ts` and the existing Lucide `Check` icon
- Produces: `WhyChoose`, a root-page Server Component with two promise panels

- [ ] **Step 1: Create the complete component**

Create `components/why-choose.tsx` with this content:

```tsx
import { Check } from "lucide-react"

import { homeTrust } from "@/lib/content"

export function WhyChoose() {
  const panels = [
    {
      label: "Craftsmanship",
      items: homeTrust.craftsmanship,
      dark: true,
    },
    {
      label: "Service",
      items: homeTrust.service,
      dark: false,
    },
  ] as const

  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl">
          <h2 className="font-poppins text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-5xl">
            Why Choose UZCASA
          </h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-[#6f6258]">
            Thoughtful work, clear communication, and respect for your home from start to finish.
          </p>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {panels.map((panel) => (
            <article
              key={panel.label}
              className={`rounded-3xl border p-7 sm:p-8 lg:p-10 ${
                panel.dark
                  ? "border-[#235b57] bg-[#235b57] text-[#fffdf8]"
                  : "border-[#30261f]/8 bg-[#f7f1e7]/55 text-[#30261f]"
              }`}
            >
              <p
                className={`text-xs font-semibold uppercase tracking-[0.18em] ${
                  panel.dark ? "text-[#e8b39f]" : "text-[#b85f42]"
                }`}
              >
                {panel.label}
              </p>
              <ul className="mt-5">
                {panel.items.map((item, index) => (
                  <li
                    key={item.title}
                    className={`grid grid-cols-[auto_1fr] gap-4 py-5 ${
                      index === 0
                        ? ""
                        : panel.dark
                          ? "border-t border-[#fffdf8]/12"
                          : "border-t border-[#30261f]/10"
                    }`}
                  >
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-full ${
                        panel.dark
                          ? "border border-[#fffdf8]/15 bg-[#fffdf8]/8 text-[#e8b39f]"
                          : "bg-[#b85f42]/10 text-[#b85f42]"
                      }`}
                    >
                      <Check className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-poppins text-lg font-semibold tracking-[-0.015em]">
                        {item.title}
                      </h3>
                      <p
                        className={`mt-2 text-sm leading-6 ${
                          panel.dark ? "text-[#fffdf8]/72" : "text-[#6f6258]"
                        }`}
                      >
                        {item.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
```

Expected:

- One clear section heading with no eyebrow
- One teal Craftsmanship panel and one cream Service panel
- Three semantic trust entries per panel
- No statistics, badges, CTA, image, or client directive

- [ ] **Step 2: Run the TypeScript check**

Run:

```bash
./node_modules/.bin/tsc --noEmit --incremental false
```

Expected: exit code `0`.

---

### Task 3: Build the connected How It Works Server Component

**Files:**
- Create: `components/how-it-works.tsx`

**Interfaces:**
- Consumes: `homeProcessSteps` from `lib/content.ts`
- Produces: `HowItWorks`, a root-page Server Component with `id="process"`

- [ ] **Step 1: Create the complete component**

Create `components/how-it-works.tsx` with this content:

```tsx
import { homeProcessSteps } from "@/lib/content"

export function HowItWorks() {
  return (
    <section id="process" className="bg-[#f7f1e7] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl">
          <h2 className="font-poppins text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-5xl">
            How It Works
          </h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-[#6f6258]">
            Four clear steps keep your project simple from first call to finished result.
          </p>
        </div>

        <ol className="relative mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-0">
          <span
            aria-hidden="true"
            className="absolute left-[12.5%] right-[12.5%] top-6 hidden h-px bg-[#30261f]/14 lg:block"
          />
          {homeProcessSteps.map((step) => (
            <li key={step.step} className="relative lg:text-center">
              <span
                aria-hidden="true"
                className="font-poppins flex h-12 w-12 items-center justify-center rounded-full bg-[#b85f42] text-sm font-semibold text-white ring-8 ring-[#f7f1e7] lg:mx-auto"
              >
                {step.step}
              </span>
              <h3 className="font-poppins mt-6 text-xl font-semibold tracking-[-0.02em] text-[#30261f] sm:text-2xl">
                {step.title}
              </h3>
              <p className="mt-3 max-w-xs text-sm leading-6 text-[#6f6258] lg:mx-auto">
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

Expected:

- Stable `#process` navigation target
- Semantic ordered list with four approved steps
- One desktop-only connector line
- Two-column tablet and one-column mobile fallbacks without connector lines
- No cards, motion, or client directive

- [ ] **Step 2: Run the TypeScript check**

Run:

```bash
./node_modules/.bin/tsc --noEmit --incremental false
```

Expected: exit code `0`.

---

### Task 4: Integrate and verify both root sections

**Files:**
- Modify: `app/page.tsx`
- Modify: `docs/superpowers/plans/2026-08-11-trust-process-implementation.md`

**Interfaces:**
- Consumes: `WhyChoose` and `HowItWorks`
- Produces: the approved root trust and process flow while preserving all unrelated sections and alternate routes

- [ ] **Step 1: Replace the inline root sections**

Use this import structure at the top of `app/page.tsx`:

```tsx
import { testimonials, contact } from "@/lib/content"
import { HomeHero } from "@/components/home-hero"
import { ServicesSection } from "@/components/services-section"
import { ProofOfWork } from "@/components/proof-of-work"
import { WhyChoose } from "@/components/why-choose"
import { HowItWorks } from "@/components/how-it-works"
import { Phone, Mail, Star, ArrowRight } from "lucide-react"
```

Delete the unused root `palette` constant and `SectionIntro` helper.

Replace the inline trust and process sections between `<ProofOfWork />` and the reviews section with:

```tsx
<WhyChoose />

<HowItWorks />
```

Expected: `app/page.tsx` no longer imports or maps `whyChoose`, `steps`, or `stats`, and every unrelated section remains unchanged.

- [ ] **Step 2: Verify exact scope and unsupported-claim removal**

Run:

```bash
rg -n "WhyChoose|HowItWorks|whyChoose|steps|stats|500\+|12yrs|4\.9|100%|Licensed|Insured|Guarantee|vetted" app/page.tsx components/why-choose.tsx components/how-it-works.tsx
rg -n "—|–" components/why-choose.tsx components/how-it-works.tsx
git diff --check
```

Expected:

- `WhyChoose` and `HowItWorks` are imported and rendered once.
- Shared placeholder imports and unsupported claims are absent from the root page and new components.
- The dash-character scan returns no matches.
- `git diff --check` returns no output.

- [ ] **Step 3: Run production verification**

Run:

```bash
./node_modules/.bin/tsc --noEmit --incremental false
npm run build -- --webpack
```

Expected: both commands exit with code `0`, and the build lists `/`, `/warm`, and `/bold` as successfully generated routes.

- [ ] **Step 4: Review required breakpoints and routes**

Run the production server and use the in-app browser to verify:

- Desktop at 1280 by 800: two equal trust panels and four connected process columns
- Tablet at 768 by 900: two trust panels, two process columns, no connector line
- Mobile at 390 by 844: stacked trust panels and four ordered process steps with no horizontal overflow
- Narrow mobile at 320 by 720: no clipped titles, copy, markers, or horizontal overflow
- Root DOM: exactly six trust item headings and four process item headings in the approved order
- Root visible copy: none of the four placeholder statistics or unsupported trust claims
- `/warm` and `/bold`: routes load and retain their existing trust and process content
- Console: no runtime errors or warnings

Expected: every breakpoint, content check, and route satisfies the approved specification.

- [ ] **Step 5: Mark the plan complete and commit the implementation**

Change each task checkbox in this plan from `[ ]` to `[x]`, then run:

```bash
git add app/page.tsx components/why-choose.tsx components/how-it-works.tsx lib/content.ts docs/superpowers/plans/2026-08-11-trust-process-implementation.md
git commit -m "feat: strengthen homepage trust and process"
```

Expected: the commit contains only the plan, root-specific content, the two new components, and root integration.
