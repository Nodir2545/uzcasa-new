# UZCASA Mobile Optimization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the approved UZCASA homepage into an intentionally composed mobile experience with a compact menu, touch-oriented sections, and a non-obstructive Call / Get a Quote contact bar.

**Architecture:** Keep the homepage and all static sections server-rendered. Add two isolated Client Components for mobile menu state and Intersection Observer-driven contact-bar visibility, keep visibility rules in a pure tested utility, and use responsive Tailwind/CSS changes plus native scroll snap for the remaining section layouts.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript 5.7, Tailwind CSS v4, Node 26 built-in test runner, existing Lucide icons, existing project-local social icons.

## Global Constraints

- Preserve the current UZCASA cream, brown, teal, and terracotta palette; Poppins/Inter typography; photography; corner-radius system; and restrained motion.
- Preserve every current homepage section and its content responsibility.
- Preserve desktop layouts at `lg` widths unless a small shared adjustment is required for consistency or accessibility.
- Add no third-party UI, carousel, menu, or animation dependency.
- Keep `/` statically rendered and isolate client behavior to small leaf components.
- Keep the verified phone `(617) 571-1114`, `tel:+16175711114`, email `uzcasa8@gmail.com`, and current canonical social URLs authoritative in `lib/content.ts`.
- Keep direct phone contact especially prominent.
- Keep all interactive targets at least 44 by 44 pixels and primary conversion targets at least 48 pixels high.
- The page must not horizontally overflow at 320, 360, 390, 430, or 768 pixels.
- Preserve `/warm` and `/bold` behavior and shared contact data.
- Protect Core Web Vitals by preserving fixed image dimensions/aspect ratios, below-the-fold lazy loading, static rendering, and the existing font set.

---

### Task 1: Build and test mobile contact-bar visibility

**Files:**
- Create: `lib/mobile-contact.ts`
- Create: `tests/mobile-contact.test.mjs`
- Create: `components/mobile-contact-bar.tsx`

**Interfaces:**
- Produces: `shouldShowMobileContactBar(state: MobileContactVisibility): boolean`.
- Produces: `MobileContactBar()` with `data-mobile-contact-bar`, `Call`, and `Get a Quote` actions.
- Consumes: `contact` from `lib/content.ts`, `#top`, and `#contact` DOM anchors.

- [ ] **Step 1: Write the failing pure visibility tests**

Create `tests/mobile-contact.test.mjs`:

```js
import assert from "node:assert/strict"
import test from "node:test"

import { shouldShowMobileContactBar } from "../lib/mobile-contact.ts"

test("hides while the hero intersects", () => {
  assert.equal(
    shouldShowMobileContactBar({
      heroIntersecting: true,
      contactIntersecting: false,
    }),
    false,
  )
})

test("shows between the hero and contact section", () => {
  assert.equal(
    shouldShowMobileContactBar({
      heroIntersecting: false,
      contactIntersecting: false,
    }),
    true,
  )
})

test("hides as soon as the contact section intersects", () => {
  assert.equal(
    shouldShowMobileContactBar({
      heroIntersecting: false,
      contactIntersecting: true,
    }),
    false,
  )
})

test("stays hidden if hero and contact both intersect on a tall viewport", () => {
  assert.equal(
    shouldShowMobileContactBar({
      heroIntersecting: true,
      contactIntersecting: true,
    }),
    false,
  )
})
```

- [ ] **Step 2: Run the test and verify the module is missing**

Run:

```bash
node --experimental-strip-types --test tests/mobile-contact.test.mjs
```

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `lib/mobile-contact.ts`.

- [ ] **Step 3: Implement the pure visibility rule**

Create `lib/mobile-contact.ts`:

```ts
export type MobileContactVisibility = {
  heroIntersecting: boolean
  contactIntersecting: boolean
}

export function shouldShowMobileContactBar({
  heroIntersecting,
  contactIntersecting,
}: MobileContactVisibility) {
  return !heroIntersecting && !contactIntersecting
}
```

- [ ] **Step 4: Run the focused test and TypeScript check**

Run:

```bash
node --experimental-strip-types --test tests/mobile-contact.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
```

Expected: four subtests pass and TypeScript exits 0.

- [ ] **Step 5: Implement the isolated mobile contact bar**

Create `components/mobile-contact-bar.tsx`:

```tsx
"use client"

import { useEffect, useState } from "react"
import { ArrowRight, Phone } from "lucide-react"

import { contact } from "@/lib/content"
import { shouldShowMobileContactBar } from "@/lib/mobile-contact"

type ObservedState = {
  heroIntersecting: boolean
  contactIntersecting: boolean
  heroMeasured: boolean
  contactMeasured: boolean
}

const initialState: ObservedState = {
  heroIntersecting: true,
  contactIntersecting: false,
  heroMeasured: false,
  contactMeasured: false,
}

export function MobileContactBar() {
  const [state, setState] = useState<ObservedState>(initialState)

  useEffect(() => {
    const hero = document.getElementById("top")
    const contactSection = document.getElementById("contact")

    if (!hero || !contactSection || !("IntersectionObserver" in window)) {
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        setState((current) => {
          const next = { ...current }

          for (const entry of entries) {
            if (entry.target === hero) {
              next.heroIntersecting = entry.isIntersecting
              next.heroMeasured = true
            }

            if (entry.target === contactSection) {
              next.contactIntersecting = entry.isIntersecting
              next.contactMeasured = true
            }
          }

          return next
        })
      },
      { threshold: 0 },
    )

    observer.observe(hero)
    observer.observe(contactSection)

    return () => observer.disconnect()
  }, [])

  const measured = state.heroMeasured && state.contactMeasured
  const visible = measured && shouldShowMobileContactBar(state)

  return (
    <aside
      data-mobile-contact-bar
      aria-label="Quick contact actions"
      aria-hidden={visible ? undefined : true}
      inert={visible ? undefined : true}
      className={
        "fixed inset-x-0 bottom-0 z-[60] px-3 pb-[calc(0.5rem_+_env(safe-area-inset-bottom))] transition-[transform,opacity] duration-300 motion-reduce:transition-none md:hidden " +
        (visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-[calc(100%_+_1rem)] opacity-0")
      }
    >
      <div className="mx-auto grid h-14 max-w-sm grid-cols-[0.8fr_1.2fr] gap-1.5 rounded-[1.15rem] border border-white/10 bg-[#30261f]/96 p-1.5 text-[#fffdf8] shadow-[0_16px_44px_rgba(48,38,31,0.28)] backdrop-blur-md">
        <a
          href={contact.phoneHref}
          aria-label={`Call UZCASA at ${contact.phone}`}
          className="inline-flex min-w-0 items-center justify-center gap-2 whitespace-nowrap rounded-[0.8rem] px-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#e8b39f] active:scale-[0.98]"
        >
          <Phone className="h-4 w-4 shrink-0 text-[#e8b39f]" aria-hidden="true" />
          Call
        </a>
        <a
          href="#contact"
          className="inline-flex min-w-0 items-center justify-center gap-2 whitespace-nowrap rounded-[0.8rem] bg-[#b85f42] px-3 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#fffdf8] active:scale-[0.98]"
        >
          Get a Quote
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </a>
      </div>
    </aside>
  )
}
```

- [ ] **Step 6: Verify source quality and commit the focused component**

Run:

```bash
node --experimental-strip-types --test tests/mobile-contact.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
git diff --check
git add lib/mobile-contact.ts tests/mobile-contact.test.mjs components/mobile-contact-bar.tsx
git commit -m "feat: add mobile contact bar behavior"
```

Expected: tests and TypeScript pass, diff check exits 0, and one focused commit is created.

---

### Task 2: Add the accessible mobile navigation shell

**Files:**
- Create: `components/mobile-header-nav.tsx`
- Modify: `app/page.tsx:1-80`

**Interfaces:**
- Produces: `MobileHeaderNav()` with `#mobile-primary-navigation`.
- Consumes: existing section anchors `#services`, `#work`, `#process`, `#reviews`, and `#contact`.
- Consumes: `MobileContactBar()` from Task 1.

- [ ] **Step 1: Create the mobile menu Client Component**

Create `components/mobile-header-nav.tsx`:

```tsx
"use client"

import { useEffect, useRef, useState } from "react"
import { Menu, X } from "lucide-react"

const links = [
  { href: "#services", label: "Services" },
  { href: "#work", label: "Our Work" },
  { href: "#process", label: "Process" },
  { href: "#reviews", label: "Reviews" },
  { href: "#contact", label: "Contact" },
]

export function MobileHeaderNav() {
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setOpen(false)
      buttonRef.current?.focus()
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [open])

  return (
    <div className="md:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={open}
        aria-controls="mobile-primary-navigation"
        onClick={() => setOpen((current) => !current)}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-[#30261f]/10 bg-[#fffdf8] text-[#30261f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235b57] active:scale-[0.98]"
      >
        {open ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Menu className="h-5 w-5" aria-hidden="true" />
        )}
      </button>

      <nav
        id="mobile-primary-navigation"
        aria-label="Mobile navigation"
        aria-hidden={open ? undefined : true}
        inert={open ? undefined : true}
        className={
          "absolute inset-x-0 top-[calc(100%_-_0.15rem)] origin-top px-5 pb-3 transition-[transform,opacity] duration-200 motion-reduce:transition-none " +
          (open
            ? "scale-y-100 opacity-100"
            : "pointer-events-none scale-y-95 opacity-0")
        }
      >
        <div className="mx-auto grid max-w-7xl overflow-hidden rounded-2xl border border-[#30261f]/10 bg-[#fffdf8]/98 p-2 shadow-[0_20px_50px_rgba(48,38,31,0.16)] backdrop-blur-md">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="flex min-h-12 items-center justify-between rounded-xl px-4 text-sm font-semibold text-[#30261f] transition-colors hover:bg-[#f7f1e7] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#235b57]"
            >
              {link.label}
              <span aria-hidden="true" className="text-[#b85f42]">→</span>
            </a>
          ))}
        </div>
      </nav>
    </div>
  )
}
```

- [ ] **Step 2: Integrate mobile and desktop navigation without changing desktop intent**

In `app/page.tsx`, add:

```tsx
import { MobileContactBar } from "@/components/mobile-contact-bar"
import { MobileHeaderNav } from "@/components/mobile-header-nav"
```

Replace the header opening through its inner container with:

```tsx
<header className="sticky top-0 z-50 border-b border-[#30261f]/8 bg-[#fffdf8]/92 backdrop-blur-md">
  <div className="relative mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
    <a
      href="#top"
      className="font-poppins inline-flex min-h-11 items-center text-2xl font-semibold tracking-[-0.04em]"
      aria-label="UZCASA home"
    >
      UZCASA<span className="text-[#b85f42]">.</span>
    </a>
    <nav
      aria-label="Primary navigation"
      className="hidden items-center gap-8 text-sm font-medium text-[#6f6258] md:flex"
    >
      <a href="#services" className="transition-colors hover:text-[#235b57]">Services</a>
      <a href="#work" className="transition-colors hover:text-[#235b57]">Our work</a>
      <a href="#process" className="transition-colors hover:text-[#235b57]">Process</a>
      <a href="#reviews" className="transition-colors hover:text-[#235b57]">Reviews</a>
    </nav>
    <a
      href="#contact"
      className="hidden min-h-11 items-center gap-2 rounded-full bg-[#235b57] px-5 text-sm font-semibold text-[#fffdf8] shadow-sm transition-colors hover:bg-[#1b4946] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235b57] md:inline-flex"
    >
      Get a free quote
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </a>
    <MobileHeaderNav />
  </div>
</header>
```

Render the contact bar immediately before `</main>`:

```tsx
<MobileContactBar />
```

Increase footer social targets without changing the desktop visual size:

```tsx
className="flex h-11 w-11 items-center justify-center rounded-full border border-[#30261f]/10 transition-colors hover:bg-[#f7f1e7] md:h-9 md:w-9"
```

- [ ] **Step 3: Run static checks and commit the mobile shell**

Run:

```bash
node --experimental-strip-types --test tests/mobile-contact.test.mjs tests/quote-email.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
git diff --check
git add app/page.tsx components/mobile-header-nav.tsx
git commit -m "feat: add accessible mobile navigation"
```

Expected: six subtests pass, TypeScript exits 0, and one navigation integration commit is created.

---

### Task 3: Refine the mobile hero and service-scanning rhythm

**Files:**
- Modify: `components/home-hero.tsx:8-66`
- Modify: `components/services-section.tsx:10-88`

**Interfaces:**
- Consumes: current `homeHero`, `homeServices`, and verified `contact` data.
- Produces: responsive server-rendered markup; no new runtime state.

