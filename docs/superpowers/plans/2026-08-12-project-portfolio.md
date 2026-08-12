# UZCASA Project Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Repair the homepage Proof of Work composition and add a six-project portfolio index with a dedicated, SEO-ready case-study route for every service category.

**Architecture:** Centralize all project content in `lib/portfolio-projects.ts`, then consume it from the homepage preview, `/our-work`, `/our-work/[slug]`, sitemap, and metadata. Extract the existing site header, footer, skip link, and navigation destinations into reusable components so every new route preserves the approved UZCASA design and contact path. Keep all pages server-rendered except the existing before-and-after slider and mobile navigation/contact islands.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript 5.7, Tailwind CSS 4, `next/image`, existing Lucide icons, Node test runner, Vercel.

## Global Constraints

- Preserve the current UZCASA green, clay, neutral palette, Poppins and Inter typography, spacing scale, and soft corner system.
- Do not redesign any landing-page section outside Proof of Work and shared route chrome.
- Use direction 2: a consistent two-column project gallery, not masonry or a cinematic journal.
- Build exactly six project pages mapping to the six service categories.
- The primary `Our work` navigation destination is `/our-work` on desktop and mobile.
- Keep the homepage `#work` section and add one `View all projects` link.
- Keep project copy concise and natural.
- Label every placeholder review `Sample review` and attribute it to `Sample homeowner`.
- Do not publish sample reviews in JSON-LD or rating metadata.
- Do not invent locations, dates, service areas, prices, durations, material brands, ratings, or customer identities.
- Add no new runtime dependency.
- Use `next/image`, reserve media aspect ratios, and lazy-load below-the-fold images.
- Preserve keyboard access, focus visibility, descriptive alt text, semantic headings, and 44px mobile tap targets.
- Preserve the compact sticky mobile contact bar and route its quote action to `/#contact` outside the homepage.
- Keep video out of this release while leaving the media composition replaceable later.

---

### Task 1: Create the Missing Representative Project Media

**Files:**
- Create: `public/portfolio/placeholders/decorative-tile-before.webp`
- Create: `public/portfolio/placeholders/decorative-tile-after.webp`
- Create: `public/portfolio/placeholders/maintenance-entry-before.webp`
- Create: `public/portfolio/placeholders/maintenance-entry-after.webp`
- Create: `public/portfolio/placeholders/kitchen-fixture-before.webp`
- Create: `public/portfolio/placeholders/kitchen-fixture-after.webp`

**Interfaces:**
- Produces six 1200x900 representative images referenced by `PortfolioProject.before`, `PortfolioProject.after`, and `PortfolioProject.gallery` in Task 2.
- Uses the existing visual style of `exterior-feature-before.webp`, `exterior-feature-after.webp`, `interior-kitchen-after.webp`, and `tile-detail-after.webp` as the quality and color reference.

- [x] **Step 1: Read the image-generation skill and inspect the existing reference assets**

Read the available `imagegen` skill completely. Inspect all four reference assets at original detail with `view_image` before generating anything.

- [x] **Step 2: Generate the decorative tile pair**

Generate a realistic 4:3 residential close-up with this base prompt:

```text
Create a realistic premium home-services project photograph for the UZCASA website. Show a kitchen backsplash straight-on in soft natural daylight, with the camera locked at counter height and no people, logos, text, badges, or decorative UI. The BEFORE state has plain, dated cream ceramic tile with mild wear but no dramatic damage. Preserve believable grout, fixtures, countertop edges, and room geometry. Neutral editorial photography, restrained warm colors, realistic material detail, suitable for a before-and-after comparison, 4:3 landscape.
```

Then edit that exact scene with:

```text
Keep the same camera, crop, light, grout grid, countertop, fixtures, and room geometry. Change only the tile finish into a carefully hand-painted geometric pattern using muted terracotta, teal, cream, and charcoal. The work should look professionally completed, clean, plausible, and not overly stylized. No people, logos, text, badges, or decorative UI.
```

Save the before and after outputs at the exact paths listed above.

- [x] **Step 3: Generate the maintenance entry pair**

Generate a realistic 4:3 entryway with this base prompt:

```text
Create a realistic premium home-maintenance project photograph for the UZCASA website. Show a modest residential entryway and front-door trim from a straight, waist-height camera position in soft daylight. The BEFORE state has scuffed painted trim, a slightly misaligned threshold, small caulk gaps, and ordinary wear. The space is structurally sound, lived-in, and believable. No people, logos, text, badges, or decorative UI. Neutral editorial photography, 4:3 landscape.
```

Then edit that exact scene with:

```text
Keep the same camera, crop, light, door, floor, and room geometry. Repair the caulk gaps and threshold alignment, refresh the trim with a clean satin finish, and make the entry look carefully maintained rather than remodeled. No new architecture, luxury staging, people, logos, text, badges, or decorative UI.
```

Save the pair at the maintenance paths listed above.

- [x] **Step 4: Generate the kitchen and fixture pair**

Generate a realistic 4:3 kitchen detail with this base prompt:

```text
Create a realistic premium home-improvement project photograph for the UZCASA website. Show one attainable residential kitchen wall with lower cabinets, a sink faucet, simple cabinet hardware, and a small light fixture in soft daylight. The BEFORE state is clean but dated, with worn hardware, an older faucet, and tired wall paint. Keep the room modest and believable. No people, logos, text, badges, or decorative UI. Neutral editorial photography, 4:3 landscape.
```

Then edit that exact scene with:

```text
Keep the same camera, crop, cabinets, counter, light, and room geometry. Refresh the wall paint, replace the faucet and cabinet hardware with restrained modern fixtures, and make only small practical improvements. Do not change the cabinet layout or turn it into a luxury renovation. No people, logos, text, badges, or decorative UI.
```

Save the pair at the kitchen fixture paths listed above.

