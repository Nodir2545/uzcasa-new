# UZCASA Vercel Image Optimization and Deployment Design

**Date:** August 12, 2026
**Status:** Approved direction

## Objective

Prepare the current UZCASA Next.js site for Vercel, restore native responsive image optimization, verify that the visual design and interactions remain unchanged, and publish the verified production build to Vercel.

## Scope

This pass changes delivery and image rendering, not visual design or content. It covers:

- the production Next.js image configuration;
- the homepage hero, portfolio, and testimonial imagery;
- both before-and-after comparison instances;
- the supporting portfolio gallery images;
- production build and responsive regression testing;
- Vercel project linking and production deployment;
- reporting the final production URL.

The `/warm` and `/bold` concept routes must continue to build and render, but their visual implementation is not redesigned in this pass.

## Current Baseline

- `next.config.mjs` explicitly sets `images.unoptimized: true`, which disables Next.js responsive image generation for every `next/image` instance.
- The hero already uses `next/image`, has explicit intrinsic dimensions, is prioritized, and declares responsive `sizes`.
- `BeforeAfter` uses two raw `<img>` elements and appears in both Proof of Work and the testimonial carousel.
- Proof of Work supporting projects use raw `<img>` elements.
- All homepage imagery is local under `public/`; no remote image allowlist is required.
- Below-the-fold imagery already uses lazy loading and must remain lazy.
- The current design, comparison behavior, carousel timing, focus behavior, and mobile layout are verified and must not change.

## Approaches Considered

### 1. Vercel-native Next.js optimization — selected

Remove the global bypass and convert the remaining homepage images to `next/image`. Vercel then serves device-appropriate widths and optimized formats through the standard `/_next/image` pipeline.

This provides the strongest mobile benefit, uses the framework already installed, and avoids a new dependency or manual asset pipeline.

### 2. Enable the optimizer only

This would optimize the hero but leave the raw portfolio and comparison images untouched. It is lower effort but does not solve the largest below-the-fold image payloads.

### 3. Generate and maintain static image variants

This offers complete manual control but duplicates Vercel's built-in capabilities and creates ongoing asset-management work. It is unnecessary for the current local image set.

## Architecture

### Next.js configuration

Delete `images.unoptimized` from `next.config.mjs`. Do not add a custom loader, image CDN dependency, remote pattern, or Vercel-only runtime code. The standard Next.js image component and Vercel optimizer are the delivery boundary.

Keep the current TypeScript build setting unchanged in this focused pass. TypeScript remains verified separately with `tsc --noEmit --incremental false`.

### Hero image

Keep the existing `next/image` implementation, priority behavior, dimensions, aspect ratios, crop, alt text, and responsive `sizes`. Once the global bypass is removed, it will automatically use optimized Vercel delivery.

Only the hero may be eagerly prioritized. It remains the likely Largest Contentful Paint image.

### Before-and-after component

Replace both raw images in `components/before-after.tsx` with `next/image` while preserving the component's public behavior.

The component will:

- accept an optional `sizes` prop so each layout can describe its actual rendered width;
- render the after image as a full-cover positioned image;
- render the before image at the same full container dimensions and reveal it with a clipping layer, preventing the before image from rescaling as the slider moves;
- preserve the existing accessible group and slider semantics;
- preserve pointer capture, touch panning, keyboard increments, interaction callbacks, labels, crops, and 48-pixel handle;
- keep lazy loading by default.

Proof of Work and testimonials will supply layout-specific `sizes` values. Both source images retain stable fill geometry, preventing layout shift.

### Supporting portfolio images

Replace the two raw supporting project images with `next/image` using `fill` inside their existing aspect-ratio wrappers. Preserve the current rounded media containers, object-cover crop, horizontal mobile rail, desktop asymmetric grid, alt text, and lazy loading.

Use different `sizes` declarations for the landscape and square desktop columns while keeping `82vw` for the mobile rail:

- landscape: approximately 58 viewport percent on tablet, capped near its 696-pixel desktop column;
- square: approximately 38 viewport percent on tablet, capped near its 464-pixel desktop column;
- both: `82vw` below the tablet breakpoint.

### Loading and layout policy

- Hero: optimized, prioritized, explicit dimensions, responsive `sizes`.
- Featured Proof of Work comparison: optimized and lazy.
- Supporting work images: optimized and lazy.
- Testimonial comparison images: optimized and lazy.
- No decorative preloads, new animations, blur placeholders, or JavaScript image observers.
- Existing aspect-ratio containers remain the source of layout stability.

## Deployment Flow

1. Implement and verify the image changes locally.
2. Run source invariants, behavior tests, TypeScript, and the production build.
3. Run the production site locally and compare the rendered design at 320, 390, 768, and 1280 pixels.
4. Verify optimized homepage images resolve through `/_next/image` while preserving valid alt text and intrinsic layout.
5. Confirm `/`, `/warm`, and `/bold` render without application errors or horizontal overflow.
6. Commit the verified source state.
7. Link the repository to a Vercel project and deploy that exact committed state to production.
8. Inspect the returned production URL, confirm the homepage loads over HTTPS, and repeat a compact production smoke test.

The local `.vercel` link directory remains untracked. No production secrets are expected because this site currently has no required server-side environment variables.

If Vercel authentication or account/project selection is required, pause only at that external authorization boundary and request the minimum user action needed. Do not substitute another host.

## Failure Handling

- If image conversion changes a crop, adjust only `object-position`, wrapper geometry, or the relevant `sizes` value; do not replace the image or redesign the section.
- If the before-and-after reveal rescales the source image, restore full-container image geometry and correct only the clipping implementation.
- If TypeScript or behavior tests regress, restore the prior public component interface or event behavior before continuing.
- If the production build passes but Vercel deployment fails, preserve the verified commit and report the exact deployment blocker without publishing an unverified workaround.
- If Vercel requires interactive authentication, use the official authentication flow and never expose or commit credentials.

## Verification

### Automated checks

- Add a focused source test proving `images.unoptimized` is absent.
- Prove homepage visual image components use `next/image` rather than raw `<img>` elements.
- Run the existing visual-refinement tests.
- Run the existing mobile-contact and quote-email behavior tests.
- Run TypeScript with validation enabled through the standalone compiler command.
- Run `npm run build -- --webpack` and confirm `/`, `/warm`, and `/bold` are generated.

### Browser checks

At 320x720, 390x844, 768x1024, and 1280x900 verify:

- no horizontal overflow;
- identical section order, spacing, crops, aspect ratios, and color treatment;
- hero image is visible immediately and remains the only prioritized page image;
- Proof of Work and testimonial comparison handles remain 48 pixels and respond to pointer and keyboard input;
- the mobile project rail still scrolls with a visible next-item affordance;
- the testimonial transition and autoplay-pause behavior remain unchanged;
- below-the-fold images load when approached;
- no browser console errors occur.

### Production smoke test

On the deployed Vercel URL verify:

- HTTPS homepage returns successfully;
- optimized image URLs use the Next.js image endpoint;
- phone, email, quote, and social destinations remain correct;
- mobile navigation, comparison sliders, carousel controls, and quote validation still work;
- the production page has no horizontal overflow or missing images.

## Acceptance Criteria

The work is complete only when:

- native Next.js image optimization is enabled;
- every homepage content image is rendered by `next/image`;
- responsive `sizes` accurately cover hero, comparison, and gallery layouts;
- below-the-fold images remain lazy and the hero remains prioritized;
- no visual, responsive, accessibility, or interaction regression is observed;
- all tests, TypeScript, and the production build pass;
- `/`, `/warm`, and `/bold` remain renderable;
- the verified commit is deployed to Vercel production;
- the final HTTPS production URL is returned to the user;
- the Git worktree is clean.