- [ ] **Step 1: Apply the approved hero sizing and action behavior**

In `components/home-hero.tsx`, use these exact responsive class changes:

```tsx
<div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-14 lg:px-10 lg:py-10 xl:py-12">
  <div className="grid items-center gap-7 sm:gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-12 xl:gap-16">
```

```tsx
<h1 className="font-poppins mt-4 text-balance text-[2.5rem] font-semibold leading-[0.96] tracking-[-0.04em] text-[#30261f] min-[380px]:text-[2.75rem] sm:mt-5 sm:text-6xl sm:leading-[0.98] lg:text-5xl 2xl:text-[3.5rem]">
```

```tsx
<p className="mt-4 max-w-lg text-pretty text-base leading-7 text-[#6f6258] sm:mt-6 sm:text-lg sm:leading-8">
```

```tsx
<div className="mt-6 grid grid-cols-1 gap-2.5 min-[390px]:grid-cols-[1.18fr_0.82fr] sm:mt-8 sm:flex sm:gap-3">
```

Both hero links use `min-h-12 px-4 sm:min-h-13 sm:w-auto sm:px-7` and retain their current colors, labels, icons, focus styles, and destinations.

Use this image wrapper and image configuration:

```tsx
<div className="overflow-hidden rounded-[1.5rem] bg-[#d9cbbd] shadow-[0_20px_50px_rgba(48,38,31,0.14)] sm:rounded-[2rem] lg:shadow-[0_28px_70px_rgba(48,38,31,0.16)]">
  <Image
    src={homeHero.image.src}
    alt={homeHero.image.alt}
    width={homeHero.image.width}
    height={homeHero.image.height}
    priority
    sizes="(min-width: 1280px) 650px, (min-width: 1024px) 54vw, (min-width: 640px) calc(100vw - 4rem), calc(100vw - 2.5rem)"
    className="aspect-[16/10] w-full object-cover object-center sm:aspect-[4/3] lg:aspect-[5/4]"
  />
</div>
```

Use this trust-signal list spacing:

```tsx
className="mt-5 grid grid-cols-3 border-t border-[#30261f]/10 text-center text-[10px] font-semibold leading-4 text-[#235b57] sm:mt-8 sm:text-xs"
```

Each trust item uses:

```tsx
className="flex min-h-11 items-center justify-center gap-1 border-r border-[#30261f]/10 px-1.5 py-2.5 last:border-r-0 sm:min-h-12 sm:gap-2 sm:px-2 sm:py-3"
```

- [ ] **Step 2: Convert supporting services into compact mobile rows**

In `components/services-section.tsx`, change section/header spacing to:

```tsx
<section id="services" className="py-16 sm:py-20 lg:py-28">
```

```tsx
<h2 className="font-poppins mt-4 text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-4xl lg:text-5xl">
```

```tsx
<div className="mt-9 grid gap-3 sm:mt-12 sm:gap-4 lg:grid-cols-[0.86fr_1.14fr]">
```

Replace the featured article class with:

```tsx
className="flex flex-col gap-10 rounded-2xl border border-[#235b57] bg-[#235b57] p-6 text-[#fffdf8] shadow-[0_18px_40px_rgba(35,91,87,0.14)] sm:min-h-88 sm:justify-between sm:p-8 lg:min-h-108 lg:p-10"
```

Use `text-2xl sm:text-4xl` for its title and retain the current body copy.

Replace each supporting article with:

```tsx
<article
  key={service.title}
  className="grid grid-cols-[auto_1fr] gap-4 rounded-2xl border border-[#30261f]/8 bg-[#f7f1e7]/55 p-5 sm:flex sm:min-h-52 sm:flex-col sm:p-7"
>
  <ServiceIcon
    className="mt-0.5 h-5 w-5 text-[#b85f42] sm:mt-0 sm:h-6 sm:w-6"
    strokeWidth={1.6}
    aria-hidden="true"
  />
  <div className="sm:mt-8">
    <h3 className="font-poppins text-[1.1875rem] font-semibold leading-tight tracking-[-0.02em] text-[#30261f] sm:text-[1.375rem]">
      {service.title}
    </h3>
    <p className="mt-2 text-sm leading-6 text-[#6f6258] sm:mt-3">
      {service.description}
    </p>
  </div>
</article>
```

