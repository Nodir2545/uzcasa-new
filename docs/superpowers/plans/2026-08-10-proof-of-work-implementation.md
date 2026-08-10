# UZCASA Proof of Work Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Replace the repetitive root-page portfolio rows with the approved Editorial Proof composition: one dominant before-and-after feature plus two supporting project images.

**Architecture:** Add root-specific portfolio data to `lib/content.ts`, build the section as a focused server component, and reuse the existing client-side comparison control. Create four cohesive, web-optimized placeholder images with clearly replaceable names. Keep `/warm` and `/bold` compatible by preserving all existing content exports and the default comparison-component behavior.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript 5.7, Tailwind CSS 4, existing Lucide icons, existing client-side comparison control, WebP assets.

## Global Constraints

- Preserve the current UZCASA typography, cream/terracotta/teal palette, spacing, and radius system.
- Change only the Proof of Work section and supporting portfolio data/assets.
- Do not add video behavior, filtering, a carousel, a lightbox, or a new dependency.
- Keep captions visible and keep the comparison keyboard accessible.
- Use cohesive placeholders now and mark them for replacement with verified UZCASA work before launch.
- Keep total root Proof of Work media transfer below 1.5 MB.
- Preserve `/warm` and `/bold` behavior.

---

### Task 1: Create the cohesive placeholder media set

**Files:**
- Create: `public/portfolio/placeholders/exterior-feature-before.webp`
- Create: `public/portfolio/placeholders/exterior-feature-after.webp`
- Create: `public/portfolio/placeholders/interior-kitchen-after.webp`
- Create: `public/portfolio/placeholders/tile-detail-after.webp`

**Interfaces:**
- Consumes: the art direction in `docs/superpowers/specs/2026-08-10-proof-of-work-design.md`
- Produces: four local WebP paths consumed by `proofOfWork` in Task 2

- [x] **Step 1: Generate a matching exterior before-and-after source image**

Use the image-generation tool with this prompt:

```text
Create a photorealistic architectural before-and-after diptych of the exact same modest American craftsman home from the exact same locked camera position. Left half: weathered, peeling warm-gray siding, faded trim, small surface cracks, untidy but realistic landscaping. Right half: the same house after professional exterior preparation and painting, refined warm off-white siding with muted deep-teal trim, crisp lines, repaired surfaces, tidy realistic landscaping. Natural late-morning daylight, neutral warm color grade, believable residential neighborhood, documentary contractor portfolio photography, no people, no vehicles, no signs, no text, no logos, no exaggerated luxury styling. The geometry and perspective must align precisely across both halves so the halves can be cropped into an interactive comparison.
```

- [x] **Step 2: Crop the diptych into matching before and after sources**

Crop exactly at the vertical midpoint. Preserve equal pixel dimensions for both halves.

- [x] **Step 3: Generate the finished interior source**

Use this prompt:

```text
Photorealistic finished residential kitchen repaint for a local painting contractor portfolio. Modest craftsman-inspired kitchen, warm off-white painted walls, muted deep-teal lower cabinetry, natural oak details, crisp paint lines, realistic lived-in scale, clean but not staged like luxury real estate. Natural late-morning daylight, neutral warm color grade matching an architectural contractor photo set. No people, text, logos, or dramatic wide-angle distortion. Landscape composition with clear painted wall and cabinetry surfaces.
```

- [x] **Step 4: Generate the decorative tile source**

Use this prompt:

```text
Photorealistic close detail of hand-painted decorative ceramic tile in a residential kitchen or powder room, restrained terracotta and muted teal geometric pattern on warm off-white tile, visible brush texture and careful craftsmanship, clean grout lines, realistic material detail. Natural late-morning window light and the same neutral warm color grade as a professional local contractor portfolio. No people, text, logos, or luxury showroom styling. Square composition.
```

- [x] **Step 5: Convert and size the assets**

Export the feature pair at equal dimensions no larger than 1280 by 800 pixels. Export the interior at no larger than 1000 by 750 pixels and the tile detail at no larger than 800 by 800 pixels. Use WebP quality that keeps the four-file total below 1.5 MB without visible blocking or banding.

- [x] **Step 6: Verify asset format and transfer size**

Run:

```bash
file public/portfolio/placeholders/*.webp
du -ch public/portfolio/placeholders/*.webp
```

Expected: four valid WebP images and a total below `1.5M`.

---

### Task 2: Add root-specific portfolio data