- [x] **Step 5: Normalize dimensions and validate the files**

Use a non-destructive image conversion tool available on the Mac to center-crop each result to 4:3 and save WebP output at 1200x900. Then run:

```bash
for image in public/portfolio/placeholders/decorative-tile-{before,after}.webp public/portfolio/placeholders/maintenance-entry-{before,after}.webp public/portfolio/placeholders/kitchen-fixture-{before,after}.webp; do
  sips -g pixelWidth -g pixelHeight "$image"
done
```

Expected: every file reports `pixelWidth: 1200` and `pixelHeight: 900`.

- [x] **Step 6: Visually inspect every final asset**

Open all six assets at original detail and verify each before/after pair has matching camera geometry, credible changes, no embedded text or logos, and no obvious AI defects in trim, tile, fixtures, grout, or perspective.

- [x] **Step 7: Commit the representative media**

```bash
git add public/portfolio/placeholders/decorative-tile-before.webp public/portfolio/placeholders/decorative-tile-after.webp public/portfolio/placeholders/maintenance-entry-before.webp public/portfolio/placeholders/maintenance-entry-after.webp public/portfolio/placeholders/kitchen-fixture-before.webp public/portfolio/placeholders/kitchen-fixture-after.webp
git commit -m "assets: add representative portfolio project pairs"
```

---

### Task 2: Add the Central Portfolio Project Model

**Files:**
- Create: `lib/portfolio-projects.ts`
- Create: `tests/portfolio-experience.test.mjs`

**Interfaces:**
- Produces `ProjectImage`, `PortfolioProject`, `portfolioProjects`, `featuredPortfolioProject`, `homepagePortfolioProjects`, and `getPortfolioProject(slug)`.
- Every later route and component must consume these exports instead of duplicating project copy or media paths.

- [x] **Step 1: Write the failing project-model tests**

Create `tests/portfolio-experience.test.mjs`:

```js
import assert from "node:assert/strict"
import { access, readFile } from "node:fs/promises"
import test from "node:test"

const projectRoot = new URL("../", import.meta.url)
const readSource = (path) => readFile(new URL(path, projectRoot), "utf8")

test("portfolio data defines six complete and unique service projects", async () => {
  const {
    featuredPortfolioProject,
    getPortfolioProject,
    homepagePortfolioProjects,
    portfolioProjects,
  } = await import("../lib/portfolio-projects.ts")

  const expectedCategories = [
    "Interior & Exterior Painting",
    "Decorative / Tile Painting",
    "Drywall Repair",
    "Pressure Washing",
    "Home Maintenance",
    "Other Home Improvement Services",
  ]

  assert.equal(portfolioProjects.length, 6)
  assert.deepEqual(portfolioProjects.map((project) => project.category), expectedCategories)
  assert.equal(new Set(portfolioProjects.map((project) => project.slug)).size, 6)
  assert.equal(featuredPortfolioProject, portfolioProjects[0])
  assert.deepEqual(homepagePortfolioProjects, portfolioProjects.slice(1, 3))

  for (const project of portfolioProjects) {
    assert.equal(getPortfolioProject(project.slug), project)
    assert.equal(project.gallery.length, 2)
    assert.equal(project.review.isSample, true)
    assert.equal(project.review.attribution, "Sample homeowner")
    assert.ok(project.summary.length > 30)
    assert.ok(project.condition.length > 20)
    assert.ok(project.workCompleted.length > 20)
    assert.ok(project.result.length > 20)

    for (const image of [project.before, project.after, ...project.gallery]) {
      assert.match(image.src, /^\/portfolio\//)
      assert.ok(image.alt.length > 24)
      assert.doesNotMatch(image.alt, /^(image|photo|project)$/i)
      await access(new URL(`../public${image.src}`, import.meta.url))
    }
  }

  assert.equal(getPortfolioProject("missing-project"), undefined)
})

test("portfolio source contains no unsupported trust claims", async () => {
  const source = await readSource("lib/portfolio-projects.ts")

  for (const unsupported of [
    "aggregateRating",
    "verified customer",
    "licensed and insured",
    "project price",
    "project duration",
  ]) {
    assert.doesNotMatch(source.toLowerCase(), new RegExp(unsupported))
  }
})
```

- [x] **Step 2: Run the project-model test and verify it fails**

```bash
node --experimental-strip-types --test tests/portfolio-experience.test.mjs
```

Expected: FAIL because `lib/portfolio-projects.ts` does not exist.

- [x] **Step 3: Implement the project types and data**

Create `lib/portfolio-projects.ts` with these public interfaces:

```ts
export type ProjectImage = {
  src: string
  alt: string
}

export type PortfolioProject = {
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
    attribution: "Sample homeowner"
    isSample: true
  }
}
```

Define a `satisfies readonly PortfolioProject[]` array using these exact records:

```ts
export const portfolioProjects = [
  {
    slug: "craftsman-exterior-refresh",
    title: "Craftsman Exterior Refresh",
    category: "Interior & Exterior Painting",
    summary:
      "A weathered craftsman exterior receives careful preparation and a crisp two-color repaint.",
    condition:
      "Faded siding, worn trim, and small surface defects made the facade look tired.",
    workCompleted:
      "Representative scope: surface preparation, minor repairs, priming, and a two-color exterior finish.",
    result:
      "The finished facade has cleaner lines, sharper trim definition, and a more consistent appearance.",
    before: {
      src: "/portfolio/placeholders/exterior-feature-before.webp",
      alt: "Weathered craftsman house exterior before representative painting work",
    },
    after: {
      src: "/portfolio/placeholders/exterior-feature-after.webp",
      alt: "Craftsman house exterior after a representative two-color painting finish",
    },
    gallery: [
      {
        src: "/portfolio/placeholders/exterior-feature-after.webp",
        alt: "Finished craftsman facade showing the clean siding and trim contrast",
      },
      {
        src: "/portfolio/exterior-after.png",
        alt: "Representative completed exterior painting project viewed from the street",
      },
    ],
    review: {
      quote:
        "The preparation was thorough, communication was clear, and the exterior looked clean when the work was finished.",
      attribution: "Sample homeowner",
      isSample: true,
    },
  },
  {
    slug: "hand-painted-tile-detail",
    title: "Hand-Painted Tile Detail",
    category: "Decorative / Tile Painting",
    summary:
      "A dated backsplash becomes a carefully painted geometric feature with restrained color and clean detail.",
    condition:
      "The existing tile was sound but visually dated and disconnected from the surrounding finishes.",
    workCompleted:
      "Representative scope: cleaning, surface preparation, layout planning, and hand-painted tile detailing.",
    result:
      "The backsplash gains a distinctive pattern while remaining balanced with the rest of the kitchen.",
    before: {
      src: "/portfolio/placeholders/decorative-tile-before.webp",
      alt: "Plain cream kitchen backsplash before representative decorative tile painting",
    },
    after: {
      src: "/portfolio/placeholders/decorative-tile-after.webp",
      alt: "Kitchen backsplash after representative hand-painted geometric tile detailing",
    },
    gallery: [
      {
        src: "/portfolio/placeholders/decorative-tile-after.webp",
        alt: "Completed decorative backsplash shown across the kitchen counter",
      },
      {
        src: "/portfolio/placeholders/tile-detail-after.webp",
        alt: "Close view of representative hand-painted terracotta and teal tile detail",
      },
    ],
    review: {
      quote:
        "The painted tile detail gave the room character without making the space feel busy.",
      attribution: "Sample homeowner",
      isSample: true,
    },
  },
  {
    slug: "living-room-wall-repair",
    title: "Living Room Wall Repair",
    category: "Drywall Repair",
    summary:
      "A damaged living-room wall is repaired, blended, and repainted for a clean, continuous finish.",
    condition:
      "Visible wall damage and uneven paint interrupted an otherwise calm living-room surface.",
    workCompleted:
      "Representative scope: patching, sanding, surface blending, priming, and repainting the repaired wall.",
    result:
      "The repaired area blends into the surrounding wall and restores an even finished surface.",
    before: {
      src: "/portfolio/interior-before.png",
      alt: "Living-room wall before representative drywall repair and repainting",
    },
    after: {
      src: "/portfolio/interior-after.png",
      alt: "Living-room wall after representative drywall repair and repainting",
    },
    gallery: [
      {
        src: "/portfolio/interior-after.png",
        alt: "Finished living room showing the repaired and evenly painted wall",
      },
      {
        src: "/painter-at-work.png",
        alt: "Painter completing careful interior detail work in a prepared room",
      },
    ],
    review: {
      quote:
        "The repaired area blended into the wall, and the room was left clean at the end of the day.",
      attribution: "Sample homeowner",
      isSample: true,
    },
  },
  {
    slug: "driveway-surface-clean",
    title: "Driveway Surface Clean",
    category: "Pressure Washing",
    summary:
      "A stained residential driveway receives a controlled surface clean that restores a more even appearance.",
    condition:
      "Ground-in dirt and organic staining had darkened the driveway and softened its edges.",
    workCompleted:
      "Representative scope: surrounding-area preparation, controlled pressure washing, and a final surface rinse.",
    result:
      "The driveway looks brighter and more consistent without changing the surrounding landscaping.",
    before: {
      src: "/portfolio/driveway-before.png",
      alt: "Stained residential driveway before representative pressure washing",
    },
    after: {
      src: "/portfolio/driveway-after.png",
      alt: "Residential driveway after representative pressure washing",
    },
    gallery: [
      {
        src: "/portfolio/driveway-after.png",
        alt: "Cleaned driveway surface showing a brighter and more even finish",
      },
      {
        src: "/portfolio/driveway-before.png",
        alt: "Driveway surface condition before the representative cleaning work",
      },
    ],
    review: {
      quote:
        "They arrived when expected and made a noticeable difference without leaving a mess around the house.",
      attribution: "Sample homeowner",
      isSample: true,
    },
  },
  {
    slug: "entry-and-trim-refresh",
    title: "Entry and Trim Refresh",
    category: "Home Maintenance",
    summary:
      "Small entryway repairs and a careful trim refresh make a frequently used space feel maintained again.",
    condition:
      "Scuffed trim, small caulk gaps, and a worn threshold had accumulated around the entry.",
    workCompleted:
      "Representative scope: minor adjustments, caulk repair, surface preparation, and trim repainting.",
    result:
      "The entry looks cleaner and better maintained without introducing unnecessary renovation work.",
    before: {
      src: "/portfolio/placeholders/maintenance-entry-before.webp",
      alt: "Worn residential entry and trim before representative home maintenance",
    },
    after: {
      src: "/portfolio/placeholders/maintenance-entry-after.webp",
      alt: "Residential entry and trim after representative maintenance and repainting",
    },
    gallery: [
      {
        src: "/portfolio/placeholders/maintenance-entry-after.webp",
        alt: "Completed entry maintenance showing repaired trim and a clean threshold",
      },
      {
        src: "/painter-at-work.png",
        alt: "Painter completing careful trim and detail work inside a home",
      },
    ],
    review: {
      quote:
        "Several small repairs were handled in one visit, and everything was explained clearly.",
      attribution: "Sample homeowner",
      isSample: true,
    },
  },
  {
    slug: "kitchen-and-fixture-update",
    title: "Kitchen and Fixture Update",
    category: "Other Home Improvement Services",
    summary:
      "A practical kitchen update combines refreshed paint with carefully selected fixture and hardware changes.",
    condition:
      "Worn hardware, an older faucet, and tired wall paint made the kitchen feel less cared for.",
    workCompleted:
      "Representative scope: wall preparation and painting, faucet replacement, and cabinet-hardware updates.",
    result:
      "The kitchen feels cleaner and more current while preserving its existing layout and cabinetry.",
    before: {
      src: "/portfolio/placeholders/kitchen-fixture-before.webp",
      alt: "Dated kitchen fixtures and wall finish before representative improvement work",
    },
    after: {
      src: "/portfolio/placeholders/kitchen-fixture-after.webp",
      alt: "Kitchen after representative paint, faucet, and cabinet-hardware updates",
    },
    gallery: [
      {
        src: "/portfolio/placeholders/kitchen-fixture-after.webp",
        alt: "Completed kitchen update showing refreshed paint and restrained fixtures",
      },
      {
        src: "/portfolio/placeholders/interior-kitchen-after.webp",
        alt: "Representative finished kitchen with coordinated paint and cabinetry",
      },
    ],
    review: {
      quote:
        "The updates were completed carefully, and it was easy to stay informed throughout the work.",
      attribution: "Sample homeowner",
      isSample: true,
    },
  },
] as const satisfies readonly PortfolioProject[]

export const featuredPortfolioProject = portfolioProjects[0]
export const homepagePortfolioProjects = portfolioProjects.slice(1, 3)

export function getPortfolioProject(slug: string) {
  return portfolioProjects.find((project) => project.slug === slug)
}
```

