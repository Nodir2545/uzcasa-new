# UZCASA Landing Page Technical SEO Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the approved UZCASA landing page complete, truthful technical SEO foundations and deploy the verified result without changing its visual design.

**Architecture:** Centralize canonical URL resolution and shared SEO values, use the Next.js App Router Metadata API for search and social metadata, expose first-party sitemap and robots routes, and render one server-side `HousePainter` JSON-LD entity built from verified site content. Preserve the existing heading copy and UI while correcting the outer document landmarks, connecting sections to headings, and excluding duplicate design-preview routes from indexing.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript 5.7, Next.js Metadata API, Schema.org JSON-LD, Node test runner, Tailwind CSS 4, Vercel CLI, in-app browser verification.

## Global Constraints

- Keep `https://uzcasa.vercel.app` as the fallback canonical origin and support a future `NEXT_PUBLIC_SITE_URL` override.
- Preserve exactly one descriptive H1 and the existing visible H1/H2/H3 copy.
- Do not add a city, address, service area, opening hours, geo coordinates, price range, license claim, rating, review count, founding date, or legal identifier that has not been verified.
- Do not mark sample testimonials or representative project imagery as verified reviews or completed UZCASA projects in structured data.
- Do not create location pages, service pages, or visible city placeholders in this pass.
- Do not keyword-stuff visible copy or metadata.
- Do not change imagery, colors, typography, spacing, layout, responsive behavior, carousel behavior, comparison behavior, form behavior, or CTA destinations.
- Add no dependency and no client-side SEO JavaScript.
- Keep `/warm` and `/bold` buildable and renderable, but exclude both from indexing and the sitemap.
- Use only the verified phone, email, social profiles, service names, service descriptions, canonical URL, and representative hero image already present in the project.
- Deploy only a clean, committed runtime-source revision after source tests, behavior tests, TypeScript, production build, crawl-route checks, and responsive browser checks pass.

---

## File Structure

### Create

- `lib/site-url.ts`: validate and normalize the configured canonical origin and build absolute URLs.
- `lib/structured-data.ts`: build and safely serialize the dependency-free `HousePainter` JSON-LD object.
- `lib/seo.ts`: centralize page metadata values, social-image data, and the verified UZCASA JSON-LD instance.
- `app/sitemap.ts`: expose only the canonical homepage through the Next.js sitemap convention.
- `app/robots.ts`: expose crawler rules, sitemap URL, and canonical host.
- `tests/technical-seo.test.mjs`: test canonical URL behavior, metadata source invariants, structured-data truthfulness, crawl routes, preview exclusions, and semantic source invariants.

### Modify

- `app/layout.tsx`: add complete root metadata and remove the v0 generator value.
- `app/page.tsx`: render JSON-LD, add a skip link, and place header/main/footer/aside in correct landmark order.
- `app/warm/page.tsx`: add preview-specific `noindex, nofollow` metadata.
- `app/bold/page.tsx`: add preview-specific `noindex, nofollow` metadata.
- `components/home-hero.tsx`: connect the hero section to its single H1.
- `components/services-section.tsx`: connect the section to its H2.
- `components/proof-of-work.tsx`: connect the section to its H2.
- `components/why-choose.tsx`: connect the section to its H2.
- `components/how-it-works.tsx`: connect the section to its H2.
- `components/home-testimonials.tsx`: connect the section to its H2.
- `components/home-contact.tsx`: connect the section to its H2 and strengthen social accessible names.
- `docs/superpowers/plans/2026-08-12-technical-seo.md`: record completed implementation, verification, and deployment steps.

---

### Task 1: Canonical URL and Complete Page Metadata

**Files:**
- Create: `tests/technical-seo.test.mjs`
- Create: `lib/site-url.ts`
- Create: `lib/seo.ts`
- Modify: `app/layout.tsx:1-20`

**Interfaces:**
- Produces: `resolveSiteOrigin(value?: string): string`, `siteOrigin: string`, and `absoluteUrl(path?: string): string` in `lib/site-url.ts`.
- Produces: `SITE_NAME`, `SEO_TITLE`, `SEO_DESCRIPTION`, and `socialImage` in `lib/seo.ts`.
- Produces: static Next.js `metadata` containing canonical, Open Graph, Twitter, and robots fields.

- [x] **Step 1: Write the failing canonical and metadata tests**

Create `tests/technical-seo.test.mjs`:

```js
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import test from "node:test"

const projectRoot = new URL("../", import.meta.url)
const readSource = (path) => readFile(new URL(path, projectRoot), "utf8")

test("canonical URL configuration is normalized and validates protocols", async () => {
  const { DEFAULT_SITE_ORIGIN, resolveSiteOrigin } = await import(
    "../lib/site-url.ts"
  )

  assert.equal(DEFAULT_SITE_ORIGIN, "https://uzcasa.vercel.app")
  assert.equal(resolveSiteOrigin(""), DEFAULT_SITE_ORIGIN)
  assert.equal(
    resolveSiteOrigin("https://www.example.com/services?draft=1#top"),
    "https://www.example.com",
  )
  assert.equal(resolveSiteOrigin("http://localhost:3000/path"), "http://localhost:3000")
  assert.throws(() => resolveSiteOrigin("ftp://example.com"), /http or https/)
  assert.throws(() => resolveSiteOrigin("not a url"), /Invalid URL/)
})

test("root metadata defines canonical search and social fields", async () => {
  const layout = await readSource("app/layout.tsx")
  const seo = await readSource("lib/seo.ts")

  assert.match(layout, /metadataBase:\s*new URL\(siteOrigin\)/)
  assert.match(layout, /alternates:\s*\{\s*canonical:\s*["']\/["']/s)
  assert.match(layout, /openGraph:\s*\{/)
  assert.match(layout, /type:\s*["']website["']/)
  assert.match(layout, /twitter:\s*\{/)
  assert.match(layout, /card:\s*["']summary_large_image["']/)
  assert.match(layout, /robots:\s*\{/)
  assert.doesNotMatch(layout, /generator:/)
  assert.match(seo, /UZCASA \| Residential Painting & Home Maintenance/)
  assert.match(seo, /drywall repair/)
  assert.match(seo, /pressure washing/)
  assert.match(seo, /home maintenance/)
  assert.match(seo, /homeHero\.image\.alt/)
})
```