**Files:**
- Modify: `lib/content.ts`

**Interfaces:**
- Consumes: the four asset paths from Task 1
- Produces: `proofOfWork` with `feature` and `highlights`

- [x] **Step 1: Add the portfolio data types and export**

Append this root-specific data after the existing `projects` export while preserving `projects` and `gallery`:

```ts
export type ProofOfWorkFeature = {
  title: string
  category: string
  description: string
  before: string
  after: string
  alt: string
}

export type ProofOfWorkHighlight = {
  title: string
  category: string
  src: string
  alt: string
  aspect: "landscape" | "square"
}

// Replace this placeholder imagery and project copy with verified UZCASA work before launch.
export const proofOfWork: {
  feature: ProofOfWorkFeature
  highlights: ProofOfWorkHighlight[]
} = {
  feature: {
    title: "Craftsman Exterior Refresh",
    category: "Exterior Painting",
    description:
      "Careful preparation and a crisp two-color finish brought the facade back to life.",
    before: "/portfolio/placeholders/exterior-feature-before.webp",
    after: "/portfolio/placeholders/exterior-feature-after.webp",
    alt: "Representative exterior painting transformation of a craftsman home",
  },
  highlights: [
    {
      title: "Warm Kitchen Repaint",
      category: "Interior Painting",
      src: "/portfolio/placeholders/interior-kitchen-after.webp",
      alt: "Representative finished kitchen with newly painted walls and cabinetry",
      aspect: "landscape",
    },
    {
      title: "Hand-Painted Tile Detail",
      category: "Decorative Tile Painting",
      src: "/portfolio/placeholders/tile-detail-after.webp",
      alt: "Representative hand-painted decorative tile with terracotta and teal detail",
      aspect: "square",
    },
  ],
}
```

- [x] **Step 2: Run the type check**

Run:

```bash
./node_modules/.bin/tsc --noEmit
```

Expected: exit code `0`.

---

### Task 3: Make the comparison media responsive and lazy-loaded

**Files:**
- Modify: `components/before-after.tsx`

**Interfaces:**
- Consumes: existing `BeforeAfter` props
- Produces: backward-compatible `aspectClassName` and `loading` props

- [x] **Step 1: Extend the props without changing defaults**

Add these fields:

```ts
aspectClassName?: string
loading?: "eager" | "lazy"
```

Use defaults:

```ts
aspectClassName = "aspect-[4/3]"
loading = "lazy"
```

- [x] **Step 2: Apply loading and decoding hints to both images**

Both comparison images must include:

```tsx
loading={loading}
decoding="async"
width={1280}
height={800}
```

Replace the fixed `aspect-[4/3]` class with `${aspectClassName}`. Keep pointer, touch, and keyboard behavior unchanged.

- [x] **Step 3: Run the type check**

Run:

```bash
./node_modules/.bin/tsc --noEmit
```

Expected: exit code `0` and no compatibility errors in `/warm` or `/bold`.

---

### Task 4: Build the Editorial Proof section

**Files:**
- Create: `components/proof-of-work.tsx`

**Interfaces:**
- Consumes: `proofOfWork` and `BeforeAfter`
- Produces: `ProofOfWork`, a server component with the stable `id="work"` anchor

- [x] **Step 1: Create the section component**

Implement this structure:

```tsx
import { BeforeAfter } from "@/components/before-after"
import { proofOfWork } from "@/lib/content"

export function ProofOfWork() {
  const { feature, highlights } = proofOfWork

  return (
    <section id="work" className="bg-[#f7f1e7] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b85f42]">
            Proof of work
          </p>
          <h2 className="font-poppins mt-4 text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-5xl">
            See the care behind every transformation
          </h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-[#6f6258]">
            Drag to compare the featured project, then explore more finished work.
          </p>
        </div>

        <figure className="mt-12 sm:mt-14">
          <BeforeAfter
            before={feature.before}
            after={feature.after}
            alt={feature.alt}
            aspectClassName="aspect-[4/3] lg:aspect-[16/10]"
            className="shadow-[0_24px_60px_rgba(48,38,31,0.14)]"
            rounded="rounded-[1.5rem]"
          />
          <figcaption className="mt-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(18rem,0.75fr)] sm:items-end sm:gap-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#b85f42]">
                {feature.category}
              </p>
              <h3 className="font-poppins mt-2 text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">
                {feature.title}
              </h3>
            </div>
            <p className="text-sm leading-6 text-[#6f6258] sm:text-right">
              {feature.description}
            </p>
          </figcaption>
        </figure>

        <div className="mt-14 grid items-end gap-10 md:grid-cols-[1.2fr_0.8fr] md:gap-6 lg:gap-10">
          {highlights.map((project) => (
            <figure key={project.title}>
              <div
                className={`overflow-hidden rounded-[1.5rem] bg-[#d9cbbd] ${
                  project.aspect === "square" ? "aspect-square" : "aspect-[4/3]"
                }`}
              >
                <img
                  src={project.src}
                  alt={project.alt}
                  width={project.aspect === "square" ? 800 : 1000}
                  height={project.aspect === "square" ? 800 : 750}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#b85f42]">
                  {project.category}
                </p>
                <h3 className="font-poppins mt-2 text-xl font-semibold tracking-[-0.02em] sm:text-2xl">
                  {project.title}
                </h3>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
```