- [x] **Step 4: Run the project-model test and TypeScript**

```bash
node --experimental-strip-types --test tests/portfolio-experience.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
```

Expected: both commands exit 0.

- [x] **Step 5: Commit the project model**

```bash
git add lib/portfolio-projects.ts tests/portfolio-experience.test.mjs
git commit -m "feat: add centralized portfolio project data"
```

---

### Task 3: Extract Shared Site Navigation and Contact Chrome

**Files:**
- Create: `lib/site-navigation.ts`
- Create: `components/site-skip-link.tsx`
- Create: `components/site-header.tsx`
- Create: `components/site-footer.tsx`
- Modify: `components/mobile-header-nav.tsx`
- Modify: `components/mobile-contact-bar.tsx`
- Modify: `app/page.tsx`
- Modify: `tests/portfolio-experience.test.mjs`
- Modify: `tests/technical-seo.test.mjs`

**Interfaces:**
- Produces `primaryNavigation`, `SiteSkipLink`, `SiteHeader`, and `SiteFooter` for the homepage and portfolio routes.
- Extends `MobileContactBar` with `alwaysVisible?: boolean` and `quoteHref?: string` while preserving existing homepage behavior by default.

- [x] **Step 1: Append failing navigation and shared-chrome tests**

Append to `tests/portfolio-experience.test.mjs`:

```js
test("shared navigation routes Our work to the project index", async () => {
  const navigation = await readSource("lib/site-navigation.ts")
  const page = await readSource("app/page.tsx")
  const header = await readSource("components/site-header.tsx")
  const footer = await readSource("components/site-footer.tsx")
  const mobile = await readSource("components/mobile-header-nav.tsx")
  const contactBar = await readSource("components/mobile-contact-bar.tsx")

  assert.match(navigation, /href:\s*["']\/our-work["'].*label:\s*["']Our work["']/s)
  assert.match(navigation, /href:\s*["']\/#services["']/)
  assert.match(navigation, /href:\s*["']\/#process["']/)
  assert.match(navigation, /href:\s*["']\/#reviews["']/)
  assert.match(header, /primaryNavigation\.map/)
  assert.match(mobile, /primaryNavigation\.map/)
  assert.match(page, /<SiteSkipLink\s*\/>/)
  assert.match(page, /<SiteHeader\s*\/>/)
  assert.match(page, /<SiteFooter\s*\/>/)
  assert.match(footer, /Follow UZCASA on/)
  assert.match(contactBar, /alwaysVisible\?: boolean/)
  assert.match(contactBar, /quoteHref\?: string/)
})
```

Update `tests/technical-seo.test.mjs` so the homepage landmark test expects shared components and the new `/our-work` destination instead of literal header/footer markup and `href="#work"` inside `app/page.tsx`.

- [x] **Step 2: Run the focused tests and verify they fail**

```bash
node --experimental-strip-types --test tests/portfolio-experience.test.mjs tests/technical-seo.test.mjs
```

Expected: FAIL because the shared modules and components do not exist.

- [x] **Step 3: Create the shared navigation model**

Create `lib/site-navigation.ts`:

```ts
export const primaryNavigation = [
  { href: "/#services", label: "Services" },
  { href: "/our-work", label: "Our work" },
  { href: "/#process", label: "Process" },
  { href: "/#reviews", label: "Reviews" },
] as const
```

- [x] **Step 4: Extract the skip link, header, and footer**

Move the current approved markup from `app/page.tsx` into focused server components:

```tsx
// components/site-skip-link.tsx
export function SiteSkipLink() {
  return (
    <a
      href="#main-content"
      className="sr-only fixed left-4 top-4 z-[70] rounded-full bg-[#235b57] px-4 py-3 text-sm font-semibold text-white focus:not-sr-only focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b85f42]"
    >
      Skip to main content
    </a>
  )
}
```

`SiteHeader` must retain the current sticky surface, dimensions, wordmark, desktop CTA, focus styles, and `MobileHeaderNav`. Its logo uses `href="/"`, it maps `primaryNavigation`, and its quote CTA uses `href="/#contact"`.

`SiteFooter` must retain the current wordmark, year, company line, social URLs, accessible social names, and approved spacing. Its logo uses `href="/"`.

- [x] **Step 5: Update mobile navigation and contact behavior**

Replace the local `links` constant in `MobileHeaderNav` with `primaryNavigation` plus one final contact link:

```ts
const mobileNavigation = [
  ...primaryNavigation,
  { href: "/#contact", label: "Contact" },
] as const
```

Change `MobileContactBar` to accept:

```ts
type Props = {
  alwaysVisible?: boolean
  quoteHref?: string
}

export function MobileContactBar({
  alwaysVisible = false,
  quoteHref = "#contact",
}: Props) {
```

Return early from the observer effect when `alwaysVisible` is true. Compute visibility as `alwaysVisible || (measured && shouldShowMobileContactBar(state))`, and use `href={quoteHref}` for the quote link. The homepage continues calling `<MobileContactBar />`; portfolio routes call `<MobileContactBar alwaysVisible quoteHref="/#contact" />`.

- [x] **Step 6: Replace duplicated homepage chrome**

In `app/page.tsx`, preserve the existing JSON-LD script and main-section order, but replace raw skip-link, header, and footer markup with:

```tsx
<SiteSkipLink />
<SiteHeader />
{/* existing JSON-LD */}
<main id="main-content" tabIndex={-1}>
  {/* existing landing-page sections */}
</main>
<SiteFooter />
<MobileContactBar />
```

- [x] **Step 7: Run focused tests and TypeScript**

```bash
node --experimental-strip-types --test tests/portfolio-experience.test.mjs tests/technical-seo.test.mjs tests/mobile-contact.test.mjs tests/visual-refinement.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
```

Expected: all tests and TypeScript pass.

- [x] **Step 8: Commit the shared chrome**

```bash
git add app/page.tsx components/site-skip-link.tsx components/site-header.tsx components/site-footer.tsx components/mobile-header-nav.tsx components/mobile-contact-bar.tsx lib/site-navigation.ts tests/portfolio-experience.test.mjs tests/technical-seo.test.mjs
git commit -m "refactor: share UZCASA site navigation chrome"
```

---

### Task 4: Repair the Homepage Proof of Work Composition

**Files:**
- Create: `components/portfolio-project-card.tsx`
- Modify: `components/proof-of-work.tsx`
- Modify: `lib/content.ts`
- Modify: `tests/portfolio-experience.test.mjs`
- Modify: `tests/image-optimization.test.mjs`

**Interfaces:**
- Produces `PortfolioProjectCard({ project, headingLevel, compact, sizes, className })` for homepage and index use.
- Changes `ProofOfWork` to consume `featuredPortfolioProject` and `homepagePortfolioProjects`.

- [x] **Step 1: Append failing homepage composition tests**

Append:

```js
test("homepage proof of work keeps captions attached and supporting images aligned", async () => {
  const proof = await readSource("components/proof-of-work.tsx")
  const card = await readSource("components/portfolio-project-card.tsx")

  assert.match(proof, /featuredPortfolioProject/)
  assert.match(proof, /homepagePortfolioProjects/)
  assert.match(proof, /View all projects/)
  assert.match(proof, /href="\/our-work"/)
  assert.doesNotMatch(proof, /minmax\(18rem,0\.75fr\)/)
  assert.doesNotMatch(proof, /sm:text-right/)
  assert.match(proof, /md:grid-cols-2/)
  assert.match(proof, /md:items-start/)
  assert.match(card, /aspect-\[4\/3\]/)
  assert.match(card, /headingLevel/)
  assert.match(card, /href=\{`\/our-work\/\$\{project\.slug\}`\}/)
})
```

- [x] **Step 2: Run the focused test and verify it fails**

```bash
node --experimental-strip-types --test tests/portfolio-experience.test.mjs
```

Expected: FAIL because the card does not exist and the proof section still uses detached caption and unequal highlights.

- [x] **Step 3: Implement the reusable project card**

Create a server component that:

- Wraps the card in a descriptive `<a href={`/our-work/${project.slug}`}>`.
- Uses a reserved `aspect-[4/3]` image frame.
- Uses `next/image` with caller-provided `sizes` and `loading="lazy"`.
- Renders the category, project title, and optional summary.
- Uses `h2` on the index and `h3` on the homepage through `headingLevel: 2 | 3`.
- Uses `compact` to omit the summary on homepage supporting cards.
- Applies a restrained image scale and title-color transition with `motion-reduce:transition-none`.

Public props:

```ts
type Props = {
  project: PortfolioProject
  headingLevel?: 2 | 3
  compact?: boolean
  sizes: string
  className?: string
}
```

- [x] **Step 4: Recompose `ProofOfWork`**

Keep the current section header and slider. Replace the caption with a desktop `grid-cols-[minmax(0,1fr)_auto]` layout where category, title, and description all live in the first child. Put one bordered `View all projects` action in the second child.

Replace the mismatched highlight grid with:

```tsx
<div className="uz-scrollbar-none -mx-5 mt-10 flex snap-x snap-mandatory items-start gap-4 overflow-x-auto px-5 pb-3 md:mx-0 md:mt-14 md:grid md:grid-cols-2 md:items-start md:gap-6 md:overflow-visible md:px-0 md:pb-0 lg:gap-8">
  {homepagePortfolioProjects.map((project) => (
    <PortfolioProjectCard
      key={project.slug}
      project={project}
      headingLevel={3}
      compact
      sizes="(min-width: 1280px) 580px, (min-width: 768px) calc(50vw - 3.5rem), 82vw"
      className="w-[82vw] max-w-[22rem] shrink-0 snap-start md:w-auto md:max-w-none"
    />
  ))}
</div>
```

Use the featured project fields for the slider and coherent caption. Keep all images below the fold lazy.

- [x] **Step 5: Remove the superseded proof data from `lib/content.ts`**

Delete `ProofOfWorkFeature`, `ProofOfWorkHighlight`, and `proofOfWork`. Do not remove unrelated gallery or testimonial data in this task.

Update `tests/image-optimization.test.mjs` to assert the new card's responsive `next/image` policy rather than old unequal 696px and 464px image sizes.

