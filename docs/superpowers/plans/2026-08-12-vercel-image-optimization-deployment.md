# UZCASA Vercel Image Optimization and Deployment Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Enable Vercel-native responsive image optimization for every homepage content image, preserve the approved UZCASA design and behavior, and deploy the verified committed site to Vercel production.

**Architecture:** Remove the global Next.js image-optimization bypass, keep the hero on `next/image`, and convert the reusable comparison and supporting portfolio images to `next/image` with layout-specific `sizes`. Preserve all existing component behavior and verify the same committed source locally before linking it to a Vercel project and creating a production deployment through the official CLI.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, `next/image`, Node test runner, Vercel CLI, in-app browser responsive verification.

## Global Constraints

- Change image delivery only; do not redesign, rewrite copy, replace imagery, or reorder sections.
- Add no runtime dependency, custom image loader, image CDN, remote image pattern, blur placeholder, animation, or JavaScript image observer.
- Use the existing local images under `public/`.
- Preserve every existing aspect ratio, object-cover crop, border radius, shadow, alt text, section position, and responsive layout.
- Preserve pointer capture, touch panning, keyboard increments, accessible slider semantics, comparison callbacks, carousel timing, pause behavior, mobile navigation, quote form, and mobile contact bar.
- Keep the hero as the only prioritized image; keep all below-the-fold content images lazy.
- Preserve 48-pixel comparison handles and 44- to 48-pixel interactive targets.
- Keep `/`, `/warm`, and `/bold` buildable and renderable.
- Use Vercel's standard Next.js runtime and `/_next/image` pipeline; add no `vercel.json` unless a verified deployment failure requires an explicit setting.
- Do not commit `.vercel/`, credentials, tokens, `.env*.local`, build output, or deployment artifacts.
- Deploy only after source tests, behavior tests, TypeScript, production build, and four-viewport browser verification pass.
- The final production deployment must come from the verified runtime-source commit.

---

## File Structure

### Create

- `tests/image-optimization.test.mjs`: focused source invariants for the global optimizer, the reusable comparison image implementation, and homepage portfolio image usage.

### Modify

- `next.config.mjs`: remove the global image-optimization bypass.
- `components/before-after.tsx`: render both comparison layers with `next/image`, preserve the reveal geometry, and accept responsive `sizes`.
- `components/proof-of-work.tsx`: supply comparison sizes and convert supporting project images to `next/image`.
- `components/testimonial-carousel.tsx`: supply testimonial-specific comparison sizes.
- `docs/superpowers/plans/2026-08-12-vercel-image-optimization-deployment.md`: record completed verification and deployment steps.

No content data, route, form, navigation, visual token, or package manifest change is required.

---

### Task 1: Enable the Native Next.js Image Pipeline

**Files:**
- Create: `tests/image-optimization.test.mjs`
- Modify: `next.config.mjs:1-11`

**Interfaces:**
- Consumes: the existing `NextConfig` object and Vercel's standard Next.js runtime.
- Produces: a configuration without `images.unoptimized`, allowing every `next/image` instance to emit responsive optimizer URLs.

- [ ] **Step 1: Write the failing configuration test**

Create `tests/image-optimization.test.mjs` with:

```js
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import test from "node:test"

const projectRoot = new URL("../", import.meta.url)
const readSource = (path) => readFile(new URL(path, projectRoot), "utf8")

test("Next.js image optimization is enabled", async () => {
  const config = await readSource("next.config.mjs")

  assert.doesNotMatch(config, /unoptimized\s*:\s*true/)
  assert.doesNotMatch(config, /loader\s*:/)
  assert.doesNotMatch(config, /loaderFile\s*:/)
})
```

- [ ] **Step 2: Run the test and verify the expected failure**

Run:

```bash
node --test tests/image-optimization.test.mjs
```

Expected: FAIL at `assert.doesNotMatch(config, /unoptimized\s*:\s*true/)` because the current configuration explicitly disables optimization.

- [ ] **Step 3: Remove the global optimization bypass**

Replace `next.config.mjs` with:

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
}