Use `p-5 sm:p-7`, `text-xl sm:text-2xl`, and `min-h-12` for the additional-service article, title, and quote action respectively. Preserve its current layout switch at `sm:grid-cols-[auto_1fr_auto]`.

- [ ] **Step 3: Run source checks and commit hero/services together**

Run:

```bash
./node_modules/.bin/tsc --noEmit --incremental false
git diff --check
git add components/home-hero.tsx components/services-section.tsx
git commit -m "feat: refine mobile hero and services"
```

Expected: TypeScript and diff check pass; one visual-system commit is created.

---

### Task 4: Make work, trust, and process sections touch-oriented

**Files:**
- Modify: `app/globals.css`
- Modify: `components/before-after.tsx:65-110`
- Modify: `components/proof-of-work.tsx:8-76`
- Modify: `components/why-choose.tsx:20-92`
- Modify: `components/how-it-works.tsx:5-40`

**Interfaces:**
- Preserves: existing `BeforeAfter` pointer and keyboard behavior.
- Produces: native `scroll-snap-type` supporting-project rail on phones.
- Consumes: existing proof, trust, and process content without copy removal.

- [ ] **Step 1: Add the one native-scroll utility**

Append to `app/globals.css`:

```css
.uz-scrollbar-none {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.uz-scrollbar-none::-webkit-scrollbar {
  display: none;
}

@media (max-width: 47.999rem) {
  html {
    scroll-padding-bottom: calc(5rem + env(safe-area-inset-bottom));
  }
}
```

This gives mobile anchor/focus scrolling room above the fixed action bar while it is available. Do not add global component styling or a dependency.

- [ ] **Step 2: Tighten narrow-screen comparison labels while preserving the 48-pixel handle**

In `components/before-after.tsx`, replace the two label class names with:

```tsx
className="pointer-events-none absolute left-3 top-3 rounded-full bg-[#30261f]/82 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-sm sm:left-4 sm:top-4 sm:px-3 sm:py-1.5 sm:text-[11px]"
```

```tsx
className="pointer-events-none absolute right-3 top-3 rounded-full bg-[#fffdf8]/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#30261f] backdrop-blur-sm sm:right-4 sm:top-4 sm:px-3 sm:py-1.5 sm:text-[11px]"
```

Keep the slider button at `h-12 w-12` and keep all existing pointer/keyboard handlers unchanged.

- [ ] **Step 3: Build the native scroll-snap project rail**

In `components/proof-of-work.tsx`, use:

```tsx
<section id="work" className="bg-[#f7f1e7] py-16 sm:py-20 lg:py-28">
```

Use `text-[2rem] sm:text-4xl lg:text-5xl` for the H2, `mt-9 sm:mt-14` for the featured figure, `rounded-[1.25rem] sm:rounded-[1.5rem]`, and `text-xl sm:text-3xl` for the feature title.

Replace the supporting-project container with:

```tsx
<div className="uz-scrollbar-none -mx-5 mt-10 flex snap-x snap-mandatory items-start gap-4 overflow-x-auto px-5 pb-3 md:mx-0 md:mt-14 md:grid md:grid-cols-[1.2fr_0.8fr] md:items-end md:gap-6 md:overflow-visible md:px-0 md:pb-0 lg:gap-10">
  {highlights.map((project) => (
    <figure
      key={project.title}
      className="w-[82vw] max-w-[20rem] shrink-0 snap-start md:w-auto md:max-w-none"
    >
      <div
        className={`overflow-hidden rounded-[1.25rem] bg-[#d9cbbd] sm:rounded-[1.5rem] ${
          project.aspect === "square"
            ? "aspect-[4/3] md:aspect-square"
            : "aspect-[4/3]"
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
      <figcaption className="mt-3 sm:mt-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#b85f42] sm:text-xs">
          {project.category}
        </p>
        <h3 className="font-poppins mt-2 text-xl font-semibold tracking-[-0.02em] sm:text-2xl">
          {project.title}
        </h3>
      </figcaption>
    </figure>
  ))}
