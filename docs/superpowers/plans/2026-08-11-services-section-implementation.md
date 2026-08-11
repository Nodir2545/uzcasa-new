# UZCASA Services Section Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the root homepage's generic six-card Services grid with the approved hierarchy: one dominant painting feature, four compact supporting services, and one full-width additional-services closer.

**Architecture:** Add root-specific typed service content to `lib/content.ts`, build a focused `ServicesSection` Server Component, and replace only the inline root Services markup in `app/page.tsx`. Preserve the shared `services` export and the `/warm` and `/bold` layouts.

**Tech Stack:** Next.js 16 App Router, React 19 Server Components, TypeScript 5.7, Tailwind CSS 4, existing Lucide icons.

## Global Constraints

- Preserve the root section anchor as `id="services"`.
- Preserve the existing paper, cream, teal, terracotta, and warm-ink palette.
- Preserve Poppins for service headings and Inter for body copy.
- Use the exact copy approved in `docs/superpowers/specs/2026-08-11-services-section-design.md`.
- Keep `Interior & Exterior Painting` as the dominant service.
- Render exactly four supporting services and one additional-services closer.
- Keep the root section as a Server Component with no client state or automatic motion.
- Reuse the existing Lucide icon package with `strokeWidth={1.6}`.
- Add no image, video, dependency, accordion, filter, carousel, or modal.
- Keep `/warm` and `/bold` unchanged by preserving the existing `services` export.
- Introduce no visible em-dash or en-dash characters in the Services section.
- Prevent horizontal overflow at 320 and 390 pixels wide.

---

### Task 1: Add root-specific typed service content

**Files:**
- Modify: `lib/content.ts`

**Interfaces:**
- Consumes: existing `Service` type and existing Lucide icon imports
- Produces: `HomeServicesContent` and `homeServices`

- [x] **Step 1: Add the root service content structure**

Insert this block immediately after the existing `services` export and before `HomeHeroContent`:

```ts
export type HomeServicesContent = {
  featured: Service
  supporting: [Service, Service, Service, Service]
  additional: Service
}

export const homeServices: HomeServicesContent = {
  featured: {
    title: "Interior & Exterior Painting",
    description:
      "Crisp, durable finishes for rooms, trim, siding, and complete exteriors.",
    icon: Paintbrush,
  },
  supporting: [
    {
      title: "Decorative / Tile Painting",
      description:
        "Custom-painted tile and decorative details for kitchens, baths, and accent spaces.",
      icon: Grid2x2,
    },
    {
      title: "Drywall Repair",
      description:
        "Holes, cracks, and damaged surfaces repaired and blended for a smooth finish.",
      icon: Hammer,
    },
    {
      title: "Pressure Washing",
      description:
        "Siding, patios, walkways, and driveways cleaned with professional equipment.",
      icon: Droplets,
    },
    {
      title: "Home Maintenance",
      description:
        "Reliable touch-ups, seasonal upkeep, and practical repairs that keep your home cared for.",
      icon: Wrench,
    },
  ],
  additional: {
    title: "Other Home Improvement Services",
    description:
      "Have something else in mind? Ask about trim work, caulking, staining, minor repairs, and custom maintenance.",
    icon: Sparkles,
  },
}
```

Expected: the root homepage has an exact typed content structure while `services` remains byte-for-byte unchanged for `/warm` and `/bold`.

- [x] **Step 2: Run the TypeScript check**

Run:

```bash
./node_modules/.bin/tsc --noEmit --incremental false
```

Expected: exit code `0`.

---

### Task 2: Build the hierarchical Services Server Component

**Files:**
- Create: `components/services-section.tsx`

**Interfaces:**
- Consumes: `homeServices` from `lib/content.ts`
- Produces: `ServicesSection`, a Server Component with the stable `id="services"` anchor

- [x] **Step 1: Create the complete component**

Create `components/services-section.tsx` with this content:

```tsx
import { ArrowRight } from "lucide-react"

import { homeServices } from "@/lib/content"

export function ServicesSection() {
  const FeaturedIcon = homeServices.featured.icon
  const AdditionalIcon = homeServices.additional.icon

  return (
    <section id="services" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b85f42]">
            What we do
          </p>
          <h2 className="font-poppins mt-4 text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-5xl">
            One trusted team for the work your home needs
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-7 text-[#6f6258]">
            Painting is our specialty, backed by reliable repairs and maintenance for the rest of your home.
          </p>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-[0.86fr_1.14fr]">
          <article className="flex min-h-80 flex-col justify-between rounded-2xl border border-[#235b57] bg-[#235b57] p-7 text-[#fffdf8] shadow-[0_18px_40px_rgba(35,91,87,0.14)] sm:min-h-88 sm:p-8 lg:min-h-108 lg:p-10">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#fffdf8]/15 bg-[#fffdf8]/8 text-[#e8b39f]">
              <FeaturedIcon className="h-6 w-6" strokeWidth={1.6} aria-hidden="true" />
            </span>
            <div className="max-w-md">
              <h3 className="font-poppins text-3xl font-semibold leading-tight tracking-[-0.025em] sm:text-4xl">
                {homeServices.featured.title}
              </h3>
              <p className="mt-4 max-w-sm text-base leading-7 text-[#fffdf8]/72">
                {homeServices.featured.description}
              </p>
            </div>
          </article>

          <div className="grid gap-4 sm:grid-cols-2">
            {homeServices.supporting.map((service) => {
              const ServiceIcon = service.icon

              return (
                <article
                  key={service.title}
                  className="flex flex-col rounded-2xl border border-[#30261f]/8 bg-[#f7f1e7]/55 p-6 sm:min-h-52 sm:p-7"
                >
                  <ServiceIcon
                    className="h-6 w-6 text-[#b85f42]"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <div className="mt-8">
                    <h3 className="font-poppins text-xl font-semibold leading-tight tracking-[-0.02em] text-[#30261f] sm:text-[1.375rem]">
                      {service.title}
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-[#6f6258]">
                      {service.description}
                    </p>
                  </div>
                </article>
              )
            })}
          </div>

          <article className="grid items-center gap-5 rounded-2xl border border-[#b85f42]/20 bg-[#b85f42]/[0.06] p-6 sm:grid-cols-[auto_1fr_auto] sm:p-7 lg:col-span-2">
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#b85f42]/18 bg-[#fffdf8] text-[#b85f42]">
              <AdditionalIcon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-poppins text-2xl font-semibold tracking-[-0.02em] text-[#30261f]">
                {homeServices.additional.title}
              </h3>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6f6258]">
                {homeServices.additional.description}
              </p>
            </div>
            <a
              href="#contact"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-[#30261f]/12 bg-[#fffdf8] px-5 text-sm font-semibold text-[#235b57] transition-colors hover:border-[#235b57]/30 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235b57] sm:w-auto"
            >
              Get a Free Quote
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </article>
        </div>
      </div>
    </section>
  )
}
```

Expected:

- One vertical section introduction
- One structurally dominant teal painting feature
- Four equal supporting services inside their own compact grid
- One full-width additional-services closer
- No client directive, motion, image, or extra dependency

- [x] **Step 2: Run the TypeScript and lint checks**

Run:

```bash
./node_modules/.bin/tsc --noEmit --incremental false
npm run lint
```

Expected result after execution:

- TypeScript exits with code `0`.
- The lint command is attempted but cannot start because the existing project defines an `eslint` script without installing `eslint`. Do not add a dependency solely for this section.

---

### Task 3: Integrate and verify the root Services section

**Files:**
- Modify: `app/page.tsx`
- Modify: `docs/superpowers/plans/2026-08-11-services-section-implementation.md`

**Interfaces:**
- Consumes: `ServicesSection`
- Produces: the approved root-page Services composition while preserving every unrelated section

- [x] **Step 1: Replace the inline root section**

Make these exact integration changes:

```tsx
import {
  whyChoose,
  steps,
  testimonials,
  contact,
  stats,
} from "@/lib/content"
import { HomeHero } from "@/components/home-hero"
import { ServicesSection } from "@/components/services-section"
import { ProofOfWork } from "@/components/proof-of-work"
```

Replace the inline `<section id="services">...</section>` block with:

```tsx
<ServicesSection />
```

Expected: the root route no longer imports or maps the shared `services` array, while the rest of `app/page.tsx` remains unchanged.

- [x] **Step 2: Verify exact scope and copy**

Run:

```bash
rg -n "ServicesSection|services\.map|homeServices" app/page.tsx components/services-section.tsx lib/content.ts
rg -n "—|–" components/services-section.tsx
git diff --check
```

Expected:

- `ServicesSection` is imported and rendered once in `app/page.tsx`.
- `services.map` is absent from `app/page.tsx`.
- `homeServices` appears only in the new root component and root-specific content.
- The dash-character scan returns no matches.
- `git diff --check` returns no output.

- [x] **Step 3: Run production verification**

Run:

```bash
./node_modules/.bin/tsc --noEmit --incremental false
npm run build -- --webpack
```

Expected: both commands exit with code `0`; the production build lists `/`, `/warm`, and `/bold` as successfully generated routes. The webpack builder is used because the default Turbopack builder cannot bind its internal local worker port in this environment.

- [x] **Step 4: Review the live root route at required breakpoints**

Run the production server and use the in-app browser to verify:

- Desktop at 1280 by 800: feature left, supporting two-by-two grid right, additional-services closer across the full width
- Tablet at 768 by 900: feature full width, supporting two columns, closer full width
- Mobile at 390 by 844: strict single column, readable titles, visible quote link, no horizontal overflow
- Narrow mobile at 320 by 720: no clipping or horizontal overflow
- `/warm` and `/bold`: routes load successfully and retain their existing service grids
- Console: no runtime errors

Expected: every breakpoint and route satisfies the approved specification.

- [x] **Step 5: Mark the plan complete and commit the implementation**

Change each task checkbox in this plan from `[ ]` to `[x]`, then run:

```bash
git add app/page.tsx components/services-section.tsx lib/content.ts docs/superpowers/plans/2026-08-11-services-section-implementation.md
git commit -m "feat: refine homepage services section"
```

Expected: the commit contains only the implementation plan, root Services component, root integration, and root-specific content.