- [x] **Step 6: Run focused tests and TypeScript**

```bash
node --experimental-strip-types --test tests/portfolio-experience.test.mjs tests/image-optimization.test.mjs tests/technical-seo.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
```

Expected: all commands pass.

- [x] **Step 7: Commit the homepage repair**

```bash
git add components/portfolio-project-card.tsx components/proof-of-work.tsx lib/content.ts tests/portfolio-experience.test.mjs tests/image-optimization.test.mjs
git commit -m "fix: align the proof of work composition"
```

---

### Task 5: Build the Six-Project Index

**Files:**
- Create: `app/our-work/page.tsx`
- Modify: `tests/portfolio-experience.test.mjs`

**Interfaces:**
- Produces the static `/our-work` route and index metadata.
- Consumes `portfolioProjects`, `PortfolioProjectCard`, shared chrome, and the always-visible mobile contact bar.

- [x] **Step 1: Append a failing index-route test**

```js
test("the project index renders every project through one accessible grid", async () => {
  const page = await readSource("app/our-work/page.tsx")

  assert.match(page, /export const metadata:\s*Metadata/)
  assert.match(page, /canonical:\s*["']\/our-work["']/)
  assert.match(page, /<h1[^>]*>\s*Our work\s*<\/h1>/s)
  assert.match(page, /portfolioProjects\.map/)
  assert.match(page, /md:grid-cols-2/)
  assert.match(page, /<PortfolioProjectCard/)
  assert.match(page, /headingLevel=\{2\}/)
  assert.doesNotMatch(page, /filter|search|masonry/i)
  assert.match(page, /<MobileContactBar alwaysVisible quoteHref="\/#contact"\s*\/>/)
})
```

- [x] **Step 2: Run the focused test and verify it fails**

```bash
node --experimental-strip-types --test tests/portfolio-experience.test.mjs
```

Expected: FAIL because `app/our-work/page.tsx` does not exist.

- [x] **Step 3: Implement `/our-work`**

Create a server page with:

- The shared skip link and header.
- One main element with `id="main-content"` and `tabIndex={-1}`.
- A concise left-aligned header with one H1 and no eyebrow.
- A visible, quiet disclosure: `Representative project imagery and sample reviews will be replaced with verified UZCASA work.`
- A two-column desktop and one-column mobile grid mapping all six projects.
- The shared footer and `MobileContactBar alwaysVisible quoteHref="/#contact"`.

Use this metadata shape:

```ts
export const metadata: Metadata = {
  title: "Our Work | UZCASA Painting & Home Maintenance",
  description:
    "Explore representative UZCASA painting, drywall repair, pressure washing, decorative tile painting, and home maintenance projects.",
  alternates: { canonical: "/our-work" },
  openGraph: {
    type: "website",
    url: "/our-work",
    title: "Our Work | UZCASA Painting & Home Maintenance",
    description:
      "Explore representative UZCASA painting, repair, cleaning, and maintenance projects.",
    images: [featuredPortfolioProject.after.src],
  },
}
```

- [x] **Step 4: Run focused tests and TypeScript**

```bash
node --experimental-strip-types --test tests/portfolio-experience.test.mjs tests/technical-seo.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
```

Expected: both commands pass.

- [x] **Step 5: Commit the project index**

```bash
git add app/our-work/page.tsx tests/portfolio-experience.test.mjs
git commit -m "feat: add the UZCASA project index"
```

---

### Task 6: Build the Dedicated Case-Study Route

**Files:**
- Create: `app/our-work/[slug]/page.tsx`
- Modify: `tests/portfolio-experience.test.mjs`

**Interfaces:**
- Produces six statically generated case-study pages and route-specific metadata.
- Consumes `getPortfolioProject`, `portfolioProjects`, `BeforeAfter`, shared chrome, `next/image`, and `notFound()`.

- [x] **Step 1: Append failing case-study tests**

```js
test("case studies are static, project-specific, and honest about sample reviews", async () => {
  const page = await readSource("app/our-work/[slug]/page.tsx")

  assert.match(page, /generateStaticParams/)
  assert.match(page, /portfolioProjects\.map/)
  assert.match(page, /generateMetadata/)
  assert.match(page, /getPortfolioProject/)
  assert.match(page, /notFound\(\)/)
  assert.match(page, /<BeforeAfter/)
  assert.match(page, /<blockquote/)
  assert.match(page, /<cite/)
  assert.match(page, /Sample review/)
  assert.doesNotMatch(page, /aggregateRating|reviewRating|ratingValue/)
  assert.match(page, /Get a Free Quote/)
  assert.match(page, /Previous project/)
  assert.match(page, /Next project/)
})
```

- [x] **Step 2: Run the focused test and verify it fails**

```bash
node --experimental-strip-types --test tests/portfolio-experience.test.mjs
```

Expected: FAIL because the dynamic project route does not exist.

- [x] **Step 3: Implement static params and metadata**

Use Next.js 16 async route params:

```ts
type Props = {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return portfolioProjects.map((project) => ({ slug: project.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const project = getPortfolioProject(slug)
  if (!project) return {}

  const title = `${project.title} | UZCASA Work`
  const canonical = `/our-work/${project.slug}`

  return {
    title,
    description: project.summary,
    alternates: { canonical },
    openGraph: {
      type: "article",
      url: canonical,
      title,
      description: project.summary,
      images: [{ url: project.after.src, alt: project.after.alt }],
    },
  }
}
```

- [x] **Step 4: Implement the case-study page**

Build the page sequence from the approved spec:

1. Shared skip link and header.
2. `Back to all projects` link.
3. Category, H1, and summary.
4. Large `BeforeAfter` using 16:10 desktop and 4:3 mobile ratios.
5. An open three-row `<dl>` for `Initial condition`, `Work completed`, and `Finished result`.
6. Two 4:3 supporting images in an equal two-column grid.
7. One image-and-review split using `blockquote`, `cite`, visible `Sample review`, and no stars or badges.
8. `Get a Free Quote` linking to `/#contact`.
9. Previous and next project links, wrapping at the ends of the six-project array.
10. Shared footer and always-visible mobile contact bar.

Use the project's after image as the likely LCP image with eager loading in the primary comparison. Keep gallery imagery lazy and pass exact `sizes` values for desktop, tablet, and mobile.

- [x] **Step 5: Run focused tests and TypeScript**

```bash
node --experimental-strip-types --test tests/portfolio-experience.test.mjs tests/image-optimization.test.mjs tests/technical-seo.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
```

Expected: all commands pass.

- [x] **Step 6: Commit the case studies**

```bash
git add app/our-work/[slug]/page.tsx tests/portfolio-experience.test.mjs tests/image-optimization.test.mjs
git commit -m "feat: add portfolio case study pages"
```

---

### Task 7: Extend Sitemap and SEO Coverage

**Files:**
- Modify: `app/sitemap.ts`
- Modify: `tests/technical-seo.test.mjs`

**Interfaces:**
- Adds `/our-work` and all six `/our-work/[slug]` routes to the canonical sitemap.
- Does not change preview-route exclusions or homepage LocalBusiness structured data.

- [x] **Step 1: Replace the outdated sitemap assertion with a failing public-route test**

Change the sitemap test to assert:

```js
test("sitemap exposes the canonical landing page and public portfolio routes", async () => {
  const sitemap = await readSource("app/sitemap.ts")
  const robots = await readSource("app/robots.ts")

  assert.match(sitemap, /MetadataRoute\.Sitemap/)
  assert.match(sitemap, /url:\s*absoluteUrl\(["']\/["']\)/)
  assert.match(sitemap, /url:\s*absoluteUrl\(["']\/our-work["']\)/)
  assert.match(sitemap, /portfolioProjects\.map/)
  assert.match(sitemap, /`\/our-work\/\$\{project\.slug\}`/)
  assert.doesNotMatch(sitemap, /new Date/)
  assert.doesNotMatch(sitemap, /warm|bold/)

  assert.match(robots, /allow:\s*["']\/["']/)
  assert.match(robots, /disallow:\s*\[["']\/warm["'],\s*["']\/bold["']\]/)
  assert.match(robots, /sitemap:\s*absoluteUrl\(["']\/sitemap\.xml["']\)/)
})
```

- [x] **Step 2: Run the SEO test and verify it fails**

```bash
node --experimental-strip-types --test tests/technical-seo.test.mjs
```

Expected: FAIL because the sitemap still contains only `/`.

- [x] **Step 3: Extend the sitemap**

Implement:

```ts
import type { MetadataRoute } from "next"

import { portfolioProjects } from "@/lib/portfolio-projects"
import { absoluteUrl } from "@/lib/site-url"

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: absoluteUrl("/"),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: absoluteUrl("/our-work"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...portfolioProjects.map((project) => ({
      url: absoluteUrl(`/our-work/${project.slug}`),
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
  ]
}
```

- [x] **Step 4: Run all source tests and TypeScript**

```bash
node --experimental-strip-types --test tests/*.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
git diff --check
```

Expected: all tests pass, TypeScript exits 0, and whitespace check returns no output.

- [x] **Step 5: Commit sitemap coverage**

```bash
git add app/sitemap.ts tests/technical-seo.test.mjs
git commit -m "feat: add portfolio routes to the sitemap"
```

---

### Task 8: Build, Run, and Perform Responsive Visual QA

**Files:**
- Modify only files proven necessary by failures found during this task.

**Interfaces:**
- Proves every route builds, renders, responds, and preserves the approved design before deployment.

- [x] **Step 1: Run the complete automated verification suite**

```bash
node --experimental-strip-types --test tests/*.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
git diff --check
npm run build -- --webpack
```

Expected: every command exits 0. The build route table includes `/`, `/our-work`, and `/our-work/[slug]` with six statically generated params.

- [x] **Step 2: Start the production build locally**

```bash
npm run start -- --hostname 127.0.0.1 --port 3022
```

Keep the server running for the remaining browser checks.

- [x] **Step 3: Verify homepage Proof of Work at 390x844**

Open `http://127.0.0.1:3022/#work` in the in-app browser and verify:

- No horizontal page overflow.
- Featured comparison remains draggable and keyboard-operable.
- Category, title, and description form one contiguous caption block.
- `View all projects` is visible and at least 44px high.
- Supporting cards are the same rendered height and scroll-snap cleanly.
- The sticky contact bar does not cover the caption, slider handle, or portfolio link.

- [x] **Step 4: Verify homepage Proof of Work at 1280x900**

Confirm:

- The description is not detached in the far-right column.
- Supporting image top edges and heights match exactly.
- Both cards use 4:3 frames.
- The section still matches surrounding landing-page typography and spacing.

- [x] **Step 5: Verify `/our-work` at mobile, tablet, and desktop**

Use 390x844, 768x1024, and 1280x900. Confirm:

- One-column mobile and two-column tablet/desktop behavior.
- Six cards and six descriptive links.
- No filter UI.
- Images do not shift after load.
- Main navigation `Our work` resolves to `/our-work`.
- Mobile menu opens, Escape closes it, and focus returns to the menu button.
- Sticky Call and Get a Quote actions remain usable.

- [x] **Step 6: Verify all six case-study routes**

Visit every slug from `portfolioProjects`. For each route confirm:

- Correct category, H1, summary, comparison, supporting images, and sample review.
- Keyboard slider arrows change `aria-valuenow`.
- `Sample review` is visible.
- Previous and next links resolve correctly.
- `Get a Free Quote` and mobile quote action resolve to `/#contact`.
- No console errors, broken images, overflow, or layout shifts.