- [x] **Step 2: Run the focused test and verify the expected failure**

Run:

```bash
node --experimental-strip-types --test tests/technical-seo.test.mjs
```

Expected: FAIL because `lib/site-url.ts` and `lib/seo.ts` do not exist and the root layout has no canonical, Open Graph, or Twitter metadata.

- [x] **Step 3: Implement canonical URL resolution**

Create `lib/site-url.ts`:

```ts
export const DEFAULT_SITE_ORIGIN = "https://uzcasa.vercel.app"

export function resolveSiteOrigin(
  value: string | undefined = process.env.NEXT_PUBLIC_SITE_URL,
): string {
  const url = new URL(value?.trim() || DEFAULT_SITE_ORIGIN)

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new TypeError("NEXT_PUBLIC_SITE_URL must use http or https")
  }

  return url.origin
}

export const siteOrigin = resolveSiteOrigin()

export function absoluteUrl(path = "/"): string {
  return new URL(path, `${siteOrigin}/`).toString()
}
```

- [x] **Step 4: Add the shared page SEO values**

Create `lib/seo.ts`:

```ts
import { homeHero } from "@/lib/content"
import { absoluteUrl, siteOrigin } from "@/lib/site-url"

export const SITE_NAME = "UZCASA"
export const SEO_TITLE = "UZCASA | Residential Painting & Home Maintenance"
export const SEO_DESCRIPTION =
  "UZCASA provides residential painting, drywall repair, pressure washing, decorative tile painting, and home maintenance with careful preparation and clear communication."

export const socialImage = {
  url: absoluteUrl(homeHero.image.src),
  width: homeHero.image.width,
  height: homeHero.image.height,
  alt: homeHero.image.alt,
}

export { absoluteUrl, siteOrigin }
```

- [x] **Step 5: Replace the root metadata with complete search and sharing metadata**

Replace the imports and metadata block at the top of `app/layout.tsx` with:

```tsx
import { Analytics } from "@vercel/analytics/next"
import type { Metadata, Viewport } from "next"
import { Inter, Playfair_Display, Poppins, Space_Grotesk } from "next/font/google"

import {
  SEO_DESCRIPTION,
  SEO_TITLE,
  SITE_NAME,
  siteOrigin,
  socialImage,
} from "@/lib/seo"

import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" })
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-poppins",
})
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space" })

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: SEO_TITLE,
  description: SEO_DESCRIPTION,
  applicationName: SITE_NAME,
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE_NAME,
    locale: "en_US",
    title: SEO_TITLE,
    description: SEO_DESCRIPTION,
    images: [socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title: SEO_TITLE,
    description: SEO_DESCRIPTION,
    images: [socialImage.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
}
```

Leave the `viewport` export and `RootLayout` markup unchanged.

- [x] **Step 6: Run the focused tests and TypeScript**

Run:

```bash
node --experimental-strip-types --test tests/technical-seo.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
```

Expected: both SEO tests pass and TypeScript exits 0.

- [x] **Step 7: Commit canonical and metadata support**

```bash
git add app/layout.tsx lib/site-url.ts lib/seo.ts tests/technical-seo.test.mjs
git commit -m "feat: add canonical and social metadata"
```

---

### Task 2: Truthful `HousePainter` Structured Data

**Files:**
- Create: `lib/structured-data.ts`
- Modify: `lib/seo.ts`
- Modify: `app/page.tsx:1-16`
- Modify: `tests/technical-seo.test.mjs`

**Interfaces:**
- Consumes: canonical URL helpers and verified values from `lib/content.ts`.
- Produces: `buildHousePainterJsonLd(input)`, `serializeJsonLd(value)`, and `housePainterJsonLd`.
- Renders: one server-side `<script type="application/ld+json">` on `/`.

- [x] **Step 1: Append failing structured-data tests**

Append to `tests/technical-seo.test.mjs`:

```js
test("HousePainter structured data contains verified facts and no local inventions", async () => {
  const { buildHousePainterJsonLd, serializeJsonLd } = await import(
    "../lib/structured-data.ts"
  )
  const data = buildHousePainterJsonLd({
    id: "https://example.com/#business",
    name: "UZCASA",
    url: "https://example.com/",
    description: "Residential painting and home maintenance.",
    telephone: "+16175711114",
    email: "uzcasa8@gmail.com",
    image: "https://example.com/hero.webp",
    sameAs: ["https://www.instagram.com/uzcasa8/"],
    services: [
      { name: "Drywall Repair", description: "Repair damaged walls." },
      { name: "Pressure Washing", description: "Clean exterior surfaces." },
    ],
  })

  assert.equal(data["@type"], "HousePainter")
  assert.equal(data.telephone, "+16175711114")
  assert.equal(data.email, "uzcasa8@gmail.com")
  assert.deepEqual(data.sameAs, ["https://www.instagram.com/uzcasa8/"])
  assert.deepEqual(
    data.hasOfferCatalog.itemListElement.map((offer) => offer.itemOffered.name),
    ["Drywall Repair", "Pressure Washing"],
  )

  const serialized = serializeJsonLd({ value: "</script><script>alert(1)</script>" })
  assert.doesNotMatch(serialized, /<\/script>/)
  assert.match(serialized, /\\u003c\/script>/)

  for (const unsupported of [
    "address",
    "areaServed",
    "aggregateRating",
    "review",
    "openingHours",
    "priceRange",
    "geo",
  ]) {
    assert.equal(unsupported in data, false)
  }
})

test("the homepage renders one verified UZCASA JSON-LD entity", async () => {
  const page = await readSource("app/page.tsx")
  const seo = await readSource("lib/seo.ts")

  assert.equal((page.match(/type="application\/ld\+json"/g) || []).length, 1)
  assert.match(page, /serializeJsonLd\(housePainterJsonLd\)/)
  assert.match(seo, /buildHousePainterJsonLd/)
  assert.match(seo, /contact\.phoneHref\.replace\(["']tel:["'],\s*["']["']\)/)
  assert.match(seo, /contact\.instagram/)
  assert.match(seo, /contact\.facebook/)
  assert.match(seo, /contact\.tiktok/)
  assert.match(seo, /homeServices\.featured/)
  assert.match(seo, /homeServices\.supporting/)
  assert.match(seo, /homeServices\.additional/)
})
```

- [x] **Step 2: Run the focused tests and verify the expected failure**

Run:

```bash
node --experimental-strip-types --test tests/technical-seo.test.mjs
```

Expected: the two new tests fail because the structured-data builder and homepage JSON-LD script do not exist.

- [x] **Step 3: Implement the pure structured-data builder and safe serializer**

Create `lib/structured-data.ts`:

```ts
export type StructuredService = Readonly<{
  name: string
  description: string
}>

export type HousePainterInput = Readonly<{
  id: string
  name: string
  url: string
  description: string
  telephone: string
  email: string
  image: string
  sameAs: readonly string[]
  services: readonly StructuredService[]
}>

export function buildHousePainterJsonLd(input: HousePainterInput) {
  return {
    "@context": "https://schema.org",
    "@type": "HousePainter",
    "@id": input.id,
    name: input.name,
    url: input.url,
    description: input.description,
    telephone: input.telephone,
    email: input.email,
    image: input.image,
    sameAs: [...input.sameAs],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Painting and home maintenance services",
      itemListElement: input.services.map((service) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: service.name,
          description: service.description,
        },
      })),
    },
  }
}

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c")
}
```

- [x] **Step 4: Build the UZCASA structured-data instance from verified content**

Replace `lib/seo.ts` with:

```ts
import { contact, homeHero, homeServices } from "@/lib/content"
import { absoluteUrl, siteOrigin } from "@/lib/site-url"
import { buildHousePainterJsonLd } from "@/lib/structured-data"

export const SITE_NAME = "UZCASA"
export const SEO_TITLE = "UZCASA | Residential Painting & Home Maintenance"
export const SEO_DESCRIPTION =
  "UZCASA provides residential painting, drywall repair, pressure washing, decorative tile painting, and home maintenance with careful preparation and clear communication."

export const socialImage = {
  url: absoluteUrl(homeHero.image.src),
  width: homeHero.image.width,
  height: homeHero.image.height,
  alt: homeHero.image.alt,
}

const structuredServices = [
  homeServices.featured,
  ...homeServices.supporting,
  homeServices.additional,
].map((service) => ({
  name: service.title,
  description: service.description,
}))

export const housePainterJsonLd = buildHousePainterJsonLd({
  id: absoluteUrl("/#business"),
  name: SITE_NAME,
  url: absoluteUrl("/"),
  description: SEO_DESCRIPTION,
  telephone: contact.phoneHref.replace("tel:", ""),
  email: contact.email,
  image: socialImage.url,
  sameAs: [contact.instagram, contact.facebook, contact.tiktok],
  services: structuredServices,
})

export { absoluteUrl, siteOrigin }
```

- [x] **Step 5: Render JSON-LD in the server component**

Add this import to `app/page.tsx`:

```tsx
import { housePainterJsonLd } from "@/lib/seo"
import { serializeJsonLd } from "@/lib/structured-data"
```

Change the start of the returned JSX from a single `<main>` to:

```tsx
<>
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{
      __html: serializeJsonLd(housePainterJsonLd),
    }}
  />
  <main className="font-inter min-h-screen overflow-hidden bg-[#fcfbf8] text-[#30261f]">
```

Change the closing `</main>` to:

```tsx
  </main>
</>
```

Do not move any visual element yet; Task 4 performs the landmark-only restructuring.

- [x] **Step 6: Run the focused tests and TypeScript**

Run:

```bash
node --experimental-strip-types --test tests/technical-seo.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
```

Expected: all four SEO tests pass and TypeScript exits 0.

- [x] **Step 7: Commit the structured data**

