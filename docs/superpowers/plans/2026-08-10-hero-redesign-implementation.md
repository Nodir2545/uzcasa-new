# UZCASA Hero Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Replace the root-page hero with the approved asymmetric worker-focused composition, direct service copy, two clear calls to action, and three verified trust labels.

**Architecture:** Add one optimized project-local hero photograph, a typed `homeHero` content export, and a focused Server Component. Replace only the existing inline root hero in `app/page.tsx`; preserve the header, `#top` anchor, contact data, alternate routes, and every section below the hero.

**Tech Stack:** Next.js 16 App Router, React 19 Server Components, TypeScript 5.7, Tailwind CSS 4, `next/image`, existing Lucide icons, built-in ImageGen, WebP.

## Global Constraints

- Preserve the existing UZCASA cream, paper, terracotta, teal, and warm-ink palette.
- Preserve the existing Poppins display and Inter body typography.
- Keep the header, navigation labels, routes, form fields, `#top` anchor, and all sections below the hero unchanged.
- Use the exact approved headline, supporting sentence, CTA labels, and trust labels.
- Use `contact.phoneHref`; do not duplicate or invent a phone number.
- Use no rating, project-count, licensing, insurance, or other unverified claim in the hero.
- Add no animation, client state, video behavior, or new dependency.
- Keep `public/hero/hero-painter-at-work.webp` below 350 KB.
- Use `next/image` with explicit dimensions, responsive sizes, and priority loading.
- Introduce no visible em-dash or en-dash characters in hero copy or alt text.
- Make both CTA targets at least 44 by 44 pixels and retain visible focus styling.
- Prevent horizontal overflow at 390 pixels wide.

---

### Task 1: Create the worker-focused hero media

**Files:**
- Create: `public/hero/hero-painter-at-work.webp`

**Interfaces:**
- Consumes: the image direction in `docs/superpowers/specs/2026-08-10-hero-redesign-design.md`
- Produces: a 1200 by 960 WebP at `/hero/hero-painter-at-work.webp`

- [x] **Step 1: Generate the source photograph with built-in ImageGen**

Use built-in ImageGen in `photorealistic-natural` mode with this exact prompt:

```text
Use case: photorealistic-natural
Asset type: residential painting company homepage hero
Primary request: Create a candid documentary-style photograph of a professional residential painter actively applying a smooth warm off-white finish to an interior living-room wall.
Scene/backdrop: A modest, lived-in craftsman-style room with natural wood flooring, soft daylight, clean baseboards, and realistic residential proportions.
Subject: One painter in a plain deep-teal work polo and neutral work pants, seen naturally at work rather than posing. Show careful preparation through clean canvas drop cloths, neatly masked trim, one organized tool tray, and a stable step ladder.
Style/medium: Photorealistic contractor portfolio photography with natural skin texture, believable tools, and restrained editorial color grading.
Composition/framing: Wide horizontal composition designed for a 5:4 crop. Keep the painter and active roller or brush fully legible near the center-right, with useful room context around the subject. Avoid cutting off hands or tools.
Lighting/mood: Soft late-morning window light, calm, competent, tidy, and trustworthy.
Color palette: Warm off-white walls, muted deep teal uniform, natural oak, subtle terracotta details.
Constraints: No text, no logos, no name badge, no visible brand marks, no watermark, no customer faces, no unsafe ladder use, no paint spills, and no exaggerated smile-to-camera pose.
Avoid: Luxury-real-estate staging, fisheye distortion, spotless showroom styling, fake typography, duplicated tools, malformed hands, and dramatic cinematic lighting.
```

Expected: one horizontal source image with a believable worker, clear preparation details, and no visible text or logos.

- [x] **Step 2: Inspect the generated image**

Open the returned source image with the local image viewer at original detail. Reject it if any of these are present:

- Fake or malformed uniform text
- Unsafe equipment use
- Deformed hands, brush, roller, or ladder
- A posed stock-photo smile that interrupts the work
- Clutter, spilled paint, or an implausibly luxurious room
- A crop that cannot retain the painter and active tool at 5:4

Expected: the selected source passes every visual criterion.

- [x] **Step 3: Crop and encode the final asset**

Copy the selected built-in ImageGen result to `/tmp/uzcasa-hero-source.png`, then run:

```bash
mkdir -p public/hero
sips --cropToHeightWidth 1024 1280 /tmp/uzcasa-hero-source.png --out /tmp/uzcasa-hero-crop.png
cwebp -quiet -q 82 -resize 1200 960 /tmp/uzcasa-hero-crop.png -o public/hero/hero-painter-at-work.webp
```

Expected: `public/hero/hero-painter-at-work.webp` exists at 1200 by 960 pixels.

- [x] **Step 4: Verify dimensions, format, and transfer size**

Run:

```bash
file public/hero/hero-painter-at-work.webp
sips -g pixelWidth -g pixelHeight public/hero/hero-painter-at-work.webp
du -h public/hero/hero-painter-at-work.webp
```

Expected:

- WebP format
- `pixelWidth: 1200`
- `pixelHeight: 960`
- File size below `350K`

---

### Task 2: Add typed hero content