</div>
```

- [ ] **Step 4: Compact the trust panels without removing proof points**

In `components/why-choose.tsx`, use `py-16 sm:py-20 lg:py-28`, `text-[2rem] sm:text-4xl lg:text-5xl`, and `mt-9 sm:mt-12` for section, H2, and panel grid.

Use this article class:

```tsx
className={`rounded-[1.5rem] border p-6 sm:rounded-3xl sm:p-8 lg:p-10 ${
  panel.dark
    ? "border-[#235b57] bg-[#235b57] text-[#fffdf8]"
    : "border-[#30261f]/8 bg-[#f7f1e7]/55 text-[#30261f]"
}`}
```

Each list item uses `gap-3 py-4 sm:gap-4 sm:py-5`; its icon container uses `h-9 w-9 sm:h-10 sm:w-10`; its title uses `text-[1.0625rem] sm:text-lg`; and its description uses `mt-1.5 text-sm leading-6 sm:mt-2`.

- [ ] **Step 5: Convert the process to compact responsive cards**

In `components/how-it-works.tsx`, use `py-16 sm:py-20 lg:py-28`, `text-[2rem] sm:text-4xl lg:text-5xl`, and replace the ordered list with:

```tsx
<ol className="relative mt-9 grid gap-3 min-[360px]:grid-cols-2 sm:mt-12 sm:gap-4 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-0">
  <span
    aria-hidden="true"
    className="absolute left-[12.5%] right-[12.5%] top-6 hidden h-px bg-[#30261f]/14 lg:block"
  />
  {homeProcessSteps.map((step) => (
    <li
      key={step.step}
      className="relative rounded-2xl border border-[#30261f]/8 bg-[#fffdf8]/65 p-4 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:text-center"
    >
      <span
        aria-hidden="true"
        className="font-poppins flex h-10 w-10 items-center justify-center rounded-full bg-[#b85f42] text-xs font-semibold text-white ring-4 ring-[#f7f1e7] sm:h-11 sm:w-11 lg:mx-auto lg:h-12 lg:w-12 lg:text-sm lg:ring-8"
      >
        {step.step}
      </span>
      <h3 className="font-poppins mt-4 text-lg font-semibold leading-tight tracking-[-0.02em] text-[#30261f] sm:text-xl lg:mt-6 lg:text-2xl">
        {step.title}
      </h3>
      <p className="mt-2 text-[13px] leading-5 text-[#6f6258] sm:text-sm sm:leading-6 lg:mx-auto lg:mt-3 lg:max-w-xs">
        {step.description}
      </p>
    </li>
  ))}
</ol>
```

- [ ] **Step 6: Run source checks and commit the evidence-browsing sections**

Run:

```bash
./node_modules/.bin/tsc --noEmit --incremental false
git diff --check
git add app/globals.css components/before-after.tsx components/proof-of-work.tsx components/why-choose.tsx components/how-it-works.tsx
git commit -m "feat: improve mobile work and trust browsing"
```

Expected: TypeScript and diff check pass; one cohesive section commit is created.

---

### Task 5: Tighten testimonials, contact, form, and footer

**Files:**
- Modify: `components/home-testimonials.tsx:14-61`
- Modify: `components/testimonial-carousel.tsx:129-171,378-513`
- Modify: `components/home-contact.tsx:15-79`
- Modify: `components/quote-email-form.tsx:31-96`
- Modify: `app/page.tsx:footer`

**Interfaces:**
- Preserves: all testimonial transition, autoplay, pause, focus, visibility, and comparison-interaction state.
- Preserves: `QuoteEmailForm` native validation and `buildQuoteMailto` handoff.
- Produces: compact mobile presentation only; no new data or runtime dependency.

- [ ] **Step 1: Refine testimonial section and slide proportions**

In `components/home-testimonials.tsx`, use:

```tsx
<section id="reviews" className="py-16 sm:py-20 lg:py-28">
```

Use `text-[2rem] sm:text-4xl lg:text-5xl` for the H2, `mt-4 sm:mt-5` for its description, `mt-3 sm:mt-7` for the carousel wrapper, and `mt-5 gap-4 pt-4 sm:mt-6 sm:gap-5 sm:pt-5` for the disclaimer row.

In `ReviewSlide` inside `components/testimonial-carousel.tsx`, replace the comparison aspect with:

```tsx
aspectClassName="aspect-[16/10] sm:aspect-[16/10] lg:aspect-auto lg:min-h-[28rem]"
```

Replace the quote figure and blockquote classes with:

```tsx
<figure className="flex min-h-[23rem] flex-col justify-between bg-[#235b57] p-6 text-[#fffdf8] min-[375px]:min-h-[21rem] sm:min-h-[19rem] sm:p-9 lg:min-h-full lg:p-10">
```

```tsx
<blockquote className="font-poppins my-6 text-lg leading-7 tracking-[-0.015em] sm:my-8 sm:text-2xl sm:leading-9">
```

Change the carousel stage to `py-5 sm:py-9`.

- [ ] **Step 2: Replace mobile dot buttons with a compact position label**

In the controls row, use `gap-2 sm:gap-3`. Before the existing dot-button container, add:

```tsx
<span className="inline-flex h-11 min-w-14 items-center justify-center rounded-full border border-[#30261f]/10 bg-[#f7f1e7] px-3 text-xs font-semibold tabular-nums text-[#6f6258] sm:hidden">
  {activeIndex + 1} / {total}