```bash
git add app/page.tsx lib/seo.ts lib/structured-data.ts tests/technical-seo.test.mjs
git commit -m "feat: add verified HousePainter structured data"
```

---

### Task 3: Sitemap, Robots, and Preview-Route Exclusions

**Files:**
- Create: `app/sitemap.ts`
- Create: `app/robots.ts`
- Modify: `app/warm/page.tsx:1-19`
- Modify: `app/bold/page.tsx:1-19`
- Modify: `tests/technical-seo.test.mjs`

**Interfaces:**
- Consumes: `absoluteUrl()` and `siteOrigin` from `lib/site-url.ts`.
- Produces: Next.js metadata routes `/sitemap.xml` and `/robots.txt`.
- Produces: route-level `Metadata` exports marking both preview routes `noindex, nofollow`.

- [x] **Step 1: Append failing crawl-policy tests**

Append to `tests/technical-seo.test.mjs`:

```js
test("sitemap and robots expose only the canonical landing page", async () => {
  const sitemap = await readSource("app/sitemap.ts")
  const robots = await readSource("app/robots.ts")

  assert.match(sitemap, /MetadataRoute\.Sitemap/)
  assert.match(sitemap, /url:\s*absoluteUrl\(["']\/["']\)/)
  assert.match(sitemap, /changeFrequency:\s*["']monthly["']/)
  assert.match(sitemap, /priority:\s*1/)
  assert.doesNotMatch(sitemap, /new Date/)
  assert.doesNotMatch(sitemap, /warm|bold/)

  assert.match(robots, /MetadataRoute\.Robots/)
  assert.match(robots, /allow:\s*["']\/["']/)
  assert.match(robots, /disallow:\s*\[["']\/warm["'],\s*["']\/bold["']\]/)
  assert.match(robots, /sitemap:\s*absoluteUrl\(["']\/sitemap\.xml["']\)/)
  assert.match(robots, /host:\s*siteOrigin/)
})

test("design-preview routes are noindex and canonicalize to the homepage", async () => {
  for (const path of ["app/warm/page.tsx", "app/bold/page.tsx"]) {
    const source = await readSource(path)

    assert.match(source, /export const metadata:\s*Metadata/)
    assert.match(source, /canonical:\s*["']\/["']/)
    assert.match(source, /index:\s*false/)
    assert.match(source, /follow:\s*false/)
    assert.match(source, /googleBot:\s*\{/)
  }
})
```

- [x] **Step 2: Run the focused tests and verify the expected failure**

Run:

```bash
node --experimental-strip-types --test tests/technical-seo.test.mjs
```

Expected: the two crawl-policy tests fail because the metadata routes and preview metadata do not exist.

- [x] **Step 3: Add the sitemap route**

Create `app/sitemap.ts`:

```ts
import type { MetadataRoute } from "next"

import { absoluteUrl } from "@/lib/site-url"

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: absoluteUrl("/"),
      changeFrequency: "monthly",
      priority: 1,
    },
  ]
}
```

- [x] **Step 4: Add the robots route**

Create `app/robots.ts`:

```ts
import type { MetadataRoute } from "next"

import { absoluteUrl, siteOrigin } from "@/lib/site-url"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/warm", "/bold"],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
    host: siteOrigin,
  }
}
```

- [x] **Step 5: Add noindex metadata to the warm preview**

At the top of `app/warm/page.tsx`, add:

```tsx
import type { Metadata } from "next"
```

After the imports and before the color constants, add:

```tsx
export const metadata: Metadata = {
  title: "Warm Design Preview | UZCASA",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
}
```

- [x] **Step 6: Add noindex metadata to the bold preview**

At the top of `app/bold/page.tsx`, add:

```tsx
import type { Metadata } from "next"
```

After the imports and before the color constants, add:

```tsx
export const metadata: Metadata = {
  title: "Bold Design Preview | UZCASA",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
}
```

- [x] **Step 7: Run focused tests and TypeScript**

Run:

```bash
node --experimental-strip-types --test tests/technical-seo.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
```

Expected: all six SEO tests pass and TypeScript exits 0.

- [x] **Step 8: Commit crawl routes and preview exclusions**

```bash
git add app/sitemap.ts app/robots.ts app/warm/page.tsx app/bold/page.tsx tests/technical-seo.test.mjs
git commit -m "feat: add crawl routes and preview exclusions"
```

---

### Task 4: Semantic Landmarks, Section Labels, and Descriptive Links

**Files:**
- Modify: `app/page.tsx:14-61`
- Modify: `components/home-hero.tsx:8-17`
- Modify: `components/services-section.tsx:9-14`
- Modify: `components/proof-of-work.tsx:10-18`
- Modify: `components/why-choose.tsx:7-12`
- Modify: `components/how-it-works.tsx:5-10`
- Modify: `components/home-testimonials.tsx:14-19`
- Modify: `components/home-contact.tsx:15-21,54-63`
- Modify: `tests/technical-seo.test.mjs`

**Interfaces:**
- Preserves: every existing section ID, class string, CTA destination, visual component order, and client interaction.
- Produces: one working skip link, correctly ordered page landmarks, stable section-heading relationships, and destination-specific social accessible names.

- [x] **Step 1: Append failing semantic-source tests**

Append to `tests/technical-seo.test.mjs`:

```js
test("the approved landing page keeps one H1 and a logical section hierarchy", async () => {
  const paths = [
    "components/home-hero.tsx",
    "components/services-section.tsx",
    "components/proof-of-work.tsx",
    "components/why-choose.tsx",
    "components/how-it-works.tsx",
    "components/home-testimonials.tsx",
    "components/home-contact.tsx",
  ]
  const sources = await Promise.all(paths.map(readSource))
  const combined = sources.join("\n")

  assert.equal((combined.match(/<h1\b/g) || []).length, 1)
  assert.equal((combined.match(/<h2\b/g) || []).length, 6)
  assert.ok((combined.match(/<h3\b/g) || []).length > 6)

  for (const headingId of [
    "home-heading",
    "services-heading",
    "work-heading",
    "why-choose-heading",
    "process-heading",
    "reviews-heading",
    "contact-heading",
  ]) {
    assert.match(combined, new RegExp(`aria-labelledby=["']${headingId}["']`))
    assert.match(combined, new RegExp(`id=["']${headingId}["']`))
  }
})

test("homepage landmarks and links are accessible without changing destinations", async () => {
  const page = await readSource("app/page.tsx")
  const contact = await readSource("components/home-contact.tsx")

  assert.match(page, /href="#main-content"/)
  assert.match(page, />\s*Skip to main content\s*</)
  assert.match(page, /<main\s+id="main-content"\s+tabIndex=\{-1\}/)
  assert.ok(page.indexOf("<header") < page.indexOf("<main"))
  assert.ok(page.indexOf("</main>") < page.indexOf("<footer"))
  assert.ok(page.indexOf("</footer>") < page.indexOf("<MobileContactBar"))
  assert.match(page, /aria-label=\{`Follow UZCASA on \$\{social\.label\}`\}/)
  assert.match(contact, /aria-label=\{`Follow UZCASA on \$\{social\.label\}`\}/)
  assert.match(page, /href="#services"/)
  assert.match(page, /href="#work"/)
  assert.match(page, /href="#process"/)
  assert.match(page, /href="#reviews"/)
  assert.match(page, /href="#contact"/)
})