**Files:**
- Modify: `lib/content.ts`

**Interfaces:**
- Consumes: `/hero/hero-painter-at-work.webp` and the existing `contact` export
- Produces: `HomeHeroContent` and `homeHero`

- [x] **Step 1: Add the hero content type and export**

Add this block after the service definitions and before the existing project definitions:

```ts
export type HomeHeroContent = {
  eyebrow: string
  title: string
  description: string
  image: {
    src: string
    alt: string
    width: number
    height: number
  }
  trustSignals: string[]
}

// Replace this representative image with verified UZCASA staff photography when available.
export const homeHero: HomeHeroContent = {
  eyebrow: "Painting & Home Maintenance",
  title: "Painting, repairs, and home care, done right.",
  description:
    "Careful preparation, clear communication, and quality work for every room, exterior, and repair.",
  image: {
    src: "/hero/hero-painter-at-work.webp",
    alt: "Professional painter applying a fresh coat in a carefully prepared living room",
    width: 1200,
    height: 960,
  },
  trustSignals: ["Reliable Service", "Quality Work", "Free Estimates"],
}
```

Expected: the approved copy, image metadata, and trust labels live in one replaceable typed export.

- [x] **Step 2: Run the TypeScript check without generating incremental artifacts**

Run:

```bash
./node_modules/.bin/tsc --noEmit --incremental false
```

Expected: exit code `0`.

---

### Task 3: Build the focused hero Server Component

**Files:**
- Create: `components/home-hero.tsx`

**Interfaces:**
- Consumes: `homeHero`, `contact.phoneHref`, Next.js `Image`, and existing Lucide icons
- Produces: `HomeHero`, a Server Component with the stable `id="top"` anchor

- [x] **Step 1: Create `components/home-hero.tsx`**

Use this complete component:

```tsx
import Image from "next/image"
import { ArrowRight, Check, Phone } from "lucide-react"

import { contact, homeHero } from "@/lib/content"

export function HomeHero() {
  return (
    <section id="top" className="bg-[#f7f1e7]">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-10 lg:py-10 xl:py-12">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-12 xl:gap-16">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#b85f42]">
              {homeHero.eyebrow}
            </p>
            <h1 className="font-poppins mt-5 text-balance text-5xl font-semibold leading-[0.98] tracking-[-0.04em] text-[#30261f] sm:text-6xl lg:text-5xl 2xl:text-[3.5rem]">
              {homeHero.title}
            </h1>
            <p className="mt-6 max-w-lg text-pretty text-lg leading-8 text-[#6f6258]">
              {homeHero.description}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href="#contact"
                className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-[#b85f42] px-7 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(184,95,66,0.2)] transition-colors hover:bg-[#a65138] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b85f42] sm:w-auto"
              >
                Get a Free Quote
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={contact.phoneHref}
                className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-full border border-[#30261f]/15 bg-[#fffdf8]/60 px-7 text-sm font-semibold text-[#30261f] transition-colors hover:bg-[#fffdf8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235b57] sm:w-auto"
              >
                <Phone className="h-4 w-4 text-[#235b57]" aria-hidden="true" />
                Call Now
              </a>
            </div>
          </div>

          <div className="overflow-hidden rounded-[2rem] bg-[#d9cbbd] shadow-[0_28px_70px_rgba(48,38,31,0.16)]">
            <Image
              src={homeHero.image.src}
              alt={homeHero.image.alt}
              width={homeHero.image.width}
              height={homeHero.image.height}
              priority
              sizes="(min-width: 1280px) 650px, (min-width: 1024px) 54vw, (min-width: 640px) calc(100vw - 4rem), calc(100vw - 2.5rem)"
              className="aspect-[4/3] w-full object-cover object-center lg:aspect-[5/4]"
            />
          </div>
        </div>

        <ul
          aria-label="Service assurances"
          className="mt-8 grid grid-cols-3 border-t border-[#30261f]/10 text-center text-[11px] font-semibold text-[#235b57] sm:text-xs"
        >
          {homeHero.trustSignals.map((signal) => (
            <li
              key={signal}
              className="flex min-h-12 items-center justify-center gap-1.5 border-r border-[#30261f]/10 px-2 py-3 last:border-r-0 sm:gap-2"
            >
              <Check className="h-3.5 w-3.5 shrink-0 text-[#b85f42]" aria-hidden="true" />
              <span>{signal}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
```

Expected:

- No `"use client"` directive
- One `h1`
- Exact approved CTA labels
- No text overlay on the image
- Mobile 4:3 and desktop 5:4 media crops
- Three trust labels in equal columns

- [x] **Step 2: Verify the component is server-rendered and copy-safe**

Run:

```bash
head -n 1 components/home-hero.tsx
rg -n "—|–|4\.9|500\+|Licensed|insured|Care in every coat" components/home-hero.tsx
```

Expected:

- First line is the `next/image` import, not `"use client"`
- The `rg` command returns no matches

- [x] **Step 3: Run the TypeScript check**

Run:

```bash
./node_modules/.bin/tsc --noEmit --incremental false
```

Expected: exit code `0`.

---

### Task 4: Integrate only the root hero