</span>
```

Change the existing dot-button container class to:

```tsx
className="hidden items-center gap-1 sm:flex"
```

Keep previous, next, pause/play, disabled, announcement, and autoplay logic unchanged. Remove `ml-1` from the pause/play button on mobile by changing it to `sm:ml-1`.

- [ ] **Step 3: Compact the contact shell without changing contact behavior**

In `components/home-contact.tsx`, use:

```tsx
<section id="contact" className="scroll-mt-18 px-3 pb-3 sm:px-8 sm:pb-8">
  <div className="mx-auto max-w-7xl overflow-hidden rounded-[1.5rem] bg-[#30261f] text-[#fffdf8] sm:rounded-[2rem]">
```

Use `p-6 sm:p-12 lg:p-14`, `text-[2rem] sm:text-5xl`, `mt-4 sm:mt-5` for description, `mt-7 sm:mt-8` for direct contact actions, and `mt-7 pt-5 sm:mt-8 sm:pt-6` for social links.

Keep the section Call Now action at 56 pixels, the email action at 48 pixels, and social links at 44 pixels.

In `components/quote-email-form.tsx`, use:

```tsx
className="m-1.5 rounded-[1.25rem] bg-[#fffdf8] p-5 text-[#30261f] sm:m-3 sm:rounded-[1.5rem] sm:p-9"
```

Use `gap-4 sm:gap-5` for the form grid. Keep every input at `min-h-12`, the submit button at `min-h-13`, every field name/autocomplete/required attribute, the disclosure, and the `window.location.href = href` handoff unchanged.

- [ ] **Step 4: Reduce mobile footer spacing and preserve 44-pixel targets**

In `app/page.tsx`, change footer spacing to:

```tsx
<footer className="bg-[#fffdf8] py-7 sm:py-9">
```

Use `gap-4 sm:gap-5` for its inner wrapper. Keep social links at `h-11 w-11 md:h-9 md:w-9` as established in Task 2.

- [ ] **Step 5: Run tests, build, and commit the final responsive section pass**

Run:

```bash
node --experimental-strip-types --test tests/mobile-contact.test.mjs tests/quote-email.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
npm run build -- --webpack
git diff --check
```

Expected: six subtests pass, TypeScript exits 0, production build lists `/`, `/warm`, and `/bold` as static routes, and diff check exits 0.

Delete build-generated untracked `next-env.d.ts` with `apply_patch` if it appears, then run:

```bash
git add app/page.tsx components/home-testimonials.tsx components/testimonial-carousel.tsx components/home-contact.tsx components/quote-email-form.tsx
git commit -m "feat: polish mobile reviews and contact"
```

Expected: one final responsive-section commit and no untracked build artifact.

---

### Task 6: Production browser QA and completion audit

**Files:**
- Modify: `docs/superpowers/plans/2026-08-11-mobile-optimization-implementation.md` after every acceptance check passes.

**Interfaces:**
- Validates: every explicit requirement in `docs/superpowers/specs/2026-08-11-mobile-optimization-design.md`.
- Leaves: final production preview running at `http://127.0.0.1:3011/`.

- [ ] **Step 1: Start the rebuilt production preview**

Stop the prior preview session and run:

```bash
npm run start -- --hostname 127.0.0.1 --port 3011
```

Expected: Next.js reports Ready on port 3011.

- [ ] **Step 2: Verify the 390-pixel primary journey**

At 390×844, inspect the page from top to bottom and verify:

- header height remains 72 pixels;
- menu button is at least 44×44;
- hero H1 renders at 44 pixels and the painter remains visible in the shorter crop;
- hero actions are side-by-side, at least 48 pixels high, and do not wrap;
- no mobile contact bar is visible while `#top` intersects;
- services use one compact featured card, four compact supporting rows, and one distinct Other Services action;
- supporting portfolio projects form a native horizontal rail with a partially visible next project;
- trust groups remain complete and compact;
- process steps render in two columns;
- testimonial comparison and quote fit with materially less vertical height than the previous mobile state;
- final contact and form remain fully readable;
- `document.documentElement.scrollWidth === window.innerWidth`.

Expected: the page is visibly composed for mobile and the document is substantially shorter than the prior 9,876-pixel baseline without removing sections or credibility content.

- [ ] **Step 3: Verify navigation accessibility and anchor behavior**

At 390×844:

- open the menu and confirm `aria-expanded="true"`;
- verify five links, each at least 48 pixels high;
- press Escape and confirm the menu closes and focus returns to the button;
- reopen and select each anchor in separate checks, confirming the panel closes and the destination is not hidden behind the header;
- confirm the mobile menu and mobile bar are absent at 768 pixels and desktop navigation is present.

Expected: menu behavior is keyboard-operable, accurately announced, and breakpoint-correct.

- [ ] **Step 4: Verify sticky contact-bar visibility and actions**

At 390×844:

- at the hero, confirm the bar is translated out, inert, and `aria-hidden`;
- scroll until the hero fully leaves the viewport and confirm the bar becomes visible;
- confirm the rendered bar height plus safe-area wrapper stays compact and does not create horizontal overflow;
- confirm Call resolves to `tel:+16175711114`;
- confirm Get a Quote resolves to `#contact`;
- scroll until `#contact` begins to intersect and confirm the bar hides before covering the form;
- emulate reduced motion and confirm the visibility transition duration becomes effectively immediate.

Expected: both actions remain available during middle-page browsing and never obstruct the hero or contact form.

- [ ] **Step 5: Verify the required viewport matrix**

Check 320×720, 360×800, 430×932, and 768×1024 in addition to 390×844:

- 320: hero actions stack, process is one column, no CTA wraps, all targets remain at least 44 pixels, and no overflow occurs;
- 360: process becomes two columns, the contact bar labels fit on one line, and no overflow occurs;
- 430: hero actions remain side-by-side, scroll-snap shows the next project edge, and no overflow occurs;
- 768: desktop header/nav mode is active, bottom bar is hidden, and the section layouts transition cleanly;
- at every size, image aspect-ratio boxes prevent layout shift and body text remains at least 16 pixels where intended.

Expected: `scrollWidth === innerWidth` at all five mobile/tablet widths.

- [ ] **Step 6: Regression-check interactions and alternate routes**

Verify:

- the featured portfolio slider responds to pointer drag and keyboard arrows;
- supporting project rail scrolls horizontally without trapping vertical page scroll;
- testimonial previous/next, autoplay, pause/play, and comparison-interaction pause still work;
- empty quote form remains invalid; optional email rejects invalid nonempty content; valid draft construction is covered by the passing unit tests without launching a mail application;
- `/warm` and `/bold` render with verified phone, email, and social links and no horizontal overflow at desktop;
- desktop root layout at 1280×900 preserves its visual composition;
- browser console has no application errors or warnings.

Expected: mobile changes do not regress established components or alternate routes.

- [ ] **Step 7: Run the final reproducible audit**

Run:

```bash
node --experimental-strip-types --test tests/mobile-contact.test.mjs tests/quote-email.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
npm run build -- --webpack
! rg -n '\(555\)|hello@uzcasa\.com|uzcasa\.services@gmail\.com|https://instagram\.com/uzcasa|https://facebook\.com/uzcasa' app components lib
git diff --check
git status --short
git log --oneline -10
```

Expected: six subtests pass; TypeScript and build succeed; the old-value scan is empty; only this plan is modified after removing `next-env.d.ts` if generated.

- [ ] **Step 8: Mark the plan complete and commit it**

After all browser and command checks pass, change every checkbox in this plan from `[ ]` to `[x]`, then run:

```bash
git add docs/superpowers/plans/2026-08-11-mobile-optimization-implementation.md
git commit -m "docs: complete mobile optimization plan"
git status --short
```

Expected: the plan completion commit succeeds and the worktree is clean.