Visit `/our-work/not-a-project` and confirm it returns the Next.js 404 experience.

- [x] **Step 7: Verify generated metadata and crawl routes**

Check raw HTML and endpoints:

```bash
curl -fsS http://127.0.0.1:3022/sitemap.xml
curl -fsS http://127.0.0.1:3022/our-work
curl -fsS http://127.0.0.1:3022/our-work/craftsman-exterior-refresh
```

Confirm canonical URLs, distinct titles and descriptions, Open Graph images, and all seven portfolio URLs in the sitemap. Confirm no sample review appears in JSON-LD.

- [x] **Step 8: Fix only proven issues and rerun verification**

Use `apply_patch` for code fixes. Repeat the relevant automated and browser checks after every correction. Run the full suite and build again after the final correction.

- [x] **Step 9: Run the frontend pre-flight audit**

Confirm:

- One light page theme and one existing accent system.
- Existing radius rules are preserved.
- No new gradients, floating badges, decorative dots, scoring bars, generic filters, or unnecessary animation.
- No em-dash or en-dash characters appear in visible new copy.
- No CTA wraps at desktop.
- All six project pages have real media frames and honest placeholder disclosure.
- LCP imagery is eager only where appropriate; supporting media remains lazy.
- No new dependency or client component was introduced unnecessarily.

- [x] **Step 10: Commit proven QA corrections**

If Task 8 required corrections:

```bash
git add app/page.tsx app/sitemap.ts app/our-work/page.tsx 'app/our-work/[slug]/page.tsx' components/proof-of-work.tsx components/portfolio-project-card.tsx components/site-header.tsx components/site-footer.tsx components/site-skip-link.tsx components/mobile-header-nav.tsx components/mobile-contact-bar.tsx lib/portfolio-projects.ts lib/site-navigation.ts tests/portfolio-experience.test.mjs tests/technical-seo.test.mjs tests/image-optimization.test.mjs
git commit -m "fix: refine portfolio responsive behavior"
```

If no correction was needed, do not create an empty commit.

---

### Task 9: Deploy and Smoke Test the Existing Vercel Project

**Files:**
- Modify: `docs/superpowers/plans/2026-08-12-project-portfolio.md`

**Interfaces:**
- Deploys the verified clean runtime commit to the existing UZCASA Vercel project.
- Produces live evidence for homepage, index, six case-study routes, sitemap, metadata, interactions, and error logs.

- [x] **Step 1: Prove the deployment source is clean and committed**

```bash
git status --short
git rev-parse --short HEAD
```

Expected: status output is empty. Record the exact runtime-source commit.

- [x] **Step 2: Deploy the verified commit**

```bash
npx --yes vercel@latest deploy --prod --yes --logs
```

Expected: build succeeds and `https://uzcasa.vercel.app` points to the new production deployment.

- [x] **Step 3: Verify public responses**

```bash
curl -fsS -o /dev/null -w 'homepage=%{http_code}\n' https://uzcasa.vercel.app/
curl -fsS -o /dev/null -w 'portfolio=%{http_code}\n' https://uzcasa.vercel.app/our-work
curl -fsS -o /dev/null -w 'case-study=%{http_code}\n' https://uzcasa.vercel.app/our-work/craftsman-exterior-refresh
curl -fsS -o /dev/null -w 'sitemap=%{http_code}\n' https://uzcasa.vercel.app/sitemap.xml
```

Expected: all responses return 200.

- [x] **Step 4: Run the production browser smoke test**

Repeat the critical homepage alignment, index-grid, one representative case-study, navigation, slider, mobile contact, console, and overflow checks at 390x844 and 1280x900.

- [x] **Step 5: Check bounded production errors**

```bash
npx --yes vercel@latest logs --environment production --level error --since 15m --limit 20 --no-color
```

Expected: no application errors for the deployment.

- [x] **Step 6: Complete and commit this plan record**

Change every implementation checkbox in this plan from `[ ]` to `[x]`, then run:

```bash
git add docs/superpowers/plans/2026-08-12-project-portfolio.md
git commit -m "docs: complete project portfolio implementation plan"
git status --short
```

Expected: the checklist commit succeeds and final status is empty.

---

## Final Acceptance Audit

Before declaring completion, map every approved requirement to direct evidence:

- **Homepage alignment:** desktop geometry proves the featured description shares one caption stack and both supporting image frames have identical top coordinates, widths, heights, and 4:3 ratios.
- **Separate portfolio destination:** `/our-work` returns 200, contains six cards, and is the `Our work` destination in desktop and mobile navigation.
- **Six service categories:** centralized data and rendered index contain exactly one project for each approved service category.
- **Dedicated pages:** all six slugs return 200 with correct project-specific content and unknown slugs return 404.
- **Project imagery and reviews:** each case study renders matched before/after imagery, two supporting media frames, and one visibly labeled sample review attached to that project.
- **No false proof claims:** sample attribution is explicit and structured data contains no review or rating fields.
- **Design preservation:** screenshots confirm the existing brand palette, typography, radii, header, footer, and landing-page sections remain cohesive.
- **Mobile quality:** index, case pages, slider, menu, and contact bar are usable at 390px without obstruction or overflow.
- **Accessibility:** one H1 per route, logical headings, semantic figures and quotations, focus visibility, keyboard slider behavior, and descriptive alt text pass.
- **Performance:** images use `next/image`, dimensions are reserved, only likely LCP media loads eagerly, and no dependency or unnecessary client component was added.
- **SEO:** unique metadata and canonicals exist for the index and all projects, the sitemap lists all public routes, and no city or business facts were invented.
- **Verification and deployment:** all automated tests, TypeScript, production build, local browser QA, Vercel deployment, live smoke tests, and error-log checks pass from a clean committed source.