**Files:**
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `HomeHero`
- Produces: the unchanged root page with only the inline hero replaced

- [x] **Step 1: Update root-page imports**

Add:

```ts
import { HomeHero } from "@/components/home-hero"
```

Change the Lucide import from:

```ts
import { Phone, Mail, Star, ArrowRight, Check, ShieldCheck } from "lucide-react"
```

to:

```ts
import { Phone, Mail, Star, ArrowRight, Check } from "lucide-react"
```

Do not remove `Phone`, `Star`, `ArrowRight`, or `Check`; they are used below the hero.

- [x] **Step 2: Replace the inline hero block**

Replace the complete existing block beginning with:

```tsx
<section id="top" className="bg-[#f7f1e7]">
```

and ending immediately before:

```tsx
<section id="services" className="py-20 sm:py-28">
```

with:

```tsx
<HomeHero />
```

Expected: the header and services section remain byte-for-byte unchanged.

- [x] **Step 3: Verify the integration diff is scoped**

Run:

```bash
git diff -- app/page.tsx components/home-hero.tsx lib/content.ts
```

Expected: only the root hero import, old hero removal, new component, and hero content export are present.

- [x] **Step 4: Run TypeScript and the production build**

Run:

```bash
./node_modules/.bin/tsc --noEmit --incremental false
./node_modules/.bin/next build --webpack
```

Expected:

- TypeScript exits `0`
- Static generation succeeds for `/`, `/warm`, and `/bold`

After the build, remove untracked generated `next-env.d.ts` and `tsconfig.tsbuildinfo` files if Next.js or TypeScript recreates them. Do not add those generated files to the commit.

---

### Task 5: Run responsive, interaction, route, and performance QA

**Files:**
- Verify: `app/page.tsx`
- Verify: `components/home-hero.tsx`
- Verify: `lib/content.ts`
- Verify: `public/hero/hero-painter-at-work.webp`
- Verify: `app/warm/page.tsx`
- Verify: `app/bold/page.tsx`

**Interfaces:**
- Consumes: the completed hero implementation
- Produces: evidence for every completion requirement in the approved specification

- [x] **Step 1: Start the production server**

Run:

```bash
./node_modules/.bin/next start --hostname 127.0.0.1 --port 3011
```

Expected: Next.js reports ready at `http://127.0.0.1:3011`.

- [x] **Step 2: Review the root hero at 1280 by 720**

In the browser, verify:

- The headline occupies no more than two lines
- The complete supporting sentence is visible
- Both CTA buttons are visible without scrolling
- The painter, active tool, and preparation details remain legible
- The three trust labels are aligned beneath the main grid
- No text overlaps the image
- There is no horizontal overflow
- The rest of the page begins immediately after the trust rail without an accidental gap

Expected: the desktop composition matches approved Option A and remains inside the initial viewport.

- [x] **Step 3: Verify CTA semantics and keyboard access**

Use browser locators to confirm:

```text
Get a Free Quote -> href="#contact"
Call Now -> href="tel:+15550123456"
```

Press `Tab` through both links and confirm each receives a visible focus outline. Activate the primary CTA and confirm the URL resolves to `#contact`.

Expected: both links are keyboard accessible and target the existing data sources.

- [x] **Step 4: Review the root hero at 390 by 844**

In the browser, verify:

- The hero collapses to one column
- Copy and CTAs appear before the image
- Both CTA buttons are full-width and at least 44 pixels tall
- The image uses a 4:3 crop without losing the worker or active tool
- The trust labels remain in three equal columns and use no more than two lines each
- No horizontal overflow occurs

Expected: the mobile hero is clean, readable, and fully usable.

- [x] **Step 5: Verify image loading and runtime diagnostics**

Use the browser to confirm:

```text
document.querySelector('#top img').complete === true
document.querySelector('#top img').naturalWidth > 0
document.querySelector('#top img').naturalHeight > 0
document.documentElement.scrollWidth === document.documentElement.clientWidth
```

Read browser runtime logs at warning and error levels.

Expected: the image is decoded at nonzero dimensions, the page has no horizontal overflow, and runtime logs are empty.

- [x] **Step 6: Smoke-test alternate routes**

Navigate to `/warm` and `/bold`. On each route verify:

- The route renders its existing hero
- There are no broken images
- There is no horizontal overflow at the current viewport
- Runtime warning and error logs are empty

Expected: both routes remain unaffected.

- [x] **Step 7: Run the final pre-flight checks**

Run:

```bash
rg -n "—|–" components/home-hero.tsx
du -h public/hero/hero-painter-at-work.webp
git diff --check
git status --short
```

Expected:

- No dash-character matches in the new hero component
- Hero image below `350K`
- Clean diff check
- Status lists only the approved implementation files and this plan

- [x] **Step 8: Commit the approved hero implementation**

Run:

```bash
git add app/page.tsx components/home-hero.tsx lib/content.ts public/hero/hero-painter-at-work.webp docs/superpowers/plans/2026-08-10-hero-redesign-implementation.md
git commit -m "feat: improve homepage hero"
```

Expected: one implementation commit containing only the scoped hero code, optimized placeholder photograph, and implementation plan.