- [x] **Step 2: Confirm the component remains a server component**

Run:

```bash
head -n 1 components/proof-of-work.tsx
```

Expected: the file does not begin with `"use client"`.

---

### Task 5: Integrate only the root Proof of Work section

**Files:**
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `ProofOfWork`
- Produces: the same root page with only the `#work` section replaced

- [x] **Step 1: Update imports**

Remove `projects` and `BeforeAfter` from the root page imports. Add:

```ts
import { ProofOfWork } from "@/components/proof-of-work"
```

Keep `Check` because later root-page sections still use it.

- [x] **Step 2: Replace the old section**

Replace the complete existing `<section id="work">...</section>` block with:

```tsx
<ProofOfWork />
```

Do not modify surrounding sections.

- [x] **Step 3: Verify the diff is scoped**

Run:

```bash
git diff -- app/page.tsx components/proof-of-work.tsx components/before-after.tsx lib/content.ts
```

Expected: only the portfolio import, portfolio section, comparison loading/aspect support, new component, and new data are changed.

---

### Task 6: Validate build, runtime, interaction, responsiveness, and performance

**Files:**
- Verify: `app/page.tsx`
- Verify: `app/warm/page.tsx`
- Verify: `app/bold/page.tsx`
- Verify: `components/proof-of-work.tsx`
- Verify: `components/before-after.tsx`
- Verify: `public/portfolio/placeholders/*.webp`

**Interfaces:**
- Consumes: the complete implementation
- Produces: evidence that all design-spec completion checks pass

- [x] **Step 1: Run TypeScript**

Run:

```bash
./node_modules/.bin/tsc --noEmit
```

Expected: exit code `0`.

- [x] **Step 2: Run the production build**

Run:

```bash
./node_modules/.bin/next build --webpack
```

Expected: successful static generation of `/`, `/warm`, and `/bold`.

- [x] **Step 3: Start the production server**

Run:

```bash
./node_modules/.bin/next start --hostname 127.0.0.1 --port 3011
```

Expected: server reports ready.

- [x] **Step 4: Review desktop rendering**

At 1280 by 720 verify:

- The featured comparison is the dominant visual.
- The supporting pair reads as secondary and balanced.
- Captions align cleanly and do not overlap imagery.
- No unrelated section changed visually.
- No console errors occur.

- [x] **Step 5: Review mobile rendering**

At 390 by 844 verify:

- The section is a strict single column.
- No horizontal overflow occurs.
- Captions are fully visible.
- The slider handle remains at least 48 pixels.
- The feature uses the mobile 4:3 ratio.

- [x] **Step 6: Verify keyboard interaction and routes**

Use the browser to focus the slider, press `ArrowRight`, and confirm `aria-valuenow` increases. Navigate to `/warm` and `/bold` and confirm both routes render without console errors.

- [x] **Step 7: Verify media loading and weight**

Run:

```bash
du -ch public/portfolio/placeholders/*.webp
```

Expected: combined total below `1.5M`. In the browser, confirm all four images have nonzero natural dimensions and the page has no horizontal overflow.

- [x] **Step 8: Run final diff checks and commit**

Run:

```bash
git diff --check
git status --short
git add app/page.tsx components/proof-of-work.tsx components/before-after.tsx lib/content.ts public/portfolio/placeholders docs/superpowers/plans/2026-08-10-proof-of-work-implementation.md
git commit -m "feat: strengthen proof of work portfolio"
```

Expected: clean diff check and a commit containing only the approved portfolio implementation, generated placeholders, and implementation plan.