export default nextConfig
```

Do not add `images.formats`, `deviceSizes`, `imageSizes`, `qualities`, `localPatterns`, `remotePatterns`, or a custom loader. The current local content images are compatible with the framework defaults, and this pass should not create unnecessary transformations or deployment configuration.

- [ ] **Step 4: Run the focused test and TypeScript**

Run:

```bash
node --test tests/image-optimization.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
```

Expected: the image-configuration test passes and TypeScript exits 0.

- [ ] **Step 5: Commit the configuration change**

```bash
git add next.config.mjs tests/image-optimization.test.mjs
git commit -m "perf: enable Next.js image optimization"
```

---

### Task 2: Optimize the Reusable Before-and-After Component

**Files:**
- Modify: `tests/image-optimization.test.mjs`
- Modify: `components/before-after.tsx:1-107`
- Modify: `components/proof-of-work.tsx:22-30`
- Modify: `components/testimonial-carousel.tsx:101-110`

**Interfaces:**
- Consumes: the existing `BeforeAfter` props and interaction callbacks.
- Produces: the same `BeforeAfter` component with one additive optional prop, `sizes?: string`, defaulting to `"(min-width: 1024px) 50vw, 100vw"`.
- Preserves: `loading?: "eager" | "lazy"`, pointer and keyboard behavior, ARIA values, and the public callback signatures.

- [ ] **Step 1: Append the failing comparison-image test**

Append to `tests/image-optimization.test.mjs`:

```js
test("before-and-after images use responsive Next Image layers", async () => {
  const comparison = await readSource("components/before-after.tsx")
  const proof = await readSource("components/proof-of-work.tsx")
  const testimonials = await readSource("components/testimonial-carousel.tsx")

  assert.match(comparison, /import Image from "next\/image"/)
  assert.doesNotMatch(comparison, /<img\b/)
  assert.match(comparison, /sizes\?: string/)
  assert.match(comparison, /sizes=\{sizes\}/)
  assert.match(comparison, /fill/)
  assert.match(comparison, /clipPath/)
  assert.match(comparison, /loading=\{loading\}/)
  assert.match(proof, /sizes="\(min-width: 1280px\) 1200px/)
  assert.match(testimonials, /sizes="\(min-width: 1280px\) 720px/)
})
```

- [ ] **Step 2: Run the test and verify the expected failure**

Run:

```bash
node --test tests/image-optimization.test.mjs
```

Expected: the configuration test passes and the new comparison test fails because `BeforeAfter` still contains raw `<img>` elements and no `sizes` prop.

- [ ] **Step 3: Replace the comparison image layers without changing interaction behavior**

Replace `components/before-after.tsx` with:

```tsx
"use client"

import Image from "next/image"
import { useCallback, useRef, useState } from "react"
import { MoveHorizontal } from "lucide-react"

type Props = {
  before: string
  after: string
  alt: string
  className?: string
  rounded?: string
  aspectClassName?: string
  loading?: "eager" | "lazy"
  sizes?: string
  onInteractionStart?: () => void
  onInteractionEnd?: () => void
}

export function BeforeAfter({
  before,
  after,
  alt,
  className = "",
  rounded = "rounded-2xl",
  aspectClassName = "aspect-[4/3]",
  loading = "lazy",
  sizes = "(min-width: 1024px) 50vw, 100vw",
  onInteractionStart,
  onInteractionEnd,
}: Props) {
  const [position, setPosition] = useState(50)
  const ref = useRef<HTMLDivElement>(null)

  const update = useCallback((clientX: number) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    setPosition(Math.min(96, Math.max(4, ((clientX - rect.left) / rect.width) * 100)))
  }, [])

  const handlePointer = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.buttons === 1 || event.pointerType === "touch") update(event.clientX)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
    event.preventDefault()
    setPosition((current) =>
      Math.min(96, Math.max(4, current + (event.key === "ArrowRight" ? 4 : -4))),
    )
  }

  return (
    <div
      ref={ref}
      className={`group relative w-full touch-pan-y select-none overflow-hidden bg-[#d9cbbd] ${aspectClassName} ${rounded} ${className}`}
      onPointerDown={(event) => {
        onInteractionStart?.()
        event.currentTarget.setPointerCapture(event.pointerId)
        update(event.clientX)
      }}
      onPointerMove={handlePointer}
      onPointerUp={() => onInteractionEnd?.()}
      onPointerCancel={() => onInteractionEnd?.()}
      onLostPointerCapture={() => onInteractionEnd?.()}
      role="group"
      aria-label={`Before and after comparison for ${alt}`}
    >
      <Image
        src={after}
        alt={`${alt}, after completion`}
        fill
        sizes={sizes}
        loading={loading}
        className="object-cover"
        draggable={false}
      />
      <div
        className="absolute inset-0"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        aria-hidden="true"
      >
        <Image
          src={before}
          alt=""
          fill
          sizes={sizes}
          loading={loading}
          className="object-cover"
          draggable={false}
        />
      </div>

      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-[#30261f]/82 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-sm sm:left-4 sm:top-4 sm:px-3 sm:py-1.5 sm:text-[11px]">
        Before
      </span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-[#fcfbf8]/92 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#30261f] backdrop-blur-sm sm:right-4 sm:top-4 sm:px-3 sm:py-1.5 sm:text-[11px]">
        After
      </span>

      <div
        className="pointer-events-none absolute inset-y-0 z-10 w-px bg-white shadow-[0_0_0_1px_rgba(48,38,31,0.12)]"
        style={{ left: `${position}%` }}
      >
        <button
          type="button"
          aria-label="Adjust before and after comparison. Use left and right arrow keys."
          aria-valuemin={4}
          aria-valuemax={96}
          aria-valuenow={Math.round(position)}
          role="slider"
          onKeyDown={handleKeyDown}
          className="pointer-events-auto absolute top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full border-4 border-white bg-[#235b57] text-white shadow-xl transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#b85f42] active:scale-95"
        >
          <MoveHorizontal className="h-5 w-5" />
        </button>
      </div>
    </div>
  )
}
```

The clipped before layer must remain full-container width. Do not restore the old dynamic inner-image width calculation; clipping a full layer is what prevents the source from stretching as `position` changes.

- [ ] **Step 4: Supply Proof of Work comparison sizes**

In `components/proof-of-work.tsx`, add this prop to the existing featured `BeforeAfter` call after `rounded`:

```tsx
sizes="(min-width: 1280px) 1200px, (min-width: 768px) calc(100vw - 5rem), calc(100vw - 2.5rem)"
```

The complete call must be:

```tsx
<BeforeAfter
  before={feature.before}
  after={feature.after}
  alt={feature.alt}
  aspectClassName="aspect-[4/3] lg:aspect-[16/10]"
  className="shadow-[0_22px_54px_rgba(48,38,31,0.11)]"
  rounded="rounded-[1.25rem] sm:rounded-[1.5rem]"
  sizes="(min-width: 1280px) 1200px, (min-width: 768px) calc(100vw - 5rem), calc(100vw - 2.5rem)"
/>
```

- [ ] **Step 5: Supply testimonial comparison sizes**

In `components/testimonial-carousel.tsx`, replace only the existing `BeforeAfter` call with:

```tsx
<BeforeAfter
  before={review.before}
  after={review.after}
  alt={review.alt}
  aspectClassName="aspect-[16/10] lg:aspect-auto lg:min-h-[28rem]"
  className="lg:h-full"
  rounded="rounded-none"
  sizes="(min-width: 1280px) 720px, (min-width: 1024px) 58vw, (min-width: 640px) calc(100vw - 4rem), calc(100vw - 2.5rem)"
  onInteractionStart={onComparisonInteractionStart}
  onInteractionEnd={onComparisonInteractionEnd}
/>
```

Do not change any carousel state, timer, transition, focus, hover, reduced-motion, or announcement code.

- [ ] **Step 6: Run focused, behavior, and type checks**

Run:

```bash
node --test tests/image-optimization.test.mjs tests/visual-refinement.test.mjs
node --experimental-strip-types --test tests/mobile-contact.test.mjs tests/quote-email.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
```

Expected: nine source tests pass, six behavior tests pass, and TypeScript exits 0.

- [ ] **Step 7: Commit the comparison optimization**

```bash
git add tests/image-optimization.test.mjs components/before-after.tsx components/proof-of-work.tsx components/testimonial-carousel.tsx
git commit -m "perf: optimize comparison imagery"
```

---

### Task 3: Optimize the Supporting Portfolio Rail

**Files:**
- Modify: `tests/image-optimization.test.mjs`
- Modify: `components/proof-of-work.tsx:1-83`

**Interfaces:**
- Consumes: `proofOfWork.highlights`, including each project's `src`, `alt`, and `aspect` values.
- Produces: the same figures and responsive rail with `next/image` fill rendering and landscape/square `sizes` hints.

- [ ] **Step 1: Append the failing supporting-image test**

Append to `tests/image-optimization.test.mjs`:

```js
test("hero and supporting projects use the intended responsive image policy", async () => {
  const hero = await readSource("components/home-hero.tsx")
  const proof = await readSource("components/proof-of-work.tsx")
  const comparison = await readSource("components/before-after.tsx")
  const testimonials = await readSource("components/testimonial-carousel.tsx")

  assert.match(hero, /import Image from "next\/image"/)
  assert.doesNotMatch(hero, /<img\b/)
  assert.match(hero, /priority/)
  assert.match(hero, /sizes="\(min-width: 1280px\) 650px/)
  assert.match(proof, /import Image from "next\/image"/)
  assert.doesNotMatch(proof, /<img\b/)
  assert.match(proof, /fill/)
  assert.match(proof, /loading="lazy"/)
  assert.match(proof, /\(min-width: 1280px\) 696px/)
  assert.match(proof, /\(min-width: 1280px\) 464px/)
  assert.match(proof, /82vw/)
  assert.doesNotMatch(comparison + proof + testimonials, /\bpriority\b|\bpreload\b/)
})
```

- [ ] **Step 2: Run the test and verify the expected failure**

Run:

```bash
node --test tests/image-optimization.test.mjs
```

Expected: the first two tests pass and the supporting-image test fails because `proof-of-work.tsx` still renders a raw `<img>`.

- [ ] **Step 3: Import Next Image**

Add this as the first import in `components/proof-of-work.tsx`:

```tsx
import Image from "next/image"
```

- [ ] **Step 4: Replace the supporting raw image with a responsive fill image**

Inside the `highlights.map` block, replace the existing media wrapper with:

```tsx
<div
  className={`relative overflow-hidden rounded-[1.25rem] bg-[#d9cbbd] sm:rounded-[1.5rem] ${
    project.aspect === "square"
      ? "aspect-[4/3] md:aspect-square"
      : "aspect-[4/3]"
  }`}
>
  <Image
    src={project.src}
    alt={project.alt}
    fill
    sizes={
      project.aspect === "square"
        ? "(min-width: 1280px) 464px, (min-width: 768px) 38vw, 82vw"
        : "(min-width: 1280px) 696px, (min-width: 768px) 58vw, 82vw"
    }
    loading="lazy"
    className="object-cover"
  />
</div>
```

Keep the enclosing figure, rail classes, captions, and map key unchanged.

- [ ] **Step 5: Run all source, behavior, and type checks**

Run:

```bash
node --test tests/image-optimization.test.mjs tests/visual-refinement.test.mjs
node --experimental-strip-types --test tests/mobile-contact.test.mjs tests/quote-email.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
git diff --check
```

Expected: all ten source tests pass, all six behavior tests pass, TypeScript exits 0, and `git diff --check` prints nothing.

- [ ] **Step 6: Commit the portfolio optimization**

```bash
git add tests/image-optimization.test.mjs components/proof-of-work.tsx
git commit -m "perf: optimize portfolio project images"
```

---

### Task 4: Production Build and Local Visual Acceptance

**Files:**
- Modify only if a verified regression is found: `components/home-hero.tsx`, `components/before-after.tsx`, `components/proof-of-work.tsx`, or `components/testimonial-carousel.tsx`

**Interfaces:**
- Consumes: the complete optimized image implementation from Tasks 1-3.
- Produces: a verified runtime-source commit ready for production deployment.

- [ ] **Step 1: Run the complete automated audit**

Run:

```bash
node --test tests/image-optimization.test.mjs tests/visual-refinement.test.mjs
node --experimental-strip-types --test tests/mobile-contact.test.mjs tests/quote-email.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
git diff --check
```

Expected: ten source tests pass, six behavior tests pass, TypeScript exits 0, and the whitespace audit is clean.

- [ ] **Step 2: Build the production site**

Run:

```bash
npm run build -- --webpack
```

Expected:

- compilation succeeds;
- `/`, `/warm`, and `/bold` are reported as statically generated routes;
- no image configuration, TypeScript configuration, or runtime compilation error appears.

If the build regenerates an untracked `next-env.d.ts`, delete only that generated untracked file with `apply_patch`. Do not remove any tracked file.

- [ ] **Step 3: Start the verified production build locally**

Stop only the known UZCASA process already bound to `127.0.0.1:3011`, then run:

```bash
npm run start -- --hostname 127.0.0.1 --port 3011
```

Expected: Next.js reports `Ready` and serves `http://127.0.0.1:3011/`.

- [ ] **Step 4: Verify image delivery in the rendered DOM**

Open `http://127.0.0.1:3011/` and inspect all homepage content images.

Verify:

- hero, Proof of Work, and testimonial image `currentSrc` values start with `http://127.0.0.1:3011/_next/image?`;
- each optimized URL returns a successful response;
- the hero has `fetchpriority="high"` or an equivalent preload emitted by Next.js;
- below-the-fold portfolio and testimonial images have `loading="lazy"`;
- no homepage content image is missing its intended accessible alt text;
- no image has zero natural width after it enters the viewport.

- [ ] **Step 5: Verify desktop at 1280x900**

Capture the hero, Proof of Work, reviews, and contact close at 1280x900.

Verify:

- the hero image has the same crop, 5:4 desktop aspect, radius, and shadow;
- featured comparison remains 16:10 with a 48-pixel centered handle;
- the before layer does not resize or shift when the handle moves;
- supporting work remains a 1.2/0.8 asymmetric grid with unchanged crops;
- the testimonial image and green review pane preserve their approved proportions;
- no horizontal overflow or layout shift is visible.

- [ ] **Step 6: Verify tablet at 768x1024**

Verify:

- desktop navigation is active and the sticky mobile contact bar is hidden;
- hero and comparison images preserve their tablet geometry;
- supporting portfolio projects remain a static two-column grid;
- no image is oversized, missing, or horizontally clipped by the page.

- [ ] **Step 7: Verify mobile at 390x844 and 320x720**

At both widths verify:

- no horizontal overflow;
- the hero is fully visible with the same crop and CTA layout;
- service assurances fit without clipping;
- featured comparison handle is exactly 48 by 48 pixels;
- the supporting project rail is horizontally scrollable and retains a next-item peek;
- testimonial comparison handle is exactly 48 by 48 pixels;
- sticky Call/Get a Quote bar remains compact and hides over the hero and contact;
- the contact form remains unobstructed.

- [ ] **Step 8: Regression-test comparison and carousel behavior**

In the browser:

1. Focus the featured comparison slider and press ArrowRight; verify `aria-valuenow` increases by 4.
2. Drag the featured handle; verify the before reveal changes without the source image stretching.
3. Focus the testimonial comparison slider and press ArrowLeft; verify `aria-valuenow` decreases by 4.
4. Leave focus within the testimonial comparison for longer than 7 seconds; verify autoplay remains paused.
5. Click Next; verify two carousel layers exist during the transition and one remains after 500 milliseconds.
6. Toggle Pause/Play; verify the label and `aria-pressed` state update.

- [ ] **Step 9: Verify alternate routes and browser errors**

Open `/warm` and `/bold` at 768x1024. Verify both render, have no application error, and have no horizontal overflow. Inspect captured browser logs and verify there are no console errors on `/`, `/warm`, or `/bold`.

- [ ] **Step 10: Apply only bounded corrections if a regression is proven**

Use this correction table and edit only the smallest responsible image component:

| Verified issue | Allowed correction |
| --- | --- |
| Wrong responsive source width | Correct the responsible `sizes` string; do not change layout classes. |
| Changed crop | Correct `object-position`; do not replace the image. |
| Comparison image stretches | Correct the full-layer clipping geometry; do not restore dynamic rendered widths. |
| Layout shift | Restore the existing aspect wrapper or explicit hero dimensions. |
| Below-fold eager request | Remove only the incorrect preload/eager prop and retain `loading="lazy"`. |
| Interaction regression | Restore the previous event/state code and retain only the image-rendering change. |
| Horizontal overflow | Correct only the responsible positioned image or wrapper; do not add a new page-level overflow mask. |

After any correction, repeat Steps 1, 2, and the affected browser checks.

- [ ] **Step 11: Commit the verified runtime source**

If Task 4 required no corrections, verify `git status --short` is empty and record the current commit with:

```bash
git rev-parse --short HEAD
```

If bounded corrections were required, run all Step 1 checks again, then commit only the corrected runtime files:

```bash
git add components/home-hero.tsx components/before-after.tsx components/proof-of-work.tsx components/testimonial-carousel.tsx tests/image-optimization.test.mjs
git commit -m "fix: preserve optimized image layouts"
```

Expected: the recorded commit is the exact runtime source to deploy in Task 5.

---

### Task 5: Link and Deploy the Verified Commit to Vercel Production

**Files:**
- Generated but ignored: `.vercel/project.json`
- Modify: `docs/superpowers/plans/2026-08-12-vercel-image-optimization-deployment.md`

**Interfaces:**
- Consumes: the clean verified runtime-source commit from Task 4 and the user's Vercel account authorization.
- Produces: a Vercel production project named `uzcasa`, an HTTPS production deployment URL, a production smoke-test result, and a clean local worktree.

- [ ] **Step 1: Prove the deployment source is committed and clean**

Run:

```bash
git status --short
git rev-parse --short HEAD
```

Expected: status output is empty. Record the exact short commit ID in the execution log; do not deploy with uncommitted runtime changes.

- [ ] **Step 2: Check Vercel authentication without adding a dependency**

Run the CLI ephemerally:

```bash
npx --yes vercel@latest whoami
```

Expected: it prints the authenticated Vercel username or team identity.

If it reports that authentication is required, run:

```bash
npx --yes vercel@latest login
```

Complete the official browser/email authentication flow, rerun `whoami`, and continue only after the identity is confirmed. Do not store or print an authentication token.

- [ ] **Step 3: Link the local repository to the production project**

Run:

```bash
npx --yes vercel@latest link --yes --project uzcasa
```

Expected:

- the CLI uses the authenticated default scope;
- it links to an existing `uzcasa` project in that scope or creates it;
- framework detection identifies Next.js;
- `.vercel/project.json` is created locally and remains ignored by Git.

Then run:

```bash
git status --short
```

Expected: output remains empty because `.vercel/` is ignored.

- [ ] **Step 4: Create the production deployment**

Run:

```bash
npx --yes vercel@latest deploy --prod --yes --logs
```

Expected:

- Vercel uploads the current linked project;
- the remote Next.js build succeeds;
- the command prints an HTTPS production deployment URL on stdout;
- the production alias is assigned automatically.

Record the exact URL printed by this command as the production URL. Do not infer or construct a URL from the project name.

- [ ] **Step 5: Verify the production deployment and logs**

In the same terminal session, run `read`, paste the exact immutable deployment URL printed by Step 4, press Return, and use that captured value with the official CLI:

```bash
read -r UZCASA_PRODUCTION_URL
npx --yes vercel@latest curl / --deployment "$UZCASA_PRODUCTION_URL"
npx --yes vercel@latest logs --environment production --level error --since 5m
```

Expected: the authenticated production request returns the homepage HTML and the recent production error log contains no application error.

- [ ] **Step 6: Run the production browser smoke test**

Open the exact HTTPS URL returned by Step 4 in the in-app browser at 390x844 and 1280x900.

Verify:

- HTTPS loads successfully with the UZCASA page title and one H1;
- there is no horizontal overflow;
- hero, Proof of Work, and testimonial images are visible;
- at least one visible content image `currentSrc` uses `/_next/image?` and returns successfully;
- mobile navigation opens, closes on Escape, and returns focus;
- both comparison sliders respond to an arrow key;
- testimonial Next and Pause/Play controls work;
- empty quote submission focuses `name` and marks `name`, `phone`, and `project` invalid;
- phone links use `tel:+16175711114`;
- quote links use `#contact`;
- Instagram, Facebook, and TikTok destinations remain the verified UZCASA URLs;
- browser console logs contain no errors.

- [ ] **Step 7: Complete and commit the deployment record**

Change every checkbox in this plan from `[ ]` to `[x]`, then run:

```bash
git add docs/superpowers/plans/2026-08-12-vercel-image-optimization-deployment.md
git commit -m "docs: complete Vercel deployment plan"
git status --short
```

Expected: the checklist commit succeeds and the final worktree is clean. The deployment remains tied to the runtime-source commit recorded before this documentation-only commit.

---

## Final Acceptance Summary

The implementation is complete only when all of the following are proven:

- `images.unoptimized` is absent and no custom image loader is configured;
- every homepage content image uses `next/image`;
- hero, comparison, landscape, and square layouts have accurate responsive `sizes`;
- the hero is the only prioritized image and all below-the-fold content images remain lazy;
- comparison reveal geometry does not stretch either source image;
- existing accessibility and interaction behavior remains intact;
- ten source tests and six behavior tests pass;
- TypeScript and `git diff --check` pass;
- the production build succeeds and statically generates `/`, `/warm`, and `/bold`;
- browser checks pass at 320, 390, 768, and 1280 pixels with no overflow, missing imagery, runtime error, or visual regression;
- the exact verified runtime-source commit is deployed to Vercel production;
- the live HTTPS deployment uses the Next.js image endpoint and passes production interaction smoke tests;
- the final production URL is returned to the user;
- the Git worktree is clean.