test("meaningful images remain descriptive and duplicate comparison layers stay silent", async () => {
  const content = await readSource("lib/content.ts")
  const comparison = await readSource("components/before-after.tsx")

  assert.match(content, /Professional painter applying a fresh coat/)
  assert.match(content, /Representative exterior painting transformation/)
  assert.match(content, /Representative finished kitchen/)
  assert.match(content, /Representative hand-painted decorative tile/)
  assert.match(comparison, /alt=\{`\$\{alt\}, after completion`\}/)
  assert.match(comparison, /alt=""/)
  assert.doesNotMatch(content, /alt:\s*["'](?:image|photo|project)["']/i)
})
```

- [x] **Step 2: Run the focused tests and verify the expected failure**

Run:

```bash
node --experimental-strip-types --test tests/technical-seo.test.mjs
```

Expected: the semantic hierarchy and image tests partially pass, while landmark, heading-ID, section-label, and social-label assertions fail.

- [x] **Step 3: Restructure only the homepage outer landmarks**

Replace `app/page.tsx` with:

```tsx
import { ArrowRight } from "lucide-react"

import { HomeContact } from "@/components/home-contact"
import { HomeHero } from "@/components/home-hero"
import { HomeTestimonials } from "@/components/home-testimonials"
import { HowItWorks } from "@/components/how-it-works"
import { MobileContactBar } from "@/components/mobile-contact-bar"
import { MobileHeaderNav } from "@/components/mobile-header-nav"
import { ProofOfWork } from "@/components/proof-of-work"
import { ServicesSection } from "@/components/services-section"
import { Facebook, Instagram, TikTok } from "@/components/social-icons"
import { WhyChoose } from "@/components/why-choose"
import { contact } from "@/lib/content"
import { housePainterJsonLd } from "@/lib/seo"
import { serializeJsonLd } from "@/lib/structured-data"

export default function HomePage() {
  return (
    <div className="font-inter min-h-screen overflow-hidden bg-[#fcfbf8] text-[#30261f]">
      <a
        href="#main-content"
        className="sr-only fixed left-4 top-4 z-[70] rounded-full bg-[#235b57] px-4 py-3 text-sm font-semibold text-white focus:not-sr-only focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b85f42]"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-50 border-b border-[#30261f]/8 bg-[#fcfbf8]/94 backdrop-blur-md">
        <div className="relative mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
          <a href="#top" className="font-poppins inline-flex min-h-11 items-center text-2xl font-semibold tracking-[-0.04em]" aria-label="UZCASA home">
            UZCASA<span className="text-[#b85f42]">.</span>
          </a>
          <nav aria-label="Primary navigation" className="hidden items-center gap-8 text-sm font-medium text-[#6f6258] md:flex">
            <a href="#services" className="transition-colors hover:text-[#235b57]">Services</a>
            <a href="#work" className="transition-colors hover:text-[#235b57]">Our work</a>
            <a href="#process" className="transition-colors hover:text-[#235b57]">Process</a>
            <a href="#reviews" className="transition-colors hover:text-[#235b57]">Reviews</a>
          </nav>
          <a href="#contact" className="hidden min-h-11 items-center gap-2 rounded-full bg-[#235b57] px-5 text-sm font-semibold text-[#fffdf8] shadow-sm transition-colors hover:bg-[#1b4946] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#235b57] md:inline-flex">
            Get a free quote
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <MobileHeaderNav />
        </div>
      </header>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(housePainterJsonLd),
        }}
      />

      <main id="main-content" tabIndex={-1}>
        <HomeHero />
        <ServicesSection />
        <ProofOfWork />
        <WhyChoose />
        <HowItWorks />
        <HomeTestimonials />
        <HomeContact />
      </main>

      <footer className="bg-[#fcfbf8] py-7 sm:py-9">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 text-center text-sm text-[#6f6258] sm:gap-5 sm:px-8 md:flex-row md:text-left lg:px-10">
          <a href="#top" className="font-poppins text-xl font-semibold text-[#30261f]" aria-label="UZCASA home">UZCASA<span className="text-[#b85f42]">.</span></a>
          <p>© {new Date().getFullYear()} UZCASA Painting &amp; Maintenance</p>
          <div className="flex gap-2">{[{ href: contact.instagram, icon: Instagram, label: "Instagram" }, { href: contact.facebook, icon: Facebook, label: "Facebook" }, { href: contact.tiktok, icon: TikTok, label: "TikTok" }].map((social) => <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={`Follow UZCASA on ${social.label}`} className="flex h-11 w-11 items-center justify-center rounded-full border border-[#30261f]/10 transition-colors hover:bg-[#f2f1ec] md:h-9 md:w-9"><social.icon className="h-4 w-4" /></a>)}</div>
        </div>
      </footer>

      <MobileContactBar />
    </div>
  )
}
```

- [x] **Step 4: Connect the hero and every major section to its heading**

Apply these exact attribute changes:

```diff
--- a/components/home-hero.tsx
+++ b/components/home-hero.tsx
@@
-    <section id="top" className="bg-[#f2f1ec]">
+    <section id="top" aria-labelledby="home-heading" className="bg-[#f2f1ec]">
@@
-            <h1 className="font-poppins mt-4 text-balance text-[2.5rem] font-semibold leading-[0.96] tracking-[-0.04em] text-[#30261f] min-[380px]:text-[2.75rem] sm:mt-5 sm:text-6xl sm:leading-[0.98] lg:text-5xl 2xl:text-[3.5rem]">
+            <h1 id="home-heading" className="font-poppins mt-4 text-balance text-[2.5rem] font-semibold leading-[0.96] tracking-[-0.04em] text-[#30261f] min-[380px]:text-[2.75rem] sm:mt-5 sm:text-6xl sm:leading-[0.98] lg:text-5xl 2xl:text-[3.5rem]">
--- a/components/services-section.tsx
+++ b/components/services-section.tsx
@@
-    <section id="services" className="bg-[#fcfbf8] py-16 sm:py-20 lg:py-28">
+    <section id="services" aria-labelledby="services-heading" className="bg-[#fcfbf8] py-16 sm:py-20 lg:py-28">
@@
-          <h2 className="font-poppins text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-4xl lg:text-5xl">
+          <h2 id="services-heading" className="font-poppins text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-4xl lg:text-5xl">
--- a/components/proof-of-work.tsx
+++ b/components/proof-of-work.tsx
@@
-    <section id="work" className="bg-[#f2f1ec] py-16 sm:py-20 lg:py-28">
+    <section id="work" aria-labelledby="work-heading" className="bg-[#f2f1ec] py-16 sm:py-20 lg:py-28">
@@
-          <h2 className="font-poppins mt-4 text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-4xl lg:text-5xl">
+          <h2 id="work-heading" className="font-poppins mt-4 text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-4xl lg:text-5xl">
--- a/components/why-choose.tsx
+++ b/components/why-choose.tsx
@@
-    <section className="bg-[#fcfbf8] py-16 sm:py-20 lg:py-28">
+    <section aria-labelledby="why-choose-heading" className="bg-[#fcfbf8] py-16 sm:py-20 lg:py-28">
@@
-          <h2 className="font-poppins text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-4xl lg:text-5xl">
+          <h2 id="why-choose-heading" className="font-poppins text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-4xl lg:text-5xl">
--- a/components/how-it-works.tsx
+++ b/components/how-it-works.tsx
@@
-    <section id="process" className="bg-[#f2f1ec] py-16 sm:py-20 lg:py-28">
+    <section id="process" aria-labelledby="process-heading" className="bg-[#f2f1ec] py-16 sm:py-20 lg:py-28">
@@
-          <h2 className="font-poppins text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-4xl lg:text-5xl">
+          <h2 id="process-heading" className="font-poppins text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-4xl lg:text-5xl">
--- a/components/home-testimonials.tsx
+++ b/components/home-testimonials.tsx
@@
-    <section id="reviews" className="py-16 sm:py-20 lg:py-28">
+    <section id="reviews" aria-labelledby="reviews-heading" className="py-16 sm:py-20 lg:py-28">
@@
-          <h2 className="font-poppins text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-4xl lg:text-5xl">
+          <h2 id="reviews-heading" className="font-poppins text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-4xl lg:text-5xl">
--- a/components/home-contact.tsx
+++ b/components/home-contact.tsx
@@
-    <section id="contact" className="scroll-mt-18 bg-[#fcfbf8] px-3 pb-3 sm:px-8 sm:pb-8">
+    <section id="contact" aria-labelledby="contact-heading" className="scroll-mt-18 bg-[#fcfbf8] px-3 pb-3 sm:px-8 sm:pb-8">
@@
-            <h2 className="font-poppins text-balance text-[2rem] font-semibold leading-tight tracking-[-0.025em] sm:text-5xl">
+            <h2 id="contact-heading" className="font-poppins text-balance text-[2rem] font-semibold leading-tight tracking-[-0.025em] sm:text-5xl">
```

- [x] **Step 5: Strengthen contact social accessible names**

In `components/home-contact.tsx`, replace:

```tsx
aria-label={`UZCASA on ${social.label}`}
```

with:

```tsx
aria-label={`Follow UZCASA on ${social.label}`}
```

- [x] **Step 6: Run focused tests and TypeScript**

Run:

```bash
node --experimental-strip-types --test tests/technical-seo.test.mjs
./node_modules/.bin/tsc --noEmit --incremental false
git diff --check
```

Expected: all nine SEO tests pass, TypeScript exits 0, and `git diff --check` reports no whitespace errors.

- [x] **Step 7: Commit semantic improvements**

```bash
git add app/page.tsx components/home-hero.tsx components/services-section.tsx components/proof-of-work.tsx components/why-choose.tsx components/how-it-works.tsx components/home-testimonials.tsx components/home-contact.tsx tests/technical-seo.test.mjs
git commit -m "feat: improve landing page SEO semantics"
```

---

### Task 5: Full Local Verification and Production Build

**Files:**
- Verify: all runtime source files changed by Tasks 1–4
- Modify only if a proven regression requires a bounded correction

**Interfaces:**
- Consumes: the committed technical SEO implementation.
- Produces: automated, rendered, responsive, interaction, and crawl-route evidence for the exact source intended for deployment.

- [x] **Step 1: Run every source and behavior test**

Run:

```bash
node --experimental-strip-types --test tests/*.test.mjs
```

Expected: all image, mobile-contact, quote-email, visual-refinement, and technical-SEO tests pass.

- [x] **Step 2: Run TypeScript and whitespace checks**

Run:

```bash
./node_modules/.bin/tsc --noEmit --incremental false
git diff --check
```

Expected: both commands exit 0.

- [x] **Step 3: Create a production build**

Run:

```bash
npm run build -- --webpack
```

Expected: the Next.js production build succeeds and includes `/`, `/warm`, `/bold`, `/robots.txt`, and `/sitemap.xml` without type or prerender errors.

- [x] **Step 4: Start the production build locally**

Run in a persistent terminal session:

```bash
npm run start -- -H 127.0.0.1 -p 3021
```

Expected: Next.js reports `Ready` at `http://127.0.0.1:3021`.

- [x] **Step 5: Verify the crawl endpoints and generated metadata**

Run:

```bash
curl -fsS http://127.0.0.1:3021/sitemap.xml
curl -fsS http://127.0.0.1:3021/robots.txt
curl -fsS http://127.0.0.1:3021/
curl -fsS http://127.0.0.1:3021/warm
curl -fsS http://127.0.0.1:3021/bold
```

Verify from the returned source:

- sitemap contains exactly `https://uzcasa.vercel.app/` and no preview URL;
- robots allows `/`, disallows `/warm` and `/bold`, and references `https://uzcasa.vercel.app/sitemap.xml`;
- `/` contains the approved title, description, canonical, Open Graph, Twitter, index/follow directives, and one JSON-LD script;
- the JSON-LD parses as one `HousePainter`, contains the verified phone/email/social profiles and six service offers, and lacks address, area, rating, review, hours, geo, and price fields;
- `/warm` and `/bold` contain `noindex, nofollow` and canonicalize to `/`.

- [x] **Step 6: Verify the rendered homepage at 390×844**

Use the in-app browser at `http://127.0.0.1:3021/` with a 390×844 viewport. Verify:

- the page has one H1 and six H2 elements;
- landmark order is header, main, footer, aside;
- Tab focuses “Skip to main content” first, Enter moves focus to `#main-content`, and no focus indicator is clipped;
- mobile menu opens, Escape closes it, and focus returns to the menu button;
- both comparison sliders respond to arrow keys;
- testimonial Next and Pause/Play controls work;
- empty quote submission focuses the name field and flags name, phone, and project;
- phone links remain `tel:+16175711114` and quote links remain `#contact`;
- Instagram, Facebook, and TikTok retain the verified UZCASA destinations;
- there is no horizontal overflow or visible visual change.

- [x] **Step 7: Verify the rendered homepage at 1280×900**

Use the same production server with a 1280×900 viewport. Verify:

- the desktop navigation is visible and the mobile controls occupy zero layout space;
- the hero, services, portfolio, trust, process, reviews, contact, and footer retain their approved layout;
- one H1, six H2 elements, and the same metadata/JSON-LD are present;
- responsive images still use `/_next/image`;
- there is no horizontal overflow, layout shift, missing image, or browser error.

- [x] **Step 8: Verify both preview routes still render**

Open `/warm` and `/bold` at 768×1024. Verify each page loads without a runtime error or horizontal overflow and exposes `noindex, nofollow` in the rendered document.

- [x] **Step 9: Commit only proven corrections**

If Steps 1–8 expose a regression, make the smallest in-scope correction, rerun every affected check plus Steps 1–3, then commit with a message describing that exact correction. If no correction is required, make no empty commit.

- [x] **Step 10: Prove the deployment source is clean and committed**

Run:

```bash
git status --short
git rev-parse --short HEAD
```

Expected: status output is empty. Record the exact runtime-source commit ID for the deployment record.

---

### Task 6: Vercel Production Deployment and Live SEO Smoke Test

**Files:**
- Generated but ignored: `.vercel/project.json`
- Modify: `docs/superpowers/plans/2026-08-12-technical-seo.md`

**Interfaces:**
- Consumes: the exact clean runtime-source commit verified in Task 5 and the existing linked Vercel project.
- Produces: a production deployment at `https://uzcasa.vercel.app` with live crawl, metadata, structured-data, responsive, and error-log evidence.

- [x] **Step 1: Confirm Vercel authentication and project linkage**

Run:

```bash
npx --yes vercel@latest whoami
npx --yes vercel@latest inspect https://uzcasa.vercel.app
```

Expected: the CLI identifies the authenticated account and reports the current `uzcasa` production deployment.

- [x] **Step 2: Deploy the verified commit to production**

Run:

```bash
npx --yes vercel@latest deploy --prod --yes --logs
```

Expected: the remote Next.js build succeeds, Vercel prints an immutable HTTPS deployment URL, and the `https://uzcasa.vercel.app` production alias is assigned.

- [x] **Step 3: Confirm deployment state and public responses**

Copy the immutable URL printed by Step 2, then run:

```bash
read -r UZCASA_DEPLOYMENT_URL
npx --yes vercel@latest inspect "$UZCASA_DEPLOYMENT_URL"
curl -fsS -o /dev/null -w 'homepage=%{http_code}\n' https://uzcasa.vercel.app/
curl -fsS -o /dev/null -w 'sitemap=%{http_code}\n' https://uzcasa.vercel.app/sitemap.xml
curl -fsS -o /dev/null -w 'robots=%{http_code}\n' https://uzcasa.vercel.app/robots.txt
```

Paste the exact immutable URL at the `read` prompt; do not infer it from the project name. Expected: deployment status is `Ready` and all three public responses return 200.

- [x] **Step 4: Verify live crawl and metadata output**

Run:

```bash
curl -fsS https://uzcasa.vercel.app/sitemap.xml
curl -fsS https://uzcasa.vercel.app/robots.txt
curl -fsS https://uzcasa.vercel.app/
curl -fsS https://uzcasa.vercel.app/warm
curl -fsS https://uzcasa.vercel.app/bold
```

Verify the same assertions as Task 5 Step 5 using the canonical production responses, including the canonical URL, full social metadata, parseable truthful JSON-LD, homepage-only sitemap, robots exclusions, and preview-route `noindex, nofollow`.

- [x] **Step 5: Run the live responsive browser smoke test**

Open `https://uzcasa.vercel.app` in the in-app browser at 390×844 and 1280×900. Repeat the Task 5 interaction, landmark, overflow, image, and console checks. Confirm the first keyboard target is the skip link and the approved visual design is unchanged.

- [x] **Step 6: Check bounded production error logs**

Run:

```bash
npx --yes vercel@latest logs --environment production --level error --since 15m --limit 20 --no-color
```

Expected: no application errors for the new deployment.

- [x] **Step 7: Complete and commit the deployment record**

Change every implementation checkbox in this plan from `[ ]` to `[x]`, then run:

```bash
git add docs/superpowers/plans/2026-08-12-technical-seo.md
git commit -m "docs: complete technical SEO deployment plan"
git status --short
```

Expected: the documentation-only checklist commit succeeds and final status output is empty. The production deployment remains tied to the runtime-source commit recorded in Task 5.

---

## Final Acceptance Audit

Before declaring completion, map every original requirement to direct evidence:

- **One H1:** rendered DOM count at mobile and desktop is exactly one.
- **Logical H2/H3 hierarchy:** source tests and rendered heading order show one page H1, six section H2 elements, and H3 elements only beneath the relevant sections.
- **Semantic HTML:** rendered landmarks and source structure show skip link, header, nav, main, labelled sections, articles, figures, lists, form, footer, and contact aside in correct roles.
- **Descriptive page title and meta description:** raw production HTML contains the exact approved title and natural service description.
- **Canonical URL:** raw production HTML resolves canonical `/` to `https://uzcasa.vercel.app/`; URL-helper tests prove a future `NEXT_PUBLIC_SITE_URL` override is normalized.
- **Open Graph metadata:** raw production HTML contains `og:type`, `og:url`, `og:site_name`, locale, title, description, image, image dimensions, and alt.
- **Descriptive image alt text:** source tests and rendered image inspection confirm meaningful images are described and duplicate comparison layers remain silent.
- **Sitemap:** production `/sitemap.xml` returns 200 and lists only the canonical homepage.
- **Robots:** production `/robots.txt` returns 200, allows `/`, disallows preview routes, and references the canonical sitemap and host.
- **LocalBusiness JSON-LD:** the production script parses as one `HousePainter` entity with verified contact, social, image, and six-service data and no invented address, area, rating, review, hours, geo, or price values.
- **Accessible navigation:** first-focus skip link, labelled desktop/mobile navigation, Escape focus restoration, named social links, and unchanged destinations pass in the production browser.
- **Descriptive link text:** visible navigation and CTAs remain named for their destination/action; icon-only links have explicit destination-specific accessible names.
- **Local-query readiness:** visible natural service vocabulary, metadata, and the service OfferCatalog cover painting, drywall repair, pressure washing, and home maintenance without city placeholders or keyword stuffing.
- **Design preservation:** screenshots and DOM geometry at 390×844 and 1280×900 match the approved composition with no overflow or layout regression.
- **Deployment:** the clean verified runtime commit is `Ready` on Vercel, canonical responses return 200, production logs contain no application errors, and the repository is clean.
